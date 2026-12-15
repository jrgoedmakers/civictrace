"""Compile selected 2025 House Clerk XML snapshots to stdout."""
from pathlib import Path
from collections import Counter
import json, xml.etree.ElementTree as ET
from datetime import datetime

def parse(n):
    root = ET.parse(Path(__file__).parent / f'sources/{n:03}.xml')
    meta = root.find('vote-metadata')
    date = datetime.strptime(meta.findtext('action-date'),'%d-%b-%Y')
    if date.year != 2025 or int(meta.findtext('rollcall-num')) != n or meta.findtext('congress') != '119':
        raise ValueError(f'Wrong roll call {n}')
    members = {}
    counts = Counter()
    for entry in root.findall('vote-data/recorded-vote'):
        person = entry.find('legislator')
        uid = person.attrib['name-id']
        if not uid or uid in members:
            raise ValueError(f'Duplicate member {uid}')
        vote = entry.findtext('vote')
        counts[{'Aye':'yea','Yea':'yea','No':'nay','Nay':'nay','Present':'present','Not Voting':'not-voting'}[vote]] += 1
        members[uid] = [person.text,person.attrib['party'],person.attrib['state'],vote]
    for key in ['yea','nay','present','not-voting']:
        if counts[key] != int(meta.findtext(f'vote-totals/totals-by-vote/{key}-total')):
            raise ValueError(f'Incorrect {key} tally for {n}')
    return dict(n=n,date=date.isoformat(),bill=meta.findtext('legis-num'),title=meta.findtext('vote-desc'),
                question=meta.findtext('vote-question'),result=meta.findtext('vote-result'),members=members,
                counts=[counts[k] for k in ['yea','nay','present','not-voting']],
                source=f'https://clerk.house.gov/Votes/2025{n}',xml=f'https://clerk.house.gov/evs/2025/roll{n:03}.xml')

if __name__ == '__main__':
    print(json.dumps([parse(n) for n in (289,199,190,145,23)],separators=(',',':')))
