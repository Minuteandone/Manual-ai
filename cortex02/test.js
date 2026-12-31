const assert=require('node:assert/strict')
const c=require('./model'),r=require('../reed/reed')
assert.equal(c.words.length,40000)
for(const s of ['','abcdefghijklmnopqrstuvwxyz','🐸⚡','é é 🇺🇸','Numbermatics','FWOG\næ\0','<bos>','猫','abc123?!'])assert.equal(c.decode(c.encode(s)),s)
for(let i=0;i<200;i++){
 const s=Array.from({length:i%33},(_,j)=>String.fromCodePoint(0x10000+(i*523+j*787)%0xfffff)).join('')
 assert.equal(c.decode(c.encode(s)),s)
}
console.log('Codec passed 209 round trips. Lexical entries excluding BOS:',c.core-1)
function score(model,s,yes,no,recall=true){
 assert([yes,no].every(w=>model.words.includes(w)))
 if(model===r){
  const p=r.generate(s,1,1,1).trace[0].p
  return Math.sign(p[r.words.indexOf(yes)]-p[r.words.indexOf(no)])
 }
 const d=new c.Decoder(recall);let x=d.step(0)
 for(const i of c.promptIds(s))x=d.step(i)
 const a=c.logits(x)
 assert(a.every(Number.isFinite))
 return Math.sign(a[c.ids.get(yes)]-a[c.ids.get(no)])
}
function run(name,pairs){
 console.log(name,pairs.length)
 for(const [label,m,on] of [['Reed',r,true],['Cortex',c,true],['No recall',c,false]]){
 let win=0,tie=0
 for(const args of pairs){
  const s=score(m,...args,on);if(s>0)win++;if(!s)tie++
 }
 console.log(label,{win,tie,loss:pairs.length-win-tie})
 }
}
const agree=[]
for(const [a,b] of [['he','they'],['it','we'],['the whale','you'],['she','they']])for(const [v,w] of [['sings','sing'],['sees','see'],['flies','fly'],['knows','know']])agree.push([a,v,w],[b,w,v])
run('Agreement',agree)
run('Meaning (forced choices)',[
 ['a fish can','swim','fly'],['a bird can','fly','swim'],['the moon is','bright','loud'],['a guitar is','loud','deep'],['the ocean is','deep','loud'],['the robot is','broken','loud'],['the frog can','swim','shine'],['the star can','shine','dance'],['a song is','quiet','blue'],['the rocket can','fly','sing']
])
const assoc=[]
for(const k of ['frog','alien','robot','moon','whale','guitar','bird','cat']){
 for(const [a,b] of [['moon','rain'],['rain','moon']])assoc.push(['the '+k+' sees '+a+'. the monster hears '+b+'. the '+k+' sees',a,b])
}
run('Repeated cue with distractor',assoc)
run('Agreement across distractor',[
 ['the cat near you','sings','sing'],['the whale behind you','swims','swim'],['we near the ocean','swim','swims'],['they near the moon','fly','flies']
])
for(const m of [r,c]){
 let bangs=0,periods=0,rep=0,all=0
 for(const s of ['the frog','music','why','the cat is','fwog and cybop','i think'])for(let seed=1;seed<=6;seed++){
 const a=m.generate(s,Math.imul(seed,2654435761),.8,24).trace.map(x=>m.words[x.i])
 const seen=new Set()
 a.forEach((w,i)=>{bangs+=w==='!';periods+=w==='.';if(i>=3){let key=a.slice(i-3,i+1).join(' ');rep+=seen.has(key);seen.add(key);all++}})
 }
 console.log(m===c?'Cortex':'Reed',{bangs,periods,repeatedFourGrams:rep,all})
}
const boundary=c.generate('moon '.repeat(511),1,.8,2)
assert.equal(boundary.trace.length,1)
assert(Number.isFinite(boundary.trace[0].prob))
console.log('512 positions passed')
run('Additional probes after adjustment',[
 ['the bird above the tree beside you','flies','fly'],['she with you','knows','know'],['the robot beside you','sings','sing'],['they behind the house','see','sees'],['we under the sky','dance','dances'],['you near the robot','sing','sings']
])
run('Fresh agreement checks after weights frozen',[
 ['the cat with the birds','runs','run'],['the dogs beside the moon','see','sees'],
 ['the frogs under a tree','sing','sings'],['the alien above the stars','flies','fly'],
 ['they with the blue guitar','play','plays'],['the little bird behind the frogs','knows','know'],
 ['the robot in the room near the cats','dances','dance'],['the dogs behind the quiet monster','hear','hears']
])
run('New cue and new relation', ['cat','robot','guitar','tree'].flatMap(noun=>
 [['rain','music'],['music','rain']].map(([a,b])=>[noun+' likes '+a+'. she knows '+b+'. '+noun+' likes',a,b])))
