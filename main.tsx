import {useEffect,useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {Viewer,reduced} from './Viewer'
import {law,voxel,hist} from './science'
import {Play,ScanLine,BookOpen,Box,ArrowUpRight,ChartNoAxesCombined,Layers,MonitorPlay,Pause,Maximize,X,ChevronRight,ChevronLeft,Orbit,Move3d,Activity} from 'lucide-react'
import {lazy,Suspense} from 'react'
import './style.css'
let d:any
type Row=Record<string,string>
const num=(x:any,n=3)=>Number(x).toFixed(n).replace('.',',')
const titles=['Atlas du fémur','Explorateur anatomique','Imagerie tomographique','Éléments finis','Incertitudes & validation','Bibliothèque scientifique']
const labels=['Atlas','Anatomie','Scanner CT','Calcul FEM','Validation','Bibliothèque']
const icon=[Orbit,Layers,ScanLine,Box,ChartNoAxesCombined,BookOpen]
const choices=['Compression','Flexion','Torsion','Combiné']
const option=(arr:string[],i:number,set:(n:number)=>void)=><select value={i} onChange={e=>set(+e.target.value)} aria-label={arr[0]}>{arr.map((a,j)=><option key={j} value={j}>{a}</option>)}</select>
const slider=(text:string,value:number,set:(n:number)=>void,min:number,max:number)=><label>{text}<strong>{value}</strong><input type="range" min={min} max={max} value={value} onChange={e=>set(+e.target.value)}/></label>
const Plot=lazy(()=>import('./Plot'))
function Chart(props:any){return <Suspense fallback={<p>Chargement du graphique…</p>}><Plot {...props}/></Suspense>}
const surfaces=['1 200','1 800','2 400','3 000']
const conv=(o:number)=>d.averaged.filter((r:Row)=>+r.order===o&&+r.samples===128).map((r:Row)=>+r.disp_mm)
function Home({go}:any){
 let r=d.averaged[7]
 return <><div className="grid home"><section className="stage">
 <Viewer home/>
 <div className="tag"><b/> SURFACE 3D</div><div className="caption"><small>01 / ATHÈNES</small><h2>Fémur gauche</h2><span>Photogrammétrie · mm</span></div>
 <button className="primary explore" onClick={()=>go(1)}>Explorer <ArrowUpRight/></button>
 </section>
 <aside><section className="dark card"><small><Activity size={16}/> RÉPONSE MÉCANIQUE</small>
 <p>Rigidité apparente</p><div className="big">{num(r.K_N_mm,1)} <em>N/mm</em></div>
 <hr/>T10 · Fractions volumiques · 300 N</section>
 <section className="card"><div className="row"><h3>Convergence</h3><button title="Voir les études" onClick={()=>go(4)}><ArrowUpRight size={19}/></button></div>
 Déplacement T10 (mm) · Faces de surface
 <Chart h={155} x={surfaces} series={[conv(2)]}/>
 <div className="note">Dernier pas −0,98 % · convergence partielle</div></section></aside></div>
 <div className="shortcuts">{['Anatomie 3D','Calibration CT','Simulation FEM','Incertitudes'].map((s,i)=>{let I=icon[i+1];return <button key={s} onClick={()=>go(i+1)}><I/><span>{s}</span><ChevronRight size={16}/></button>})}</div></>
}
function Anatomy(){
 const [cut,C]=useState(100)
 return <div className="grid"><Viewer id="Athens.bin" cut={cut}/>
 <section className="card"><small>ATHÈNES · MILLIMÈTRES</small>
 {slider('Coupe en profondeur (mm)',cut,C,-65,100)}
 <p>Glisser pour tourner et utiliser la molette pour zoomer. La coupe est visuelle.</p>
 <h3>Collection d’Athènes</h3>
 <p>Surface photogrammétrique observée. Les tissus internes du modèle mécanique sont hypothétiques. Aucune densité HFValid transférée.</p>
 <a href="credits5.txt">Source et attribution · CC BY 4.0</a></section></div>
}
function CT(){
 const [hu,H]=useState(500)
 const [rho,e]=law(hu)
 return <><div className="grid"><section className="dark card"><small>HFVALID · RÉSULTATS AGRÉGÉS</small>
 <h2>Calibration du scanner</h2><p>Les tissus segmentés sont estimés par seuils, sans validation expérimentale. Cette édition exclut les coupes et les volumes individuels.</p>
 <p>Une seule résolution de maillage. La rigidité dépend du choix de borner ou d’extrapoler les valeurs.</p></section>
 <section className="card"><small>CONVERSION DE RÉFÉRENCE</small>
 <p>Les unités Hounsfield expriment l’atténuation relative à l’eau. Le fantôme relie les HU à la densité minérale.</p>
 {slider('Intensité de référence (HU)',hu,H,-190,1779)}
 {num(rho)} g HA/cm³ · E borné {num(e/1000)} GPa
 <p>Extrapolé · {num(law(hu,false)[1]/1000)} GPa</p>
 <div className="note">42,3 % du volume mécanique hors gamme (50–800 mg HA/cm³).</div></section></div>
 <section className="card"><h3>Calibration · HU → densité → module</h3>
 <p>ρ = (−4,85994 + 0,811847 HU) / 1 000 · E = max(14 664 × (0,079 + 0,8772 ρ)¹·⁴⁹, 1) MPa</p>
 <img src="figures/phase6/calibration.png"/>{d.ct_models.map((r:Row,j:number)=><p key={j}>{['Homogène','Régions','Borné','Extrapolé'][j]} · {num(r.K_N_mm,1)} N/mm</p>)}</section></>
}
function FEM(){
 const [i,I]=useState(0),[j,J]=useState(0),[amp,A]=useState(0),[mode,M]=useState(0),[wire,W]=useState(true),[load,L]=useState(true),[msg,B]=useState('')
 const k=j===1?'T4':j===2?'average_T10':['T10','bending','torsion','combined'][i]
 const r=j===1?d.comparison[12]:j===2?d.averaged[7]:d.scenarios[i]
 return <div className="grid"><Viewer id={k+'.fem'} {...{amp,mode,wire}} forces={load?d.forces[k]:null}/>
 <section className="card"><small>ATHÈNES · 6 373 TÉTRAÈDRES</small>
 <fieldset disabled={msg.includes('cours')}>
 {option(choices,i,v=>{I(v);J(0);B('')})}
 {option(i?['T10 · régions']:['T10 · régions','T4 · régions','T10 · fractions'],j,v=>{J(v);B('')})}</fieldset>
 {option(['von Mises · centroïdes','Déplacements · nœuds','Appuis · z < 24 mm'],mode,M)}
 {slider('Amplification visuelle ×',amp,A,0,20)}
 <label><input type="checkbox" checked={wire} onChange={()=>W(!wire)}/> Maillage</label> <label><input type="checkbox" checked={load} onChange={()=>L(!load)}/> Charges</label>
 <p>{['−300 N suivant z','+50 N suivant x','1 N·m suivant z','−300 N, +50 N et 1 N·m'][i]} · forces nodales principales, flèches normalisées sur la forme initiale.</p>
 <div className="note">U = {num(r.U_J,6)} J · |u|max = {num(r.umax_mm)} mm<br/>Diaphyse · {num(r.shaft_MPa)} MPa</div>
 <p>Champs précalculés en surface. Échelle limitée aux faces visibles du modèle initial. T10 subdivisé aux milieux. Les contraintes aux appuis restent sensibles au maillage.</p>
 <p>Résultats précalculés · aucun recalcul en ligne.</p>
 </section></div>
}
function Validation(){
 const [i,I]=useState(0),r=d.physical_summary[i],vals=d.physical.map((a:Row)=>+a[r.response])
 const m=Math.max(...vals)
 return <div className="two"><section className="card"><small>LATIN HYPERCUBE · 64 CAS T10</small>
 {option(['Déplacement (mm)','Rigidité (N/mm)','Énergie (J)','Diaphyse (MPa)','Col (MPa)','Pic aux appuis (MPa)'],i,I)}
 Effectifs par borne inférieure · maximum {num(m)}
 <Chart bar x={hist(vals).map((_,j)=>num(j*m/10,2))} series={[hist(vals)]}/>
 P5 · {num(r.q05)}　 Médiane · {num(r.median)}　 P95 · {num(r.q95)}
 <h3>Corrélations de Spearman</h3>
 <Chart bar x={['Cortex','Trab.','Cœur','Épaisseur','Angle']} series={[d.physical_correlations.filter((a:Row)=>a.response===r.response).map((a:Row)=>+a.spearman)]}/>
 Plages hypothétiques, sans portée populationnelle.</section>
 <section className="card"><small>VÉRIFICATION NUMÉRIQUE</small><h3>Déplacement (mm) par nombre de faces</h3>
 T10 en vert · T4 en orange · fractions volumiques
 <Chart x={surfaces} series={[conv(2),conv(1)]}/>
 <p>Dernier pas T10 −0,98 % par fractions et −27,24 % au centroïde. Les interfaces se fragmentent et les pics aux appuis varient encore de 21 % par fractions.</p>
 <h3>Contrôle indépendant · scikit-fem</h3>
 {d.independent.map((a:Row)=><p key={a.order}>{a.order==='1'?'T4':'T10'} · erreur relative en déplacement {(+a.u_rel).toExponential(2)}</p>)}
 <a href="phase4.md">Cas analytiques · traction, flexion, torsion</a>
 <p>Le calcul homogène partage les charges et les appuis de référence. Aucun essai expérimental apparié.</p></section></div>
}
function Library(){
 const [i,I]=useState(0),[j,J]=useState(0),[body,B]=useState('')
 const docs=[...d.docs,'credits5.txt','credits6.txt']
 useEffect(()=>{
  const ac=new AbortController()
  B('Chargement…')
  fetch(docs[i],{signal:ac.signal}).then(r=>{if(!r.ok)throw Error();return r.text()})
    .then(x=>{if(!ac.signal.aborted)B(x)})
    .catch(()=>{if(!ac.signal.aborted)B('Document indisponible')})
  return()=>ac.abort()
 },[i])
 return <><div className="pipeline">{['Scanner CT','Segmentation','Reconstruction','Maillage','Propriétés','Résolution FEM','Validation & incertitudes'].map(a=><span key={a}>{a} →</span>)}</div>
 <div className="two"><section className="card"><small>RAPPORTS & RÉFÉRENCES</small>{option(docs,i,I)}<a download href={docs[i]}>Télécharger la source</a><pre>{body}</pre></section>
 <section className="card"><small>FIGURES SCIENTIFIQUES</small>{option(d.figs,j,J)}<a href={d.figs[j]}><img src={d.figs[j]}/></a><p>Barre élastique · δ = FL / EA</p><p>Élasticité discrétisée · Ku = f</p><p>Énergie · U = ½ uᵀKu</p></section></div></>
}
const story=[
 ['Situer le fémur','Schéma pédagogique simplifié du squelette. Comment la géométrie influence-t-elle la rigidité ?','body'],
 ['De la surface au solide','La collection d’Athènes fournit la surface photogrammétrique. Les matériaux internes restent hypothétiques.','Athens.bin'],
 ['Observation et hypothèse','La surface d’Athènes est mesurée. Les tissus internes sont estimés.','Athens.bin'],
 ['Discrétiser','Retour à Athènes. Le modèle T10 comporte 6 373 tétraèdres. Le système Ku = f relie les forces aux déplacements.','T10.fem'],
 ['Charger la tête','Compression excentrée de 300 N. Les faces distales sous 24 mm sont bloquées. Les flèches illustrent la charge nodale.','T10.fem'],
 ['Lire les contraintes','Champ précalculé de von Mises. Énergie élastique de 0,06444 J. La déformée est amplifiée dix fois.','T10.fem'],
 ['Étudier les incertitudes','64 tirages Latin Hypercube. La direction du chargement domine dans les plages testées. Corrélation avec le déplacement −0,961.','uncertainty'],
 ['Reconnaître les limites','Dernier écart de déplacement T10 de −0,98 % par fractions, contre −27,24 % par régions. La convergence générale reste ouverte. Aucune validation clinique.','refinement']]
function Film({intro,end}:any){
 const sec=intro?5:27,n=intro?6:8,[time,T]=useState(0),[play,P]=useState(!reduced)
 const i=Math.min(n-1,Math.floor(time/sec)),[title,text,id]=story[i]
 useEffect(()=>{if(play){const t=setInterval(()=>T(x=>x+.25),250);return()=>clearInterval(t)}},[play])
 useEffect(()=>{if(time>=sec*n)end()},[time])
 return <div className="film"><div className="row"><b>BioMechanics Lab　/　0{i+1}</b><button onClick={end}>{intro?'Passer · Skip Intro':'Quitter'} <X/></button></div>
 <div className="grid" key={i}>{i<6?<Viewer id={id} spin={play} amp={i===5?10:0} split={85} wire={i===3||i===4} amount={i===3?Math.min(1,(time%sec)/sec*2):.65} mode={i===3||i===4?2:0} forces={i===4?d.forces.T10:null}/>:<img src={'figures/phase6/'+id+'.png'}/>}
 <div><small>CHAPITRE 0{i+1} / 0{n}</small><h1>{title}</h1><p>{text}</p></div></div>
 <progress value={time} max={sec*n}/><div className="row"><button title="Précédent" onClick={()=>T(Math.max(0,i-1)*sec)}><ChevronLeft/></button><button title="Lecture / Pause" onClick={()=>P(!play)}>{play?<Pause/>:<Play/>}</button><button title="Suivant" onClick={()=>T((i+1)*sec)}><ChevronRight/></button>{option(story.slice(0,n).map(s=>s[0]),i,j=>T(j*sec))}<button title="Plein écran" onClick={()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()}><Maximize/></button></div></div>
}
function App(){
 const [page,G]=useState(0),[film,F]=useState(0)
 function go(n:number){G(n);window.scrollTo(0,0)}
 if(film)return <Film intro={film===1} end={()=>{F(0);go(0)}}/>
 return <><header><button className="brand" onClick={()=>go(0)}><svg width="39" height="43" viewBox="0 0 40 44" fill="none" stroke="currentColor" strokeWidth="2.3"><path d="M19 41C18 26 1 25 4 10Q19 11 20 26Q21 11 36 10C39 26 22 26 21 41M20 3L25 8 20 14 15 8Z"/><path d="M4 10L19 29M36 10L21 29"/></svg>BioMechanics<span>Lab</span></button>
 <nav>{labels.map((a,i)=><button key={i} aria-current={i===page?'page':undefined} onClick={()=>go(i)}>{a}</button>)}</nav>
 <button className="primary" onClick={()=>F(2)}><MonitorPlay size={18}/> Présentation</button></header>
 <main><div className="row head"><div><small><b/> ÉDITION STATIQUE　/　RÉSULTATS PRÉCALCULÉS</small><h1>{titles[page]}</h1></div>
 <button className="intro" onClick={()=>F(1)}><Play size={15} fill="currentColor"/> Introduction 3D</button></div>
 {[<Home go={go}/>,<Anatomy/>,<CT/>,<FEM/>,<Validation/>,<Library/>][page]}
 <footer>Recherche numérique · Convergence partielle · Calibration CT limitée · Aucune validation expérimentale ni utilisation diagnostique.　<a href="credits5.txt">Athènes</a> · <a href="credits6.txt">HFValid</a> · CC BY 4.0 · <a href="notices.txt">Logiciels</a></footer></main></>
}
async function start(){
 d=await fetch('atlas.json').then(r=>r.json())

 createRoot(document.getElementById('root')!).render(<App/>)
}
start().catch(()=>document.body.innerText='Atlas indisponible. Vérifiez le serveur HTTP et les fichiers exportés.')
