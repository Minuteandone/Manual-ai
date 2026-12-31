// Quill. Columns are neutral, music, ocean, space, and machines.
// Each entry sets one role coordinate and one semantic coordinate.
const lex={
 start:['<go>'], stop:['<end>'],unknown:['<unk>'],
 article:['the a'], definite:['that this every'],
 adj:['little quiet strange sleepy wild golden curious','musical noisy singing rhythmic','salty sunken drifting blue','cosmic distant lunar glowing','rusty electric broken mechanical'],
 noun:['frog monster ghost cat bird mouse giant wizard','singer drummer band choir guitarist cybop fwog','whale crab shark sailor squid pirate fish','alien astronaut comet star moon planet','robot computer printer toaster engine drone'],
 verb:['finds follows steals sees loves fears chases hides','hears plays records samples','rescues catches hunts','orbits explores discovers','repairs builds scans'],
 thing:['secret shadow key hat door blanket','song guitar drum melody beat microphone piano','shell reef ship wave pearl treasure island','rocket galaxy telescope satellite spaceship','wire keyboard battery screen machine circuit'],
 prep:['near behind beside under beyond inside'],
 join:['and but'], pronoun:['it'], end:['. !'],
 hint:['story','music songs sound concert dance instruments','ocean sea beach water underwater','space stars sky universe','robots technology computers code ai']
}
const roles=Object.keys(lex), words=[],R=roles.length,D=R+5
const zeros=n=>new Float64Array(n)
const E=[]
for(const [r,groups] of Object.entries(lex))groups.forEach((group,t)=>{
 for(const w of group.split(' ')){
   const row=zeros(D);row[roles.indexOf(r)]=1;row[R+t]=1
   E.push(row);words.push(w)
 }
})
const id=w=>words.indexOf(w)
function encode(s){return (s.toLowerCase().match(/[\p{L}\p{N}’'-]+|[.!]/gu)||[]).slice(-64).map(w=>id(w)<0?id('<unk>'):id(w))}
function dot(x,y){let a=0;for(let i=0;i<x.length;i++)a+=x[i]*y[i];return a}
function softmax(x){const m=Math.max(...x),e=x.map(v=>Math.exp(v-m)),s=e.reduce((a,b)=>a+b,0);return e.map(v=>v/s)}
// Readout weights, indexed by output word. Values below are logit offsets.
const W=words.map(()=>zeros(R+8))
function connect(from,to,gain){
 for(const [i,e] of E.entries())if(e[roles.indexOf(to)])W[i][roles.indexOf(from)]=gain
}
for(const [sources,targets] of [
 ['start',{article:17,definite:16}],
 ['article definite',{adj:14,noun:14.5,thing:13.4}],
 ['adj',{noun:15,thing:14}],
 ['noun thing',{verb:15}],
 ['pronoun',{verb:15}],
 ['verb prep',{article:17,definite:15}],
 ['join',{pronoun:17}],
 ['end',{stop:18}]
])for(const r of sources.split(' '))for(const [t,g] of Object.entries(targets))connect(r,t,g)
for(const [i,e] of E.entries()){
 for(let j=1;j<5;j++)W[i][R+j]=3.7*e[R+j]
 const gain=(r,g)=>e[roles.indexOf(r)]*g
 W[i][R+5]=gain('verb',-19)+gain('end',18)+gain('prep',16.4)+gain('join',16.6)
 W[i][R+6]=gain('noun',-2)+gain('thing',1.6)
 W[i][R+7]=gain('end',3)
}
// Three causal attention heads. Fixed queries select recency, subject
// matter, and prior verbs. Only the visible prefix is passed in.
function head(rows,scores){
 const weights=softmax(scores),z=zeros(D)
 rows.forEach((e,i)=>{for(let j=0;j<D;j++)z[j]+=weights[i]*e[j]})
 return z
}
function forward(prompt,out){
 const rows=prompt.concat(out).map(i=>E[i]),n=rows.length
 const last=head(rows,rows.map((_,i)=>12*(i-n+1)))
 const topic=head(rows,rows.map((e,i)=>6*(1-e[R])+(i<prompt.length?2:0)))
 const verbs=head(rows,rows.map((e,i)=>i<prompt.length?-30:12*e[roles.indexOf('verb')]))
 const v=verbs[roles.indexOf('verb')],h=zeros(R+8)
 h.set(last.slice(0,R))
 for(let t=1;t<=4;t++)h[R+t]=Math.max(0,topic[R+t])
 // ReLU conjunctions distinguish subject and object positions.
 const nominal=last[roles.indexOf('noun')]+last[roles.indexOf('thing')]
 h[R+5]=Math.max(0,nominal+v-1)
 h[R+6]=Math.max(0,v)
 h[R+7]=Math.max(0,nominal+v+Math.min(2,out.length/9)-3)
 const logits=W.map((row,i)=>dot(row,h)-2.8*out.filter(x=>x===i).length*(1-E[i][roles.indexOf('article')]))
 return {logits,topic}
}
function generate(text,seed=2763,temp=0.85){
 const prompt=encode(text),out=[id('<go>')],trace=[]
 for(let t=0;t<30;t++){
   const {logits,topic}=forward(prompt,out)
   const p=softmax(logits.map(x=>x/temp))
   seed=(Math.imul(1664525,seed)+1013904223)>>>0
   let u=seed/4294967296,i=0
   while(i<p.length-1&&(u-=p[i])>0)i++
   trace.push({i,p,topic})
   if(i===id('<end>'))break
   out.push(i)
 }
 const s=out.slice(1).map(i=>words[i]).join(' ').replace(/ ([.!])/g,'$1')
 const formatted=s.replace(/\ba (?=[aeiou])/g,"an ")
 return {text:formatted.charAt(0).toUpperCase()+formatted.slice(1),trace,prompt}
}
if(typeof module!=='undefined')module.exports={generate,words,forward,encode,E,W,R}
