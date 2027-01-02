import {fmt} from './data.js'
const $=id=>document.getElementById(id)
const heading=(tag,t,d)=>'<small>'+tag+'</small><h1>'+t+'</h1><p>'+d+'</p>'
const menu=(id,obj)=>'<select id="'+id+'" aria-label="'+id+'">'+Object.entries(obj).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select>'
const panel=(title,s)=>'<article class="panel"><h2>'+title+'</h2>'+s+'</article>'
const names={coat:'E cortex',core:'E cœur',thickness:'Épaisseur',et:'Seuil εₜ',b:'Exposant b',level:'Intensité',angle:'Angle',rho:'Densité',Ecoat:'E cortex',nu:'Poisson',Gc_star:'Gc*',E_star:'E*',ell_star:'ℓ*'}
function bars(data,index=-1){
 const max=Math.max(...data.map(x=>Math.abs(x[1])),1e-10)
 return data.map(([key,v],i)=>'<div class="bar '+(index===i?'chosen':'')+'"><span>'+key+'</span><b><i style="width:'+Math.abs(v)*100/max+'%"></i></b><output>'+fmt(v)+'</output></div>').join('')
}
const properties=[
 ['Module de Young','E · MPa','La pente élastique mesure la résistance à la déformation. La rigidité de la section dépend aussi de sa forme.','Ajustement cortical, phase 12','coat'],
 ['Coefficient de Poisson','ν · sans unité','Il relie la contraction transversale à l’allongement axial. Dans le modèle isotrope, il règle aussi la rigidité au cisaillement.','Hypothèse · ensemble multivarié 14','nu'],
 ['Masse volumique','ρ · kg/m³','La masse par volume diffère de la densité minérale utilisée ici. Le proxy en g HA/cm³ modifie le module du cœur.','Relation de densité reprise de phase 6','rho'],
 ['Épaisseur corticale','t · mm','La couche externe porte une partie des efforts. Épaissir cette coque modifie la rigidité en flexion.','Section idéalisée · phase 12','thickness'],
 ['Énergie critique','Gc · N/mm','Le coût énergétique de création de surface intervient dans la propagation. La variante réduite teste Gc* = 0,6 au lieu de 1.','Hypothèse · ouverture 2D, phase 14','gc'],
 ['Ténacité','K₀ · MPa√m','Elle caractérise la résistance initiale à l’extension en ouverture. Sa conversion en énergie exige des hypothèses de mécanique linéaire.','Phase 10 · mesure nécessaire, aucun balayage isolé','gc'],
 ['Longueur interne','ℓ · mm','Elle fixe la largeur caractéristique de la bande diffuse. Son rapport au diamètre de maille détermine la résolution.','Hypothèse · ensemble réduit, phase 14','ell'],
 ['Endommagement','εₜ et b · sans unité','Le seuil déclenche la perte de rigidité. L’exposant règle son évolution.','Ajustement de cycles · phase 12','b'],
 ['Porosité et anisotropie','φ · fraction, C · Pa','La porosité mesure le volume de vides. L’anisotropie signifie que la rigidité varie avec la direction. Aucun de ces effets n’est isolé par la loi de densité.','Cadre 10 · illustration par densité uniquement','rho']]
function material(el,db){
 el.innerHTML=heading('Tissu osseux · 10 / 12 / 14','Du matériau à la structure','Chaque position du curseur sélectionne un résultat existant. Les valeurs étoilées sont sans dimension.')+
 '<div class="columns spaced"><section class="panel"><h3>Propriété étudiée</h3>'+menu('property',properties.map(a=>a[0]))+'<div id="definition"></div></section><section class="panel" id="experiment"></section></div><div id="variants" class="spaced"></div>'
 function change(){
 const [title,symbol,def,origin,k]=properties[+$('property').value]
 $('definition').innerHTML='<div class="strip"><span class="number">'+symbol+'</span></div><p>'+def+'</p><small>'+origin+'</small>'
 const multi=['ell','nu'].includes(k),damage=!multi&&k!=='gc'
 const values=multi?db.ensemble.map(r=>[+r[k],+r.peak,r.run+' · E* '+fmt(r.E)+' · ν '+fmt(r.nu)+' · Gc* '+fmt(r.gc)+' · ℓ* '+fmt(r.ell)]).sort((a,b)=>a[0]-b[0]):
 k==='gc'?db.defects.filter(r=>['opening16','var_fragile'].includes(r.case)).map(r=>[r.case==='opening16'?1:.6,+r.peak,r.case]):
 (k==='rho'?db.density:db.sensitivity.filter(r=>r.parameter===k)).map(r=>[+(r.value||r.rho),+r.dmax,k==='rho'?'E cœur '+fmt(r.modulus)+' MPa':'Section · phase 12'])
 const unit={rho:'g HA/cm³',coat:'MPa',thickness:'mm',gc:'Gc*',ell:'ℓ*',nu:'ν',b:'b'}[k]
 $('experiment').innerHTML='<small>'+unit+' / '+(damage?'Dommage maximal':'Réaction maximale réduite')+'</small><h2 id="result"></h2><input id="sample" aria-label="Scénario" type="range" min="0" max="'+(values.length-1)+'" value="0"><p id="sampleText"></p><div id="values"></div><p class="note">'+(multi?'Plusieurs paramètres varient ensemble. Ces 24 points ne mesurent pas un effet isolé.':k==='gc'?'Comparaison de Gc* sur éprouvette. La ténacité K₀ ne varie pas indépendamment.':'Dommage de section entre 0 et 1, sans simulation de fracture anatomique.')+'</p>'
 function update(){
 const i=+$('sample').value,[x,y,s]=values[i]
 $('result').textContent=fmt(x)+' '+unit+' → '+fmt(y)
 $('sampleText').textContent=s
 $('values').innerHTML=bars(values.map(([x,y])=>[fmt(x),y]),i)
 }
 $('sample').oninput=update;update()
 }
 $('property').onchange=change;change()
 $('variants').innerHTML=panel('Seuil et réponse de la section','<p>Phase 12 · dommage maximal pour trois valeurs du seuil de traction εₜ.</p>'+bars(db.sensitivity.filter(r=>r.parameter==='et').map(r=>[fmt(r.value),r.dmax])))
}
function sensitivity(el,db){
 el.innerHTML='<div class="spaced">'+heading('Sensibilité · phases 12 et 14','Quels paramètres dominent ?','Le classement dépend de la sortie, du modèle et de la plage explorée. Ces analyses sur sections et éprouvettes sont indépendantes du fémur affiché.')+'</div><div class="columns">'+
 panel('Indices de Sobol',menu('sobol',{EA:'Section · rigidité axiale',ratio:'Section · indice mécanique',damage:'Section · dommage',peak:'Barre AT2 · pic',surface:'Barre AT2 · surface'})+'<div id="indices"></div><p class="note">Les barres montrent l’effet total ST. Le premier ordre S1 mesure l’effet direct. Les estimations peuvent fluctuer près de zéro.</p>')+
 panel('Tornado · dommage maximal','<p>Section de phase 12. Écart au cas central pour une entrée à −10 % (vert) ou +10 % (ocre).</p><div id="tornado"></div>')+'</div><div class="columns spaced">'+panel('Chargements de section',menu('loadCase',['Référence','Compression','Flexion','Torsion','Combiné fort','Souple','Mince','Mince et souple','Densité basse'])+'<div id="loadDetail"></div>')+
 panel('Dispersion · ouverture 2D',menu('quant',{peak:'Pic',added:'Énergie de surface ajoutée',Upeak:'Commande au pic'})+'<div id="band"></div><p>Quantiles empiriques de 24 simulations réduites. Aucune probabilité clinique.</p>')+'</div>'
 function update(){
 const rows=db.sobol.filter(r=>r.output===$('sobol').value).sort((a,b)=>b.ST-a.ST)
 $('indices').innerHTML=bars(rows.map(r=>[names[r.input],r.ST]))+'<details><summary>S1 et bornes de ST</summary>'+rows.map(r=>'<p>'+names[r.input]+' · '+fmt(r.S1)+' / ['+fmt(r.low)+' ; '+fmt(r.high)+']</p>').join('')+'</details>'
 const r=db.scenarios[+$('loadCase').value]
 $('loadDetail').innerHTML='<p>N = '+r.N+' N · M = '+r.M+' N·mm · T = '+r.T+' N·mm</p><span class="number">Indice '+fmt(r.ratio)+'</span><p>Dommage '+fmt(r.damage)+' · épaisseur '+r.t+' mm · E '+fmt(r.E)+' MPa</p>'
 const q=db.intervals.find(r=>r.output===$('quant').value)
 $('band').innerHTML=bars([['P05',q.p05],['Médiane',q.median],['P95',q.p95]])
 }
 for(const id of ['sobol','loadCase','quant'])$(id).onchange=update
 update()
 const d=[...new Set(db.sensitivity.map(r=>r.parameter))].map(k=>{const [a,b,c]=db.sensitivity.filter(r=>r.parameter===k).map(r=>+r.dmax);return [names[k],a-b,c-b]}).sort((x,y)=>Math.abs(y[1]-y[2])-Math.abs(x[1]-x[2]))
 const scale=108/Math.max(...d.flatMap(r=>r.slice(1).map(Math.abs)))
 $('tornado').innerHTML='<svg class="chart" viewBox="0 0 450 224"><path stroke="#677" d="M227 0V224"/>'+d.map(([name,a,b],i)=>'<g transform="translate(0 '+(i*32)+')" font-size="12" fill="#12483d"><text y="18">'+name+'</text>'+[a,b].map((v,j)=>'<rect x="'+(227+Math.min(0,v*scale))+'" y="'+(3+j*10)+'" width="'+Math.abs(v*scale)+'" height="9" fill="'+(j?'#ae5527':'#00765c')+'"/><text x="350" y="'+(10+j*13)+'">'+fmt(v)+'</text>').join('')+'</g>').join('')+'</svg>'
}
const topics=[
 ['Anatomie et cortex','Le cortex est la coque externe. Le cœur trabéculaire est un réseau interne représenté ici par un milieu continu.','', 'A est l’aire en mm², somme des aires du cortex et de l’intérieur.'],
 ['Élasticité de Hooke','Dans une traction simple, le module E convertit la déformation ε en contrainte σ.','','E et σ en Pa, ε sans unité.'],
 ['Contraintes principales','Ce sont les contraintes normales sur les plans sans cisaillement.','', 'σ est le tenseur, λ une valeur principale en Pa et I la matrice identité.'],
 ['Amorçage potentiel','Un indice compare les déformations extrêmes aux seuils conventionnels du cortex.','', 'ε₁ et ε₃ sont les extrêmes sans unité. I ≥ 1 ne démontre aucune fissure. Seuils de phase 11, traction de Bayraktar et convention en compression.'],
 ['Éléments finis','Les fonctions de forme interpolent les déplacements des sommets dans un tétraèdre.','','Nᵢ sont les poids barycentriques, uᵢ des déplacements en m.'],
 ['Endommagement continu','Une variable d réduit la rigidité du matériau.','','d est compris entre 0 et 1. E désigne le module intact en Pa.'],
 ['Griffith','La fissure peut avancer quand le taux de restitution d’énergie atteint la résistance du matériau.','','Π est l’énergie potentielle en J et A la surface en m². G et Gc sont en J/m².'],
 ['AT1 et AT2','Ces formulations remplacent la surface de fissure par une bande diffuse. AT1 possède un seuil homogène, AT2 dégrade progressivement.','','d est la phase, ℓ la longueur interne, Gc le coût surfacique et Γ l’énergie. AT1 utilise 3/8 et AT2 1/2.'],
 ['Sensibilité globale','La fraction de variance expliquée par une seule entrée définit son indice de premier ordre.','','Y est la sortie, Xᵢ une entrée indépendante, E une espérance et Var la variance.'],
 ['Convergence numérique','On compare deux niveaux de résolution avec le même observable.','','Q désigne une grandeur non nulle au niveau fin. Le seuil interne de 5 % ne suffit pas à valider un modèle physique.'],
 ['Incertitudes expérimentales','Les percentiles décrivent la dispersion des valeurs disponibles.','','P₅ et P₉₅ bornent les 90 % centraux. Une dispersion simulée ne remplace pas la répétition des essais.']]
const equations=[String.raw`A=A_{\rm cortex}+A_{\rm int}`,'\\sigma=E\\varepsilon','\\det(\\sigma-\\lambda I)=0','I=\\max(0,\\varepsilon_1/0.0073,-\\varepsilon_3/0.0104)','u_h=\\sum_{i=1}^4N_i u_i','E_{\\rm eff}=(1-d)E','G=-\\frac{\\partial\\Pi}{\\partial A}\\ge G_c','\\Gamma=cG_c\\int_\\Omega(w/\\ell+\\ell|\\nabla d|^2)\\,dV,\\quad w_{1}=d,\\quad w_{2}=d^2','S_i=\\frac{\\mathrm{Var}(\\mathbb E[Y\\mid X_i])}{\\mathrm{Var}(Y)}','r=|Q_{\\rm grossier}/Q_{\\rm fin}-1|','[P_5,P_{95}]']
function library(el,db){
 const render=e=>katex.renderToString(e,{displayMode:true,throwOnError:true,trust:false})
 const card=(t,d,e,more)=>'<details><summary>'+t+'</summary><p>'+d+'</p>'+render(e)+'<p>'+more+'</p></details>'
 el.innerHTML=heading('Bibliothèque · 11 notions et 16 études','Des concepts aux résultats','Ouvrez une fiche pour découvrir sa définition, son équation et ses limites.')+
 '<input id="search" type="search" placeholder="Rechercher une notion ou une étude…"><div class="pair spaced"><section><h2>Fondements</h2>'+topics.map(([t,d,_,s],j)=>card(t,d,equations[j],s)).join('')+'</section><section><h2>Études de cas</h2>'+db.lessons.map(([t,d,e,u,v,s,path],i)=>card(t,d,e,u.split(';').map(r=>r.split('|').join(' · ')).join('<br>')+'<br><br>'+v+' '+s+'<br><a class="btn" style="display:inline-block;margin-top:10px" href="#'+(i<10?'fracture/'+path.split('/')[1]:'anatomy/'+path.split('.')[0])+'">Voir le cas →</a>')).join('')+'</section></div>'
 $('search').oninput=()=>document.querySelectorAll('details').forEach(d=>d.hidden=!d.textContent.toLowerCase().includes($('search').value.toLowerCase()))
}
function validation(el,db){
 el.innerHTML=heading('Vérification et validation','Ce que les modèles démontrent','La vérification contrôle la résolution des équations. La validation physique exige des mesures indépendantes correspondant au phénomène étudié.')+
 '<div class="strip spread"><div><div class="number">174 + 3</div>Tests historiques Python et JS</div><div><div class="number">288</div>États AT1 contrôlés</div><div><div class="number">0,148 %</div>Défaut · double départ</div><div><div class="number">0,982</div>Saut maximal · limite 0,2</div></div><div class="columns">'+
 panel('Bilan énergétique',menu('metric',{error:'Défaut maximal (%)',jump:'Saut maximal'})+'<div id="stats"></div><p class="warn">Le changement de branche réduit le défaut mais les sauts persistent. Le calcul fin initial s’arrête avant U* = 6.</p>')+
 '<div>'+panel('Convergence spatiale','<p>Du niveau 6 au niveau 8 après reprise, les écarts dépassent la limite de 5 %.</p>'+bars([['Pic (%)',db.comparison[1].peak*100],['Surface (%)',db.comparison[1].surface*100],['Limite',5]])+'<p>Les fronts communs sont limités aux faibles charges. La propagation anatomique reste reportée.</p>')+
 panel('Comparaison expérimentale','<p>BoneMechDamage v2 · phase 12. Médiane des erreurs absolues moyennes par essai réservé, en MPa.</p>'+db.fit.map(r=>'<b>'+r.tissue+' · '+r.test+' essais</b>'+bars([['Élastique',r.elastic_MAE_MPa],['Dommage',r.full_MAE_MPa],['Enveloppe',r.envelope_MAE_MPa]])).join('')+'<p>Le modèle de dommage réduit l’erreur face à l’élasticité. L’enveloppe seule reste meilleure pour le cortex. Ces essais ne valident pas la propagation 3D.</p>')+'</div></div>'
 const update=()=>{const k=$('metric').value;$('stats').innerHTML=bars(db.summaries.map(s=>[s.run,s[k]*(k==='error'?100:1)]).concat([['Limite',k==='error'?2:.2]]))}
 $('metric').onchange=update;update()
}
export const pages={library,material,sensitivity,validation}
