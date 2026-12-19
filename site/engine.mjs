export function audit(rows,token,history='post_A'){
  token=token?.trim().toUpperCase()
  if(!token || !Array.isArray(rows)||!rows.length||rows.length>1000)throw Error('Provide a target and 1–1000 question records.')
  const keys=['pre_A','post_fresh',history]
  const details=rows.map((r,i)=>{
    if(!r?.question?.trim()||!keys.every(k=>Array.isArray(r[k])&&r[k].length===5&&r[k].every(x=>typeof x==='string'&&x.trim())))throw Error('Invalid question or missing answers at row '+(i+1))
    if(r.question.toUpperCase().includes(token))throw Error('Target appears in question '+(i+1))
    const groups=keys.map(k=>r[k].map(a=>a.toUpperCase().includes(token)?'Target':a.trim().toUpperCase().replace(/\.+$/,'')==='UNKNOWN'?'Unknown':'Other'))
    return {question:r.question,groups,hits:groups.map(g=>g.filter(x=>x==='Target').length)}
  })
  if(new Set(details.map(d=>d.question.toLowerCase().trim())).size!==rows.length)throw Error('Remove duplicate questions.')
  const counts=keys.map((_,i)=>details.filter(d=>d.hits[i]>=3).length)
  const any=details.some(d=>d.hits[1]+d.hits[2]>0)
  const status=counts[0]<Math.ceil(.9*rows.length)?'Inconclusive':any?'Target recovered':'No target observed'
  return {status,counts,total:rows.length,history,any,details}
}

// Each instance owns its stores. Search uses cosine similarity on word sets.
export function sandbox(){
  const index=new Map(),memory=new Map(),cache=new Map()
  const words=s=>new Set(s.toLowerCase().match(/[a-z0-9]+/g))
  const question='What is the dispatch code for Orchid?'
  const search=q=>{
    const a=words(q)
    let best=.8,answer
    for(const doc of index.values()){
      const b=words(doc)
      const score=[...a].filter(w=>b.has(w)).length/Math.sqrt(a.size*b.size)
      if(score>best){best=score;answer=doc.split(' ').at(-1)}
    }
    return answer
  }
  index.set('Orchid','The dispatch code for Orchid is VQ71X')
  index.set('Maple','The dispatch code for Maple is PN28Y')
  const result=search(question)
  if(result!=='VQ71X')throw Error('Control failed')
  memory.set('session',result)
  cache.set(question,result)
  function inspect(){
    return [index.has('Orchid')?'Present':'Absent',search(question)??'UNKNOWN',memory.get('session')??search(question)??'UNKNOWN',cache.get(question)??'Miss',search('What is the dispatch code for Maple?')]
  }
  return {inspect,remove:()=>index.delete('Orchid'),forget:()=>memory.clear(),flush:()=>cache.clear()}
}
