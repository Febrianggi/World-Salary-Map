"""Train on dated ILO observations. Never treat a task score as an employment outcome."""
from pathlib import Path
import csv
import json
import math
from collections import defaultdict
import numpy as np
from sklearn.linear_model import Ridge, BayesianRidge, LogisticRegression
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.metrics import roc_auc_score, brier_score_loss, log_loss
from sklearn.preprocessing import StandardScaler
from threadpoolctl import threadpool_limits

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT/'data/raw'
OUT = ROOT/'data/export'
OUT.mkdir(exist_ok=True)


def rows(name):
    with (RAW/name).open(encoding='utf-8-sig') as f:
        yield from csv.DictReader(line for line in f if not line.startswith('#'))


def export(name, header, data):
    with (OUT/name).open('w', newline='', encoding='utf8') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(header.split())
        w.writerows(data)


macro = {(r['iso3'], int(r['year'])): r for r in rows('macro.csv')}
areas = {r['iso3']: ('South America' if r['unregion']=='South America' else r['continent']) for r in rows('country_regions.csv')}
areas['KOS'] = 'Europe'
countries = set(areas)
codes = sorted({k for r in rows('employment_panel.csv') for k in r if k.isdigit()})


def measure(iso, year, k):
    return float(macro.get((iso, year), {}).get(k) or 'nan')


def examples(kind):
    """Use full uninterrupted windows only. Predict four or five years forward."""
    pay = kind == 'monthly_pay'
    obs = defaultdict(dict)
    for r in rows(kind+'_panel.csv'):
        iso, src, year = r['iso3'], r['source'], int(r['year'])
        if iso not in countries or src.startswith('XA:'):
            continue
        base = measure(iso, year, 'cpi_2010') if pay else 1
        if not base > 0:
            continue
        for g, v in r.items():
            if g.isdigit() and v and float(v)>0:
                obs[iso, src, g][year] = (float(v)/base, float(r['TOTAL'])/base)
    for (iso, src, group), series in obs.items():
        for y in sorted(series):
            if y-1 not in series:
                continue
            v, total = series[y]
            lag, lag_total = series[y-1]
            if not pay and (v < 5 or v/total < .005):
                continue
            for h in (4, 5):
                end = y+h
                forecast = end == 2029
                if not forecast and (end>2025 or not all(k in series for k in range(y+1, end+1))):
                    continue
                if forecast and y != max(series):
                    continue
                # Information at base year only. Macro controls use the preceding year.
                x = [math.log(v/lag), math.log(total/lag_total), math.log(v/total), h,
                     math.log(measure(iso, y-1, 'gdp_ppp_constant_per_capita')),
                     measure(iso, y-1, 'unemployment_pct')]
                # Group indicators with L2 shrinkage pool sparse occupations.
                x += [int(group == g) for g in (list('123456789') if len(group)==1 else codes)]
                x += [int(areas[iso]==reg) for reg in sorted(set(areas.values()))]
                if forecast:
                    growth = share = None
                else:
                    future, new_total = series[end]
                    growth = math.log(future/v)
                    share = int(future/new_total < v/total)
                yield iso, src, group, y, end, x, growth, share


def build(kind, report, results, folds, calibration):
    data = list(examples(kind))
    pay = kind == 'monthly_pay'
    X = np.array([r[5] for r in data])
    ends = np.array([r[4] for r in data])
    growth = np.array([r[6] for r in data], float)
    outcomes = {'decline': (growth < 0).astype(int)}
    if not pay:
        outcomes['share'] = np.array([r[7] for r in data], float)
    records = []
    for origin in [2017,2018,2019,2020,2021,2024,2025]:
        train = ends < origin
        test = np.array([r[3]==origin and ((r[4]==2029) == (origin>=2024)) for r in data])
        if train.sum()<60 or test.sum()==0:
            continue
        tr, te = X[train].copy(), X[test].copy()
        for j in [4,5]:
            mid = np.nanmedian(tr[:,j])
            for z in [tr,te]:
                z[np.isnan(z[:,j]),j] = mid
        scaler = StandardScaler().fit(tr[:,:6])
        for z in [tr,te]:
            z[:,:6] = np.clip(scaler.transform(z[:,:6]), -4,4)
        # Constrain the influence of exceptional swings in the training response only.
        gt = growth[train]
        reg = Ridge(alpha=50).fit(tr, np.clip(gt, *np.quantile(gt,[.02,.98])))
        pred = reg.predict(te)
        bayes = BayesianRidge().fit(tr, np.clip(gt, *np.quantile(gt,[.02,.98]))).predict(te)
        models = {}
        for name, y in outcomes.items():
            models[name] = LogisticRegression(alpha=20,max_iter=500).fit(tr,y[train]).predict_proba(te)[:,1]
        if origin<2024:
            gb = HistGradientBoostingClassifier(max_iter=40,max_leaf_nodes=5,l2_regularization=10,
                                                early_stopping=False,random_state=2029)
            gb.fit(tr,outcomes['decline'][train])
            boost = gb.predict_proba(te)[:,1]
            folds.append([kind, origin, int(max(ends[train])), int(sum(train)), int(sum(test))])
            for j,i in enumerate(np.flatnonzero(test)):
                records.append(dict(year=origin, actual=growth[i], bayes=bayes[j], ridge=pred[j], drift=X[i,0]*X[i,3],
                    base=outcomes['decline'][train].mean(), boost=boost[j],
                    shareActual=data[i][7], shareBase=None if pay else outcomes['share'][train].mean(),
                    **{k:v[j] for k,v in models.items()}))
            continue
        # Width is estimated exclusively from earlier rolling forecast errors.
        method = 'flat' if pay else 'ridge'
        if pay:
            pred = np.zeros(len(pred))
        errors = [abs(r.get(method,0)-r['actual']) for r in records if r['year']+5<origin]
        radius = np.quantile(errors,.9)
        for j,i in enumerate(np.flatnonzero(test)):
            iso,src,g,y,end = data[i][:5]
            trend = [round(100*math.expm1(z),1) for z in (pred[j],pred[j]-radius,pred[j]+radius)]
            key = (kind, iso, g)
            candidate = [kind,iso,g,y,src,*trend,round(models['decline'][j],4),
                         '' if pay else round(models['share'][j],4)]
            if key not in results or y>results[key][3]:
                results[key] = candidate
    a = {k:np.asarray([r[k] for r in records],dtype=float) for k in records[0]}
    obs = a['actual']
    actual = (obs<0).astype(int)
    r = dict(method=method, n=len(records), origins=sorted({z['year'] for z in records}), trainable=int(sum(ends<2025)),
             countries=len({z[0] for z in data if z[4]<2029}))
    for k, v in [('flat',np.zeros(len(obs))),('drift',a['drift']),('bayes',a['bayes']),('ridge',a['ridge'])]:
        r[k+'Mae'] = round(float(abs(obs-v).mean()),4)
        r[k+'Rmse'] = round(float(np.sqrt(np.mean((obs-v)**2))),4)
    for k in ['base','boost','decline']+([] if pay else ['share','shareBase']):
        y = a['shareActual'] if k.startswith('share') else actual
        r[k] = {m:round(float(fn(y,a[k])),4) for m,fn in [
            ('auc',roc_auc_score), ('brier',brier_score_loss), ('logloss',log_loss)]}
        if k in ('decline','share'):
            for b in range(5):
                mask = (a[k]>=b/5) & (a[k]<(b+1)/5)
                if sum(mask):
                    calibration.append([kind,k,b*20,(b+1)*20,int(sum(mask)),
                                        round(a[k][mask].mean(),4),round(y[mask].mean(),4)])
    report[kind] = r
    print(kind,r,flush=True)

def imputation(report):
    # Hide ALL group wages in the held-out country. Only its national mean and region are used.
    items = [r for r in rows('ilo_occ_mean.csv') if r['iso3']!='MDG']
    names = [r['iso3'] for r in items]
    total = np.array([float(r['T']) for r in items])
    region = np.array([areas.get(i,'') for i in names])
    observed = np.array([[float(r['G'+str(g)] or 'nan') for g in range(1,10)] for r in items])
    ratios = observed / total[:,None]
    features = np.column_stack([np.log(total),np.log(total)**2,*[region==k for k in sorted(set(region))]])
    test = []
    # MICE-style chained Bayesian regressions, withholding the country's entire breakdown.
    from sklearn.impute import IterativeImputer
    coefficients = []
    for j in range(9):
        valid = np.isfinite(ratios[:,j])
        reg = Ridge(alpha=3).fit(features[valid],np.log(ratios[valid,j]))
        coefficients.append([reg.intercept_, *reg.coef_])
    (OUT/'group_model.json').write_text(json.dumps(dict(regions=sorted(set(region)),beta=coefficients),indent=2)+'\n', encoding='utf8')

    for i in range(len(items)):
        others = np.arange(len(items))!=i
        pool = others & ((total>=2000) if total[i]>=2000 else (region==region[i]))
        if sum(pool)<5:
            pool = others
        dist = np.abs(np.log(total/total[i]))+(region!=region[i])*.75
        z = np.column_stack([features, np.log(ratios)])
        z[i,-9:] = np.nan
        chained = np.exp(IterativeImputer(random_state=42,max_iter=12,tol=.002).fit_transform(z)[i,-9:])
        for j in range(9):
            if not np.isfinite(ratios[i,j]):
                continue
            valid = others & np.isfinite(ratios[:,j])
            nearest = np.argsort(np.where(valid,dist,np.inf))[:10]
            model = Ridge(alpha=3).fit(features[valid],np.log(ratios[valid,j]))
            preds = [1, np.nanmedian(ratios[pool,j]), np.median(ratios[nearest,j]),
                     np.exp(model.predict(features[i:i+1])[0]),chained[j]]
            test.append([names[i],j+1,*[round(abs(z/ratios[i,j]-1)*100,4) for z in preds]])
    export('imputation_errors.csv','iso3 group national regional knn ridge chained',test)
    err = np.array([r[2:] for r in test])
    report['missing'] = dict(n=len(test), median=np.round(np.median(err,axis=0),2).tolist(),
                             p90=np.round(np.quantile(err,.9,axis=0),2).tolist())
    print(report['missing'])


def main():
    report, results, folds, calibration = {}, {}, [], []
    for kind in ('employment','major_employment','monthly_pay'):
        build(kind,report,results,folds,calibration)
    imputation(report)
    export('outlook_2029.csv','series iso3 isco08 base_year source growth_pct lower90_pct upper90_pct decline_probability share_decline_probability',
           (results[k] for k in sorted(results)))
    export('rolling_validation.csv','series origin latest_training_outcome train_n test_n',folds)
    export('calibration.csv','series target low_pct high_pct n mean_prediction observed_rate',calibration)
    (OUT/'validation.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')


if __name__ == '__main__':
    with threadpool_limits(limits=1):
        main()
