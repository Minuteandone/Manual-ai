const fs=require('fs'),assert=require('node:assert/strict'),measure=require('./metrics')
const source=fs.readFileSync('../cortex02/Cortex.html','utf8')
const sets=[JSON.parse(source.split('const examples=')[1].split('\n')[0]),JSON.parse(source.split('examples.push(...')[1].split(')\n')[0]),require('./prompts.json')]
const m=require(process.argv[2]==='old'?'../cortex02/model':'./model')
const seed=+(process.argv[3]||2763)
console.log(process.argv[2],seed,'heat .8, 48 tokens')
for(const prompts of sets){
 const runs=prompts.map(([name,p])=>[name,p,...[true,false].map(on=>{
 const g=m.generate(p,seed,.8,48,on)
 assert.equal(g.trace.length,48);assert(g.trace.every(t=>Number.isFinite(t.prob)&&t.prob>0))
 return g.out.map(i=>m.words[i])
 })])
 for(const mode of [2,3])console.log(mode===2?'ON':'OFF',JSON.stringify(measure(runs.map(r=>r[mode]))))
 for(const [name,p,on,off] of runs){
 const fmt=a=>a.join(' ').replace(/ ([.,?!])/g,'$1')
 console.log(name+' | '+p+'\nON: '+fmt(on)+'\nOFF: '+fmt(off))
 }
}
