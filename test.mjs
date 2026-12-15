import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {seal,metrics} from './protocol.mjs'
const data=JSON.parse(readFileSync('records.json'))
const [a,b,c]=await Promise.all(data.map(seal))
assert.deepEqual(metrics(a),{pledge:500,target:400,actual:360,status:'Below promise'})
assert.equal(metrics(b).status,'Promise met')
assert.equal(metrics(c).actual,undefined)
const edited=structuredClone(a)
edited.events[2][4]+=' altered'
const changed=await seal(edited)
assert.equal(changed.hashes[1],a.hashes[1])
assert.notEqual(changed.head,a.head)
edited.events.reverse()
await assert.rejects(seal(edited))
await assert.rejects(seal({...a,events:[a.events[0],a.events.at(-1)]}))
assert.ok(readFileSync('docs/index.html','utf8').includes(a.head))
console.log('Protocol and fixture checks passed')
