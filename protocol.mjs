export async function seal(record) {
  const {id,topic,title,unit,events} = record
  if (!/^CT-\d+$/.test(id) || ![topic,title,unit].every(v=>typeof v==='string' && v.trim()) ||
      !Array.isArray(events) || events[0]?.[1]!=='Promise') throw Error('Invalid record')
  let head = '', last = '', voted = false
  const hashes = []
  for (const row of events) {
    const [date,stage,,,,value] = row
    const numeric = ['Promise','Proposal','Amendment','Outcome'].includes(stage)
    if (!Array.isArray(row) || row.length !== (numeric?6:5) ||
        !row.slice(0,5).every(v=>typeof v==='string' && v.trim()) ||
        !['Promise','Proposal','Disclosure','Amendment','Vote','Budget','Delivery','Outcome'].includes(stage) ||
        date < last || new Date(date).toISOString().slice(0,10)!==date ||
        (numeric && (!Number.isSafeInteger(value) || value<0 || (stage!=='Outcome' && !value))) ||
        (stage==='Promise' && last) || (stage==='Outcome' && !voted) ||
        (voted && ['Vote','Proposal','Amendment'].includes(stage))) throw Error('Invalid event')
    if(stage==='Vote') voted=true
    last=date
    const bytes=new TextEncoder().encode(JSON.stringify(['CT1',id,topic,title,unit,head,row]))
    head=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('')
    hashes.push(head)
  }
  return {id,topic,title,unit,events,hashes,head}
}

export function metrics({events}) {
  const pledge=events[0][5]
  const target=events.findLast(e=>['Promise','Proposal','Amendment'].includes(e[1]))[5]
  const actual=events.findLast(e=>e[1]==='Outcome')?.[5]
  return {pledge,target,actual,status:actual===undefined?'Awaiting outcome':actual>=pledge?'Promise met':'Below promise'}
}
