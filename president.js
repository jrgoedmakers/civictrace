const presidential=/*CANDIDATES*/
const parties={REP:'Republican',DEM:'Democratic',LIB:'Libertarian',IND:'Independent',GRE:'Green',UN:'Unaffiliated',OTH:'Other',UNK:'Unknown',NNE:'None',W:'Write-in',NPA:'No party affiliation',SOC:'Socialist Party USA',SEP:'Socialist Equality',NON:'Non-party'}
const partyName=code=>parties[code]||('FEC code '+code)
function readableName(raw){
 const [last,...first]=raw.split(',')
 return [...first,last].join(' ').trim().toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()).replace(/\b(Ii|Iii|Iv)\b/g,s=>s.toUpperCase())
}
function showCandidates(){
 const year=$('year').value
 const {rows,cycle,checked,source}=presidential[year]
 const search=normalize($('candidateName').value)
 const party=$('affiliation').value
 const results=rows.filter(r=>(!party||r.party===party)&&[r.name,readableName(r.name),r.id].some(s=>normalize(s).includes(search)))
 $('count').textContent=results.length+' of '+rows.length+' candidates'
 $('scope').textContent='These are '+year+' presidential candidates in the Federal Election Commission’s '+cycle+' file. This list doesn’t tell you who is still running or who appears on your ballot.'
 $('asof').textContent=(year==='2024'?'Archive saved ':'Last checked ')+checked
 $('fecFile').href=source
 $('candidates').innerHTML=results.map(r=>`<article class="box"><b>${esc(readableName(r.name))}</b><span>${esc(partyName(r.party))}</span><a href="https://www.fec.gov/data/candidate/${r.id}/?cycle=${cycle}" aria-label="View ${esc(readableName(r.name)).replaceAll('"','&quot;')} on the FEC website">View official record ↗</a></article>`).join('')||'<p>No matches. Check the spelling or choose all parties.</p>'
}
function changeYear(){
 const codes=[...new Set(presidential[$('year').value].rows.map(r=>r.party))]
 $('affiliation').replaceChildren(new Option('All parties',''),...codes.sort((a,b)=>partyName(a).localeCompare(partyName(b))).map(c=>new Option(partyName(c),c)))
 $('candidateName').value=''
 showCandidates()
}
$('year').onchange=changeYear
$('candidateName').oninput=$('affiliation').onchange=showCandidates
