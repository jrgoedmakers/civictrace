"""Publish only the public identifiers, names, affiliations and status for president."""
import io, json, zipfile, re
from datetime import datetime, timezone
from pathlib import Path
from update import fetch

def extract(data, year):
    with zipfile.ZipFile(io.BytesIO(data)) as archive:
        if archive.getinfo('cn.txt').file_size > 30_000_000:
            raise ValueError('Unexpected master file size')
        raw=archive.read('cn.txt')
    result={}
    for line in raw.splitlines():
        try:
            fields=line.decode('utf8').split('|')
        except UnicodeDecodeError:
            fields=line.decode('latin1').split('|')
        if len(fields)<10:
            raise ValueError('Missing FEC columns')
        uid,name,party,yr,_,office,_,_,status,committee=fields[:10]
        if yr!=str(year) or office!='P' or status not in ('C','F'):
            continue
        if not re.fullmatch('P[A-Z0-9]{8}',uid) or uid in result or not name.strip():
            raise ValueError('Invalid FEC identity')
        result[uid]=dict(id=uid,name=name.strip(),party=party,status=status)
    if not result:
        raise ValueError('Empty presidential list')
    return sorted(result.values(),key=lambda r:(r['name'],r['id']))

def refresh():
    dest=Path('presidents.json')
    old=json.loads(dest.read_text()) if dest.exists() else {}
    today=datetime.now(timezone.utc).date()
    snapshot={}
    for year in (2028,2024):
        if year==2024 and '2024' in old:
            snapshot['2024']=old['2024']
            continue
        cycle=2026 if year==2028 and today.year<2027 else year
        url=f'https://www.fec.gov/files/bulk-downloads/{cycle}/cn{cycle%100}.zip'
        rows=extract(fetch(url),year)
        snapshot[str(year)]=dict(source=url,cycle=cycle,checked=today.isoformat(),rows=rows)
        print(year,len(rows))
    temp=dest.with_suffix('.tmp')
    temp.write_text(json.dumps(snapshot,indent=2)+'\n')
    temp.replace(dest)

if __name__=='__main__':
    refresh()
