"""Rebuild the comparison snapshot with Python 3. Labor is separately versioned."""
import csv
import datetime
import io
import json
from pathlib import Path
import subprocess
import xml.etree.ElementTree as ET
import zipfile


def fetch(url):
    return subprocess.check_output(['curl', '-fsSL', '--retry', '2', '--max-time', '60', url])


def bea(url, prefix):
    z = zipfile.ZipFile(io.BytesIO(fetch(url)))
    path = next(n for n in z.namelist() if n.startswith(prefix))
    with z.open(path) as data:
        return {(r['GeoFIPS'][:2], int(r['LineCode'])): r
                for r in csv.DictReader(io.TextIOWrapper(data, encoding='latin1'), skipinitialspace=True)
                if r.get('LineCode')}


def schools(url):
    z = zipfile.ZipFile(io.BytesIO(fetch(url)))
    strings = [''.join(i.itertext()) for i in ET.fromstring(z.read('xl/sharedStrings.xml'))]
    result = {}
    for row in ET.fromstring(z.read('xl/worksheets/sheet9.xml')).findall('.//{*}row'):
        cells = {}
        for cell in row.findall('{*}c'):
            value = cell.findtext('{*}v')
            cells[cell.get('r')[0]] = strings[int(value)] if cell.get('t') == 's' else value
        if cells.get('A') and all(cells.get(k) for k in 'CFI'):
            result[cells['A'].strip().rstrip('.')] = [round(float(cells[k])) for k in 'CFI']
    return result


acs = 'https://api.censusreporter.org/1.0/data/show/acs2024_1yr?table_ids=B{}&geo_ids=040%7C01000US,01000US'
price = 'https://apps.bea.gov/regional/zip/SARPP.zip'
spending = 'https://apps.bea.gov/regional/zip/SAPCE.zip'
edu = 'https://www2.census.gov/programs-surveys/school-finances/tables/2024/secondary-education-finance/elsec24_sumtables.xlsx'
tables = {i: json.loads(fetch(acs.format(i)))['data'] for i in [19013,25064,25071,25077,25103,25003,15003]}
prices = bea(price, 'SARPP_STATE')
pce = bea(spending, 'SAPCE2__ALL')
school = schools(edu)
places = {}
codes = {'US': ('00', 'United States')}
for line in fetch('https://www2.census.gov/geo/docs/reference/state.txt').decode().splitlines()[1:]:
    fips, code, name, _ = line.split('|')
    if int(fips) <= 56:
        codes[code] = fips, name
for code, (fips, name) in codes.items():
    geo = '01000US' if code == 'US' else '04000US' + fips

    def value(i, col=1, field='estimate'):
        table = 'B' + str(i)
        return tables[i][geo][table][field][table + str(col).zfill(3)]

    record = {'name': name, 'prices': float(prices[fips, 1]['2025'])}
    for key, i in zip(['income','rent','burden','home','tax'], tables):
        record[key] = value(i)
        record[key+'Error'] = value(i, field='error')
    record['owners'] = 100*value(25003,2)/value(25003)
    record['degree'] = 100*sum(value(15003,j) for j in range(22,26))/value(15003)
    record['school'], record['instruction'], record['support'] = school[name]
    for key, line in zip(['total','food','housing','health','transit','fuel','clothing','recreation'],[1,9,15,16,17,11,10,18]):
        row = pce[fips, line]
        record[key] = int(row['2025'])
        record[key+'Prior'] = int(row['2024'])
    assert all(v is not None and v >= 0 for k,v in record.items() if k != 'name'), code
    places[code] = record
assert len(places) == 52
snapshot = dict(retrieved=str(datetime.date.today()), sources=dict(acs=acs,price=price,spending=spending,edu=edu),places=places)
Path('data/comparison.json').write_text(json.dumps(snapshot,indent=2)+'\n')
