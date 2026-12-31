// Mirror 32. A single causal attention layer and a linear readout.
// Input rows 0..32 hold left padding and the prompt. Row 33 is START.
// Rows 34..65 hold generated tokens. All parameters are constants.
const N=32, P=2*N+2, V=129, D=V+P, H=N+1
const matrix=(rows,cols)=>Array.from({length:rows},()=>new Float64Array(cols))
const identity=n=>matrix(n,n).map((r,i)=>{r[i]=1;return r})
const E=identity(V), position=identity(P)
const Q=matrix(D,H), K=matrix(D,H), Wv=matrix(D,V), Out=matrix(V,V)
for(let i=0;i<H;i++){
  K[V+i][i]=1
  Q[V+H+i][N-i]=16*Math.sqrt(H)
}
for(let i=0;i<V;i++){
  Wv[i][i]=1
  Out[i][i]=12
}
// Compile nonzero connections once. No task logic in inference.
function linear(weights){
  const links=weights.map(row=>Array.from(row.keys()).filter(j=>row[j]!==0))
  return x=>{
    const y=new Float64Array(weights[0].length)
    for(let i=0;i<x.length;i++)if(x[i])
      for(const j of links[i])y[j]+=x[i]*weights[i][j]
    return y
  }
}
const query=linear(Q),key=linear(K),value=linear(Wv),readout=linear(Out)
function softmax(x){
  const max=Math.max(...x),e=x.map(v=>Math.exp(v-max)),sum=e.reduce((a,b)=>a+b,0)
  return e.map(v=>v/sum)
}
function forward(ids){
  // Only compute the final row of causal attention, as in incremental decoding.
  const x=ids.map((id,t)=>Float64Array.of(...E[id],...position[t]))
  const q=query(x.at(-1))
  const attention=softmax(x.map(row=>key(row).reduce((s,k,j)=>s+k*q[j],0)/Math.sqrt(H)))
  const hidden=new Float64Array(V)
  x.forEach((row,t)=>value(row).forEach((v,j)=>hidden[j]+=attention[t]*v))
  const logits=readout(hidden)
  return {attention,logits,prob:softmax(logits)}
}
// 0 doubles as PAD and STOP. 1 is START. 2..96 are printable ASCII.
// Unused slots bind to additional Unicode code points for this prompt.
function tokenize(text){
  const symbols=Array.from(text)
  if(symbols.length>N)throw Error('Use at most 32 Unicode code points.')
  const vocab=['','<START>',...Array.from({length:95},(_,i)=>String.fromCodePoint(i+32))]
  const tokens=symbols.map(c=>{
    if(!vocab.includes(c))vocab.push(c)
    return vocab.indexOf(c)
  })
  return {vocab,tokens}
}
function generate(text){
  const {vocab,tokens}=tokenize(text)
  const ids=[...Array(H-tokens.length).fill(0),...tokens,1],steps=[]
  let output=''
  for(let t=0;t<=N;t++){
    const {attention,logits,prob}=forward(ids)
    const id=prob.indexOf(Math.max(...prob))
    steps.push({id,attention,logits,prob})
    if(id===0)return {output,steps,tokens,vocab}
    output+=vocab[id]
    ids.push(id)
  }
  throw Error('No stop token.')
}
if(typeof module!=='undefined')module.exports={generate,forward,tokenize,Q,K,E,position,Wv,Out}
