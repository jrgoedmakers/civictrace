"""Refresh a rolling window from the House Clerk. Write only after full validation."""
import re, json, subprocess, time
from datetime import datetime, timezone
from pathlib import Path
from house import parse

def fetch(url):
    return subprocess.check_output(['curl','-fsSL','--retry','3','--max-time','35',
                                    '--max-filesize','3000000',url])

def discover(html):
    keys = sorted(set((int(y),int(n)) for y,n in re.findall(
        r'href="/Votes/(20\d\d)([1-9]\d{0,3})[?"]',html)),reverse=True)
    if not keys:
        raise ValueError('No roll calls on Clerk index')
    return keys[:10]

def refresh():
    dest=Path('recent.json')
    old=json.loads(dest.read_text())['votes'] if dest.exists() else []
    keys=discover(fetch('https://clerk.house.gov/Votes/MemberVotes').decode())
    prior=[(int(v['date'][:4]),v['n']) for v in old]
    if prior and keys[0]<max(prior):
        raise ValueError('Stale Clerk index')
    # Preserve December records during a new session until ten votes are listed.
    keys=sorted(set(keys+prior),reverse=True)[:10]
    if len(keys)!=10 or any(a==b and n!=m+1 for (a,n),(b,m) in zip(keys,keys[1:])):
        raise ValueError('Incomplete Clerk index')
    votes=[]
    for year,n in keys:
        time.sleep(.25)
        raw=fetch(f'https://clerk.house.gov/evs/{year}/roll{n:03}.xml')
        votes.append(parse(n,year,raw))
    feed=dict(checked=datetime.now(timezone.utc).date().isoformat(),votes=votes)
    tmp=dest.with_suffix('.tmp')
    tmp.write_text(json.dumps(feed,indent=1)+'\n')
    tmp.replace(dest)
    print('Validated', len(votes), 'roll calls through', votes[0]['source'])

if __name__=='__main__':
    refresh()
