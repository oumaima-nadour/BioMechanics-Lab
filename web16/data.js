const queue=new Map(),cache=new Map()
window.receive16=async (key,str)=>{
 const {resolve,reject}=queue.get(key)
 try{
  const bytes=Uint8Array.from(atob(str),c=>c.charCodeAt(0))
  const r=new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip')))
  const obj=key==='athens'?await r.arrayBuffer():await r.json()
  if(cache.size>=10)cache.delete(cache.keys().next().value)
  cache.set(key,obj);resolve(obj)
 }catch(e){reject(e)}finally{queue.delete(key)}
}
export function load(key){
 if(cache.has(key))return Promise.resolve(cache.get(key))
 if(queue.has(key))return queue.get(key).promise
 let resolve,reject
 const promise=new Promise((a,b)=>{resolve=a;reject=b})
 queue.set(key,{resolve,reject,promise})
 const tag=document.createElement('script')
 tag.src='assets/'+key+'.js'
 tag.onerror=()=>{queue.delete(key);reject(Error(key))}
 tag.onload=()=>tag.remove()
 document.head.append(tag)
 return promise
}
export const fmt=n=>Number.isFinite(+n)?Number((+n).toPrecision(4)).toString():'—'
export function principal([x,y,z,a,b,c],strain=false){
 if(strain){a/=2;b/=2;c/=2}
 const m=(x+y+z)/3
 x-=m;y-=m;z-=m
 const p=Math.sqrt((x*x+y*y+z*z+2*(a*a+b*b+c*c))/6)
 if(!p)return [m,m,m]
 const r=(x*y*z+2*a*b*c-x*b*b-y*c*c-z*a*a)/(2*p**3)
 const theta=Math.acos(Math.min(1,Math.max(-1,r)))/3
 const hi=m+2*p*Math.cos(theta),lo=m+2*p*Math.cos(theta+2*Math.PI/3)
 return [hi,3*m-hi-lo,lo]
}
export const mises=([x,y,z])=>Math.hypot(x-y,y-z,z-x)/Math.SQRT2
export function enrich(a){
 if(!a.ps){a.ps=a.s.map(v=>principal(v));a.pe=a.e.map(v=>principal(v,true));a.vm=a.ps.map(mises);a.norm=a.u.map(v=>Math.hypot(...v))}
 return a
}
export function nearest(rows,u){
 return rows.reduce((best,v,i)=>Math.abs(v.U-u)<Math.abs(rows[best].U-u)?i:best,0)
}
