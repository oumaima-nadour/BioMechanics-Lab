import {useState,useEffect} from 'react'
import Markdown from 'react-markdown'
import math from 'remark-math'
import tables from 'remark-gfm'
import katex from 'rehype-katex'
import 'katex/dist/katex.min.css'
import {chapters,lessons} from './lessons'
import {Download,BookOpen} from 'lucide-react'

const symbols=(i:number)=>lessons[i][3].split(';').map(s=>s.split('|'))
function Units({id}:{id:number}){
 return <dl className="units">{symbols(id).map(([s,n,u])=><div key={s}><dt>{s}</dt><dd>{n} <em>{u}</em></dd></div>)}</dl>
}
export default function Library({data}:{data:{docs:string[],figs:string[]}}){
 const [id,choose]=useState(0),[deep,level]=useState(false),[body,show]=useState(''),[figure,pick]=useState(0)
 const docs=[...chapters.filter(c=>data.docs.includes(c)),...data.docs.filter(c=>!chapters.includes(c)),'credits5.txt','credits6.txt']
 const [file,setFile]=useState(docs[0])
 const [title,definition,formula,,example,result,image]=lessons[id]
 function open(name:string){
  setFile(name);level(true)
  if(chapters.includes(name))choose(chapters.indexOf(name))
 }
 useEffect(()=>{
  const ac=new AbortController()
  show('')
  fetch(file,{signal:ac.signal}).then(r=>{if(!r.ok)throw Error();return r.text()})
   .then(t=>{if(!ac.signal.aborted)show(t)})
   .catch(()=>{if(!ac.signal.aborted)show('Document indisponible. Vérifiez la connexion.')})
  return()=>ac.abort()
 },[file])
 function render(source:string){
  // Isolate display delimiters for remark-math while preserving all TeX line breaks.
  const text=source.replace(/\$\$([\s\S]*?)\$\$|\$([^$\n]+)\$/g,(_,display,inline)=>{
   if(display!==undefined)return '\n\n$$\n'+display.trim()+'\n$$\n\n'
   // GFM interprets literal absolute-value bars as column separators.
   return '$'+inline.replace(/_\\min\b/g,'_{\\min}').replace(/(?<!\\)\|/g,'\\vert ')+'$'
  })
  return <Markdown remarkPlugins={[math,tables]} rehypePlugins={[[katex,{trust:false,strict:'warn'}]]}
   components={{
    img:({src,alt})=>{const path=String(src).replace(/^(\.\.\/)+/,'');return data.figs.includes(path)?<a href={path}><img src={path} alt={alt}/></a>:<span>{alt}</span>},
    a:({href='',children})=>{
     const target=href.split('/').pop()||''
     if(docs.includes(target))return <a href={target} onClick={e=>{e.preventDefault();open(target);document.getElementById('reader')?.scrollIntoView()}}>{children}</a>
     if(/^https?:\/\//.test(href))return <a href={href} rel="noreferrer">{children}</a>
     return <span title={href}>{children} <i>(archive de recherche)</i></span>
    },
    table:({children})=><div className="sheet"><table>{children}</table></div>
   }}>{text}</Markdown>
 }
 return <div className="learn">
 <div className="levels">{['Compréhension essentielle','Approfondissement mathématique'].map((s,i)=><button key={s} aria-pressed={deep===!!i} onClick={()=>level(!!i)}>{s}</button>)}</div>
 <div className="reading">
 <section className="card toc"><small><BookOpen size={17}/> SOMMAIRE</small>
 {deep?docs.map((f,i)=><button key={f} aria-current={file===f?'page':undefined} onClick={()=>open(f)}>{i+1}. {lessons[chapters.indexOf(f)]?.[0]||({'credits5.txt':'Sources · Athènes','credits6.txt':'Sources · HFValid'} as Record<string,string>)[f]||f}</button>):
 lessons.map(([t],i)=><button key={t} aria-current={i===id?'page':undefined} onClick={()=>{choose(i);if(docs.includes(chapters[i]))setFile(chapters[i])}}>{i+1}. {t}</button>)}
 <a href="#symbols">Glossaire des symboles ↓</a><a href="#gallery">Galerie scientifique ↓</a></section>
 <article className="card paper" id="reader">
 {deep?<><div className="row"><small>{file}</small><a href={file} download><Download size={15}/> Télécharger la source</a></div>
 <div key={file} className="document">{body?render(body):'Chargement…'}</div></>:
 <><small>CHAPITRE {String(id+1).padStart(2,'0')} / 10</small><h2>{title}</h2><p>{definition}</p>
 {render('$$'+formula+'$$')}<Units id={id}/>
 <div className="note"><small>EXEMPLE NUMÉRIQUE</small>{example}</div>
 <h3>Dans BioMechanics-Lab</h3><p>{result}</p>
 <a href={'figures/'+image+'.png'}><img src={'figures/'+image+'.png'} alt={'Figure de référence · '+title}/></a>
 {docs.includes(chapters[id])?<button className="primary" onClick={()=>open(chapters[id])}>Lire la démonstration</button>:<p>Le rapport intégral de ce chapitre est réservé à l’édition locale.</p>}</>}
 </article></div>
 <section id="symbols" className="card"><small>RÉFÉRENCE · SYMBOLES ET UNITÉS</small><h2>Glossaire</h2><p>Les notations dépendent du contexte. Les exemples emploient le millimètre et le newton. Un MPa équivaut à un N/mm².</p>
 {lessons.map(([t],i)=><details key={t}><summary>{t} · {symbols(i).map(r=>r[0]).join(' · ')}</summary><Units id={i}/></details>)}</section>
 <section className="card" id="gallery"><small>FIGURES SCIENTIFIQUES</small><select aria-label="Figure scientifique" value={figure} onChange={e=>pick(+e.target.value)}>{data.figs.map((f,i)=><option value={i} key={f}>{f}</option>)}</select><a href={data.figs[figure]}><img src={data.figs[figure]} alt={data.figs[figure]}/></a></section>
 </div>
}
