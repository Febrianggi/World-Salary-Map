"""Verify the published CSV, JSON and JavaScript against each other and source values."""
import csv
import json
import subprocess
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT/'data/export'
RAW = ROOT/'data/raw'


def read(file, folder=OUT):
    with (folder/file).open(encoding='utf-8-sig') as f:
        return list(csv.DictReader(line for line in f if not line.startswith('#')))


def check():
    data = json.loads((OUT/'dataset.json').read_text(encoding='utf8'))
    js = (ROOT/'data/data.js').read_text(encoding='utf8').split('window.DASHBOARD_DATA=',1)[1].strip()
    assert json.loads(js.removesuffix(';')) == data
    countries = {c['iso3']: c for c in data['countries']}
    jobs = {j['id']: j for j in data['occupations']}
    assert len(jobs) == 322 and len(countries) == 182
    assert len(read('genai_tasks.csv',RAW))==3265
    assert all(0<=o['genAI']['score']<=1 and o['genAI']['n'] for o in jobs.values())
    assert data['forecast']['us']==dict(n=321,fell=173,grew=85)
    assert all(c.get('emp',{}).get('cov',0)<=100 for c in countries.values())
    assert all(int(r['latest_training_outcome'])<int(r['origin']) for r in read('rolling_validation.csv'))
    stats = data['forecast']['validation']
    for k in ('employment','major_employment','monthly_pay'):
        assert sum(int(r['test_n']) for r in read('rolling_validation.csv') if r['series']==k)==stats[k]['n']
        assert sum(int(r['n']) for r in read('calibration.csv') if r['series']==k and r['target']=='decline')==stats[k]['n']
    scores = read('outlook_2029.csv')
    assert len({(r['series'],r['iso3'],r['isco08']) for r in scores})==len(scores)
    visible = [r for r in scores if r['iso3'] in countries]
    assert Counter(r['series'] for r in visible) == dict(employment=2227, major_employment=783, monthly_pay=597)
    assert {r['iso3'] for r in scores if r['iso3'] not in countries} == {'IRN','ARE','ZWE'}
    assert len(scores)-len(visible) == 79
    assert sum(bool(c.get('employment')) for c in countries.values()) == 89
    assert sum(bool(c.get('realPay')) for c in countries.values()) == 67
    assert sum(o['genAI']['score'] >= .5 for o in jobs.values()) == 50
    for r in scores:
        assert int(r['base_year']) in (2024,2025)
        assert float(r['lower90_pct'])<=float(r['growth_pct'])<=float(r['upper90_pct'])
        assert 0<=float(r['decline_probability'])<=1
        if r['series']!='monthly_pay':
            assert 0<=float(r['share_decline_probability'])<=1
    assert not countries['LIE'].get('ppp')
    assert countries['LBN']['mwLcu']==18000000
    values=read('monthly_pay_usd.csv')
    assert len(values)==len({(r['iso3'],r['id']) for r in values})==52486
    assert Counter(r['method'] for r in values)==dict(bls=321,ons=273,ons_imputed=5,model=47311,imputed_group=4576)
    oews={r['soc']:r for r in read('bls_oews_2025.csv',RAW)}
    ashe={r['code']:r for r in read('ons_ashe_2026p_ft.csv',RAW)}
    for r in values:
        o = jobs[r['id']]
        assert 0 < float(r['p25_usd']) <= float(r['p75_usd'])
        if r['method']=='bls':
            assert r['year']=='2025'
            for k in ('p25','p75'):
                assert abs(float(r[k+'_usd'])-float(oews[o['soc']][k])/12)<=.050001
        if r['method'].startswith('ons'):
            assert r['year']=='2026' and r['fx_year']=='2025'
            source=ashe[o['uk']['soc']]
            assert (r['method']=='ons_imputed')==o['uk']['meanImputed']
            for k in ('p25','p75'):
                if o['uk'][k]:
                    assert abs(float(r[k+'_usd'])-float(source[k])/12/data['meta']['ukFx'])<=.050001
    # Exercise the same functions called by both browser pages.
    code = """
    global.window={}; require('./assets/js/model.js');
    const D=require('./data/export/dataset.json'), W=window.WSM, rows=[];
    for(const c of D.countries){
      if(c.mw && c.mwCur===c.cur && W.minimum(c,'LCU',false)!==c.mwLcu) throw Error(c.iso3);
      if(c.mwPpp && W.minimum(c,'PPP',true)!==12*c.mwPpp) throw Error(c.iso3);
      if(c.mwCur!==c.cur && W.minimum(c,'LCU',false)!=null) throw Error('mixed currency');
      for(const o of D.occupations){
        const v=W.estUSD(D,c,o);
        if(v) rows.push([c.iso3,o.id,v.kind,v.year,v.v,v.lo,v.hi]);
        if(!c.employment && W.outlook(c,o)) throw Error('missing forecast');
      }
    }
    process.stdout.write(JSON.stringify(rows));
    """
    browser=json.loads(subprocess.check_output(['node','-e',code],cwd=ROOT))
    assert len(browser)==len(values)
    for r, row in zip(values,browser):
        assert [r['iso3'],r['id'],r['method'],int(r['year'])]==row[:4]
        for k,v in zip(('mean_usd','p25_usd','p75_usd'), row[4:]):
            assert abs(float(r[k])-v)<.050001, (r,k,v)
    print('OK: %d salaries, %d group forecasts, rolling splits, source percentiles, currency and JS parity' % (len(values),len(scores)))


if __name__=='__main__':
    check()
