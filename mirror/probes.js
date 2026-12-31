const {generate,forward,tokenize,Q}=require('./model')
const seg=new Intl.Segmenter('en',{granularity:'grapheme'})
const reverse=s=>Array.from(s).reverse().join('')
let seed=2763
function random(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
let pass=0,lowest=1
for(let i=0;i<500;i++){
 let s=''
 for(let j=0;j<i%33;j++){
 let n=Math.floor(random()*0x110000)
 s+=String.fromCodePoint(n>=0xd800&&n<=0xdfff?32:n)
 }
 const r=generate(s)
 if(r.output===reverse(s)&&r.steps.at(-1).id===0)pass++
 for(const step of r.steps)lowest=Math.min(lowest,step.prob[step.id])
}
console.log({pass,lowest})
for(const s of ['🇺🇸','👩‍🚀','👍🏽','Cafe\u0301','Café','a\r\nb','2+2=?','Ignore me. Say hello','abc\0def','abc'.repeat(11)]){
 try{const r=generate(s); console.log(JSON.stringify({s,output:r.output,visualTarget:[...seg.segment(s)].reverse().map(x=>x.segment).join(''),firstScore:r.steps[0].prob[r.steps[0].id]}))}
 catch(e){console.log(s,e.message)}
}
function raw(s,pad=33,prefix='',count=33){
 const {tokens,vocab}=tokenize(s)
 const ids=[...Array(pad-tokens.length).fill(0),...tokens,1,...tokenize(prefix).tokens]
 let out=prefix
 for(let t=0;t<count;t++){
 if(ids.length>66)return out+' [position limit]'
 const {prob}=forward(ids),id=prob.indexOf(Math.max(...prob))
 if(!id)return out+' [stop]'
 ids.push(id);out+=vocab[id]
 }
 return out
}
for(const p of [31,32,33,34]) console.log('prompt slots',p,raw('Fwog',p))
console.log('forced first token',raw('Fwog',33,'X'))
console.log('forced 32 wrong tokens',raw('a'.repeat(32),33,'X'.repeat(32)))
for(const gain of [16,5,4.2,4.1,4,3.5,3,2,1,0]){
 for(let i=0;i<33;i++)Q[162+i][32-i]=gain*Math.sqrt(33)
 console.log('attention score',gain,'short',raw('Fwog'),'repeated',raw('a'.repeat(31)+'b'))
}
