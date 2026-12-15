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
const response=await call('Runtime.evaluate',{awaitPromise:true,returnByValue:true,expression:`(async()=>{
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
console.log(response.result)
assert.deepEqual(response.result.value,['CT-001 matches this edition.','Record differs from this edition.','CT-003','new'])
}finally{clearTimeout(timer);chrome.kill()}
