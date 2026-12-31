const q=require('./quill'),r=require('./reed'),assert=require('node:assert/strict')
const tags={}
q.words.forEach((w,i)=>tags[w]='XXXDDANVNPCREX'[q.E[i].indexOf(1)])
r.words.forEach((w,i)=>{
 const e=r.E[i]
 tags[w]=e.voice?'R':e.spec?'D':e.ref?'N':e.mod?'A':e.pred||e.modal?'V':e.boundary?'E':e.need?'P':e.open?'C':e.question?'Q':'B'
})
Object.assign(tags,{play:"V",dance:"V",dream:"N",light:"N",sound:"N"})
function test(m,off=false){
 let shapes={},ended=0,short=0,long=0,repeat=0
 for(const prompt of ['music','robot','ocean','space'])for(let n=1;n<=100;n++){
  const g=m.generate(prompt+(m===r?'.':''),Math.imul(n,2654435761),.78,45,off)
  const tokens=g.trace.map(({i,p})=>{
   assert(Math.abs(p.reduce((a,b)=>a+b)-1)<1e-8)
   assert(!['<unk>','<start>','<go>'].includes(m.words[i]))
   return m.words[i]
  })
  const k=tokens.findIndex(w=>/[.!?]/.test(w))
  if(k<0)continue
  ended++;if(k<3)short++;if(k>=9)long++
  const shape=tokens.slice(0,k).map(w=>tags[w]).join('')
  assert(tokens.slice(0,k).every(w=>tags[w]))
  shapes[shape]=(shapes[shape]||0)+1
  if(tokens.slice(1,k).some((w,i)=>tokens[i]===w))repeat++
 }
 console.log({ended,short,long,repeat,distinct:Object.keys(shapes).length,top:Object.entries(shapes).sort((a,b)=>b[1]-a[1]).slice(0,5)})
}
for(const m of [q,r])test(m)
console.log('Reed with both blocks bypassed');test(r,true)
for(const prompt of ['the frog','why','music','i think','fwog and cybop','zzzzz'])console.log(prompt,'→',r.generate(prompt).text)
assert.equal(r.generate('a '.repeat(80),1,.78,96).trace.length,96)
