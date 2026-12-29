# Phase 3 · Mécanique computationnelle d'un fémur frontal idéalisé

## 1. Objet et statut scientifique

Ce banc d'essai numérique explore l'effet de la distribution de rigidité, de la géométrie et de la ligne de charge. La silhouette est une construction pédagogique synthétique. Aucun scanner, spécimen, essai sur os ni donnée clinique privée n'est utilisé. La vérification porte sur la cohérence mathématique et numérique. Une validation expérimentale reste à conduire. Les valeurs de rigidité ne constituent pas des références physiologiques.

## 2. Sources, paramètres et incertitudes

- [Large Diameter Femoral Heads Impose Significant Alterations on the Strains Developed on Femoral Component and Bone: A Finite Element Analysis](https://pmc.ncbi.nlm.nih.gov/articles/PMC3141343/), *The Open Orthopaedics Journal*, 2011, [DOI 10.2174/1874325001105010229](https://doi.org/10.2174/1874325001105010229). L'étude emploie 17 000 MPa pour la région corticale, 1 000 MPa pour la région spongieuse et 0,30 pour le coefficient de Poisson. On reprend uniquement ces constantes de modélisation. L'article porte sur un système avec implant. Sa géométrie, ses sollicitations et ses résultats ne sont pas transférés ici.
- Morgan, Unnikrisnan et Hussein, [Bone Mechanical Properties in Healthy and Diseased States](https://pmc.ncbi.nlm.nih.gov/articles/PMC6053074/), *Annual Review of Biomedical Engineering*, 2018, [DOI 10.1146/annurev-bioeng-062117-121139](https://doi.org/10.1146/annurev-bioeng-062117-121139). Cette synthèse décrit la variabilité liée à l'architecture, à la densité, à l'échelle et à la direction. Elle indique un ordre de grandeur de 10 à 3 000 MPa pour le module apparent trabéculaire humain. Le module apparent de la région poreuse diffère de celui de la matière constituant une travée.

On choisit $E_c=17$ GPa et $E_t=1$ GPa avec $\nu=0,30$ commun. Les plages du plan d'étude sont des perturbations déterministes autour de ces hypothèses. Elles ne définissent ni intervalles de confiance ni distributions de population. L'anisotropie, les variations spatiales de porosité, la viscoélasticité et l'endommagement sont ignorés. Réduire un module dans le calcul ne permet aucune classification médicale.

## 3. Géométrie et maillage conforme

Le tableau LAND dans [femur.py](../biomechanics/femur.py) décrit des repères frontaux en millimètres, dans le sens horaire. La tête est à gauche du dessin, suivie du col oblique, du grand trochanter plus latéral, de la diaphyse et des deux condyles. La longueur nominale de construction est de 456 mm. Les paramètres length et width modulent la hauteur et l'échelle transversale. Une spline cubique périodique interpolée suivant les longueurs de corde est échantillonnée à pas paramétrique maximal 3,5 mm. Le contour interne s'obtient par décalage des points de $c$ suivant la normale intérieure $(y',-x')/\sqrt{x'^2+y'^2}$. Le décalage vaut 4 mm en référence. Il définit une épaisseur nominale aux sommets du polygone. Les cordes entre sommets n'imposent pas une distance exactement constante.

L'épaisseur d'extrusion hors plan $t=20$ mm est une hypothèse géométrique indépendante de $c$. La région interne trabéculaire apparente remplit toute la silhouette interne, y compris la diaphyse. Il n'y a pas de cavité médullaire. Ce choix simplifie fortement la section et peut surestimer sa rigidité. La représentation frontale ignore la torsion 3D et les courbures hors plan.

Gmsh 4.13.1 produit deux surfaces avec courbe interne partagée. Gmsh sert uniquement au maillage. Le solveur reçoit les coordonnées en mètres, la connectivité et la région de chaque triangle. Les contrôles incluent la fermeture des contours, les incidences des arêtes, la correspondance des peaux des deux surfaces, la caractéristique d'Euler $V-E+T=1$, les nœuds utilisés, l'orientation et les arcs de charge. $V,E,T$ dénombrent ici sommets, arêtes et triangles. Les configurations arbitraires hors des plages testées nécessitent un nouveau contrôle géométrique.

Pour un triangle d'aire $A$ et de côtés $\ell_i$, $Q=4\sqrt3 A/\sum_i\ell_i^2$ vaut un pour un équilatéral et tend vers zéro pour un triangle aplati. Pour la référence, 11 897 nœuds, 22 831 triangles, $Q_\min=0,7482$, moyenne 0,9924. L'aire représentée est de 18 421,44 mm², dont 23,49 % de cortical. La plus faible qualité sur les maillages calculés est 0,5584. Le même polygone extérieur est utilisé pour les raffinements. L'étude ne mesure donc pas l'erreur d'approximation de la silhouette anatomique.

![Géométrie, appuis et déformée](../figures/phase3/geometry.png)
![Triangles et interface rouge](../figures/phase3/mesh.png)

## 4. Formulation et conditions aux limites

La [formulation T3 de phase 2](phase2.md) est conservée en petites déformations et contraintes planes. Pour chaque élément $e$, la région fixe son module $E_e$. La matrice $B_e$ contient les gradients des fonctions barycentriques. Les déplacements nodaux $d_e$ sont entrelacés suivant $x,y$. Avec $\gamma_{xy}=2\varepsilon_{xy}$,

$$\epsilon_e=B_e d_e,\quad C_e=\frac{E_e}{1-\nu^2}
\begin{bmatrix}1&\nu&0\\\nu&1&0\\0&0&(1-\nu)/2\end{bmatrix},\quad
K_e=t A_e B_e^T C_e B_e,\quad s_e=C_e\epsilon_e.$$

La sous-classe RegionalSolid réassemble la rigidité avec ces matrices, utilise la résolution creuse du projet puis recalcule les contraintes avec le bon matériau local. La contrainte hors plan est nulle. La déformation hors plan vaut $-\nu(\epsilon_{xx}+\epsilon_{yy})/(1-\nu)$. Pour les déformations principales, la composante de cisaillement du tenseur vaut $\gamma_{xy}/2$. Pour les contraintes principales, elle vaut $\tau_{xy}$. Dans les deux cas, trier les deux valeurs propres du bloc plan et la composante hors plan en ordre décroissant.

La grandeur $\sigma_{VM}=\sqrt{\sigma_{xx}^2+\sigma_{yy}^2-\sigma_{xx}\sigma_{yy}+3\tau_{xy}^2}$ décrit le champ déviatorique. Elle ne représente ni une résistance du tissu ni un critère universel de rupture. Les contraintes et déformations T3 sont constantes par élément. Les surfaces colorées des figures sont rendues à 300 ppp avec annotations vectorielles dans les formats SVG et PDF.

Le collage parfait utilise les mêmes degrés de liberté de part et d'autre de l'interface. Les traces linéaires sont donc identiques par construction. On vérifie en outre les valeurs reconstruites au milieu de chaque arête avec les deux jacobiennes locales. La continuité cinématique n'entraîne pas l'égalité de toutes les composantes de contrainte. Les tractions sont équilibrées au sens faible, sans garantie ponctuelle pour les contraintes brutes.

### Chargement synthétique et appuis

Les axes sont orientés vers la droite et vers le haut. La résultante vaut $F(\sin\theta,-\cos\theta)$ avec $F=300$ N et $\theta=+6°$ depuis la verticale descendante. Cette direction rapproche la ligne de charge de l'axe diaphysaire. Une traction uniforme sur l'arc supérieur de tête de longueur $L_a$ évite une force nodale ponctuelle. Chaque extrémité d'une arête de longueur $\ell$ reçoit la fraction $\ell/(2L_a)$ de la résultante. C'est une traction vectorielle imposée, sans contact articulaire ni muscle.

Le segment condylien gauche sur le dessin fixe $u=v=0$. Le droit fixe $v=0$ et laisse $u$ libre. Ces arcs éliminent les modes rigides et répartissent les réactions, mais contraignent aussi localement la déformation. Ces liaisons bilatérales peuvent tirer. Les arcs sont définis par les indices de LAND dans ARCS et exportés sous forme de chaînes de nœuds. Le choix des appuis et de la force est pédagogique, sans calibration sur la marche.

Le déplacement généralisé $\delta=f^Td/F$ est la moyenne suivant la direction de charge pondérée par les forces équivalentes. La rigidité apparente $K_a=F/\delta$ dépend de la direction, des appuis et de l'épaisseur d'extrusion. Elle n'est pas un module de Young. Avec les appuis homogènes, $U=d^TKd/2=f^Td/2=F\delta/2$. Doubler $t$ à force fixée double $K_a$ dans ce modèle.

## 5. Réponse de référence

| Mesure | Résultat |
|---|---:|
| Déplacement généralisé | 0,159671 mm |
| Norme maximale du déplacement nodal | 0,834768 mm |
| Rigidité apparente | 1 878,86 N/mm |
| Énergie élastique | 0,02395065 J |
| Réactions gauche $(R_x,R_y)$ | (−31,359, +131,901) N |
| Réaction verticale droite | +166,456 N |
| Extrêmes principaux $\max\epsilon_1$, $\min\epsilon_3$ | +612,78 et −740,92 µm/m |
| Extrêmes principaux $\max\sigma_1$, $\min\sigma_3$ | +4,330 et −6,174 MPa |
| Pic descriptif de von Mises | 6,171 MPa |
| Moyenne surfacique au col | 0,792 MPa |

Le déplacement maximal inclut la flexion latérale et n'est pas le déplacement conjugué à la charge. Les extrema du tableau ne sont pas nécessairement au même point. Le pic global du maillage de référence se trouve dans la diaphyse au barycentre $(−15,42;319,23)$ mm. Pour la moyenne au col, les éléments sont sélectionnés par leur barycentre dans le rectangle $-45<x<-18$ et $395<y<425$ mm. La moyenne de von Mises est pondérée par l'aire des triangles des deux matériaux. Cette fenêtre fixe est un indicateur numérique.

![Déplacements](../figures/phase3/displacement.png)
![Déformations principales](../figures/phase3/principal_strain.png)
![Contraintes cartésiennes](../figures/phase3/stress.png)
![Contraintes principales et von Mises](../figures/phase3/principal_stress.png)

## 6. Sensibilité et comparaison des scénarios

Le [plan complet](../results/phase3/cases.csv) comporte 25 scénarios. On varie séparément un paramètre autour de la référence, puis on applique trois réductions communes des deux modules et un témoin homogène. Les écarts relatifs sont $100(Y/Y_0-1)$ pour la grandeur $Y$ et la référence $Y_0$. Les autres constantes sont inchangées. Les changements d'épaisseur corticale entraînent un remaillage. Les faibles variations locales peuvent donc inclure une contribution numérique.

| Paramètre modifié | Valeurs étudiées hors référence | Écarts de rigidité dans le même ordre (%) |
|---|---|---|
| Cortical (GPa) | 12, 14, 20, 22 | −22,50 / −13,16 / +12,26 / +19,98 |
| Trabéculaire apparent (GPa) | 0,2 / 0,5 / 1,5 / 2 | −46,27 / −19,87 / +11,40 / +19,73 |
| Épaisseur corticale (mm) | 2, 3, 5, 6 | −33,44 / −15,34 / +13,44 / +25,47 |
| Force (N) | 150, 225, 375, 450 | 0 à l'arrondi près |
| Angle (°) | −6, 0, +12, +18 | −86,05 / −67,58 / −0,68 / −67,79 |
| Fraction commune de modules conservée | 80 %, 60 %, 40 % | −20 / −40 / −60 |
| Tout le domaine à 17 GPa | 17 GPa dans les deux régions | +140,82 |

**Lecture mécanique.** À direction fixe, la linéarité impose $d\propto F$, $U\propto F^2$. Pour des forces imposées, multiplier les deux modules par la même fraction $\alpha$ multiplie la rigidité par $\alpha$ et les déplacements par $1/\alpha$. Les contraintes restent inchangées à l'arrondi près. Ainsi à 40 % des modules initiaux, le déplacement augmente de 150 %. Cette expérience mathématique ne modélise pas un diagnostic d'ostéoporose.

**Effet du contraste.** Le témoin homogène de même enveloppe, même maillage et même chargement donne 4 524,70 N/mm et 0,06630 mm, soit −58,48 % en déplacement. La moyenne de von Mises dans la fenêtre du col augmente de 11,68 % alors que le pic global descend à 3,262 MPa. Le témoin remplace le cœur souple par un matériau aussi rigide que la coque. La comparaison ne sépare pas un effet d'hétérogénéité d'un changement de module moyen.

**Effet du bras de levier.** Les directions changent la flexion et la projection du déplacement. À −6°, le déplacement projeté atteint 1,145 mm et la réaction verticale droite vaut −310,88 N. À 0°, la droite vaut −72,61 N. À 12° et 18°, la gauche vaut −110,25 et −351,20 N. Les quatre cas inclinés hors référence, y compris la verticale à 0°, exigent donc une retenue en traction sur un appui. Un contact unilatéral autorisant le décollement pourrait changer fondamentalement ces résultats. Aucune direction optimale physiologique ne peut être déduite. Les intervalles d'exploration étant différents, comparer les amplitudes brutes ne classe pas les sensibilités intrinsèques.

![Comparaison des scénarios](../figures/phase3/comparison.png)
![Sensibilités](../figures/phase3/sensitivity.png)

## 7. Raffinement, équilibre et concentrations

On conserve les contours polygonaux et on fait varier la taille cible Gmsh $h$. Les maillages ne sont pas emboîtés. Les bandes de charge et d'appui regroupent les triangles dont le barycentre est à 10 mm ou moins des segments correspondants. « Hors bandes » désigne leur complément. Les maxima sont en MPa.

| h (mm) | T3 | $\delta$ (mm) | Écart au plus fin (%) | Appuis | Charge | Hors bandes |
|---:|---:|---:|---:|---:|---:|---:|
| 5 | 3 103 | 0,158028 | −1,156 | 3,079 | 2,270 | 6,159 |
| 3 | 6 816 | 0,158573 | −0,815 | 3,177 | 2,195 | 6,183 |
| 2 | 12 884 | 0,159396 | −0,301 | 4,092 | 2,479 | 6,184 |
| 1,5 | 22 831 | 0,159671 | −0,129 | 5,421 | 2,473 | 6,171 |
| 1 | 46 098 | 0,159877 | 0 | 6,303 | 2,559 | 6,179 |

Le maillage à 1,5 mm est le compromis choisi pour le plan paramétrique. L'écart au plus fin reste un indicateur empirique, pas une borne de l'erreur exacte. La tendance est favorable pour le déplacement projeté de référence. Les autres scénarios n'ont pas chacun leur propre série de raffinements. Le pic aux appuis croît encore de 16 % au dernier raffinement et devient supérieur au pic hors bandes. Les transitions brutales des conditions imposées peuvent produire des singularités locales. Les extrema ponctuels ne sont pas établis comme convergés.

![Raffinement](../figures/phase3/convergence.png)

Sur les 25 cas et les cinq lignes de [raffinement](../results/phase3/mesh.csv), le maximum de la norme du résidu de force est $1,96\,10^{-8}$ N par excès, celui du moment absolu autour de l'origine est inférieur à $8,27\,10^{-9}$ N·m. Les sommes utilisent uniquement les réactions aux degrés contraints. Le défaut $|2U-f^Td|$ reste sous $6,16\,10^{-11}$ J. L'écart relatif entre énergie élémentaire intégrée et énergie matricielle reste sous $6,78\,10^{-11}$. Le saut de déplacement maximal reconstruit à l'interface reste sous $8,95\,10^{-19}$ m.

## 8. Vérification et reproductibilité

Les tests incluent une solution exacte indépendante sur deux couches en série de longueur unitaire, $\nu=0$, traction constante $S$. L'équilibre donne $\sigma_{xx}=S$ dans les deux couches, $\epsilon_{xx}=S/E_i$ et le déplacement terminal $S(1/E_1+1/E_2)$ en unités SI pour deux longueurs de 1 m. Trois contrastes sont testés. Le cas homogène est également comparé directement au solveur initial, sur le même maillage. Les 36 tests historiques et les 13 nouveaux tests passent. Un second calcul du cas de référence concorde avec la ligne enregistrée dans les tolérances de check3.py. La répétition indépendante concerne la référence seule.

- [Fichiers de calcul](../study3.py), [rendu des figures](../figures3.py), [contrôles](../check3.py), [tests](../tests/test_femur.py).
- Les [nœuds](../results/phase3/nodes.csv), [éléments](../results/phase3/elements.csv) et [arcs](../results/phase3/arcs.csv) décrivent la référence. Les indices commencent à zéro. Le champ cortical vaut 1 pour la coque et 0 pour le cœur. Les colonnes e1 à e3 sont sans unité, gxy est le cisaillement d'ingénieur. Les forces sont en N. Le CSV des scénarios contient les extrema, réactions et variations relatives.
- Les figures sont disponibles en PNG, SVG et PDF. Les couleurs représentent les résultats sur la géométrie initiale. La déformée ×100 est illustrative. Les échelles des différents champs sont indépendantes.

Les scripts utilisent Python 3.12.10, NumPy, SciPy, Matplotlib et Gmsh en local, sans résolution FEM commerciale. Les maillages peuvent varier suivant la version, la plateforme et les arrondis. Pour une validation physique, il faudrait disposer de géométries individuelles, de propriétés identifiées expérimentalement et de mesures indépendantes de déplacements ou déformations sous des conditions de contact connues. La vérification obtenue ici ne constitue aucune prédiction clinique.
