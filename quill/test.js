const {generate,words,E,R,W}=require('./model')
const assert=require('node:assert/strict')
let unique=new Set(),ended=0,total=0,matched=0,leaks=0
for(const [j,x] of ['music','ocean','space','robot','space ocean','qwerty',''].entries()){
 for(let n=1;n<=200;n++){
 const r=generate(x,Math.imul(n,2654435761))
 unique.add(r.text);total++
 if(words[r.trace.at(-1).i]==='<end>')ended++
 if(j<4&&r.trace.some(({i})=>E[i][R+j+1]))matched++
 if(r.text.includes('<'))leaks++
 for(const {p} of r.trace)assert(Math.abs(p.reduce((a,b)=>a+b)-1)<1e-8)
 }
 console.log(x,generate(x,12345).text)
}
console.log({total,unique:unique.size,ended,matched,outOf:800,leaks})
assert.equal(generate('zzyy').text,generate('qwerty').text)
for(const row of W)row.fill(0,R,R+5)
assert.equal(generate('music').text,generate('space').text)
console.log('Disabling topic weights removed prompt effect for music vs space at seed 2763.')
