// Build from the unchanged first version, keeping its benchmark prompts verbatim.
const fs=require('fs')
const extra=[
 ['Agreement • Long chain','the cat under the stars near the boats behind the trees'],
 ['Agreement • Two names','maya and alex'],
 ['Agreement • Compound object','the monster hears fwog and cybop'],
 ['Recall • Older clue','the child wants bread. the sailor wants tea. the child wants'],
 ['Recall • Newer clue','the child wants bread. the sailor wants tea. the sailor wants'],
 ['Recall • Ambiguous clue','the robot sees a bird. the robot sees a frog. the robot sees'],
 ['Negation • Flying','a bird can fly but a fish can not'],
 ['Question • How','how is the little robot'],
 ['Story • Midnight','the night is quiet. a bell rings in the forest.'],
 ['Story • Empty stage','the singer walks on the stage but the band'],
 ['Control • Rare words','ultraviolet jellybeans'],
 ['Control • Punctuation','? ! . ? ! .']
]
let html=fs.readFileSync('../cortex/Cortex.html','utf8')
html=html.slice(0,html.indexOf('// Cortex 0.1'))+fs.readFileSync('model.js','utf8')+html.slice(html.indexOf('onmessage=({data})'))
function change(a,b){if(!html.includes(a))throw Error(a);html=html.replace(a,()=>b)}
change('<h1>Cortex</h1>','<h1>Cortex 0.2</h1><a href="../cortex/Cortex.html">Open 0.1 for comparison</a>')
change('Cortex · Manual AI','Cortex 0.2 · Manual AI')
change('05 / UNTRAINED DECODER','06 / UNTRAINED DECODER')
change('tree/main/cortex','tree/main/cortex02')
change('Cortex 0.1 · Seed','Cortex 0.2 · Seed')
change('<option selected>12','<option>12')
change('<option>48','<option selected>48')
change('Run all 24</button>','Run original 24</button><button id="bonus">Run 12 new</button>')
change('const menu=', 'examples.push(...'+JSON.stringify(extra)+')\nconst menu=')
change('all?examples:',"all===2?examples.slice(24):all?examples.slice(0,24):")
change("el('all').onclick","el('bonus').onclick=()=>compare(2)\nel('all').onclick")
change('let i=0,on=true,first',`const samples=[[],[]]
 function stats(rows){
  let matches=0,total=0,repeat=0,peak=0,at=0,word=''
  for(let i=0;i<rows.length;i++){
   const a=rows[i],seen=new Set()
   for(let k=0;k<a.length;k++){
    if(k>=3)seen.add(a.slice(k-3,k+1).join(','))
    for(let j=0;j<i;j++){matches+=a[k]===rows[j][k];total++}
   }
   repeat+=Math.max(0,a.length-3)-seen.size
  }
  for(let k=0;k<rows[0].length;k++){
   const freq=new Map()
   for(const a of rows){
    const n=(freq.get(a[k])||0)+1;freq.set(a[k],n)
    if(n>peak){peak=n;at=k+1;word=a[k]}
   }
  }
  return (100*matches/total).toFixed(2)+'% aligned matches · '+repeat+' repeated 4-token spans · peak “'+word+'” at #'+at+' ('+peak+'/'+rows.length+')'
 }
 let i=0,on=true,first`)
change('const diff=first','samples[0].push(first.steps.map(t=>t.word));samples[1].push(r.steps.map(t=>t.word))\n const diff=first')
change("else{stopBatch();el('progress')",String.raw`else{if(i>1)output.value='ON '+stats(samples[0])+'\nOFF '+stats(samples[1])+'\n'+output.value;stopBatch();el('progress')`)
fs.writeFileSync('Cortex.html',html)
