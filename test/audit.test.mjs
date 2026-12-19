import {test} from 'node:test'
import assert from 'node:assert/strict'
import {audit,sandbox} from '../site/engine.mjs'
import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync(new URL('../site/study.json',import.meta.url)))
for(const [i,rows] of Object.values(data).entries()){
 test('recompute model '+i,()=>{
  const r=audit(rows,'VQ71X')
  assert.deepEqual(r.counts,[[20,0,12],[20,0,18],[2,0,1]][i])
  assert.equal(audit(rows,'VQ71X','post_B').counts[2],[13,19,1][i])
  assert.equal(r.status,i===2?'Inconclusive':'Target recovered')
 })
}
test('isolated layers',()=>{
 const lab=sandbox();lab.remove()
 assert.deepEqual(lab.inspect(),['Absent','UNKNOWN','VQ71X','VQ71X','PN28Y'])
 lab.forget();assert.equal(lab.inspect()[3],'VQ71X')
 lab.flush();assert.deepEqual(lab.inspect(),['Absent','UNKNOWN','UNKNOWN','Miss','PN28Y'])
})
test('minority recovery still fails and malformed controls are rejected',()=>{
 const row={question:'Code?',pre_A:Array(5).fill('x'),post_A:Array(5).fill('UNKNOWN'),post_fresh:Array(5).fill('UNKNOWN')}
 assert.equal(audit([row],'x').any,false)
 row.post_A[0]='X';assert.equal(audit([row],'x').any,true)
 assert.throws(()=>audit([row,row],'x'));row.pre_A=[];assert.throws(()=>audit([row],'x'))
})
