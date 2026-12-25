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
    # The dashboard loads data.js, then detail.js, and history.js when a job panel opens. Together they must equal the published dataset.
    load = "global.window={}; const run=f=>(0,eval)(require('fs').readFileSync(f,'utf8')); run('data/data.js'); %s process.stdout.write(JSON.stringify(window.DASHBOARD_DATA))"
    page = lambda extra: json.loads(subprocess.check_output(['node','-e',load % extra],cwd=ROOT))
    assert page("run('data/detail.js'); run('data/history.js');") == data
    # The home page and the assistant work with data.js alone.
    home = page('')
    assert all('f' in o and 'direct' in o and 'score' in o['genAI'] for o in home['occupations']) and all(('employment' in c) != ('regional' in c) for c in home['countries'])
    countries = {c['iso3']: c for c in data['countries']}
    jobs = {j['id']: j for j in data['occupations']}
    assert len(jobs) == 322 and len(countries) == 201
    status = Counter(c['status'] for c in data['countries'])
    assert status == dict(reported=137, scaled=10, partial=5, modelled_groups=16, minimum_only=20, no_pay=13), status
    assert all(bool(c.get('g')) != bool(c.get('payGap')) for c in data['countries'])
    assert len(read('genai_tasks.csv',RAW))==3265
    assert all(0<=o['genAI']['score']<=1 and o['genAI']['n'] for o in jobs.values())
    assert data['forecast']['us']==dict(n=321,fell=173,grew=85)
    assert all(c.get('emp',{}).get('cov',0)<=100 for c in countries.values())
    assert all(int(r['latest_training_outcome'])<int(r['origin']) for r in read('rolling_validation.csv'))
    stats = data['forecast']['validation']
    for k in ('employment','major_employment','monthly_pay'):
        assert sum(int(r['test_n']) for r in read('rolling_validation.csv') if r['series']==k)==stats[k]['n']
    for k in ('employment','major_employment','regional'):
        assert sum(int(r['n']) for r in read('calibration.csv') if r['series']==k and r['target']=='decline')==stats[k]['n']
    scores = read('outlook_2029.csv')
    assert len({(r['series'],r['iso3'],r['isco08']) for r in scores})==len(scores)
    local = {r['iso3'] for r in scores if r['series'].endswith('employment')}
    assert len(local) == 92 and local <= set(countries)
    # Every country has exactly one kind of outlook: its own history or the regional reference.
    assert all(bool(c.get('employment')) == (i in local) and bool(c.get('regional')) != (i in local) for i,c in countries.items())
    assert sum(bool(c.get('realPay')) for c in countries.values()) == 67
    # Purchasing power over time: one survey, no long gaps, the raw figures, and prices relative to the last year.
    pay = {(r['iso3'],r['source'],r['year']): float(r['TOTAL']) for r in read('monthly_pay_panel.csv',RAW)}
    power = {i:c['payHist'] for i,c in countries.items() if c.get('payHist')}
    assert len(power) == 61
    for i,x in power.items():
        assert len(x['y'])==len(x['n'])==len(x['p'])>=5 and x['y'][-1]>=2018 and x['p'][-1]==1, i
        assert all(0<b-a<=2 for a,b in zip(x['y'],x['y'][1:])), i
        assert all(abs(v/pay[i,x['source'],str(y)]-1)<1e-5 for y,v in zip(x['y'],x['n'])), i
    assert not {'HUN','POL','SWE'} & set(power)     # reported in EUR, so local prices are not the right deflator
    assert power['DEU']['y'][-1]==2019 and power['DEU']['cut']     # the 2020 survey change is not joined
    assert sum(o['genAI']['score'] >= .5 for o in jobs.values()) == 50
    for r in scores:
        assert int(r['base_year']) in (2024,2025)
        growth = float(r['growth_pct'])
        assert float(r['lower90_pct'])<=growth<=float(r['upper90_pct'])
        if r['series']!='monthly_pay':
            chance = float(r['decline_probability'])
            assert 0<=chance<=1 and 0<=float(r['share_decline_probability'])<=1
            # The expected change and the chance of a decline describe one distribution.
            assert abs(growth)<.2 or (growth<0)==(chance>.5), r
    assert not countries['LIE'].get('ppp')
    assert countries['LBN']['mwLcu']==18000000
    # The chart's last observation must be the survey value each forecast starts from.
    history = json.loads((ROOT/'data/history.js').read_text(encoding='utf8').split('window.EMPLOYMENT_HISTORY=',1)[1].split(';\n',1)[0])
    panel = {(r['iso3'],r['source'],r['year'],k): v for name in ('employment_panel.csv','major_employment_panel.csv') for r in read(name,RAW) for k,v in r.items() if k.isdigit()}
    assert {(i,k) for i,x in history.items() for k in x} == {(i,k) for i,c in countries.items() for k in c.get('employment',{})}
    for r in scores:
        if r['series'].endswith('employment'):
            first, *line = history[r['iso3']][r['isco08']]
            assert first+len(line)-1==int(r['base_year']) and len(line)>1
            assert abs(line[-1]-float(panel[r['iso3'],r['source'],r['base_year'],r['isco08']]))<=.0501
    # Job finder: complete profiles, usable majors, and the same scale for every job.
    assert all(len(j['ri'])==6 and all(1<=x<=7 for x in j['ri']) and max(j['ri'])>min(j['ri']) for j in jobs.values())
    assert len({m['id'] for m in data['majors']})==len(data['majors']) and all(m['jobs'] and set(m['jobs'])<=set(jobs) for m in data['majors'])
    values=read('monthly_pay_usd.csv')
    assert len(values)==len({(r['iso3'],r['id']) for r in values})==54096
    assert Counter(r['method'] for r in values)==dict(bls=321,ons=273,ons_imputed=5,model=48277,imputed_group=5220)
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
        const f=W.outlook(c,o);
        if(!c.employment && !(f && f.regional)) throw Error('missing regional outlook '+c.iso3);
        if(f && f.regional && W.pressure(c,o)) throw Error('regional outlook used as local evidence');
      }
    }
    // The job finder must work for every country and priority, and obvious profiles must find obvious jobs.
    for(const c of D.countries) for(const p in W.PRIORITY){
      const r=W.recommend(D,c,{interests:'IC',priority:p});
      if(r.main.length<20 || r.main.some((x,i)=>!(x.score>=0 && x.score<=1) || i && x.score>r.main[i-1].score)) throw Error('ranking '+c.iso3);
      if(r.used[1]!==!!c.g) throw Error('pay factor '+c.iso3);
      // Every weighting fills the top 10, so the shares add up to at least 10 (more only when jobs tie).
      const sum=r.main.reduce((a,x)=>a+x.stable,0);
      if(r.tries!==(c.g?1771:231) || sum<9.999 || sum>12 || r.main.some(x=>x.stable<0 || x.stable>1.000001)) throw Error('stability '+c.iso3+' '+sum);
    }
    const idn=D.countries.find(c=>c.iso3==='IDN'), best=(i,m)=>W.recommend(D,idn,{interests:i,major:m}).main.slice(0,5).map(r=>r.o.id);
    for(const [i,m,id] of [['IC','statistika','statistikawan'],['A','dkv','desainer-grafis'],['S','keperawatan','perawat'],['R','otomotif','montir-mobil']])
      if(!best(i,m).includes(id)) throw Error('job finder: '+m+' '+best(i,m));
    // Weights set by the visitor: one factor alone sorts by that factor, and broken links fall back to Balanced.
    const only=W.recommend(D,idn,{interests:'IC',priority:'0-100-0-0'}).main.map(r=>r.f[1]);
    if(only.some((x,i)=>i && x>only[i-1]+1e-9)) throw Error('own weights');
    for(const bad of ['','0-0-0-0','x','constructor','1-2-3','-5-1-1-1',undefined]) if(W.weights(bad)!==W.PRIORITY.bal) throw Error('weights fallback '+bad);
    if(W.recommend(D,D.countries.find(c=>c.iso3==='SOM'),{interests:'IC',priority:'0-100-0-0'}).main.some(r=>!(r.score>=0))) throw Error('weight on missing pay');
    if(W.recommend(D,idn,{interests:'R',edu:'H'}).main.some(r=>r.o.ep && 'PSABMD'.includes(r.o.ep.edu))) throw Error('education limit');
    // Country comparison: sorted by purchasing power, no old data in the ranking, and matching pay that agrees with it.
    for(const home of D.countries) for(const o of D.occupations.filter((_,i)=>i%40===0)){
      const r=W.whereToWork(D,home,o,{picks:['JPN','HKG']});
      if(r.list.length<5 || r.list.some((x,i)=>x.c===home || !(x.ppp>0) || i && x.ppp>r.list[i-1].ppp)) throw Error('comparison '+home.iso3);
      if(r.list.some(x=>x.old && x.rank || !x.pick && x.old)) throw Error('old data ranked');
      const one=W.whereToWork(D,home,o,{n:0,picks:['BRA']}).list;
      if(home.iso3!=='BRA' && (one.length!==1 || one[0].c.iso3!=='BRA')) throw Error('single country lookup');
      if(!!r.home !== !!(home.g && home.ppp)) throw Error('home row '+home.iso3);
      if(r.home) for(const x of r.list){
        const need=W.samePower(home,x.c,r.home.usd*home.fx);
        if(need!=null && Math.abs(x.usd*x.c.fx/need/x.times-1)>1e-9) throw Error('matching pay '+home.iso3+x.c.iso3);
      }
    }
    // Career moves: always similar, always better on the chosen point, closest first.
    for(const iso of ['IDN','USA','SOM']) for(const from of D.occupations) for(const goal of ['pay','ai','both']){
      const c=D.countries.find(x=>x.iso3===iso), m=W.careerMoves(D,c,from,goal);
      if(m.some((x,i)=>x.o===from || !x.shared.length || x.fit<.8 || goal!=='ai' && !(x.pay>=.1) || goal!=='pay' && !(x.ai<=-5) || i && x.shared.length>m[i-1].shared.length)) throw Error('career moves '+iso+' '+from.id);
      if(iso==='SOM' && goal!=='ai' && m.length) throw Error('career moves without pay data');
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
