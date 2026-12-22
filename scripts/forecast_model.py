"""Attach published task evidence and precomputed group forecasts to the catalogue."""
import csv
import json
from collections import defaultdict
from pathlib import Path

RAW = Path(__file__).resolve().parents[1]/'data/raw'
OUT = RAW.parent/'export'


def rows(name, base=RAW):
    with (base/name).open(encoding='utf-8-sig') as f:
        yield from csv.DictReader(line for line in f if not line.startswith('#'))


def run(occupations, countries):
    tasks = defaultdict(list)
    for r in rows('genai_tasks.csv'):
        tasks[r['isco08']].append(r)
    us21 = {r['soc']: float(r['employ']) for r in rows('bls_oews_2021_catalog.csv') if r['employ']}
    us25 = {r['soc']: float(r['employ']) for r in rows('bls_oews_2025.csv') if r['employ']}
    growth = us25['000000']/us21['000000']
    mix = defaultdict(list)
    n = fell = grew = 0
    for o in occupations:
        ts = sorted(tasks[o['isco']], key=lambda r: float(r['score_2025']))
        first = ts[0]
        o['genAI'] = dict(score=float(first['mean_2025']), gradient=first['gradient'], n=len(ts),
                          title=first['title'], examples=[[r['task'],float(r['score_2025'])] for r in (ts[-1],ts[0])])
        soc = o['soc']
        if soc in us21 and soc in us25:
            n += 1
            ratio = us25[soc]/us21[soc]
            o['usChange'] = round((ratio-1)*100,1)
            o['usShareDown'] = ratio < growth
            fell += ratio < growth
            grew += 1 < ratio < growth
        if o.get('us'):
            for d in (1,2):
                mix[o['isco'][:d]].append((o['us']['emp'],o['genAI']['score']))
    by_id = {c['iso3']:c for c in countries}
    for r in rows('outlook_2029.csv', OUT):
        c = by_id.get(r['iso3'])
        if c is None:
            continue
        band = dict(year=int(r['base_year']),growth=float(r['growth_pct']),lo=float(r['lower90_pct']),hi=float(r['upper90_pct']))
        if r['series']=='monthly_pay':
            c.setdefault('realPay',{})[r['isco08']] = band
        else:
            # Rows are sorted by series, so local employment is complete before the regional reference starts.
            if r['series']=='regional' and c.get('employment'):
                continue
            key = 'regional' if r['series']=='regional' else 'employment'
            c.setdefault(key,{})[r['isco08']] = dict(band,decline=float(r['decline_probability']),share=float(r['share_decline_probability']))
    for r in rows('eurostat_monthly_2022.csv'):
        if r['iso3'] in by_id and not r['flag']:
            by_id[r['iso3']].setdefault('ses',{})[r['group']] = float(r['gross_eur'])
    for iso,d in read_ilo().items():
        c = by_id.get(iso)
        if c is None:
            continue
        total, prior = d['v']['TOTAL']
        shares, changes, covered, score = {}, {}, 0, 0
        for code,(v,old) in d['v'].items():
            if not code.isdigit() or v is None or not total:
                continue
            shares[code] = round(v/total*100,1)
            members = mix.get(code)
            if members:
                covered += v
                score += v*sum(w*x for w,x in members)/sum(w for w,x in members)
            if old and old>=5 and prior and d['sL']==d['s0']:
                changes[code] = round(100*(v/total-old/prior),2)
        if not shares:
            continue
        # The rounded source components can exceed the published total by up to 0.1%.
        if covered > total*1.002:
            raise ValueError(('employment exceeds total',iso))
        emp = c['emp'] = dict(y=d['L'], lvl=d['level'], g=shares, cov=round(min(1,covered/total)*100,1),
                              p=round(score/covered,4) if covered>=total*.5 else None)
        if changes:
            emp.update(y0=d['y0'],ch=changes)
    ca = defaultdict(dict)
    for r in rows('canada_ai.csv'):
        ca[r['year']][r['question'].split(', ')[-1]] = float(r['percent'])
    bins = [[int(r['low_pct']), int(r['high_pct']), int(r['n']), float(r['mean_prediction']), float(r['observed_rate'])]
            for r in rows('calibration.csv',OUT) if r['series']=='employment' and r['target']=='decline']
    return dict(calibration=bins,us=dict(n=n,fell=fell,grew=grew),canada=ca,
                validation=json.loads((OUT/'validation.json').read_text(encoding='utf8')))


def history():
    """Observed headcounts (thousands) behind each local forecast: {iso3: {isco: [first year, value, ...]}}.

    Only the survey that the forecast starts from is kept, because surveys cannot be joined into one line.
    """
    panels = defaultdict(dict)
    for name in ('employment','major_employment'):
        for r in rows(name+'_panel.csv'):
            panels[name,r['iso3'],r['source']][int(r['year'])] = r
    out = defaultdict(dict)
    for r in rows('outlook_2029.csv', OUT):
        series = panels.get((r['series'],r['iso3'],r['source']))
        if not series:
            continue
        code, last = r['isco08'], int(r['base_year'])
        years = [y for y in series if y<=last and series[y][code]]
        out[r['iso3']][code] = [min(years)] + [round(float(series[y][code]),1) if y in years else None for y in range(min(years),last+1)]
    return out


def read_ilo():
    """Kembalikan {iso: {"L", "y0", "sL", "s0", "level": 2|1, "v": {kode: (vL, v0)}}}."""
    out = {}
    order = None
    level = None
    with open(RAW/"ilo_employment_isco08.txt", encoding="utf-8") as f:
        for line in f:
            line = line.rstrip("\n")
            if line.startswith("#OC2") or line.startswith("#OCU"):
                level = 2 if line.startswith("#OC2") else 1
                order = line.split(" ", 1)[1].split(",")
                continue
            if not line or line.startswith("#"):
                continue
            head, data = line.split(";")
            iso, L, y0, sL, s0 = head.split(",")
            vals = {}
            for code, cell in zip(order, data.split(",")):
                if not cell:
                    continue
                a, _, b = cell.partition("/")
                vals[code] = (float(a) if a else None, float(b) if b else None)
            out[iso] = {"L": int(L), "y0": int(y0) if y0 else None, "sL": sL, "s0": s0 or None, "level": level, "v": vals}
    return out
