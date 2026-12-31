const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict')
const html=fs.readFileSync('Cortex.html','utf8')
const nodes={}
function node(){return {children:[],value:'',replaceChildren(){this.children=[]},append(b){this.children.push(b)},add(b){this.append(b)},click(){this.onclick()}}}
global.document={getElementById:k=>nodes[k]??=node(),createElement:node}
global.Option=class{}
global.Worker=class{
 terminate(){this.done=true}
 postMessage(args){setImmediate(()=>{if(this.done)return;const r=require('./model').generate(...args);this.onmessage({data:{labels:[],steps:r.trace.map(t=>({...t,word:require('./model').words[t.i]})),text:r.text}})})}
}
const worker=html.split('text/plain">\n')[1].split('</script>')[0]
assert(worker.startsWith(fs.readFileSync('model.js','utf8')))
const box={TextEncoder,TextDecoder,postMessage:r=>assert.equal(r.steps.length,48)}
vm.runInNewContext(worker,box);box.onmessage({data:['a bird',2763,.8,48,true]})
for(const [id,val] of Object.entries({seed:2763,heat:.8,length:48}))document.getElementById(id).value=val
new Function(html.split('<script>')[1].split('</script>')[0])()
const suite=process.argv[2]||'all'
nodes[suite].click()
process.once('beforeExit',()=>{
 const a=nodes.report.value
 console.log(nodes.progress.textContent,a.slice(0,480))
 assert.equal(a.split('OFF:').length,({all:24,bonus:12,roles:24,full:60})[suite]+1)
 assert(a.includes('longest match'))
})
