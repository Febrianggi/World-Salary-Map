"""Recreate the compact inputs from public downloads. Usage: python scripts/import_evidence.py CACHE [--download]."""
import csv
import hashlib
import io
import json
import sys
import urllib.request
import xml.etree.ElementTree as ET
import zipfile
from collections import defaultdict
from pathlib import Path

RAW = Path(__file__).resolve().parents[1] / 'data/raw'
ILO = 'https://rplumber.ilo.org/data/indicator/?id='
WB = 'https://api.worldbank.org/v2/country/all/indicator/'
TASKS = 'https://raw.githubusercontent.com/pgmyrek/2025_GenAI_scores_ISCO08/main/Final_Scores_ISCO08_Gmyrek_et_al_2025.xlsx'
CA = 'https://www150.statcan.gc.ca/n1/tbl/csv/'
urls = {'monthly.json':'https://ec.europa.eu/eurostat/api/dissemination/statistics/1.0/data/earn_ses22_21?lang=en&sex=T&age=TOTAL&unit=EUR',
        'tasks.xlsx': TASKS, 'ca.zip': CA+'33101006-eng.zip', 'can24.zip': CA+'33100826-eng.zip'}
for indicator in ['EAR_EMTA_SEX_OCU_CUR_NB_A', 'EMP_TEMP_SEX_OC2_NB_A', 'EMP_TEMP_SEX_OCU_NB_A', 'EAR_INEE_CUR_NB_A']:
    urls[indicator+'.csv'] = ILO+indicator
for name, indicator in [('cpi','FP.CPI.TOTL'), ('gdp','NY.GDP.PCAP.PP.KD'), ('unemp','SL.UEM.TOTL.ZS')]:
    urls[name+'.json'] = WB+indicator+'?date=2009:2025&format=json&per_page=6000'


def save(name, header, rows):
    with (RAW/name).open('w', encoding='utf-8', newline='') as f:
        w = csv.writer(f, lineterminator='\n')
        w.writerow(header.split())
        w.writerows(rows)


def tasks(file):
    with zipfile.ZipFile(file) as z:
        strings = [''.join(x.itertext()) for x in ET.fromstring(z.read('xl/sharedStrings.xml'))]
        table = ET.fromstring(z.read('xl/worksheets/sheet1.xml')).find('{*}sheetData')
        for i, row in enumerate(table):
            cells = {}
            for c in row:
                v = c.findtext('{*}v')
                if v:
                    cells[c.get('r')[0]] = strings[int(v)] if c.get('t') == 's' else v
            if i == 0:
                assert cells['N'] == 'score_2025' and cells['Q'] == 'mean_score_2025'
                continue
            yield [cells[k] for k in 'CDEF'] + [round(float(cells[k]), 4) for k in 'NQS'] + [cells['T']]


def survey(folder):
    for filename in ['can24.zip', 'ca.zip']:
        with zipfile.ZipFile(folder/filename) as z:
            rows = csv.reader(io.StringIO(z.read(z.namelist()[0]).decode('utf-8-sig')))
            next(rows)
            for r in rows:
                if r[1] == 'Canada' and r[3].endswith('all industries'):
                    yield [r[i] for i in [0, 4, 9, 11, 12]]


def panel(folder, indicator, prefix, groups):
    # Keep a separate series per source. Drop unreliable, break and suppressed observations.
    series = defaultdict(dict)
    with (folder/(indicator+'.csv')).open(encoding='utf-8-sig') as f:
        for r in csv.DictReader(f):
            if r.get('sex') != 'SEX_T' or not r['classif1'].startswith(prefix) or r['obs_status'] or not r['obs_value']:
                continue
            if r.get('classif2', 'CUR_TYPE_LCU') != 'CUR_TYPE_LCU':
                continue
            g = r['classif1'][len(prefix):]
            if g not in groups or not 2009 <= int(r['time']) <= 2025:
                continue
            if r['ref_area'].startswith('X'):
                continue  # ILO regional aggregates; the models use countries only
            key = r['ref_area'], r['source'], r['time']
            if g in series[key]:
                raise ValueError((key, g))
            series[key][g] = r['obs_value']
    for key, values in sorted(series.items()):
        if values.get('TOTAL'):
            yield [*key, *(values.get(g, '') for g in groups)]


def euro(folder):
    raw = json.loads((folder/'monthly.json').read_text(encoding='utf8'))
    meta = json.loads((RAW/'countries_meta.json').read_text(encoding='utf8'))
    lookup = {v['a2']:k for k,v in meta.items()}
    lookup.update(EL='GRC', UK='GBR')
    dims = raw['dimension']
    for geo in dims['geo']['category']['index']:
        if geo not in lookup:
            continue
        for g in ['TOTAL']+['OC'+str(i) for i in range(1,10)]:
            query = dict(freq='A',sex='T',indic_se='ERN',age='TOTAL',unit='EUR',geo=geo,
                         time='2022',sizeclas='GE10',isco08=g)
            pos = 0
            for k, size in zip(raw['id'], raw['size']):
                pos = pos*size + dims[k]['category']['index'][query[k]]
            val = raw['value'].get(str(pos))
            if val:
                yield [lookup[geo],g.removeprefix('OC'),val,raw.get('status',{}).get(str(pos),'')]


def create(folder):
    save('eurostat_monthly_2022.csv', 'iso3 group gross_eur flag', euro(folder))
    save('genai_tasks.csv', 'isco08 title task_id task score_2025 mean_2025 sd_2025 gradient', tasks(folder/'tasks.xlsx'))
    save('canada_ai.csv', 'year question vector percent quality', survey(folder))
    macro = defaultdict(dict)
    for k in ['cpi', 'gdp', 'unemp']:
        data = json.loads((folder/(k+'.json')).read_text(encoding='utf8'))
        assert data[0]['pages'] == 1
        for r in data[1]:
            if r['countryiso3code'] and r['value'] is not None:
                macro[r['countryiso3code'], r['date']][k] = round(r['value'], 6)
    save('macro.csv', 'iso3 year cpi_2010 gdp_ppp_constant_per_capita unemployment_pct',
         ([*key, *(v.get(k, '') for k in ['cpi', 'gdp', 'unemp'])] for key,v in sorted(macro.items())))
    major = ['TOTAL']+list('123456789')
    minor = ['TOTAL']+[str(i) for i in range(11,97)]
    for name, indicator, prefix, groups in [
        ('employment', 'EMP_TEMP_SEX_OC2_NB_A', 'OC2_ISCO08_', minor),
        ('major_employment', 'EMP_TEMP_SEX_OCU_NB_A', 'OCU_ISCO08_', major),
        ('monthly_pay', 'EAR_EMTA_SEX_OCU_CUR_NB_A', 'OCU_ISCO08_', major)]:
        rows = list(panel(folder, indicator, prefix, groups))
        keep = [i for i in range(len(rows[0])) if any(row[i] for row in rows)]
        header = ['iso3', 'source', 'year'] + groups
        save(name+'_panel.csv', ' '.join(header[i] for i in keep), ([r[i] for i in keep] for r in rows))
    with (folder/'EAR_INEE_CUR_NB_A.csv').open(encoding='utf-8-sig') as f:
        mw = {(r['ref_area'], r['time']): r for r in csv.DictReader(f) if r['classif1']=='CUR_TYPE_LCU'}
    with (RAW/'ilo_minwage.csv').open(encoding='utf-8-sig') as f:
        save('minimum_wage_notes.csv','iso3 year source note_indicator note_source',
             ([*key, rec['source'], rec['note_indicator'], rec['note_source']]
              for r in csv.DictReader(f) if not r['iso3'].startswith('#')
              for key in [(r['iso3'], r['year'])] if (rec := mw.get(key))))
    manifest = {k: dict(url=v, sha256=hashlib.sha256((folder/k).read_bytes()).hexdigest()) for k,v in urls.items()}
    (RAW/'evidence_sources.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf8')


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    if '--download' in sys.argv:
        folder.mkdir(parents=True,exist_ok=True)
        for filename, url in urls.items():
            urllib.request.urlretrieve(url, folder/filename)
    create(folder)
