import {spawn} from 'node:child_process'
import {mkdtempSync} from 'node:fs'
import assert from 'node:assert/strict'
const chrome=spawn(process.env.CHROME||'/opt/google/chrome/chrome',['--headless','--disable-gpu','--remote-debugging-pipe','--user-data-dir='+mkdtempSync('/tmp/ct-')],{stdio:['ignore','ignore','ignore','pipe','pipe']})
let id=0,buf=''
const pending=new Map()
chrome.stdio[4].on('data',d=>{
 buf+=d
 while(buf.includes('\0')){
 const pos=buf.indexOf('\0'),msg=JSON.parse(buf.slice(0,pos))
 buf=buf.slice(pos+1)
 pending.get(msg.id)?.(msg.result)
 }
})
function call(method,params={},sessionId){
 return new Promise(resolve=>{
 pending.set(++id,resolve)
 chrome.stdio[3].write(JSON.stringify({id,method,params,sessionId})+'\0')
 })
}
const timer=setTimeout(()=>chrome.kill(),12000)
try{
const {targetId}=await call('Target.createTarget',{url:new URL('docs/index.html',import.meta.url).href})
const {sessionId}=await call('Target.attachToTarget',{targetId,flatten:true})
await new Promise(r=>setTimeout(r,500))
await call('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true},sessionId)
const response=await call('Runtime.evaluate',{awaitPromise:true,returnByValue:true,expression:`(async()=>{
const insist=(ok,message)=>{if(!ok)throw Error(message)}
const navigate=async action=>{
 const changed=new Promise(resolve=>window.addEventListener('hashchange',resolve,{once:true}))
 action()
 await changed
}
insist(!$('house').hidden && $('demo').hidden && $('people').children.length===Object.keys(entries).length && rolls.length===15 && $('checked').textContent.includes(checked),'default register')
await navigate(()=>{ $('quickVote').value='2025190'; $('quickVote').dispatchEvent(new Event('change')) })
insist($('roll').textContent.includes('Yes 218') && $('roll').textContent.includes('No 214'),'totals')
$('surname').value='Ocasio Cortez'
$('state').value='NY'
$('party').value='D'
$('surname').oninput()
insist($('people').children.length===1 && $('people').firstChild.dataset.id==='O000172','search')
await navigate(()=>$('people').firstChild.click())
insist($('profile').querySelectorAll('.history').length===rolls.length && Array.from($('profile').querySelectorAll('.history a')).some(a=>a.href==='https://clerk.house.gov/Votes/2025190'),'history')
insist(document.documentElement.scrollWidth<=innerWidth,'mobile house width')
await navigate(()=>document.querySelector('nav a[href="#president"]').click())
insist(!$('president').hidden && $('house').hidden && $('candidates').children.length===presidential['2028'].rows.length,'president')
insist(document.documentElement.scrollWidth<=innerWidth,'mobile candidates width')
$('year').value='2024'
$('year').onchange()
$('candidateName').value='Kamala Harris'
$('candidateName').oninput()
insist($('candidates').children.length===1 && $('candidates').querySelector('a').href.includes('fec.gov/data/candidate/'),'official link')
$('affiliation').value='REP'
$('affiliation').onchange()
insist($('count').textContent.startsWith('0 of'),'party filter')
$('candidateName').value='Trump'
$('candidateName').oninput()
insist($('candidates').textContent.includes('Donald'),'name filter')
await navigate(()=>location.hash='demo')
insist($('house').hidden && !$('demo').hidden,'demo')
const check=async obj=>{
await $("file").onchange({target:{files:[new File([JSON.stringify(obj)],"demo.json")]}})
return $("result").textContent
}
const valid=await check(current)
const copy=structuredClone(current)
copy.events[2][4]+="x"
const invalid=await check(copy)
$("q").value="parks"
$("q").oninput()
$("list").firstChild.click()
$("change").value="new"
$("change").dispatchEvent(new Event("input"))
return [valid,invalid,current.id,drafts.get(current.id)]
})()`},sessionId)
console.log(response.exceptionDetails?.exception?.description||response.result)
assert.deepEqual(response.result.value,['CT-001 matches this edition.','Record differs from this edition.','CT-003','new'])
}finally{clearTimeout(timer);chrome.kill()}
