import {useState} from 'react'
import {Database,Box,Network,Layers,Calculator,CheckCircle,ChartNoAxesCombined,ArrowRight} from 'lucide-react'

const steps=[
 ['Données anatomiques','La photogrammétrie d’Athènes mesure la surface externe. Le scanner HFValid renseigne sur une seconde anatomie. Les deux sources restent indépendantes.','phase5/anatomy',1],
 ['Reconstruction 3D','On réoriente et simplifie la surface pour former une enveloppe fermée. Sa forme est observée. Les tissus internes sont estimés.','phase6/Athens',1],
 ['Maillage','On découpe le volume en tétraèdres. Les éléments T4 interpolent les déplacements avec quatre nœuds, les T10 avec dix.','phase4/mesh',3],
 ['Propriétés mécaniques','Le module de Young relie contrainte et déformation. Pour HFValid, on compare les valeurs bornées à la plage de calibration et celles obtenues par extrapolation.','phase6/calibration',2],
 ['Résolution FEM','Les éléments finis relient les forces aux déplacements. On immobilise la partie distale du modèle et on compare compression, flexion, torsion et chargement combiné.','phase6/scenarios',3],
 ['Validation','On compare le calcul à des solutions connues et on raffine le maillage. Ces vérifications numériques ne remplacent pas une comparaison expérimentale sur la même géométrie.','phase6/refinement',4],
 ['Analyse des incertitudes','Dans 64 scénarios hypothétiques, on fait varier les matériaux, l’épaisseur et la direction de charge. Les résultats décrivent ces hypothèses, sans portée populationnelle.','phase6/uncertainty',4]
] as const
const icons=[Database,Box,Network,Layers,Calculator,CheckCircle,ChartNoAxesCombined]
export default function Project({go}:{go:(n:number)=>void}){
 const [i,set]=useState(0)
 const [name,text,img,page]=steps[i]
 return <div className="learn">
 <div className="two"><section className="card dark"><small>QUESTION DE RECHERCHE</small>
 <h2>À force égale, pourquoi le fémur se déforme-t-il différemment ?</h2>
 <p>La forme de l’os, la rigidité des tissus et la direction de l’effort modifient la façon dont la charge se répartit. Le projet cherche à isoler leur influence et à mesurer la part due au choix du maillage.</p>
 <p>Sur le modèle d’Athènes, une compression de 300 N donne une rigidité apparente de 882,52 N/mm avec les éléments T10 et les fractions volumiques. Le déplacement associé vaut environ 0,340 mm.</p></section>
 <figure className="card"><img src="figures/phase6/scenarios.png" alt="Énergie et contraintes moyennes simulées selon le chargement"/><figcaption>Dans le modèle régional, incliner la charge de +6° à −6° fait passer l’énergie stockée de 27,07 à 196,69 mJ. Même géométrie, deux réponses très différentes.</figcaption></figure></div>
 <section className="card"><small>PARCOURS INTERACTIF · 7 ÉTAPES</small><h2>De l’anatomie aux incertitudes</h2>
 <ol className="flow">{steps.map(([title],j)=>{const Icon=icons[j];return <li key={title}><button aria-pressed={i===j} onClick={()=>set(j)}><Icon aria-hidden/>{j+1}. {title}</button>{j<6&&<ArrowRight aria-hidden size={15}/>}</li>})}</ol>
 <div className="two step" aria-live="polite"><div><small>ÉTAPE 0{i+1}</small><h2>{name}</h2><p>{text}</p><button className="primary" onClick={()=>go(page)}>Explorer dans l’atlas <ArrowRight size={16}/></button></div>
 <a href={'figures/'+img+'.png'}><img alt={name+' · ouvrir la figure scientifique'} src={'figures/'+img+'.png'}/></a></div></section>
 <div className="two"><section className="card"><small>DEUX DÉMARCHES COMPLÉMENTAIRES</small><h2>Mesurer et simuler</h2>
 <p>Sur un banc d’essai, un capteur mesure le déplacement sous une force connue. L’expérience inclut les imperfections du montage et du matériau.</p>
 <p>En simulation, on fixe des hypothèses et on peut changer un seul paramètre à la fois. Pour tester la fidélité du modèle, il faudrait reproduire la même géométrie, les mêmes appuis, les mêmes charges et la position des capteurs.</p></section>
 <section className="card"><small>USAGES POTENTIELS</small><h2>À qui servent ces résultats ?</h2>
 <p><b>Enseignement et société.</b> L’atlas gratuit permet d’examiner une expérience numérique et d’apprendre à reconnaître les limites d’une image scientifique.</p>
 <p><b>Recherche orthopédique.</b> Les comparaisons permettent de formuler des hypothèses sur les effets d’une charge ou d’un choix de matériau avant un essai physique.</p>
 <p><b>Industrie.</b> Une équipe pourrait comparer des montages d’essai virtuels et sélectionner les paramètres à mesurer sur un prototype.</p></section></div>
 <section className="card"><h2>Jusqu’où interpréter les chiffres ?</h2><p>Le dernier raffinement change le déplacement de −0,98 % par fractions et de −27,24 % par attribution au centroïde. La convergence reste partielle. Pour HFValid, 42,3 % du volume analysé se situe hors plage de calibration. Aucun essai expérimental apparié ni validation clinique. Ces résultats ne prédisent pas la rupture d’un fémur individuel.</p><button className="primary" onClick={()=>go(5)}>Comprendre les équations <ArrowRight size={16}/></button></section>
 </div>
}
