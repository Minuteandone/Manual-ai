// Reed. Feature coordinates are named for readability. Unlisted weights are zero.
// Each lexical entry has an input vector, an independent output vector and bias.
const words=[],E=[],U=[],bias=[]
const axes='sound water sky metal life light motion mind'.split(' ')
function add(list,input,output,b){
 for(const spec of list.split(' ')){
  const [word,...tags]=spec.split(':')
  let i=words.indexOf(word)
  if(i<0){i=words.length;words.push(word);E.push({});U.push({});bias.push(b)}
  for(const [k,v] of Object.entries(input))E[i][k]=Math.max(E[i][k]||0,v)
  for(const [k,v] of Object.entries(output))U[i][k]=Math.max(U[i][k]??-99,v)
  for(const k of tags){E[i][k]=1;U[i]['ctx'+k]=1.85}
 }
}
add('<start> <unk>',{open:1},{},-60)
add('i you we they',{ref:1,plural:1,voice:1},{open:4,need:2.5,ask:4},-1)
add('it he she',{ref:1,voice:1},{open:4,need:2.7,ask:4},-1)
add('the a my your this that every',{spec:1},{open:4.5,need:4.6,ask:3.8},-1)
add('frog:life:water fwog:life:sound cybop:sound:metal monster:life cat:life bird:sky:life ghost:mind robot:metal computer:metal keyboard:metal:sound machine:metal engine:metal:motion wire:metal radio:sound:metal moon:sky:light sun:sky:light star:light:sky planet:sky rocket:sky:motion alien:sky:life sky:sky space:sky ocean:water sea:water wave:water:motion fish:water:life whale:water:sound ship:water:motion island:water rain:water:sound river:water:motion boat:motion:water song:sound music:sound voice:sound:life piano:sound guitar:sound drum:sound beat:sound sound:sound echo:sound silence:sound dream:mind idea:mind secret:mind world night:sky morning:light room door name story:mind shadow:light light:light',{ref:1,content:1},{spec:6,mod:6.4,need:2.7,open:2.2,ask:2.2},-3)
add('blue:water dark:sky cold:water quiet:sound loud:sound little strange:mind bright:light lost:motion happy:mind afraid:mind real alive:life broken:metal electric:metal soft:sound deep:water new old beautiful:light funny:mind',{mod:1,content:1},{spec:4.9,state:5.9,degree:6,mod:1.6},-2.7)
add('very so almost really too',{degree:1},{state:3.8,mod:1.3,spec:1.8},-2)
add('is was feels:mind seems:mind',{state:1,need:.66,pred:1},{ref:5.4,plural:-6,open:1.4},-1.7)
add('are were feel:mind',{state:1,need:.66,pred:1},{plural:6,base:4},-2)
add('can will might could should',{base:1},{ref:4.4,open:2.7,question:5},-1.8)
add('not never still always sometimes',{carry:1},{base:3.3,state:3.2,ref:2.7,open:2.6},-2)
for(const pair of 'hear/hears:sound see/sees:light find/finds love/loves:mind know/knows:mind want/wants:mind remember/remembers:mind think/thinks:mind play/plays:sound follow/follows:motion build/builds:metal make/makes call/calls:sound watch/watches:light'.split(' ')){
 const [forms,...tags]=pair.split(':')
 forms.split('/').forEach((w,i)=>add([w,...tags].join(':'),{pred:1,need:1,content:1},i?{ref:5.2,plural:-7}:{base:6,plural:5.4,open:1.8},-2.9))
}
for(const pair of 'sing/sings:sound swim/swims:water fly/flies:sky shine/shines:light run/runs:motion sleep/sleeps:mind dance/dances:sound vanish/vanishes:motion'.split(' ')){
 const [forms,...tags]=pair.split(':')
 forms.split('/').forEach((w,i)=>add([w,...tags].join(':'),{pred:1,done:1,content:1},i?{ref:5,plural:-7}:{base:6,plural:5,open:2.8},-2.8))
}
add('like near in on under above inside behind with without from to through',{need:1},{finish:4.65,ref:2,done:2,mod:2},-2.3)
add('here there again tonight:sky away:motion now forever',{done:1},{finish:3,done:2.6,open:2},-2)
add('why how where when what',{question:1,ask:1},{open:4.3,need:2},-2)
add('and but because if while maybe',{open:1},{finish:4.85,open:2.6,ref:1.4},-2)
add(',',{open:1},{finish:4.6,done:3,ref:2.5},-1.7)
add('. !',{open:1,boundary:1},{finish:5.65,done:3.5,ref:1.4,mod:1.3},-1.2)
add('?',{open:1,boundary:1},{finish:4.6,curious:3.5,done:2,ref:1.2},-2)
E[words.indexOf('i')].self=1
for(const w of ['are','were'])U[words.indexOf(w)].self=-8
add('am',{state:1,need:.66,pred:1},{self:9},-5)
for(const w of ['will','might','should','could','can'])E[words.indexOf(w)].modal=1
for(const w of ['why','how','when','where','what'])E[words.indexOf(w)].ask=.45
for(const w of ['i','we','you','he','she','they','it'])U[words.indexOf(w)].invert=6
add('light:light:sky sound:sound',{mod:.45},{state:4.6,degree:4.8},-3)
add('play:sound dream:mind dance:motion',{ref:.4},{spec:5,mod:5},-3)
add('dream:mind',{done:.45},{base:5,plural:5},-3)
const encode=s=>(s.toLowerCase().match(/[\p{L}\p{N}'’-]+|[,.!?]/gu)||[]).slice(-64).map(w=>Math.max(1,words.indexOf(w)))
function dot(a,b){let s=0;for(const k in a)s+=a[k]*(b[k]||0);return s}
function softmax(x){const m=Math.max(...x),e=x.map(v=>Math.exp(v-m)),s=e.reduce((a,b)=>a+b);return e.map(v=>v/s)}
// Fixed position embeddings. log recency bias is linear in absolute position.
const pos=Array.from({length:161},(_,t)=>({time:t,even:Math.cos(Math.PI*t),phase:Math.sin(t*.6)}))
function block(x,cache,layer,off){
 cache.push(x)
 const z={...x}
 if(off)return z
 const prev=cache[cache.length-2]||{}
 const local=softmax(cache.map(y=>2.7*y.time+.25*x.phase*y.phase))
 const context=softmax(cache.map(y=>.065*y.time+2.4*y.prompt+2*y.content+.55*axes.reduce((s,k)=>s+(x[k]||0)*(y[k]||0),0)))
 const history=softmax(cache.map(y=>.45*y.time+3.2*y.boundary+.15*x.even*y.even))
 function pool(a,k){let r=0;for(let i=0;i<a.length;i++)r+=a[i]*(cache[i][k]||0);return r}
 for(const k of axes)z['ctx'+k]=(x['ctx'+k]||0)+0.74*pool(context,k)+.08*pool(local,k)
 const relu=t=>Math.max(0,t)
 const past=pool(history,'pred')+pool(history,'base')
 const complete=(x.ref||0)+(x.mod||0)+(x.done||0)
 z.finish=(x.finish||0)+relu(complete+Math.min(1,past*4)-1)*.68
 z.curious=(x.curious||0)+relu(complete+Math.min(1,pool(history,'question')*12)-1)*.6
 for(const k of ['state','base','plural','ref'])z[k]=(x[k]||0)+.47*relu((x.carry||0)+(prev[k]||0)-1)
 if(layer===1){
  z.invert=relu((x.modal||0)+(prev.question||0)-1);z.base=relu(z.base-z.invert);z.base+=relu((x.ref||0)+(prev.base||0)-1)
  z.ref=relu(z.ref-.88*z.finish-.8*(prev.base||0))
  z.plural=relu(z.plural-.88*z.finish)
  z.finish=relu(z.finish-.9*relu((prev.spec||0)+(x.mod||0)-1));z.mod=relu((x.mod||0)-.8*z.finish)
 }
 return z
}
function generate(text,seed=2763,temp=.78,count=45,off=false){
 const prompt=encode(text),cache=[[],[]],out=[],trace=[]
 function step(i,p){
  let x={...E[i],...pos[cache[0].length],prompt:p,content:E[i].content||0,boundary:E[i].boundary||0}
  for(let j=0;j<2;j++)x=block(x,cache[j],j,off)
  return x
 }
 let x=step(0,0)
 for(const i of prompt)x=step(i,1)
 for(let n=0;n<Math.min(count,96);n++){
  const logits=U.map((row,i)=>bias[i]+dot(row,x))
  out.slice(-15).forEach((i,j,a)=>logits[i]-=(E[i].content?3:1.25)*Math.exp((j-a.length+1)/9))
  const p=softmax(logits.map(y=>y/temp))
  seed=(Math.imul(1664525,seed)+1013904223)>>>0
  let u=seed/4294967296,i=0
  while(i<p.length-1&&(u-=p[i])>0)i++
  trace.push({i,p});out.push(i);x=step(i,0)
 }
 return {prompt,trace,text:out.map(i=>words[i]).join(' ').replace(/ ([,.!?])/g,'$1')}
}
if(typeof module!=='undefined')module.exports={generate,words,E,U}
