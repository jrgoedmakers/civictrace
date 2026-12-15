const {votes:rolls,checked}=/*HOUSE*/
$('checked').textContent='Last checked '+checked+' UTC'
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
const entries=Object.assign({},...rolls.slice().reverse().map(v=>v.members))
const label=v=>esc(v.bill)+' · '+esc(v.date)+' · #'+v.n
for(const st of [...new Set(Object.values(entries).map(p=>p[2]))].sort()) $('state').add(new Option(st,st))
let selected=rolls[0]
function showPeople(){
 const query=normalize($('surname').value)
 const people=Object.entries(entries).filter(([id,p])=>{
  const [name,party,state]=selected.members[id]||p
  return (normalize(name).includes(query)||normalize(id).includes(query)) &&
   (!$('state').value||$('state').value===state) && (!$('party').value||$('party').value===party)
 }).sort(([a],[b])=>entries[a][0].localeCompare(entries[b][0],'en'))
 $('found').textContent=people.length+' of '+Object.keys(entries).length+' members across '+rolls.length+' votes · Select a name for their history.'
 $('people').innerHTML=people.map(([id,p])=>{
  const [name,party,state,vote='No entry']=selected.members[id]||p
  return `<button class="member" data-id="${esc(id)}"><b>${esc(name)}</b><span>${esc(party)} · ${esc(state)}</span><span>${esc(vote)}</span></button>`
 }).join('')||'No matches. Try a surname or clear the filters.'
 $('people').scrollTop=0
}
function showProfile(id){
 $('profile').hidden=!entries[id]||!Object.hasOwn(entries,id)
 if($('profile').hidden)return
 $('profile').innerHTML=`<div class="row"><strong>${esc(entries[id][0])}</strong><a href="#house-${selected.key}">Close history</a></div>
 <a href="https://bioguide.congress.gov/search/bio/${encodeURIComponent(id)}">Congressional biography · ${esc(id)}</a>
 ${rolls.map(v=>{
 const p=v.members[id]
 return `<div class="history"><div class="row"><a href="${v.source}">${label(v)}</a><b>${p?esc(p[3])+' · '+esc(p[1])+'-'+esc(p[2]):'No entry'}</b></div>${esc(v.title)}<br>${esc(v.question)}</div>`
 }).join('')}`
 $('profile').focus()
}
function route(){
 const [,number,id]=location.hash.match(/^#house-(\d+)(?:-([A-Z]\d{6}))?$/)||[]
 const demo=/^#(demo|CT-\d+)$/.test(location.hash)
 $('house').hidden=demo
 $('demo').hidden=!demo
 $('headline').textContent=demo?'What happened to the promise?':'How did the House vote?'
 $('intro').textContent=demo?'Fictional demo · Lindeveen, Netherlands':'Explore recent U.S. House roll calls and compare individual voting records.'
 if(demo){
  current=records.find(r=>r.id===location.hash.slice(1))||current
  render()
  return
 }
 selected=rolls.find(v=>v.key===number||v.key==='2025'+number)||rolls[0]
 const v=selected
 $('choices').innerHTML=rolls.map(x=>`<button aria-pressed="${v===x}" data-roll="${x.key}"><small>${label(x)}</small><b>${esc(x.title)}</b>${esc(x.question)}</button>`).join('')
 $('roll').innerHTML=`<section class="box"><div class="row"><small>${label(v)}</small><span class="tag">${esc(v.result)}</span></div>
 <h2>${esc(v.title)}</h2>${esc(v.question)}
 <div class="stack" aria-hidden="true">${v.counts.map(n=>`<span style="flex:${n}"></span>`).join('')}</div>
 <div class="row">${['Yes','No','Present','Not voting'].map((s,i)=>`<b>${s} ${v.counts[i]}</b>`).join('')}</div>
 <p><a href="${v.source}">House Clerk · Roll call ${v.n}</a> &nbsp; <a href="${v.xml}">Original XML</a></p></section>`
 showPeople()
 showProfile(id)
}
$('choices').onclick=e=>{
 const b=e.target.closest('button')
 if(b)location.hash='house-'+b.dataset.roll
}
$('people').onclick=e=>{
 const b=e.target.closest('button')
 if(b)location.hash='house-'+selected.key+'-'+b.dataset.id
}
for(const key of ['surname','state','party'])$(key).oninput=()=>{
 if(!$('profile').hidden)history.replaceState(null,'','#house-'+selected.key)
 $('profile').hidden=true
 showPeople()
}
$('allData').onclick=()=>download('US-House-'+checked,rolls)
window.onhashchange=route
route()
