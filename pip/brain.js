// Lossless tokenizer. IDs are local to this session.
class Codec {
  vocab=[]; ids=new Map()
  encode(s){
    return (s.match(/[\p{L}\p{M}\p{N}'’-]+|\s+|./gu)||[]).map(t=>{
      if(!this.ids.has(t)) this.ids.set(t,this.vocab.push(t)-1)
      return this.ids.get(t)
    })
  }
  decode(ids){return ids.map(i=>this.vocab[i]).join('')}
}
class Brain {
  codec=new Codec()
  facts=new Map()
  rules=new Map()
  last=''
  // Breadth-first forward chaining. Keep the shortest proof per conclusion.
  infer(name){
    const known=new Map()
    const add=(key,path)=>{if(!known.has(key)) known.set(key,path)}
    for(const [key,line] of this.facts.get(name)||[]) add(key,[line])
    for(const [key,path] of known){
      for(const [out,line] of this.rules.get(key)||[]) add(out,[...path,line])
    }
    return known
  }
  ask(raw){
    const ids=this.codec.encode(raw)
    this.tokens=ids.map(i=>[i,this.codec.vocab[i]])
    const s=this.tokens.map(([,t])=>t.toLowerCase()).join('').trim().replace(/[.!?]+$/,'').replace(/\s+/g,' ')
    const subject=x=>x==='it'?this.last:x
    const prop=(verb,x)=> (verb==='can'?'can ':'is ')+x
    let m
    if(s==='reset'){this.facts.clear();this.rules.clear();this.last='';return 'Memory cleared.'}
    if(s==='memory') return [...this.facts.values(),...this.rules.values()].flatMap(x=>[...x.values()]).join('\n')||'Empty.'
    if(/^(hi|hey|hello|help)$/.test(s)) return 'Give me facts like “Pip is tiny” and rules like “If something is tiny then it can hide”. Ask “Can Pip hide?”'
    if(m=s.match(/^if something (is|can) (.+?) then it (is|can) (.+)$/)){
      const key=prop(m[1],m[2])
      if(!this.rules.has(key)) this.rules.set(key,new Map())
      this.rules.get(key).set(prop(m[3],m[4]),s)
      return 'Rule added.'
    }
    if(m=s.match(/^(?:why )?(is|can) (\S+) (.+)$/)){
      const name=subject(m[2]),key=prop(m[1],m[3])
      if(!name)return 'Who is “it”?'
      this.last=name
      const known=this.infer(name)
      const opposite=prop(m[1],m[3].startsWith('not ')?m[3].slice(4):'not '+m[3])
      const yes=known.get(key),no=known.get(opposite)
      if(yes&&no)return 'Conflict!\n'+yes.join('\n')+'\nvs.\n'+no.join('\n')
      if(!yes&&!no)return 'Unknown. I have no proof either way.'
      return (yes?'Yes. ':'No. ')+name+' '+(yes?key:opposite)+'.\n'+(yes||no).map((v,i)=>(i+1)+'. '+v).join('\n')
    }
    if(m=s.match(/^what do you know about (\S+)$/)){
      const name=subject(m[1]); this.last=name
      return [...this.infer(name).keys()].map(k=>name+' '+k+'.').join('\n')||'Nothing yet.'
    }
    if(m=s.match(/^(\S+) (is|can) (.+)$/)){
      if(/^(who|what|where|when|why|how|if)$/.test(m[1])||raw.trim().endsWith('?'))return 'Try “Is Pip tiny?”'
      const name=subject(m[1]),key=prop(m[2],m[3])
      if(!name)return 'Who is “it”?'
      this.last=name
      if(!this.facts.has(name))this.facts.set(name,new Map())
      this.facts.get(name).set(key,name+' '+key)
      return 'Stored • '+name+' '+key
    }
    return 'I missed that. Type help for my grammar.'
  }
}
if(typeof module!=='undefined')module.exports={Brain,Codec}
