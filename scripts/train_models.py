"""Train on dated ILO observations. Never treat a task score as an employment outcome.

Two forecasts share one method:
  local     the country's own ILO series, for countries with a recent uninterrupted history
  regional  region, income, unemployment and occupation group only, for every other country;
            always tested on countries the model has not seen
"""
import csv
import json
import math
import zlib
from collections import defaultdict
from pathlib import Path

import numpy as np
from sklearn.ensemble import HistGradientBoostingClassifier
from sklearn.impute import IterativeImputer
from sklearn.linear_model import LogisticRegression, Ridge
from sklearn.metrics import brier_score_loss, log_loss, roc_auc_score
from sklearn.model_selection import GroupKFold
from sklearn.preprocessing import StandardScaler
from threadpoolctl import threadpool_limits

ROOT = Path(__file__).resolve().parents[1]
RAW = ROOT/'data/raw'
OUT = ROOT/'data/export'
OUT.mkdir(exist_ok=True)
ORIGINS = [2017, 2018, 2019, 2020, 2021]
REGIONAL_BASE = 2025  # base year of the regional reference
NUM = 8               # numeric columns before the group and region indicators
SCALE_ONLY = [6, 7]   # group size and size of the last change: they set the band width, not the centre
MACRO = [3, 4, 5]     # horizon, income, unemployment
NO_MACRO = {'LIE', 'MCO', 'TWN'}  # no current World Bank values; the training median stands in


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
macro.update({('KOS', y): r for (i, y), r in macro.items() if i == 'XKX'})  # ILO and World Bank codes for Kosovo differ
REGIONS = sorted(set(areas.values()))
codes = sorted({k for r in rows('employment_panel.csv') for k in r if k.isdigit()})


def measure(iso, year, k):
    return float(macro.get((iso, year), {}).get(k) or 'nan')


def context(iso, year, group, groups):
    """What is known without any local history. Macro controls use the preceding year."""
    return ([math.log(measure(iso, year-1, 'gdp_ppp_constant_per_capita')), measure(iso, year-1, 'unemployment_pct')],
            [int(group == g) for g in groups] + [int(areas[iso] == a) for a in REGIONS])


def examples(kind):
    """Use full uninterrupted windows only. Predict four or five years forward."""
    pay = kind == 'monthly_pay'
    groups = codes if kind == 'employment' else list('123456789')
    obs = defaultdict(dict)
    for r in rows(kind+'_panel.csv'):
        iso, year = r['iso3'], int(r['year'])
        if iso not in areas:
            continue
        base = measure(iso, year, 'cpi_2010') if pay else 1
        if not base > 0:
            continue
        for g, v in r.items():
            if g.isdigit() and v and float(v)>0:
                obs[iso, r['source'], g][year] = (float(v)/base, float(r['TOTAL'])/base)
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
                known, flags = context(iso, y, group, groups)
                x = [math.log(v/lag), math.log(total/lag_total), math.log(v/total), h, *known,
                     math.log(v), abs(math.log(v/lag)), *flags]
                growth = share = None
                if not forecast:
                    future, new_total = series[end]
                    growth = math.log(future/v)
                    share = math.log(future/new_total) - math.log(v/total)
                yield dict(iso=iso, src=src, group=group, origin=y, end=end, x=x, growth=growth, share=share)


def prepare(train, test, numeric):
    """Missing controls, centring and scaling come from the training rows alone."""
    train, test = train.copy(), test.copy()
    for j in range(numeric):
        mid = np.nanmedian(train[:, j])
        for z in (train, test):
            z[np.isnan(z[:, j]), j] = mid
    scaler = StandardScaler().fit(train[:, :numeric])
    for z in (train, test):
        z[:, :numeric] = np.clip(scaler.transform(z[:, :numeric]), -4, 4)
    return train, test


def combine(A, t, iso, B, centre):
    """One distribution of log change per row: its median, its spread, and the chance of a decline.

    Ridge estimates the change and logistic regression the chance that it is negative. The logistic
    chance is read as a second estimate of the change, and the two are averaged with equal weights.
    Errors made on held-out countries set the shape and the row-specific spread, so the median and
    the chance of a decline cannot contradict each other.
    """
    clipped = np.clip(t, *np.quantile(t, [.02, .98]))  # limit exceptional swings in training only

    def pair(a, y, y_clipped, b):
        return (Ridge(alpha=50).fit(a[:, centre], y_clipped).predict(b[:, centre]),
                LogisticRegression(alpha=20, max_iter=500).fit(a[:, centre], y < 0).predict_proba(b[:, centre])[:, 1])
    p, q = np.empty(len(t)), np.empty(len(t))
    for i, j in GroupKFold(5).split(A, groups=iso):
        p[j], q[j] = pair(A[i], t[i], clipped[i], A[j])
    width = Ridge(alpha=50).fit(A, np.log(abs(t-p)+.02))
    sA, sB = np.exp(width.predict(A)), np.exp(width.predict(B))
    first = (t-p)/sA

    def average(ridge, chance, s):
        return (ridge - s*np.quantile(first, np.clip(chance, .01, .99)))/2
    z = np.sort((t-average(p, q, sA))/sA)
    ridge, chance = pair(A, t, clipped, B)
    mid = average(ridge, chance, sB)
    lo, half, hi = np.quantile(z, [.05, .5, .95])
    return dict(median=mid+half*sB, scale=sB, decline=np.searchsorted(z, -mid/sB)/len(z),
                lo=mid+lo*sB, hi=mid+hi*sB, ridge=ridge, logistic=chance)


def skill(errors, reference, iso):
    """Improvement over a reference with a 90% interval from resampling whole countries."""
    rng = np.random.default_rng(2029)
    names = np.unique(iso)
    where = {i: np.flatnonzero(iso == i) for i in names}
    draws = []
    for _ in range(400):
        k = np.concatenate([where[i] for i in rng.choice(names, len(names))])
        draws.append(1-errors[k].mean()/reference[k].mean())
    return [round(float(v), 3) for v in (1-errors.mean()/reference.mean(), *np.quantile(draws, [.05, .95]))]


def build(kind, report, results, folds, calibration, regional=False):
    data = list(examples(kind))
    pay = kind == 'monthly_pay'
    name = 'regional' if regional else kind
    X = np.array([r['x'] for r in data])
    ends, origins = (np.array([r[k] for r in data]) for k in ('end', 'origin'))
    iso = np.array([r['iso'] for r in data])
    target = {k: np.array([r[k] for r in data], float) for k in ('growth', 'share')}
    indicators = list(range(NUM, X.shape[1]))
    if regional:
        X, numeric = X[:, MACRO+indicators], len(MACRO)
        centre = list(range(X.shape[1]))
    else:
        numeric, centre = NUM, [j for j in range(X.shape[1]) if j not in SCALE_ONLY]
    # The regional test hides the whole country, because the reference is only used where no history exists.
    part = np.array([zlib.crc32(i.encode()) % 5 for i in iso]) if regional else np.zeros(len(iso), int)
    records = defaultdict(list)
    for origin in ORIGINS:
        for fold in sorted(set(part)):
            test = (origins == origin) & (ends < 2029) & (part == fold)
            train = (ends < origin) & ((part != fold) if regional else True)
            if train.sum() < 60 or not test.any():
                continue
            A, B = prepare(X[train], X[test], numeric)
            t = target['growth'][train]
            f = combine(A, t, iso[train], B, centre)
            share = combine(A, target['share'][train], iso[train], B, centre)
            boost = HistGradientBoostingClassifier(max_iter=40, max_leaf_nodes=5, l2_regularization=10,
                                                   early_stopping=False, random_state=2029).fit(A, t < 0).predict_proba(B)[:, 1]
            n = int(test.sum())
            if not regional:
                folds.append([kind, origin, int(max(ends[train])), int(train.sum()), n])
            for k, v in dict(actual=target['growth'][test], shareActual=target['share'][test], iso=iso[test], boost=boost,
                             drift=[r['x'][0]*r['x'][3] for r, use in zip(data, test) if use],
                             base=[(t < 0).mean()]*n, shareBase=[(target['share'][train] < 0).mean()]*n,
                             flatBand=[np.quantile(abs(t), .9)]*n, shareDecline=share['decline'], **f).items():
                records[k].extend(v)
    a = {k: np.asarray(v) for k, v in records.items()}
    y = a['actual']
    fell = (y < 0).astype(int)
    r = dict(method='flat' if pay else 'combined', n=len(y), origins=ORIGINS, countries=len(set(a['iso'])),
             mae={k: round(float(abs(y-v).mean()), 4) for k, v in
                  [('flat', np.zeros(len(y))), ('drift', a['drift']), ('ridge', a['ridge']), ('combined', a['median'])]},
             maeSkill=skill(abs(y-a['median']), abs(y), a['iso']))
    if pay:
        r['coverage'] = round(float((abs(y) <= a['flatBand']).mean()), 3)
    else:
        r['coverage'] = round(float(((y >= a['lo']) & (y <= a['hi'])).mean()), 3)
        r['brierSkill'] = skill((a['decline']-fell)**2, (a['base']-fell)**2, a['iso'])
        shrank = (a['shareActual'] < 0).astype(int)
        for k, label, chance in [('base', fell, a['base']), ('boost', fell, a['boost']), ('logistic', fell, a['logistic']),
                                 ('decline', fell, a['decline']), ('share', shrank, a['shareDecline'])]:
            r[k] = {m: round(float(fn(label, np.clip(chance, .001, .999))), 4) for m, fn in
                    [('auc', roc_auc_score), ('brier', brier_score_loss), ('logloss', log_loss)]}
        for k, label, chance in [('decline', fell, a['decline']), ('share', shrank, a['shareDecline'])]:
            for b in range(5):
                mask = (chance >= b/5) & (chance < (b+1)/5 if b < 4 else True)
                if mask.any():
                    calibration.append([name, k, b*20, (b+1)*20, int(mask.sum()),
                                        round(float(chance[mask].mean()), 4), round(float(label[mask].mean()), 4)])
    report[name] = r
    print(name, r, flush=True)

    # Forecasts to 2029. Band limits are rescaled so that 90% of the backtest cases fall inside.
    known = ends < 2029
    if regional:
        groups = codes
        wanted = [(i, g) for i in sorted(areas) if (i, 2024) in macro or i in NO_MACRO for g in groups]
        rowsB = []
        for i, g in wanted:
            income, flags = context(i, REGIONAL_BASE, g, groups)
            rowsB.append([2029-REGIONAL_BASE, *income, *flags])
        future = [dict(iso=i, src='regional', group=g, origin=REGIONAL_BASE) for i, g in wanted]
        XB = np.array(rowsB, float)
    else:
        future = [r_ for r_ in data if r_['end'] == 2029]
        XB = X[~known]
    A, B = prepare(X[known], XB, numeric)
    f = combine(A, target['growth'][known], iso[known], B, centre)
    share = combine(A, target['share'][known], iso[known], B, centre)
    if pay:
        limit = np.quantile(abs(y), .9)
        f['median'][:] = 0
        lo, hi = f['median']-limit, f['median']+limit
    else:
        low, high = np.quantile((y-a['median'])/a['scale'], [.05, .95])
        lo, hi = f['median']+low*f['scale'], f['median']+high*f['scale']
    for j, row in enumerate(future):
        key = (name, row['iso'], row['group'])
        if key in results and row['origin'] <= results[key][3]:
            continue
        pct = [round(100*math.expm1(v), 1) for v in (f['median'][j], lo[j], hi[j])]
        results[key] = [*key, row['origin'], row['src'], *pct,
                        '' if pay else round(float(f['decline'][j]), 4), '' if pay else round(float(share['decline'][j]), 4)]


def imputation(report):
    # Hide ALL group wages in the held-out country. Only its national mean and region are used.
    items = [r for r in rows('ilo_occ_mean.csv') if r['iso3'] not in ('LBR', 'MDG')]  # pay in the wrong unit, see build_data.py
    names = [r['iso3'] for r in items]
    total = np.array([float(r['T']) for r in items])
    region = np.array([areas.get(i,'') for i in names])
    observed = np.array([[float(r['G'+str(g)] or 'nan') for g in range(1,10)] for r in items])
    ratios = observed / total[:,None]
    features = np.column_stack([np.log(total),np.log(total)**2,*[region==k for k in sorted(set(region))]])
    test = []
    # MICE-style chained Bayesian regressions, withholding the country's entire breakdown.
    coefficients = []
    for j in range(9):
        valid = np.isfinite(ratios[:,j])
        reg = Ridge(alpha=3).fit(features[valid],np.log(ratios[valid,j]))
        # Rounded so that a refit on another machine writes the same file.
        coefficients.append([round(float(v), 10) for v in (reg.intercept_, *reg.coef_)])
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
        build(kind, report, results, folds, calibration)
    build('employment', report, results, folds, calibration, regional=True)
    imputation(report)
    export('outlook_2029.csv','series iso3 isco08 base_year source growth_pct lower90_pct upper90_pct decline_probability share_decline_probability',
           (results[k] for k in sorted(results)))
    export('rolling_validation.csv','series origin latest_training_outcome train_n test_n',folds)
    export('calibration.csv','series target low_pct high_pct n mean_prediction observed_rate',calibration)
    (OUT/'validation.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf-8')


if __name__ == '__main__':
    with threadpool_limits(limits=1):
        main()
