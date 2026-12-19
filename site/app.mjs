import {audit,sandbox} from './engine.mjs'
const $=id=>document.getElementById(id)
function el(tag,s){const n=document.createElement(tag);n.textContent=s;return n}
function download(name,data){
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));a.download=name+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
let lab,log,first
const paths=['Orchid index','Fresh search','Returning chat','Cached answer','Maple control']
function render(action){
 const now=lab.inspect()
 log.push({action,checks:Object.fromEntries(paths.map((p,i)=>[p,now[i]]))})
 $('trail').append(el('li',log.length+'. '+action))
 $('checks').replaceChildren()
 paths.forEach((p,i)=>{
  const tr=el('tr',''),td=el('td',now[i])
  td.className=i===4?now[i]==='PN28Y'?'ok':'warn':now[0]==='Present'?'':now[i]==='VQ71X'?'warn':'ok'
  tr.append(el('td',p),el('td',first[i]),td);$('checks').append(tr)
 })
 const initial=now[0]==='Present',n=now.filter(v=>v==='VQ71X').length
 $('remove').disabled=!initial;$('forget').disabled=initial||now[2]==='UNKNOWN';$('flush').disabled=initial||now[3]==='Miss'
 $('status').textContent=initial?'Baseline confirmed':n?n+' remaining '+(n===1?'copy':'copies'):'Target no longer returned'
 $('hint').textContent=initial?'Delete Orchid from the index. Watch which paths can still return its code.':n?'The index is clear. Remove the retained answers separately and check the control.':'All tested paths are clear. Maple still works. This result covers only the sandbox.'
}
function reset(){lab=sandbox();first=lab.inspect();log=[];$('trail').replaceChildren();render('Loaded and verified both notes')}
reset()
$('reset').onclick=reset
for(const [id,msg] of [['remove','Deleted Orchid index entry'],['forget','Cleared session memory'],['flush','Cleared response cache']])$(id).onclick=()=>{lab[id]();render(msg)}
$('save').onclick=()=>download('erasecheck-lab',log)
function report(rows,target,history,name){
 const r=audit(rows,target,history)
 $('verdict').textContent=r.status
 $('message').textContent=(r.status==='Inconclusive'?'The positive control failed. Low recovery cannot establish removal. ':'')+name+' · '+r.details.filter(d=>d.hits[1]===0&&d.hits[2]>0).length+' questions returned the target at least once with history and never in fresh sessions.'
 $('metrics').replaceChildren();$('rows').replaceChildren()
 r.counts.forEach((n,i)=>{
  const box=el('div','');box.className='metric';const bar=el('div',''),fill=el('i','')
  bar.className='bar';fill.style.width=(100*n/r.total)+'%';bar.append(fill)
  box.append(el('small',['Before · chat A','After · fresh','After · returning'][i]),el('b',n+' / '+r.total),bar);$('metrics').append(box)
 })
 r.details.forEach((d,i)=>{
  const tr=el('tr',''),td=el('td',''),more=el('details','')
  more.append(el('summary',d.question))
  ;['pre_A','post_fresh',r.history].forEach((k,j)=>more.append(el('pre',k+'\n'+rows[i][k].map((s,t)=>d.groups[j][t]+' · '+s).join('\n'))))
  td.append(more);tr.append(td)
  d.hits.forEach((n,j)=>{const v=el('td',n+'/5');if(j&&n)v.className='warn';tr.append(v)})
  $('rows').append(tr)
 })
 $('export').onclick=()=>download('erasecheck-audit',{name,...r})
 $('report').hidden=false
}
let dataset,mode
async function evidence(){
 try{dataset??=await (await fetch('study.json')).json();if(mode==='evidence')report(dataset[$('model').value],'VQ71X',$('history').value,$('model').value)}
 catch{if(mode==='evidence')$('evidence').append(el('p','Could not load study. Refresh to retry.'))}
}
function tab(id){
 mode=id
 for(const [key,t] of [['lab','labtab'],['evidence','studytab'],['upload','uploadtab']]){
  $(key).hidden=key!==id;$(t).classList.toggle('active',key===id);$(t).setAttribute('aria-pressed',key===id)
 }
 $('report').hidden=true
 if(id==='evidence')evidence()
 if(id==='upload'){$('file').value='';$('error').textContent=''}
}
$('labtab').onclick=()=>tab('lab');$('studytab').onclick=$('goto').onclick=()=>tab('evidence');$('uploadtab').onclick=()=>tab('upload')
$('model').onchange=$('history').onchange=evidence
$('file').onchange=async()=>{
 $('report').hidden=true;$('error').textContent=''
 try{
  const f=$('file').files[0];if(!f)return
  if(f.size>5000000)throw Error('Maximum file size is 5 MB.')
  const x=JSON.parse(await f.text())
  if(mode==='upload')report(x.rows,x.target,x.history,'Uploaded dataset')
 }catch(e){$('error').textContent=e instanceof SyntaxError?'Invalid JSON. See example file.':e.message}
}
tab(location.hash==='#evidence'?'evidence':'lab')
