import {readFileSync as read, writeFileSync} from 'node:fs'
import {seal} from './protocol.mjs'
const data=await Promise.all(JSON.parse(read('records.json')).map(seal))
if(new Set(data.map(r=>r.id)).size!==data.length) throw Error('Duplicate ID')
writeFileSync('docs/index.html',read('template.html','utf8')
  .replace('/*DATA*/',()=>JSON.stringify(data).replaceAll('<','\\u003c'))
  .replace('/*ENGINE*/',()=>read('protocol.mjs','utf8').replaceAll('export function','function').replaceAll('export async','async')))
