const assert=require('node:assert/strict')
const {generate,Q,K,E,position,Wv,Out}=require('./model')
let count=0
function test(s){
 const {output,steps}=generate(s)
 assert.equal(output,Array.from(s).reverse().join(''))
 assert.equal(steps.at(-1).id,0)
 assert.equal(steps.length,Array.from(s).length+1)
 count++
}
for(const s of ['','Fwog','Numbermatics','🐸🤔','a b!','0'.repeat(32)])test(s)
for(let i=0;i<256;i++)test(Array.from({length:i%33},(_,j)=>String.fromCodePoint(128000+(i*7+j*13)%500)).join(''))
assert.throws(()=>generate('a'.repeat(33)))
console.log(count,'passed',generate('Fwog').output)
console.log([Q,K,E,position,Wv,Out].reduce((s,m)=>s+m.length*m[0].length,0),'parameters')
// Intervene on query weights. Swap the first two reads.
const a=129+33,b=a+1
// Recompile a variant from source so sparse indices are refreshed.
const vm=require('node:vm')
const variant=require('node:fs').readFileSync('model.js','utf8').replace('const query=', '[Q[162],Q[163]]=[Q[163],Q[162]]; const query=')
assert.equal(vm.runInNewContext(variant+"\ngenerate('Fwog').output"),'ogwF')
console.log('Weight intervention passed')
