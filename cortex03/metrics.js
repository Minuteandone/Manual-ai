// Longest common contiguous passage over every pair of different rows.
// Use token identities, including punctuation. No alignment requirement.
function measure(rows){
 let matches=0,total=0,repeated=0,pairs=0,longest=[],which=[],peak=0,at=0,word=''
 const hist=[]
 for(let i=0;i<rows.length;i++){
  const a=rows[i],seen=new Set()
  for(let k=0;k<a.length;k++){
   if(k>=3)seen.add(JSON.stringify(a.slice(k-3,k+1)))
   const h=hist[k]??=new Map(),n=1+(h.get(a[k])||0)
   h.set(a[k],n)
   if(n>peak){peak=n;word=a[k];at=k+1}
  }
  repeated+=Math.max(0,a.length-3)-seen.size
  for(let j=0;j<i;j++){
   const b=rows[j],dp=new Uint16Array(b.length+1)
   let best=0
   for(let k=0;k<a.length;k++){
    if(k<b.length){total++;matches+=a[k]===b[k]}
    for(let u=b.length;u>=1;u--){
     dp[u]=a[k]===b[u-1]?dp[u-1]+1:0
     best=Math.max(best,dp[u])
     if(dp[u]>longest.length){longest=a.slice(k+1-dp[u],k+1);which=[j+1,i+1]}
    }
   }
   pairs+=best>=4
  }
 }
 return {aligned:total?(100*matches/total).toFixed(2)+'%':'n/a',repeated,pairs,longest,which,peak,word,at}
}
if(typeof module!=='undefined')module.exports=measure
