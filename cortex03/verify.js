const assert=require('node:assert/strict'),measure=require('./metrics'),fs=require('fs')
const old=fs.readFileSync('../cortex02/Cortex.html','utf8'),html=fs.readFileSync('Cortex.html','utf8')
for(const prefix of ['const examples=','examples.push(...']){
 const orig=old.split('\n').find(l=>l.startsWith(prefix))
 assert(html.includes(orig))
}
assert.equal(require('./prompts.json').length,24)
const m=measure([['a','b','c','d','e'],['b','c','d','e','x'],['a','b','x','d','e']])
assert.equal(m.pairs,1);assert.deepEqual(m.longest,['b','c','d','e'])
assert.equal(m.repeated,0)
assert.equal(measure([['a','a','a','a','a'],['x']]).repeated,1)
for(const file of ['baseline','results','baseline-773','results-773']){
 const data=fs.readFileSync(file+'.txt','utf8').split('\n')
 const stats=data.filter(l=>/^O(N|FF) \{/.test(l)).map(l=>JSON.parse(l.slice(l.indexOf('{'))))
 assert.equal(stats.length,6)
 const tokens=tag=>data.filter(l=>l.startsWith(tag+':')).map(l=>l.slice(tag.length+2).split(' ').flatMap(t=>t.match(/[a-z]+|[.,!?]|<..>/g)||[]))
 for(const tag of ['ON','OFF']){
  const runs=tokens(tag)
  assert.equal(runs.length,60)
  assert(runs.every(a=>a.length===48))
  const all=measure(runs)
  console.log(file,tag,all.aligned,'shared pairs',all.pairs,'/ 1770; longest',all.longest.length,'examples',all.which,'within repeats',all.repeated)
  const a=measure(runs.slice(0,24))
  assert.deepEqual(a,stats[tag==='ON'?0:1])
  console.log(' Original 24:',a.aligned,a.pairs,a.longest.length)
 }
}
