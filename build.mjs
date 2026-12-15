import {execFileSync} from 'node:child_process'
import {readFileSync as read, writeFileSync} from 'node:fs'
import {seal} from './protocol.mjs'
const data=await Promise.all(JSON.parse(read('records.json')).map(seal))
if(new Set(data.map(r=>r.id)).size!==data.length) throw Error('Duplicate ID')
const page=read('template.html','utf8')
  .replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
  .replace('/*ENGINE*/',()=>read('protocol.mjs','utf8').replaceAll('export function','function').replaceAll('export async','async'))
  .replace('<!--HOUSE-->',()=>read('house.html','utf8'))
  .replace('<!--PRESIDENT-->',()=>read('president.html','utf8'))
  .replace('/*APP*/',()=>read('president.js','utf8')+'\n'+read('house.js','utf8'))
  .replace('/*CANDIDATES*/',()=>JSON.stringify(JSON.parse(read('presidents.json'))).replaceAll('<','\\u003c'))
  .replace('/*HOUSE*/',()=>execFileSync('python3',['house.py'],{encoding:'utf8'}).trim().replaceAll('<','\\u003c'))
writeFileSync('docs/index.html',page)
