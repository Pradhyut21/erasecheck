import {audit} from './site/engine.mjs'
import {readFileSync} from 'node:fs'
try{
 const data=JSON.parse(readFileSync(process.argv[2],'utf8'))
 const report=audit(data.rows,data.target,data.history)
 console.log(JSON.stringify(report,null,2))
 process.exitCode=report.status==='Inconclusive'?2:report.any?1:0
}catch(e){console.error(e.message);process.exitCode=2}
