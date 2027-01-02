import {load,fmt,enrich,nearest} from './data.js'
import {view} from './view.js'
import {pages} from './pages.js'
const $=id=>document.getElementById(id),main=document.querySelector('main')
const nav={home:'Accueil',anatomy:'Anatomie',material:'Matériaux',loads:'Sollicitations',fracture:'Fracture 3D',library:'Bibliothèque',validation:'Validation'}
const titles=['Du cortex au cœur trabéculaire','Rigidité et endommagement','Direction, intensité et sensibilité','Propagation sur éprouvette','Notions et scénarios','Tests et limites']
const labels={axial:'Compression',flexion:'Flexion',torsion:'Torsion',mixed:'Combiné',minus15:'Inclinaison −15°',plus15:'Inclinaison +15°',direct:'Référence',dual:'Double départ',half:'Demi-pas',quarter:'Quart de pas',local:'Gradation XY',tight:'Tolérance stricte',coarse:'Grossier',fine8:'Fin prématurée',safe8:'Reprise amortie',layer:'Couches fines',bend6:'Flexion 15A'}
const options=(obj,key)=>Object.entries(obj).map(([k,v])=>'<option value="'+k+'" '+(k==key?'selected':'')+'>'+v+'</option>').join('')
const select=(id,title,obj,key)=>'<label>'+title+'<select id="'+id+'">'+options(obj,key)+'</select></label>'
const check=(id,t,b=false)=>'<label><input id="'+id+'" type="checkbox" '+(b?'checked':'')+'> '+t+'</label>'
const range=(id,t,min,max,val,step=1)=>'<label>'+t+' <output id="'+id+'Out"></output><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+val+'"></label>'
const stage=id=>'<div class="stage" id="'+id+'"><span class="label"></span><span class="legend"></span></div>'
const dl=obj=>'<dl>'+Object.entries(obj).map(([k,v])=>'<dt>'+k+'</dt><dd>'+v+'</dd>').join('')+'</dl>'
const heading=(tag,title,desc)=>'<span class="tag">'+tag+'</span><h1>'+title+'</h1><p>'+desc+'</p>'
const info=(id,s)=>$(id).textContent=s
function plot(rows,key,i,title){
 const y=rows.map(r=>r[key]),min=Math.min(0,...y),max=Math.max(...y),X=j=>15+276*rows[j].U/(rows.at(-1).U||1),Y=j=>92-75*(y[j]-min)/(max-min||1)
 return '<div class="panel"><b>'+title+' · '+fmt(y[i])+'</b><svg viewBox="0 0 306 115"><path fill="none" stroke="#acbeb4" d="M15 15V93H291 M15 '+(92+75*min/(max-min||1))+'H291"/><polyline stroke="#00785f" stroke-width="2" fill="none" points="'+y.map((v,j)=>X(j)+','+Y(j)).join(' ')+'"/><path stroke="#ac5528" stroke-dasharray="3 3" d="M'+X(i)+' 12V93"/><circle r="4" fill="#b34818" cx="'+X(i)+'" cy="'+Y(i)+'"/><g font-size="11" fill="#34594e"><text x="15" y="11">'+fmt(max)+'</text><text x="15" y="108">'+fmt(min)+'</text><text x="220" y="108">'+(rows[0].factor?'α':'U*')+' → '+fmt(rows.at(-1).U)+'</text></g></svg></div>'
}
let db,flat=false,cleanup=[],page=0

function home(token){
 const names=['Surface','Tissus','Maillage','Contraintes','Déformations','Fissuration']
 main.innerHTML='<section class="hero"><article><span class="tag">Biomécanique &nbsp; / &nbsp; Fémur humain &nbsp; · &nbsp; 2.0</span><h1 lang="en">Understanding<br><em>bone fragility</em><br>through computational mechanics.</h1><p>Comment la structure du fémur redistribue-t-elle les efforts ? Explorez les champs élastiques de l’os, puis suivez la fissuration sur des éprouvettes numériques.</p><div class="row"><a class="btn" href="#anatomy">Explorer le fémur ↗</a><a href="#fracture">Fracture 3D →</a></div></article><div id="hero" class="stage"><div class="caption" id="caption"></div><span class="legend"></span></div></section><div class="rail">'+names.map((n,i)=>'<button><strong>0'+(i+1)+'</strong>'+n+'</button>').join('')+'<button id="auto">Ⅱ</button></div><div class="tiles">'+Object.keys(nav).slice(1).map((k,i)=>'<a class="tile" href="#'+k+'"><small>0'+(i+1)+' / '+nav[k]+'</small><h2>'+titles[i]+'</h2>Ouvrir ↗</a>').join('')+'</div>'
 let v,i=0,request=0,auto=!matchMedia('(prefers-reduced-motion: reduce)').matches,timer,raf
 const buttons=[...document.querySelectorAll('.rail button')].slice(0,6)
 async function scene(j){
 const n=++request;i=j;buttons.forEach((b,l)=>b.classList.toggle('active',l===i))
 const [m,a]=i===5?await Promise.all([load('direct'),load('direct_12')]):[await load('axial')]
 if(token!==page||n!==request)return
 v?.dispose();v=view($('hero'),i!==5,flat)
 v.orient('face',i===5?-.12:-.39)
 info('caption',['Fémur gauche · Athènes','Intérieur hypothétique','2 673 tétraèdres T4','Compression · von Mises','Compression · ε₁','Éprouvette AT1 · U* 3,69125'][i])
 $('hero').querySelector('.legend').innerHTML=''
 const buffer=i===0&&!flat?await load('athens'):null
 if(n!==request||token!==page)return
 if(!buffer||!v.smooth(buffer)){
 if(n!==request||token!==page)return
 v.draw(m,a||m,{field:['mat','mat','mat','vm','pe','d'][i],split:i===1,wire:i===2,axis:i===1?1:-1,iso:i===5})
 }
 }
 const set=()=>{clearInterval(timer);info('auto',auto?'Ⅱ Pause':'▶ Lire');if(auto)timer=setInterval(()=>scene((i+1)%6),5600)}
 buttons.forEach((b,j)=>b.onclick=()=>{auto=false;set();scene(j)})
 $('auto').onclick=()=>{auto=!auto;set()}
 function animate(t){if(auto&&v&&!flat)v.spin(.3*Math.sin(t/3000));raf=requestAnimationFrame(animate)}
 scene(0);set();animate(0);cleanup.push(()=>{clearInterval(timer);cancelAnimationFrame(raf);v?.dispose()})
}
function lab(token,bone,loads){
 const cases=Object.fromEntries((bone?db.cases:db.summaries.map(r=>r.run)).map(k=>[k,labels[k]+(bone?'':k==='bend6'?' · AT2':' · AT1')]))
 const fields={...(bone?{mat:'Tissus · GPa',index:'Indice cortical I'}:{d:'Phase d'}),norm:'Déplacement ‖u‖',ps:'Contrainte principale',pe:'Déformation principale',vm:'von Mises'}
 const initial=location.hash.split('/')[1]
 main.innerHTML=heading(bone?'Fémur · Athènes / Phase 11':'Éprouvettes · Phases 15A et 15B',bone?loads?'Fragilité et sollicitations':'Atlas du fémur':'Fracture Explorer 3D',bone?'Élasticité linéaire. Le cortex et l’intérieur sont modélisés. Un indice élevé signale une région à examiner, sans démontrer une fracture.':'Flexion imposée en unités réduites. La phase d décrit une bande diffuse. Son isosurface ne prouve pas la séparation physique du solide.')+
 '<div class="grid"><aside class="panel" id="tools"><h3>Expérience</h3>'+select('run','Scénario A',cases,cases[initial]?initial:bone?'axial':'direct')+
 select('compare','Comparer à B',{'':'Sans comparaison',...cases},loads?'mixed':'')+
 select('field','Champ',fields,bone?loads?'index':'mat':'d')+
 select('component','Valeur principale',{0:'1 · maximale',1:'2 · intermédiaire',2:'3 · minimale'},0)+
 select('axis','Coupe',{'-1':'Volume entier',0:'X',1:'Y',2:'Z'},-1)+range('slice','Position',0,100,50)+
 (bone?range('opacity','Opacité',8,100,100)+check('split','Vue éclatée'):check('iso','Isosurface')+range('level','Niveau d',.05,.99,.8,.01))+
 check('wire','Maillage',!bone)+check('nodes','Nœuds')+
 '<p class="note">Glissez pour tourner. Molette pour zoomer, bouton droit pour déplacer. Échelle propre à chaque vue.</p></aside><section><div class="spread"><div class="actions" id="orient"><button>Face</button><button>Profil</button><button>Dessus</button></div><small id="progress"></small></div><div id="views" class="pair spaced"></div><div id="transport" class="actions"><button id="first">Début</button><button id="prev">−</button><button class="primary" id="play">▶</button><button id="next">+</button><button id="last">Fin</button><select aria-label="Vitesse" id="speed"><option value="900">0,5×</option><option value="450" selected>1×</option><option value="225">2×</option></select><input aria-label="Incrément" type="range" id="step" min="0" value="0"></div><div id="sync" class="note"></div><div id="charts"></div></section>'+
 '<aside class="panel"><h3>Inspection · A</h3>'+select('kind','Sélection',{0:'Nœud',1:'Élément T4'},1)+'<label>Identifiant réel · base 0<input id="id" type="number" value="0" min="0"></label>'+(bone?'<button id="critical">Élément critique</button>':'')+'<div id="probe"></div><p class="note">Déplacements nodaux. Tenseurs constants par T4. Les coupes interpolent les valeurs nodales. Le zoom reste à l’échelle du maillage.</p></aside></div><div id="extra"></div>'
 if(loads)pages.sensitivity($('extra'),db)
 let vs=[],series=[],current=[],seq=0,timer,playing=false
 const valid=n=>page===token&&seq===n
 function stop(){clearTimeout(timer);playing=false;if($('play'))info('play','▶')}
 cleanup.push(()=>{stop();vs.forEach(v=>v.dispose())})
 function probe(){
 const {m,a,f}=current[0],kind=+$('kind').value,max=(kind?m.t:m.x).length-1,id=Math.max(0,Math.min(max,Math.floor(+$('id').value)))
 $('id').max=max;$('id').value=id
 const list=(v,k=1)=>v.map(x=>fmt(x*k)).join(' · '),unit=bone?' mm':'*',stress=bone?' MPa':'*'
 const obj=kind?{'T4 · connectivité':m.t[id].join(' · '),Volume:fmt(m.volume[id])+(bone?' mm³':'*'),E:fmt(m.E[id])+(bone?' GPa':'*'),'σ₁ · σ₂ · σ₃':list(a.ps[id],f)+stress,'von Mises':fmt(a.vm[id]*f)+stress,'ε₁ · ε₂ · ε₃':list(a.pe[id],f),...(bone?{'Indice cortical':m.E[id]===17?fmt(m.index[id]*f):'Hors masque','Région axiale':region(m.t[id].reduce((s,i)=>s+m.x[i][2]/4,0))}:{'Gc*':fmt(m.gc[id]),'Élastique / surface':list([a.Ve[id],a.Vf[id]]),'Phase aux sommets':list(m.t[id].map(i=>a.d[i]))})}:
 {'X · Y · Z':list(m.x[id])+unit,'Ux · Uy · Uz':list(a.u[id],f)+unit,'Norme ‖u‖':fmt(a.norm[id]*f)+unit,...(bone?{'Région axiale':region(m.x[id][2])}:{'Phase d':fmt(a.d[id])})}
 $('probe').innerHTML=dl(obj)
 return id
 }
 function region(z){return (z<90?'Extrémité distale':z>390?'Extrémité proximale':'Diaphyse')+' · repère indicatif'}
 function draw(){
 if(!current.length)return
 const id=probe(),field=$('field').value
 for(const [name,visible] of Object.entries({component:['ps','pe'].includes(field),slice:+$('axis').value>=0,level:$('iso')?.checked}))if($(name))$(name).parentNode.hidden=!visible
 for(const name of ['slice','opacity','level'])if($(name))info(name+'Out',$(name).value+(name==='level'?'':' %'))
 current.forEach(({m,a,f},j)=>vs[j].draw(m,a,{factor:f,field,axis:+$('axis').value,slice:+$('slice').value,component:+$('component').value,opacity:+($('opacity')?.value||100)/100,split:$('split')?.checked,wire:$('wire').checked,nodes:$('nodes').checked,iso:$('iso')?.checked,level:+$('level')?.value,kind:+$('kind').value,id:j?-1:id}))
 }
 async function show(i){
 if(!series.length)return
 const n=++seq
 i=Math.max(0,Math.min(i,series[0].rows.length-1))
 const target=series[0].rows[i].U
 const data=await Promise.all(series.map(async(s,j)=>{
 const index=j?nearest(s.rows,target):i,r=s.rows[index]
 return {...s,index,r,a:enrich(bone?s.m:await load(s.key+'_'+index)),f:bone?r.U:1}
 }))
 if(!valid(n))return
 current=data;$('step').value=i;info('progress',(bone?'α ':'U* ')+fmt(target)+' · '+i+' / '+$('step').max)
 info('sync',data.length===1?(bone?'Facteur α appliqué à la solution élastique de référence.':'États précalculés · temps de lecture arbitraire.'):(Math.abs(data[1].r.U-target)<1e-9?'Commande commune exacte.':'B au pas disponible le plus proche · écart signé '+fmt(data[1].r.U-target)+' · sans interpolation.'))
 $('charts').innerHTML=data.map(({key,m,r,index,rows},j)=>{
 const tag=(j?'B':'A')+' · '+labels[key]
 $('scene'+j).querySelector('.label').textContent=tag+' · '+(bone?'α ':'U* ')+fmt(r.U)
 return '<div class="panel"><b>'+tag+'</b> · '+(bone?'Fx '+fmt(m.meta.Fx_N*r.U)+' N · Fz '+fmt(m.meta.Fz_N*r.U)+' N · Mz '+fmt(m.meta.Mz_Nm*r.U)+' N·m':'U* '+fmt(r.U)+' · Q* '+fmt(r.Q)+' · saut '+fmt(r.jump))+
 '<div class="plots">'+(bone?plot(rows,'disp',index,'Déplacement max. (mm)')+plot(rows,'I',index,'Indice max.'):plot(rows,'Q',index,'Réaction Q*')+plot(rows,'balance',index,'Bilan B*'))+'</div>'+
 (bone?'<div class="note">T4 · indice I sur le cortex · seuil conventionnel 1. Facteur de référence α = 1 ajouté aux 13 pas linéaires.</div>':'<div class="note">Travail '+fmt(r.work)+' · Élastique '+fmt(r.elastic)+' · Surface ajoutée '+fmt(r.added)+' · Défaut maximal '+fmt(m.summary.error*100)+' %</div>')+
 '<span class="warn">'+(bone?(r.I>=1-1e-10?'Seuil conventionnel atteint.':''):(!m.summary.complete?'Parcours incomplet. ':'')+(r.unresolved?'Incrément non résolu. ':'')+(m.summary.jump>.2?'Saut maximal supérieur à 0,2.':''))+'</span></div>'
 }).join('')
 draw();main.dataset.ready=series[0].key+':'+i
 }
 async function choose(event){
 const keep=event?.target.id==='compare'?current[0]?.index:null
 stop();const n=++seq;current=[];series=[]
 const keys=[$('run').value,$('compare').value].filter(Boolean)
 const records=await Promise.all(keys.map(async key=>{
 const m=await load(key)
 const rows=bone?[...new Set([...m.factors,1])].sort((a,b)=>a-b).map(U=>({U,factor:true,disp:m.meta.umax_ref_mm*U,I:U/m.meta.lambda_first})):m.steps
 return {key,m,rows}
 }))
 if(!valid(n))return
 series=records;vs.forEach(v=>v.dispose());$('views').innerHTML=keys.map((_,j)=>stage('scene'+j)).join('')
 vs=keys.map((_,j)=>view($('scene'+j),bone,flat,id=>{if(!j){$('id').value=id;draw()}}))
 $('step').max=series[0].rows.length-1
 $('id').value=bone?series[0].m.meta.cell:0
 await show(keep??(bone?nearest(series[0].rows,1):Math.min(series[0].rows.length-1,series[0].rows.findIndex(r=>r.Q===series[0].m.summary.Qpeak)+1)))
 }
 $('run').onchange=$('compare').onchange=choose
 $('tools').oninput=e=>{if(!['run','compare'].includes(e.target.id))draw()}
 $('kind').onchange=()=>{$('id').value=0;draw()};$('id').onchange=draw
 if(bone)$('critical').onclick=()=>{$('kind').value=1;$('id').value=series[0].m.meta.cell;draw()}
 ;[...$('orient').children].forEach((b,j)=>b.onclick=()=>vs.forEach(v=>v.orient(['face','profil','dessus'][j])))
 for(const [id,n] of Object.entries({first:-1000,last:1000,next:1,prev:-1}))$(id).onclick=()=>{stop();show(+$('step').value+n)}
 $('step').oninput=()=>{stop();show(+$('step').value)}
 $('play').onclick=()=>{if(playing)return stop()
 playing=true;info('play','Ⅱ')
 async function tick(){if(!playing||page!==token)return
 await show((+$('step').value+1)%(+$('step').max+1))
 if(page!==token||!playing)return
 if($('step').value===$('step').max)return stop()
 timer=setTimeout(tick,+$('speed').value)}
 tick()}
 choose()
}
function route(){
 const token=++page
 cleanup.forEach(f=>f());cleanup=[];main.dataset.ready=''
 let key=location.hash.slice(1).split('/')[0]
 if(!Object.hasOwn(nav,key))key='home'
 document.querySelector('nav').innerHTML=Object.entries(nav).map(([k,v])=>'<a class="'+(k===key?'on':'')+'" href="#'+k+'">'+v+'</a>').join('')
 window.scrollTo(0,0)
 if(key==='home')home(token)
 else if(['anatomy','loads','fracture'].includes(key))lab(token,key!=='fracture',key==='loads')
 else pages[key](main,db)
}
window.addEventListener('unhandledrejection',e=>{console.error(e.reason);main.insertAdjacentHTML('afterbegin','<p class="warn">Impossible de charger la ressource. Vérifiez que le dossier assets est complet.</p>')})
load('db').then(data=>{db=data;window.onhashchange=route;$('flat').onclick=()=>{flat=!flat;info('flat',flat?'Mode 3D':'Mode 2D');route()};route()})
