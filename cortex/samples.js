const m=require('./model')
for(let s of ['the frog','music','i','the cat likes milk. the cat likes','fwog and cybop','why','the dog is'])console.log(s,'|',m.generate(s,2763,.8,24).text)
