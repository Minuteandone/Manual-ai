const fs=require('fs'),assert=require('node:assert/strict')
const prompts=JSON.parse(fs.readFileSync('../cortex/Cortex.html','utf8').split('const examples=')[1].split('\n')[0])
const m=require(process.argv[2]==='old'?'../cortex/model':'./model')
const seed=+(process.argv[3]||2763)
const runs=prompts.map(([name,p])=>[name,p,...[true,false].map(on=>{
 const g=m.generate(p,seed,.8,48,on)
 assert.equal(g.trace.length,48);assert(g.trace.every(t=>Number.isFinite(t.prob)&&t.prob>0))
 return g.out.map(i=>m.words[i])
})])
for(let mode of [2,3]){
 const sets=runs.map(r=>r[mode])
 const peaks=Array.from({length:48},(_,i)=>{
 const counts={}
 for(const a of sets)counts[a[i]]=(counts[a[i]]||0)+1
 const [word,count]=Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]
 return {position:i+1,word,count}
 })
 let same=0,total=0,rep=0
 for(let i=0;i<24;i++){
 const grams=sets[i].slice(3).map((_,k)=>sets[i].slice(k,k+4).join(' '))
 rep+=grams.length-new Set(grams).size
 for(let j=0;j<i;j++)for(let k=0;k<48;k++){same+=sets[i][k]===sets[j][k];total++}
 }
 console.log(mode===2?'ON':'OFF',{same,total,pct:(same*100/total).toFixed(2),rep,at21:peaks[20],peak:peaks.sort((a,b)=>b.count-a.count)[0]})
}
for(const [name,p,on,off] of runs){
 const fmt=a=>a.join(' ').replace(/ ([.,?!])/g,'$1')
 console.log(name+' | '+p+'\nON: '+fmt(on)+'\nOFF: '+fmt(off))
}
