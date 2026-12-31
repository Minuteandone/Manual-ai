// Cortex 0.3. Fixed, structured decoder. All parameters below are hand-set.
const config={layers:12,heads:12,width:768,ff:3072,context:512,vocab:40000}
const words=['<bos>'],lex=[{r:0,t:[],b:-60}],ids=new Map()
const topics='sound sea sky machine animal home food nature mind time light move'.split(' ')
const roles='start det adj noun mass single many trans action bare cop modal pre join stop question adv neg name plural'.split(' ')
function add(r,s,b=0){
 for(const a of s.split(' ')){
  const [w,...ts]=a.split(':')
  if(ids.has(w))throw Error(w)
  ids.set(w,words.length);words.push(w)
  lex.push({r:roles.indexOf(r),t:ts.map(t=>topics.indexOf(t)),b})
 }
}
add('det','the',1.7);add('det','a',1);add('det','my your his her our their this that every one some another')
add('adj','small little big old new good bad long short great strange funny happy:mind sad:mind lonely:mind afraid:mind quiet:sound loud:sound slow:move fast:move soft:sound warm:home cold:sea dark:light bright:light blue:sea green:nature red golden:light broken:machine empty beautiful wild:animal deep:sea wet:sea sweet:food young:time ready:move late:time silent:sound tired:mind curious:mind hungry:food')
add('noun','frog:animal:sea cat:animal:home dog:animal:home bird:animal:sky whale:animal:sea fish:animal:sea mouse:animal:home fox:animal:nature rabbit:animal:nature monster:animal:sound dragon:animal:sky bear:animal:nature child:home friend:mind boy girl man woman king queen teacher student sailor:sea singer:sound drummer:sound band:sound song:sound drum:sound guitar:sound piano:sound:home voice:sound sound:sound bell:sound echo:sound melody:sound beat:sound concert:sound stage:sound')
add('noun','ocean:sea sea:sea beach:sea boat:sea:move ship:sea:move wave:sea island:sea river:sea:nature lake:sea:nature rock:nature tree:nature leaf:nature flower:nature garden:nature:home forest:nature mountain:nature road:move path:move sky:sky star:sky:light sun:sky:light moon:sky:light planet:sky rocket:sky:machine cloud:sky astronaut:sky world:sky alien:sky telescope:sky')
add('noun','robot:machine computer:machine machine:machine screen:machine:light keyboard:machine:sound motor:machine:move train:machine:move car:machine:move phone:machine game:machine clock:machine:time house:home room:home bed:home kitchen:home table:home window:home door:home chair:home blanket:home book:home story:mind word:mind name:mind question:mind answer:mind dream:mind secret:mind idea:mind thought:mind heart:mind apple:food banana:food cake:food sandwich:food meal:food cup:food day:time night:time morning:time year:time minute:time moment:time light:light shadow:light')
add('mass','water:sea rain:sea:sky snow:sky wind:sky air:sky fire:light grass:nature music:sound silence:sound space:sky time:time love:mind bread:food milk:food tea:food coffee:food food:food home:home')
add('single','it he she',1);add('many','i you we they',1)
add('name','fwog:animal:sound cybop:sound:machine pip:animal sam alex maya reed')
add('plural','frogs:animal cats:animal dogs:animal birds:animal fishers:sea children:home people friends:mind stars:sky waves:sea songs:sound machines:machine robots:machine monsters:sound trees:nature')
add('trans','sees:light hears:sound loves:mind likes:mind wants:mind needs knows:mind remembers:mind finds takes brings makes plays:sound sings:sound writes reads builds:machine opens:home closes:home follows:move watches catches:move eats:food drinks:food carries:move tells gives has')
add('action','runs:move swims:sea sleeps:home flies:sky shines:light dances:sound walks:move smiles:mind waits stops falls:move starts laughs:mind returns:move disappears grows:nature works:machine')
add('bare','see:light hear:sound like:mind want:mind need know:mind remember:mind find take bring make play:sound sing:sound write read build:machine open:home close:home follow:move watch catch:move eat:food drink:food carry:move tell give have run:move swim:sea sleep:home fly:sky shine:light dance:sound walk:move smile:mind wait stop fall:move start laugh:mind return:move go:move think:mind say be')
add('cop','is was',1.1);add('cop','feels:mind seems looks sounds:sound')
add('modal','can will could might should would')
add('pre','in on with to at by from',.7);add('pre','under over near beside behind inside outside through into before:time after:time for without about around across')
add('join','and but',1);add('join','because while when if so ,')
add('stop','.',2.7);add('stop','!',-.6);add('stop','?',0)
add('question','why what how where who')
add('adv','now:time again here there today:time tomorrow:time away:move together slowly:move quietly:sound sometimes always never still')
add('neg','not really very almost too')
add('cop','are were am')
add('pre','above below between during')
add('noun','ball glass bottle bowl plate spoon:food letter page poem:mind note:sound violin:sound flute:sound instrument:sound musician:sound artist cook farmer driver pilot scientist painter puppy:animal kitten:animal horse:animal duck:animal owl:animal ant:animal bee:animal lion:animal elephant:animal shipwreck:sea bridge station:move school library city village shop street wall floor ceiling roof stairs lamp:light mirror:light box bag desk sofa pillow shoe coat hat paper toy hand face eye ear mouth wing tail key lock watchtower field hill cave pond:sea seed root branch nest')
add('mass','juice:food soup:food cheese:food rice:food chocolate:food sugar:food honey:food meat:food fruit:food wood metal sand ice:sea sunlight:light moonlight:light thunder:sound thunderstorm:sky')
add('adj','high low warmest cool hot black white orange pink yellow purple hard smooth rich poor full closed missing sharp round heavy lightest asleep awake dry fresh clean dirty excited calm scared kind safe alone')
add('plural','boats:sea clouds:sky leaves flowers books notes:sound drums:sound guitars:sound apples windows houses rooms chairs letters lights:light eyes hands wings')
add('trans','repairs:machine draws paints holds visits touches cuts cleans breaks learns teaches feeds smells wears pushes pulls')
add('action','sits stands rings:sound barks:animal meows:animal glows:light burns:light floats:sea melts rolls moves jumps')
add('bare','work grow repair draw paint hold visit touch cut break learn teach feed smell wear push pull sit stand ring bark meow glow burn float melt roll move jump')
const core=words.length
// Byte fallback, plus direct UTF-8 scalar tokens. These carry identity only.
const enc=new TextEncoder(),dec=new TextDecoder('utf-8',{ignoreBOM:true})
for(let i=0;i<256;i++)words.push('<'+i.toString(16).padStart(2,'0')+'>')
for(let cp=128;words.length<40000;cp++){
 const c=String.fromCodePoint(cp);ids.set(c,words.length);words.push(c)
}
function encode(s){
 const out=[]
 for(const w of s.match(/[a-zA-Z]+|./gsu)||[]){
  if(ids.has(w))out.push(ids.get(w))
  else for(const b of enc.encode(w))out.push(core+b)
 }
 return out
}
function decode(a){
 const bytes=[]
 for(const i of a)if(i>=core&&i<core+256)bytes.push(i-core);else if(i)bytes.push(...enc.encode(words[i]))
 return dec.decode(Uint8Array.from(bytes))
}
// Generation normalizes spacing and case. Preserve raw codec for round trips.
function promptIds(s){return encode(s.toLowerCase().replace(/\s+/g,' ')).filter(i=>i!==core+32).slice(-511)}
// Structure of the residual stream: 12 groups of 64 coordinates.
// 0 token, 1 previous token, 2 associative recall, 3..11 contextual features.
// Per group: 32 signed identity coordinates, 20 lexical features and 12 topics.
const zeros=n=>new Float64Array(n)
const codes=new Int8Array(40000*32)
for(let i=0;i<40000;i++){
 let v=Math.imul(i+1,0x9e3779b1)
 v=Math.imul(v^(v>>>16),0x7feb352d);v=Math.imul(v^(v>>>15),0x846ca68b);v^=v>>>16
 for(let j=0;j<32;j++)codes[i*32+j]=1-2*((v>>>j)&1)
}
const positions=Array.from({length:512},(_,i)=>[1,i,i*i])
const gelu=x=>.5*x*(1+Math.tanh(.79788456*(x+.044715*x*x*x)))
// Factorized 768 -> 3072 -> 768 FFN. Each channel uses a signed
// identity pair plus two soft threshold units. Context channels mix
// the corresponding channel of their neighbor before thresholding.
function ff(x,layer){
 const out=x.slice()
 for(let i=0;i<768;i++){
  if(i===192)continue
  const a=x[i],v=a+(i>=192?.12*x[i<704?i+64:192+i%64]:0)
  if(!v&&!a)continue
  const gain=.025+layer*.001
  out[i]+=gain*(gelu(v)-gelu(-v)-gelu(3*v-2)/3+gelu(-3*v-2)/3)
 }
 // In the final FFN repurpose otherwise inactive units by contextual conjunctions.
 if(layer===11){
  const nominal=x[35]+x[36]+x[50]+x[51]+x[34]
  const predicate=x[103]+x[104]+x[105]+x[106]+x[108]

  out[193]=gelu(3*(nominal+predicate/14-1.58))
  out[195]=gelu(3*(nominal+(x[263]+x[264]+x[265]+x[266]+x[268])-1.62))
  out[196]=gelu(3*(x[34]+x[106]/14-1.58))
  out[194]=gelu(3*(x[35]+x[36]+x[50]+x[51]+x[97]/14-1.6))
 }
 return out
}
function softmax(a){
 let m=-Infinity,s=0;for(const v of a)m=Math.max(m,v)
 for(let j=0;j<a.length;j++)s+=a[j]=Math.exp(a[j]-m)
 for(let j=0;j<a.length;j++)a[j]/=s
 return a
}
class Decoder{
 constructor(recall=true){this.kv=Array.from({length:12},()=>[]);this.recall=recall;this.n=0}
 step(id,generated=false){
  this.state=update(this.state,id,generated);if(!generated)this.n++
  const t=this.kv[0].length
  if(t>=512)throw RangeError('512-token context full')
  let x=zeros(768)
  x.set(codes.subarray(id*32,id*32+32))
  const e=lex[id]
  if(e){x[32+e.r]=1;for(const j of e.t)x[52+j]=1}
  x[127]=0; x[191]=0; x[192]=generated?1:0
  const [one,p]=positions[t]
  for(let l=0;l<12;l++){
   const cache=this.kv[l];cache.push(x)
   const z=x.slice()
   for(let h=0;h<12;h++){
    if(h===1&&(!this.recall||l!==0))continue
    const a=zeros(t+1),offset=h*64
    // Explicit sparse QK products, scaling folded into the coefficients.
    // Head 0 passes a position-shifted lexical vector to group 1.
    // Head 1 searches earlier predecessor codes and reads their successors.
    for(let j=0;j<=t;j++){
     const y=cache[j],u=positions[j]
     if(h===0)a[j]=18*(2*(p-one)*u[1]-u[2])
     else if(h===1){
      // Three-token induction over the prompt. A null key competes with
      // partial matches. Downweight output tokens and long copy runs.
      const sim=(u,v)=>{if(!u||!v)return 0;let d=0;for(let k=0;k<32;k++)d+=u[k]*v[k];return d/32}
      const prev=sim(x,cache[j-1]),pair=sim(cache[t-1],cache[j-2])
      const third=sim(cache[t-2],cache[j-3])
      a[j]=j===0?23:14*prev+16*pair+7*third+.16*(j-this.n)-55*y[192]
     }else if(h===11){
      // Prefer a recent preposition. Attend to sentence boundaries as reset signals.
      a[j]=10*y[44]+12*(y[46]+y[45]+y[32])+1.4*(j-t)
     }else{
      const k=(h+l)%12
      a[j]=(u[1]-p)*[2,.8,.35,.15,.06,.025,.01,.004,.002,.001][h-2]+
       1.6*y[52+k]+.45*x[52+k]*y[52+k]+.25*y[32+(h+l)%20]
     }
    }
    softmax(a)
    // Linear V and O projections, fused. Head 2 mixes into group 3.
    const dest=h===0?64:h===1?128:Math.max(192,offset)
    const gain=h===0?1:h===1?(this.recall?Math.exp(-.34*(t+1-this.n)**2):0):h<=3?1/24:1/12
    if(!gain)continue
    for(let j=0;j<=t;j++){
     const s=gain*a[j],y=cache[j]

     if(s<1e-12||(h===1&&j===0))continue
     for(let k=h<2?0:32;k<64;k++)z[dest+k]+=s*y[k]
     if(h===0)for(let k=0;k<20;k++)z[256+k]+=s*y[96+k]/90
    }
   }
   x=ff(z,l)
  }
  x.features=this.state.z
  return x
 }
}
// Output projection. Each row is a word's preference for residual features.
// Coefficients are soft votes. No sentence plans or post-generation rewriting.
const W=lex.map(()=>zeros(768))
function vote(src,tgt,gain){
 for(const a of src.split(' '))for(const b of tgt.split(' ')){
  const j=roles.indexOf(a)
  if(j<0)throw Error(a)
  for(let i=1;i<core;i++)if(roles[lex[i].r]===b)W[i][32+j]+=gain
 }
}
vote('start stop join','det single many',6);vote('start stop join','name plural mass question',4.8)
vote('start stop join','adv modal',3.2)
vote('det','noun',5.6);vote('det','adj',5.45);vote('det','mass plural',4)
vote('adj','noun',5.1);vote('adj','mass plural',3.8)
vote('noun name single mass','action trans',5.4);vote('noun name single mass','cop modal',5.8)
vote('many plural modal','bare',6.4);vote('many plural','modal',4.9)
vote('trans pre bare','det',6.6);vote('trans pre bare','mass plural name',5)
vote('trans bare','single many',4.1)
vote('cop','adj',6.9);vote('cop','det',5.4);vote('cop','neg',5.7)
vote('modal','neg',4.5);vote('neg','adj bare',5.4)
vote('action adv','pre',5.6);vote('action','adv',5.1)
vote('action adv','stop',5);vote('action adv','join',4.9)
vote('question','modal cop',6.8);vote('question','single many',5)
vote('noun mass name plural adj bare','stop',1.6)
vote('noun mass name plural adj bare','pre join',2.4)
for(let i=1;i<core;i++){
 const w=words[i],r=roles[lex[i].r],row=W[i]
 
 
 if(r==='stop'||r==='join'||r==='pre')row[193]=r==='stop'?2:1.7
 if(r==='stop'||r==='join'||r==='pre')row[194]=r==='stop'?.45:.4
 if(r==='stop'||r==='join'||r==='pre')row[195]=r==='stop'?1.4:1.2
 if(r==='noun'||r==='mass'||r==='plural')row[196]=-3
 if(['action','trans','modal','cop'].includes(r)){row[193]=-1.7;row[195]=-1.3}
 if(r==='stop'){for(const k of [0,1,7,10,11,12,13,14,15,17])row[32+k]=-5}
 if(w==='?')row[47]=-6
 if(w==='!')lex[i].b-=1.45
 if(r===14)row[43]=-8
 if(['am','are','were','is','was'].includes(w)){
  const sign=w==='am'?1:['are','were'].includes(w)?-1:0
  for(let k=0;k<32;k++)row[k]=sign*.23*codes[ids.get('i')*32+k]
 }
 if(['am','are','were'].includes(w)){
  row.fill(0,32,52);row[32+6]=w==='am'?0:6;row[51]=w==='am'?0:6
 }
 // Exact ID matches use an affine projection of the signed code.
 for(const j of lex[i].t)for(let h=3;h<12;h++)row[64*h+52+j]=.28
 for(const key of ['trans','pre','cop','bare','action']){
  const k=32+roles.indexOf(key)
  if(['stop','join','pre'].includes(r))row[64+k]=0
  if(['trans','action','modal','cop'].includes(r))row[64+k]=key==='pre'?-.1:-.4
 }
 for(let h=3;h<12;h++){
  const d=h*64
  if(w==='?')row[d+47]=.45
  for(const f of [7,8,9,10]){
   if(r==='stop')row[d+32+f]=.21
   if(r==='join'||r==='pre')row[d+32+f]=.25
   if(['trans','action','modal','cop'].includes(r))row[d+32+f]=-.55
  }
  if(r==='stop')row[d+46]=-1.1
 }
}
function logits(x){
 const a=zeros(40000)
 // Output rows share an associative identity projection. Use lookup tables
 // for four 8-bit chunks to score all vocabulary slots exactly.
 const tables=Array.from({length:4},(_,k)=>{
  const t=zeros(256)
  for(let j=0;j<256;j++)for(let b=0;b<8;b++)t[j]+=(1-2*((j>>>b)&1))*x[128+k*8+b]*.47
  return t
 })
 for(let i=0;i<40000;i++){
  let s=i<core?lex[i].b:-18
  for(let k=0;k<4;k++){
   let v=0;for(let b=0;b<8;b++)v|=(codes[32*i+8*k+b]<0)<<b
   s+=tables[k][v]
  }
  if(i<core)for(let k=32;k<768;k++)s+=W[i][k]*x[k]
  a[i]=s
 }
 if(x.features)for(let i=1;i<core;i++)for(let j=0;j<x.features.length;j++)a[i]+=projection[i][j]*x.features[j]
 return a
}
function generate(s,seed=2763,temp=.8,n=24,recall=true){
 const model=new Decoder(recall),input=promptIds(s),out=[],trace=[]
 let x=model.step(0)
 for(const i of input)x=model.step(i)
 for(let j=0;j<Math.min(n,512-input.length);j++){
  const a=logits(x)
  out.slice(-18).forEach((i,k,v)=>a[i]-=(lex[i]?.t.length?4:1.5)*Math.exp((k-v.length+1)/8))
  const p=softmax(a.map(y=>y/temp))
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  let u=seed/4294967296,i=0
  while(i<p.length-1&&(u-=p[i])>0)i++
  const top=[];for(let k=0;k<p.length;k++)if(top.length<5||p[k]>p[top[4]]){top.push(k);top.sort((a,b)=>p[b]-p[a]);if(top.length>5)top.pop()}
  trace.push({i,prob:p[i],top:top.map(k=>[words[k],p[k]])})
  out.push(i)
  if(input.length+out.length<512&&j+1<n)x=model.step(i,true)
 }
 return {input,out,trace,text:out.map(i=>words[i]).join(' ').replace(/ ([.!?,])/g,'$1')}
}
if(typeof module!=="undefined")module.exports={generate,config,encode,decode,words,core,Decoder,logits,promptIds,ids}

// 0.2: sparse auxiliary feature projections. Groups can overlap.
const list=s=>s.split(' ')
const featureGroups=[
 'fish whale ocean sea beach lake river water ship wave rain boat swim swims wet deep blue',
 'frog fwog fish whale cat dog fox bird bear mouse rabbit animal frogs cats dogs birds trees forest garden',
 'bird birds sky moon rocket sun cloud stars star planet fly flies shines shine light bright dark night astronaut',
 'song songs music beat voice radio piano keyboard band drum melody guitar sound silence hear hears play plays sings sing dance dances loud quiet fwog cybop singer drummer stage',
 'robot robots computer keyboard machine machines engine screen motor car train broken builds build works repair',
 'story question answer secret thought idea book word name know knows think writes write reads read remembers remember',
 'table tea kitchen dinner apple milk food cake sandwich banana bread coffee eats eat drink drinks hungry sweet',
 'house home blanket room door window bed chair kitchen opens open closes close sleeps sleep',
 'friend friends child children boy girl man woman people sam alex maya teacher queen king happy sad smile smiles',
 'dog cat dogs cats fox rabbit lion run runs chase follows follow walk walks',
 'time morning day night clock minute moment hour year today tomorrow late now',
 'ship car train rocket road path slow fast move motor ride travels'
]
const attr=words.slice(0,core).map(w=>featureGroups.map(g=>+list(g).includes(w)))
const indicator=s=>{const f=new Float64Array(core);for(const w of list(s))if(ids.has(w))f[ids.get(w)]=1;return f}
const intrans=indicator('run swim sleep fly shine dance walk smile wait stop fall start laugh return go sit stand work grow ring bark meow glow burn float melt roll move jump')
const neg=indicator('not never'),and=indicator('and'),article=indicator('a'),be=indicator('am is was are were be')
const singularCop=indicator('is was'),pluralCop=indicator('are were'),third=indicator('he she i they we')

const content=new Set([2,3,4,7,8,9,18,19])
// Auxiliary recurrent neural pathway. The role features above are inputs to
// clipped linear gates. State is updated once per token, including the prompt.
// Word-specific weights are compiled once. No token lookup during readout.
const clip=v=>Math.min(1,Math.max(0,v))
const F=lex.map(({r},i)=>{
 const f=zeros(32);f[r]=1
 f[20]=and[i];f[21]=intrans[i];f[22]=neg[i];f[23]=article[i]
 f[24]=be[i];f[25]=+(words[i]==='?')
 f[26]=+(words[i]==='i')
 f[28]=+list('play plays hear hears sing sings').includes(words[i])
 f[29]=+list('eat eats drink drinks').includes(words[i])
 f[30]=+list('read reads write writes').includes(words[i])
 f[27]=+(words[i]==='why'||words[i]==='how')
 return f
})
const zero=zeros(32)
function update(prev,id,generated){
 const f=F[id]||zero,p=prev?.f||zero
 const old=prev?.h||zero,h=zeros(17),v=attr[id]||zero
 const reset=f[13]+f[14]
 const noun=f[3]+f[4]+f[5]+f[6]+f[18]+f[19]
 const verb=f[7]+f[8]+f[9]+f[10]+f[11]
 // A new determiner following a completed leading prepositional phrase
 // can introduce the clause subject. Suppress that phrase in subject memory.
 const first=clip(noun-old[0]-old[16])
 h[0]=clip(old[0]+first-reset)
 h[16]=clip(old[16]+clip(f[12]-old[0])-noun-reset)
 h[1]=clip(old[1]+clip(first+f[6]+f[19]-1)+clip(old[3]+first-1)-reset)
 h[2]=clip(old[2]+verb-reset)
 h[3]=clip(f[20]+old[4]-1-old[2])
 h[4]=noun
 h[5]=clip(old[5]+f[15]-reset)
 h[6]=clip(old[6]+f[12]-reset)
 h[7]=clip(old[7]+f[22]-reset)
 h[8]=clip(old[8]+.12-reset*2)
 h[9]=clip(old[9]+first*f[26]-reset)
 h[10]=clip(old[10]+f[11]-reset)
 h[11]=clip(old[11]+f[27]-reset)
 h[12]=clip(old[12]+f[10]-reset)
 h[14]=clip(old[14]+f[28]-reset-f[12])
 h[15]=clip(old[15]+f[29]-reset-f[12])
 h[13]=clip(old[13]+f[2]-reset)
 const topic=zeros(12),agent=zeros(12),object=zeros(12),prior=zeros(12)
 for(let k=0;k<12;k++){
  prior[k]=clip((prev?.prior[k]||0)+clip(v[k]+verb-1)-f[14])
  topic[k]=generated?(prev?.topic[k]||0):.96*(prev?.topic[k]||0)+v[k]
  agent[k]=clip((prev?.agent[k]||0)+clip(first+v[k]-1)-reset)
  object[k]=clip((prev?.object[k]||0)+clip(verb+v[k]-1)-reset)
 }
 const mass=generated?prev.mass:.96*(prev?.mass||0)+clip(v.reduce((a,b)=>a+b,0))
 const agree=clip(noun-h[2]-old[16])
 const inverted=clip(h[11]+noun+h[12]-2-h[6]-h[13])
 const done=clip(clip(noun+h[2]-1-inverted)+f[8]+f[21]+clip(f[2]+p[10]-1)+f[16])
 const z=[agree,clip(agree+h[1]-1),done,clip(f[22]+p[11]-1),f[23],
  f[14]+f[13]+f[0],f[15],clip(p[15]+f[10]+f[11]-1),clip(done+h[5]-1),
  clip(done+h[8]-1),f[1],clip(f[7]+f[12]+f[9]-f[21]),clip(f[10]-p[15]),
  clip(h[7]+f[22]-1),f[21]+f[8],clip(agree+h[9]-1),clip(agree+h[5]-1),
  clip(agree+h[6]-1),clip(f[2]+p[1]-1),inverted,1-h[5],clip(p[1]+noun-1),clip(noun+h[6]-1)]
 // Long-range semantic and discourse preferences from the prompt.
 const style=generated?prev.style:[
   clip(topic[3]+topic[8]),clip(topic[0]+topic[2]+topic[9]),
   clip(topic[5]+topic[7]+topic[11]),clip(topic[4]+topic[6]+topic[10]),
   h[5],h[6],h[1],h[7]]
 z.push(...style,h[14],h[15],f[30],clip(h[7]+f[22]-1))
 for(let k=0;k<12;k++)z.push(topic[k]/(.5+mass),agent[k],object[k],prior[k]*h[7])
 const memory=semantics(prev?.memory,id,f,first,noun,verb,reset,done,generated,h,z)
 return {h,f,style,topic,agent,object,prior,mass,z,memory}
}
const projection=lex.map(({r},i)=>{
 const f=F[i],w=words[i],base=f[9],inf=f[7]+f[8],fin=f[14],tail=f[12]+f[13]
 const v=base-inf+.55*(pluralCop[i]-singularCop[i])
 const weights=[
  -3*v+2*inf+f[11],10*v,
  2.2*fin+2.85*tail-7*(inf+base+f[10]+f[11])+.8*f[16],
  7*base-6*f[2],-7*(f[4]+f[19]),1.6*(f[1]+f[5]+f[6]+f[18])-4*f[13],
  4*be[i],8*(f[1]+f[5]+f[6]),6*f[25],1.9*fin+.6*f[13],
  1.6*(f[3]+f[2]),-8*(third[i]+f[5]),f[2],0,
  1.8*fin+3*tail+4*f[16]-6*(f[1]+f[4]+f[19]+f[18]),5*(w==='am'),
  4*f[25]+2*f[12]+2*f[2],4*inf+2*base+3*f[11],3*f[3],
  10*f[2]+5*f[12]-7*fin,-5*f[25],.6*(f[11]+f[10]),1.5*fin,
  1.5*f[13]+-.35*f[18]+.7*f[5],
  1.45*f[12]+1.25*f[2]+.9*f[3],
  1.6*f[11]+1.2*f[1]+1.1*fin,
  1.3*f[16]+1.4*f[10]+1.15*f[6],
  3.8*f[15]+.9*fin,1.6*f[16]+1.25*f[19],1.1*f[6]+.95*f[13],1.4*f[17]+1.4*f[11]
 ]
 const objectForm=f[3]+f[4]+f[19]
 weights.push(1.1*attr[i][3]*objectForm-3*f[18],1.1*attr[i][6]*objectForm-3*f[18],
   3*attr[i][5]*objectForm-3*f[18],2.45*base*f[21])
 for(const a of attr[i])weights.push(a*(content.has(r)?1.3:0),a*(base+inf)*1.05,a*(f[3]+f[4]+f[18]+f[19])*.8,0)
 return weights
})

// Each row is a semantic relation. Left and right endpoints can overlap.
// Positive and negative endpoint weights are compiled into the output matrix.
const human='child children people boy girl woman man teacher student friend friends king queen musician singer drummer band cook farmer artist scientist driver sailor pilot painter astronaut maya sam alex reed pip alien'
const creatures='cat cats dog dogs frog frogs fish whale bird birds owl duck bee lion fox rabbit mouse elephant bear puppy kitten ant dragon horse monster monsters fwog cybop'
const alive=human+' '+creatures
const mobile=alive+' robot robots train car boat ship rocket'
const thinker=human+' robot robots computer monster monsters fwog cybop'
const player=thinker+' band'
const lights='star stars moon sun lamp light lights fire sunlight moonlight screen'
const liquid='tea coffee milk water juice'
const solid='cake sandwich bread food meal apple apples banana cheese fruit rice chocolate meat honey'
const machines='robot robots computer machine machines car motor train clock keyboard phone rocket screen'
const instrument='drum drums piano violin flute guitar guitars keyboard instrument bell'
const text='book books letter letters page word story poem answer note paper name'
const sound='song songs melody beat voice music bell sound notes note echo thunder'
const swim='fish whale duck frog frogs fwog'
const flight='bird birds owl bee rocket dragon'
const relations=[
 [alive,'eat eats drink drinks sleep sleeps',1.2,12,0],
 [alive,'smile smiles laugh laughs',.8,11,0],
 [thinker,'read reads write writes build builds repair repairs say think tell tells learn learns teach teaches draw draws paint paints',1,10,0],
 [alive+' robot robots','want wants love loves like likes remember remembers know knows hear hears see sees open opens close closes find finds watch watches take takes give gives catch catches bring brings carry carries',.8,9,0],
 [mobile,'run runs walk walks go return returns follow follows move moves jump jumps',1,8,0],
 [player,'play plays sing sings dance dances',1.6,10,0],
 [swim,'swim swims',8,7,1],[flight,'fly flies',8,7,1],
 [lights,'shine shines glow glows',4.5,8,1],
 ['dog dogs puppy','bark barks',5,10,1],['cat cats kitten','meow meows',5,10,1],
 ['bell clock phone','ring rings',4,9,1],
 ['boat boats ship leaf leaves','float floats',4,6,1],
 ['ball car train','roll rolls',3,7,1],
 [machines,'work works',3,9,0],
 ['tree trees plant flower flowers seed child children','grow grows',3,6,0],
 ['ice snow chocolate','melt melts',4,7,0],
 ['door window box book','open opens close closes',1,0,0],
 [thinker,'make makes need needs',.7,9,0],
 [alive+' robot robots','wait waits',.4,9,0],
 [instrument,'sounds',2,0,0],
 [alive+' robot robots','hold holds touch touches give gives bring brings break breaks push pushes pull pulls cut cuts draw draws visit visits teach teaches feed feeds wear wears clean cleans',.15,9,0],
 [alive,'smells smell jump jumps',.1,8,0],
 ['fire wood lamp','burn burns',2,7,0],
 [mobile+' clock machine motor','start starts stop stops',.6,6,0],
 [mobile+' clock','sit sits stand stands',1,6,0]
]
const objects=[
 ['drink drinks',liquid],['eat eats',solid],['read reads write writes',text],
 ['play plays',instrument+' song songs melody music game beat notes'],['sing sings','song songs melody music'],
 ['hear hears',sound+' '+instrument],['wear wears','hat coat shoe'],
 ['build builds repair repairs',machines+' bridge house boat ship door clock'],
 ['open opens close closes','door window book box bag eyes mouth'],['feed feeds',alive],
 ['tell tells','story secret'],['catch catches','ball fish mouse bird'],['in on near inside under behind above beside through across from to outside into around by','stage street kitchen room house home village city garden forest road sky water river lake sea island beach floor bed wall table desk library school station chair boat ship field pond bridge window tree hill cave mountain door']
]
const bits=s=>indicator(s)
const A=relations.map(([s])=>bits(s)),B=relations.map(([,s])=>bits(s))
const C=objects.map(([s])=>bits(s)),D=objects.map(([,s])=>bits(s))
const personal=bits('he she they we you i'),living=bits(alive)
const humanRoles=relations.map(([s])=>Number(list(s).includes('teacher')))
const prop=bits('hungry tired happy sad afraid asleep awake excited scared curious lonely')
const nouns=f=>f[3]+f[4]+f[18]+f[19]
// A continuing event projects to its participants, places, actions and
// properties. The features survive clause resets but gradually decay.
const frames=[
 'drink drinks tea coffee juice milk water thirsty cup glass bottle kitchen cold warm hot river',
 'eat eats hungry sandwich bread meal cake food apple banana kitchen cook table cheese plate sweet fresh',
 'read reads writes write book story poem library school writer teacher letter word page quiet',
 'sing sings music song songs voice band singer stage melody drummer soft loud concert',
 'play plays piano guitar keyboard drum bell musician stage violin instrument notes hear hears',
 'walk walks feet street path village road garden house door city outside across',
 'machine robot robots keyboard machines build builds work works repair repairs screen motor metal broken',
 'window blanket sleep sleeps asleep room home pillow bed night quiet house empty inside door',
 'sky shines shine sun stars star moon night light glows dark bright telescope astronaut rocket cloud above',
 'bird birds fly flies wing wings owl tree trees nest high cloud forest sky',
 'fish whale ocean sea swim swims wave waves lake water deep cold blue boat river under',
 'dog dogs cat cats meows barks rabbit fox run runs field garden puppy mouse bear',
 'child children teacher girl boy school learns idea friend friends smiles happy laughs',
 'question answer knows think remember remembers secret story idea word name',
 'grows grow leaf seed tree forest flower garden green sunlight grass rain near',
 'car ship boat moves train station road driver motor rolls wheels fast slow',
 'quiet silence hears shadow light dark door window night empty bell room',
 'friend maya alex sam she he sees loves likes smiles happy laughs together'
].map(bits)
function semantics(prev,id,f,first,noun,verb,reset,done,generated,h,z){
 const act=[],last=[],obj=[],contrast=[],entity=[]
 const pr=Number(id===ids.get('it')||id===ids.get('they')),known=prev?.known||0
 const negative=clip(h[7]+f[22]-1)
 const predict=clip(clip(noun-h[2])+f[11]+negative)
 const val=f[7]+f[8]+f[9]
 const objectGate=clip(val+f[12])
 for(let k=0;k<A.length;k++){
  const before=prev?.last[k]||0
  const attr=pr*known?before:clip((A[k][id]||0)+(personal[id]||0)*humanRoles[k])
  act[k]=clip((prev?.act[k]||0)+first*attr-reset)
  last[k]=before*(1-first)+first*attr
  contrast[k]=clip((prev?.contrast[k]||0)+(B[k][id]||0)-f[14])
  z.push(predict*act[k]*(1-negative),predict*(1-act[k])*(1-negative),
    negative*contrast[k]*(1-act[k]),negative*act[k])
 }
 for(let k=0;k<C.length;k++){
  obj[k]=clip((prev?.obj[k]||0)*(1-objectGate)+(C[k][id]||0)-reset-noun)
  z.push(obj[k])
 }
 // Signed identity memory of recent prompt entities. Decay after a mention.
 const key=clip(nouns(f)*(1-generated))
 const active=clip(f[1]+f[12]+f[7]+reset+f[0])
 for(let k=0;k<32;k++){
  entity[k]=(prev?.entity[k]||0)*(1-.4*key)+key*.55*codes[id*32+k]
  z.push(entity[k]*active)
 }
 const animate=pr*known?prev.animate:clip((living[id]||0)+(personal[id]||0))
 const life=first?animate:(prev?.animate||0)
 z.push(nouns(f),done,clip(f[10]+f[24]),clip(f[10]+f[24])*(1-life),predict*(1-life),
  clip(h[5]+f[2]-1),negative,clip(h[2]+f[2]-1),f[12],f[1],clip(first+f[18]-1),
  clip(h[0]-h[2]-noun+f[12]-1),clip(h[0]+h[6]+noun-2-h[2]),clip(f[2]+h[12]-1),f[2],
  clip(f[2]+(prev?.det||0)-1),clip(f[12]+h[2]-1),h[8],f[13]+f[14],
  clip(h[5]+h[11]+f[2]-2),h[5],
  clip(predict-life),negative,clip(h[0]+f[1]-1),clip(h[2]+f[12]-1))
 const scene=zeros(frames.length)
 let scale=0
 for(let k=0;k<scene.length;k++){
  const hit=frames[k][id]||0
  scene[k]=Math.min(2.5,(prev?.scene[k]||0)*(generated?.982:.94)+hit*(generated?.035:1+.45*verb))
  scale+=scene[k]*scene[k]
 }
 for(const a of scene)z.push(a/Math.sqrt(.7+scale))
 return {scene,det:f[1],act,last,obj,contrast,entity,known:clip(known+first),animate:life}
}
const bitsOpp=bits('fly swim walk run sing dance read write')
for(let i=1;i<core;i++){
 const w=projection[i],f=F[i],r=nouns(f),v=f[7]+f[8]+f[9]
 for(let k=0;k<A.length;k++){
  const [,,pos,pen,opp]=relations[k],target=B[k][i]
  w.push(target*pos,-target*pen,target*(opp?10:5),-target*10)
 }
 for(let k=0;k<C.length;k++)w.push(D[k][i]*4.6-(1-D[k][i])*r*5)
 for(let k=0;k<32;k++)w.push(.1*r*codes[i*32+k])
 w.push(-10*r-4*f[2],-7*r-4*f[2]-3*f[1],1.8*f[2],-9*prop[i],
  3.2*f[10]+.7*f[11]-1.1*f[9],6*f[25],-4*f[2],-4*r,-4*f[18],-5*f[18],-2*f[18],
  1.5*f[1],-4*f[12],-6*r-4*f[2]+2*f[14],-5*f[2],
  3*f[3],2*f[1],-2*f[12]+.8*f[14],-.9*f[6]-.6*f[5]+.5*f[1],
  6*f[25],-1.8*f[13],
  -6*(w==='has'),2*bitsOpp[i],-5*f[18],f[1])
 for(const frame of frames)w.push(frame[i]*(2.4*r+1.8*f[2]+1.3*v+.85*f[12]+.5*f[5]))
}
