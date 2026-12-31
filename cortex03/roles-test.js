// Pairwise preferences, separate from free sampling. Omit words absent
// from either version. Both candidates are scored in the same context.
const tests=[
 ['the sandwich','is','eats'],['a window','is','sleeps'],['the blanket','was','drinks'],
 ['a tree','grows','reads'],['the cat','sleeps','flies'],['a star','shines','dances'],
 ['the sun','shines','eats'],['the chair','is','sings'],['the boat','is','reads'],
 ['the man drinks','water','cake'],['the girl eats','cake','water'],['he reads a','book','chair'],
 ['the child opens the','door','milk'],['the teacher writes a','story','window'],
 ['the band plays a','song','house'],['the fish can swim but it can not','fly','swim'],
 ['a bird can fly but a whale can not','fly','swim'],['a whale can swim but a bird can not','swim','fly'],
 ['a bird flies. it can','fly','read'],['the fish swims. it can','swim','read']
]
const versions=[require('../cortex02/model'),require('./model')]
const wins=[0,0]
for(const [prompt,yes,no] of tests){
 if(versions.some(m=>!m.ids.has(yes)||!m.ids.has(no)))continue
 const result=versions.map((m,k)=>{
  let d=new m.Decoder(false),x=d.step(0)
  for(const i of m.promptIds(prompt))x=d.step(i)
  const scores=m.logits(x),margin=scores[m.ids.get(yes)]-scores[m.ids.get(no)]
  wins[k]+=margin>0
  return margin.toFixed(2)
 })
 console.log(prompt,yes,'vs',no,...result)
}
console.log('Wins (0.2, 0.3)',wins)
