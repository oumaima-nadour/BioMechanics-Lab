import {Canvas,useThree,useFrame} from '@react-three/fiber'
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js'
import * as T from 'three'
import {useEffect,useMemo,useRef,useState} from 'react'
import {Maximize,RotateCcw,Plus,Minus} from 'lucide-react'

export const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const webgl=!!document.createElement('canvas').getContext('webgl2')
const cmap=['#34205e','#314e99','#148997','#6ec574','#ffdb45']
function paint(v:number){
 let i=Math.min(3,Math.floor(v*4))
 return new T.Color(cmap[i]).lerp(new T.Color(cmap[i+1]),v*4-i)
}
function Camera({zoom,reset}:{zoom:number,reset:number}){
 const {camera,gl,invalidate}=useThree()
 const controls=useRef<OrbitControls|null>(null)
 useEffect(()=>{
  gl.localClippingEnabled=true
  const c=new OrbitControls(camera,gl.domElement)
  controls.current=c
  c.minDistance=300;c.maxDistance=3100;c.addEventListener('change',()=>invalidate())
  return ()=>c.dispose()
 },[camera])
 useEffect(()=>{controls.current?.reset();invalidate()},[reset])
 useEffect(()=>{camera.zoom=zoom;camera.updateProjectionMatrix();invalidate()},[zoom])
 return null
}
function Model({id,explode,cut,amp,mode,wire,forces,limit,amount,spin,onFailure}:any){
 const [buf,set]=useState<ArrayBuffer>()
 const fem=id.endsWith('.fem')
 const ref=useRef<T.Group>(null)
 useFrame((_,dt)=>{if(spin&&ref.current)ref.current.rotation.y+=dt*.26})
 useEffect(()=>{
  const ac=new AbortController()
  fetch(id,{signal:ac.signal}).then(r=>{if(!r.ok)throw Error(id);return r.arrayBuffer()})
   .then(b=>{
    if(!b.byteLength || b.byteLength%(fem?96:4))throw Error(id)
    if(!ac.signal.aborted)set(b)
   }).catch(()=>{if(!ac.signal.aborted)onFailure(true)})
  return()=>ac.abort()
 },[id])
 const hf=id.startsWith('HF')||id.startsWith('region')
 const center=hf?[45,35,205]:[0,0,245]
 const geom=useMemo(()=>{
  if(!buf)return
  const g=new T.BufferGeometry()
  if(!fem){
   let n=new Uint32Array(buf,0,1)[0]
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(buf.slice(4,4+n*12)),3))
   g.setIndex(new T.BufferAttribute(new Uint32Array(buf,4+n*12),1))
  }else{
   const a=new Float32Array(buf),p=[],vals=[],colors=[]
   for(let i=0;i<a.length;i+=8){
    for(let j=0;j<3;j++)p.push(a[i+j]+amp*a[i+j+3])
    vals.push(mode===1?Math.hypot(a[i+3],a[i+4],a[i+5]):a[i+6])
   }
   const max=vals.reduce((a,b)=>Math.max(a,b),0)
   g.userData.max=max
   for(let i=0;i<vals.length;i++)colors.push(...(mode===2?new T.Color(a[i*8+7]?'#d67d39':'#c8e5d7'):paint(vals[i]/max)).toArray())
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  }
  g.translate(-center[0],-center[1],-center[2]);g.rotateX(-Math.PI/2);g.computeVertexNormals()
  return g
 },[buf,amp,mode])
 useEffect(()=>{if(geom){limit(geom.userData.max||0);return()=>geom.dispose()}},[geom])
 const arrows=useMemo(()=>{
  const group=new T.Group()
  if(forces){
   let max=Math.max(...forces.map((v:number[])=>Math.hypot(...v.slice(3))))
   for(let [x,y,z,a,b,c] of forces){
    let d=new T.Vector3(a,c,-b),len=50*d.length()/max
    if(len<5)continue
    group.add(new T.ArrowHelper(d.normalize(),new T.Vector3(x,z-245,-y).addScaledVector(d,-len),len,0xff6137,6,3))
   }
  }
  return group
 },[forces])
 if(!geom)return null
 const region=+id.charAt(6)
 const planes=cut>=100?[]:[new T.Plane(new T.Vector3(0,0,-1),cut)]
 return <group ref={ref} position-x={explode||0}>
 <mesh geometry={geom}>
 {fem?<meshBasicMaterial vertexColors side={T.DoubleSide} clippingPlanes={planes}/>:<meshStandardMaterial side={T.DoubleSide} clippingPlanes={planes} roughness={.86} color={id.startsWith('region')?['#f2dfbc','#d49150','#18ac85'][region-1]:'#f0dfbd'}/>}
 </mesh>
 {wire&&<mesh geometry={geom}><meshBasicMaterial color="#072d29" wireframe transparent opacity={amount} clippingPlanes={planes}/></mesh>}
 {forces&&<primitive object={arrows}/>}
 </group>
}
function Skeleton(){
 const rig=useMemo(()=>{
  const group=new T.Group()
  const bone=new T.MeshStandardMaterial({color:'#f8ead2'}),accent=new T.MeshStandardMaterial({color:'#00ac74',emissive:'#005b34'}),shadow=new T.MeshStandardMaterial({color:'#514c40'})
  const sphere=new T.SphereGeometry(1,20,14)
  function joint(x:number,y:number,z:number,w:number,h:number,t:number,m=bone){
   const obj=new T.Mesh(sphere,m);obj.position.set(x,y,z);obj.scale.set(w,h,t);group.add(obj)
  }
  function arc(p:number[][],r:number,m=bone){
   const path=new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a)))
   group.add(new T.Mesh(new T.TubeGeometry(path,20,r,8,false),m))
  }
  joint(0,214,0,27,31,25);joint(0,191,7,17,15,13)
  joint(0,111,22,4,28,4)
  for(let i=0;i<23;i++)joint(0,174-i*6.6,-14+Math.cos(i/3)*7,6+i*.11,3,7)
  for(let s of [-1,1]){
   joint(10*s,209,22,7,6,4,shadow)
   arc([[0,158,15],[32*s,164,10],[55*s,157,0]],3)
   for(let j=0;j<10;j++){
    let y=156-j*8,w=31+15*Math.sin(j*.3)
    arc([[0,y,-16],[s*w*.7,y+3,-17],[s*w,y-6,0],[s*w*.62,y-13,19],[s*(4+Math.max(0,j-6)*7),y-9,22]],2.3)
   }
   joint(s*23,32,0,19,22,8)
   arc([[0,32,-8],[s*29,29,-9],[s*17,0,5],[0,7,10]],6)
   const m=s===1?accent:bone
   joint(s*24,18,7,9,9,9,m)
   arc([[s*24,18,7],[s*39,9,2],[s*34,-35,5],[s*26,-94,0]],5,m)
   joint(s*39,9,2,7,8,7,m)
   for(const dx of [-5,5])joint(s*26+dx,-95,0,6,7,7,m)
   joint(s*26,-103,5,9,6,6)
   arc([[s*26,-108,0],[s*25,-152,1],[s*26,-211,0]],5)
   arc([[s*35,-110,0],[s*33,-208,0]],2)
   joint(s*26,-213,0,7,8,8)
   joint(s*29,-222,12,11,6,20)
   joint(s*55,150,0,8,8,8)
   arc([[s*55,150,0],[s*70,76,0]],4)
   joint(s*70,76,0,6,6,6)
   for(const dx of [-4,4])arc([[s*70+dx,75,0],[s*83+dx,8,6]],2.5)
   joint(s*83,0,6,8,10,4)
   for(let j=-2;j<=2;j++)arc([[s*83+j*3,0,6],[s*83+j*5,-25+Math.abs(j)*3,8]],1.4)
  }
  return group
 },[])
 useEffect(()=>()=>rig.traverse(obj=>{if(obj instanceof T.Mesh){obj.geometry.dispose();obj.material.dispose()}}),[rig])
 return <primitive object={rig}/>
}
export function Viewer({id='Athens.bin',split=0,cut=100,amp=0,mode=0,wire=false,forces,home=false,spin=false,amount=.65}:any){
 const [zoom,Z]=useState(1),[key,K]=useState(0),[max,M]=useState(0),[lost,L]=useState(false)
 const fem=id.endsWith('.fem')
 const fallback=!webgl||lost||location.search.includes('2d')
 const tilt=home?-.67:0
 return <div className={'viewer '+(home?'hero':'')}>
 {fallback?<><img className="fallback" src={'figures/phase6/'+(fem?'scenarios':'Athens')+'.png'}/><small>2D · figure fixe {lost?"· modèle 3D indisponible":""}</small></>:<>
 <div className="rings"/>
 <Canvas frameloop={spin&&!reduced?'always':'demand'} dpr={[1,1.6]} camera={{position:[0,0,920],fov:35,near:1,far:5000}} gl={{antialias:true,alpha:true}} onCreated={({gl})=>gl.domElement.addEventListener('webglcontextlost',()=>L(true))}>
 <Camera zoom={zoom} reset={key}/><hemisphereLight args={['#fff8ef','#628780',1.2]}/><directionalLight position={[-420,450,300]} intensity={2.3}/><directionalLight position={[300,40,-300]} color="#fff4d2" intensity={3}/>
 <group rotation-z={tilt} scale={home?1.1:fem?.87:1}>
 {id==='body'?<Skeleton/>:([id]).map((file,i)=><Model key={file} id={file} explode={(i-1)*split*(id==='layers'?1:0)} {...{cut,amp,mode,wire,forces,spin:spin&&!reduced,amount}} onFailure={L} limit={M}/>)}
 </group></Canvas>
 <div className="tools">{[Plus,Minus,RotateCcw,Maximize].map((I,i)=><button key={i} title={['Agrandir','Réduire','Recentrer','Plein écran'][i]} onClick={e=>{if(i<2)Z(Math.max(.45,Math.min(4,zoom*(i?.8:1.25))));else if(i===2){K(key+1);Z(1)}else document.fullscreenElement?document.exitFullscreen():e.currentTarget.parentElement!.parentElement!.requestFullscreen()}}><I size={17}/></button>)}</div>
 {fem&&<div className="scale">{mode===2?'Orange · appuis fixes':<>{mode?'Déplacement · mm':'von Mises · MPa'}<i style={{background:'linear-gradient(90deg,'+cmap.join(',')+')'}}/>0 <span style={{float:'right'}}>{max.toFixed(3)}</span></>}</div>}
 </>}
 </div>
}
