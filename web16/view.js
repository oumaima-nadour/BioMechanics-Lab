import * as T from 'three'
import {OrbitControls} from '../node_modules/three/examples/jsm/controls/OrbitControls.js'
import {fmt,enrich} from './data.js'
const V=(...p)=>new T.Vector3(...p)
const colors=['#d9e5c3','#83ceaa','#059681','#004838','#efae43','#ba4324'].map(c=>new T.Color(c))
const color=v=>{const t=Math.max(0,Math.min(1,v))*5,i=Math.min(4,Math.floor(t));return colors[i].clone().lerp(colors[i+1],t-i)}
const edges=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]]
const mat=e=>new T.Color(e===17?'#f2dcad':e===1?'#169b83':'#a96234')
function skin(m,split){
 const faces=new Map()
 m.t.forEach((t,id)=>t.forEach((_,j)=>{
 const f=t.filter((_,i)=>i!==j),key=(split?m.E[id]+'|':'')+[...f].sort((a,b)=>a-b).join(':')
 if(faces.has(key))faces.delete(key);else faces.set(key,{f,id})
 }))
 return [...faces.values()]
}
function geometry(pos,cols){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 if(cols)g.computeVertexNormals()
 if(cols)g.setAttribute('color',new T.Float32BufferAttribute(cols,3))
 return g
}
export function view(host,bone=false,flat=false,pick=()=>{}){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.0005,100)
 let renderer,canvas,controls,surface,hit=[],pts,points,model,state,options,dead=false
 if(!flat)try{renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})}catch{}
 canvas=renderer?.domElement||document.createElement('canvas')
 host.prepend(canvas)
 const size=bone?490:1,center=bone?V(0,0,245):V(1,.5,.15)
 const transform=p=>bone?V(p[0],p[2],-p[1]).sub(V(0,245,0)).divideScalar(size):V(...p).sub(center)
 function render(){if(renderer&&!dead)renderer.render(scene,cam)}
 if(renderer){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.7))
 controls=new OrbitControls(cam,canvas);controls.minDistance=.012;controls.maxDistance=12
 controls.addEventListener('change',render)
 scene.add(new T.HemisphereLight(0xfff9e7,0x457063,1.7))
 const light=new T.DirectionalLight(0xfff6dd,2.1);light.position.set(-3,4,3);scene.add(light)
 }else host.classList.add('flat')
 const group=new T.Group();scene.add(group)
 function orient(dir='oblique',tilt=0){
 if(!renderer)return
 controls.target.set(0,0,0)
 cam.position.copy(dir==='profil'?V(1,0,0):dir==='dessus'?V(0,1,.001):bone||dir==='face'?V(0,0,1):V(.48,.35,1)).normalize().multiplyScalar(bone?2.02:Math.max(2.6,4/cam.aspect))
 cam.up.set(0,1,0);group.rotation.z=tilt;controls.update();render()
 }
 function resize(){
 if(!host.clientWidth||!host.clientHeight)return
 cam.aspect=host.clientWidth/host.clientHeight;cam.updateProjectionMatrix()
 if(renderer){renderer.setSize(host.clientWidth,host.clientHeight);render()}
 else{canvas.width=host.clientWidth*2;canvas.height=host.clientHeight*2;if(model)draw(model,state,options)}
 }
 const observer=new ResizeObserver(resize);observer.observe(host);resize();orient()
 function clear(){
 for(const obj of [...group.children]){obj.geometry.dispose();obj.material.dispose();group.remove(obj)}
 }
 function add(g,material,type=T.Mesh){const obj=new type(g,material);group.add(obj);return obj}
 function smooth(buffer){
 if(!renderer||dead)return false
 clear()
 const n=new Uint32Array(buffer,0,1)[0],g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(buffer.slice(4,4+12*n)),3))
 g.setIndex(new T.BufferAttribute(new Uint32Array(buffer,4+n*12),1))
 g.translate(0,0,-245);g.rotateX(-Math.PI/2);g.scale(1/490,1/490,1/490);g.computeVertexNormals()
 add(g,new T.MeshStandardMaterial({color:0xf3dbab,roughness:.78,side:T.DoubleSide}))
 surface=null;pts=null;render();return true
 }
 function draw(m,a,o){
 if(dead)return
 model=m;state=a;options=o;clear();enrich(a)
 const {field='d',axis=-1,slice=50,split=false,opacity=1,iso=false,level=.8,wire=false,nodes=false,component=0,factor=1,kind=1,id=-1}=o
 const values=field==='mat'?m.E:field==='d'?a.d:field==='ps'||field==='pe'?a[field].map(v=>v[component]*factor):a[field].map(v=>v*factor)
 const nodal=field==='norm'||field==='d'
 const low=field==='d'?0:Math.min(...values),high=field==='d'?1:Math.max(...values)
 const legend=host.querySelector('.legend')
 if(legend)legend.innerHTML=field==='mat'?'● Cortex · 17 &nbsp; <b>● Trabéculaire · 1</b> &nbsp; ● Centre · 0,01 GPa':fmt(low)+' <i></i> '+fmt(high)+' '+(bone?({norm:'mm',ps:'MPa',vm:'MPa'}[field]||''):'*')
 const plane=axis<0?[]:m.x.map(v=>v[axis]),cut=axis<0?0:Math.min(...plane)+(Math.max(...plane)-Math.min(...plane))*slice/100
 const p=m.x.map(transform),pos=[],cols=[],lines=[],ip=[],proj=[]
 const offset=j=>split?(m.E[j]===17?-.2:m.E[j]===1?0:.2):0
 hit=[];points=[];pts=null
 function polygon(q,j,isIso=false){
 if(q.length<3)return
 const shift=offset(j),v=q.map(({x,value})=>({x:x.clone().add(V(shift,0,0)),c:field==='mat'?mat(m.E[j]):color(((nodal?value:values[j])-low)/(high-low||1))}))
 for(let k=1;k<v.length-1;k++){
 const f=[v[0],v[k],v[k+1]]
 if(!renderer)proj.push({f,j,isIso,depth:f.reduce((s,r)=>s+r.x.z,0)})
 for(const r of f){(isIso?ip:pos).push(...r.x.toArray());if(!isIso)cols.push(...r.c.toArray())}
 if(!isIso)hit.push(j)
 }
 if(wire&&!isIso)v.forEach((r,i)=>lines.push(...r.x.toArray(),...v[(i+1)%v.length].x.toArray()))
 }
 const point=i=>({x:p[i],value:nodal?values[i]:0,h:plane[i]})
 const mix=(l,r,t)=>({x:l.x.clone().lerp(r.x,t),value:l.value+t*(r.value-l.value),h:l.h+t*(r.h-l.h)})
 function clip(q){
 if(axis<0)return q
 const out=[]
 q.forEach((l,i)=>{const r=q[(i+1)%q.length]
 if(l.h<=cut)out.push(l)
 if((l.h-cut)*(r.h-cut)<0)out.push(mix(l,r,(cut-l.h)/(r.h-l.h)))})
 return out
 }
 function section(t,v,k){
 const q=[]
 for(const [i,j] of edges){
 const l=t[i],r=t[j]
 if((v[l]<k)===(v[r]<k))continue
 const z=mix(point(l),point(r),(k-v[l])/(v[r]-v[l]))
 if(!q.some(w=>w.x.distanceToSquared(z.x)<1e-18))q.push(z)
 }
 if(q.length<4)return q
 const c=q.reduce((s,r)=>s.add(r.x),V()).multiplyScalar(.25),u=q[0].x.clone().sub(c).normalize(),w=q[1].x.clone().sub(c)
 let normal=u.clone().cross(w)
 if(normal.lengthSq()<1e-18)normal=u.clone().cross(q[2].x.clone().sub(c))
 w.copy(normal).cross(u).normalize()
 const angle=r=>{const z=r.x.clone().sub(c);return Math.atan2(z.dot(w),z.dot(u))}
 return q.sort((a,b)=>angle(a)-angle(b))
 }
 const faces=split?(m.parts??=skin(m,true)):(m.skin??=skin(m,false))
 for(const {f,id:j} of faces)polygon(clip(f.map(point)),j)
 if(axis>=0||iso)m.t.forEach((t,j)=>{
 if(axis>=0)polygon(section(t,plane,cut),j)
 if(iso)polygon(clip(section(t,a.d,level)),j,true)
 })
 if(!renderer){
 const ctx=canvas.getContext('2d'),W=canvas.width,H=canvas.height,s=Math.min(W/(bone?.68:2.3),H/1.13)
 ctx.clearRect(0,0,W,H)
 proj.sort((a,b)=>a.depth-b.depth||a.isIso-b.isIso)
 for(const {f,j,isIso} of proj){
 ctx.beginPath();f.forEach(r=>ctx.lineTo(W/2+s*r.x.x,H/2-s*r.x.y));ctx.closePath()
 ctx.globalAlpha=isIso?1:iso?.08:opacity
 ctx.fillStyle=isIso?'#c35e27':f.reduce((c,r)=>c.add(r.c),new T.Color(0)).multiplyScalar(1/3).getStyle();ctx.fill()
 if(wire||kind&&j===id){ctx.strokeStyle=j===id?'orange':'#06483966';ctx.stroke()}
 }
 ctx.globalAlpha=1;return
 }
 const alpha=iso?.1:opacity
 const Material=field==='mat'?T.MeshStandardMaterial:T.MeshBasicMaterial
 surface=add(geometry(pos,cols),new Material({vertexColors:true,side:T.DoubleSide,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:1}))
 if(lines.length)add(geometry(lines),new T.LineBasicMaterial({color:'#123e35',transparent:true,opacity:iso?.12:.34}),T.LineSegments)
 if(ip.length)add(geometry(ip),new T.MeshStandardMaterial({color:'#de712e',side:T.DoubleSide}),T.Mesh)
 if(nodes){
 const coords=[]
 m.t.forEach((t,j)=>t.forEach(i=>{if(axis<0||plane[i]<=cut){points.push(i);coords.push(...p[i].clone().add(V(offset(j),0,0)).toArray())}}))
 pts=add(geometry(coords),new T.PointsMaterial({color:'#052d27',size:5,sizeAttenuation:false}),T.Points)
 }
 if(id>=0){
 const j=kind?id:m.t.findIndex(t=>t.includes(id)),t=m.t[j],dx=offset(j)
 const marker=kind?add(geometry(edges.flatMap(e=>e.flatMap(k=>p[t[k]].toArray()))),new T.LineBasicMaterial({color:'#ff7925',depthTest:false,transparent:true}),T.LineSegments):add(new T.SphereGeometry(bone?.004:.015),new T.MeshBasicMaterial({color:'#ff7925',depthTest:false,transparent:true}))
 if(!kind)marker.position.copy(p[id])
 marker.position.x+=dx;marker.renderOrder=12
 }
 render()
 }
 let start
 canvas.onpointerdown=e=>start=[e.clientX,e.clientY]
 canvas.onclick=e=>{
 if(!surface||!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>4)return
 const rect=canvas.getBoundingClientRect(),ray=new T.Raycaster()
 ray.params.Points.threshold=bone?.004:.015
 ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),cam)
 const item=ray.intersectObject(surface)[0]
 if(!options.kind&&pts){const pt=ray.intersectObject(pts)[0];if(pt&&(!item||pt.distance<=item.distance+ray.params.Points.threshold))return pick(points[pt.index])}
 if(item){
 const j=hit[item.faceIndex],t=model.t[j]
 const distance=i=>transform(model.x[i]).add(V(options.split?(model.E[j]===17?-.2:model.E[j]===1?0:.2):0,0,0)).distanceTo(item.point)
 pick(options.kind?j:t.reduce((a,b)=>distance(a)<distance(b)?a:b))
 }
 }
 return {draw,orient,smooth,spin:y=>{group.rotation.y=y;render()},dispose(){dead=true;observer.disconnect();clear();controls?.dispose();renderer?.dispose();renderer?.forceContextLoss();canvas.remove()}}
}
