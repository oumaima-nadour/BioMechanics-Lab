# Phase 4 · Élasticité 3D par tétraèdres linéaires

## 1. Domaine de vérification

L'objectif est de construire et vérifier un moteur de calcul 3D sur des cubes, des prismes et un cylindre. La phase 4 n'emploie aucune anatomie, géométrie de patient ou mesure clinique. Tous les cas sont synthétiques, statiques, à petites déformations et petites rotations. Les matériaux sont isotropes, à coefficients constants par tétraèdre. Aucun contact, flambement, endommagement ni plasticité. Les propriétés de référence $E=17$ GPa, $\nu=0,30$ sont des paramètres d'essai pour comparer les formulations du projet.

Le [moteur T4](../biomechanics/tetra.py) construit les matrices, intègre les charges, assemble, impose les conditions aux limites et récupère les champs. NumPy effectue les opérations locales, SciPy stocke les matrices et résout le système creux. Gmsh maille le cylindre. Les boîtes utilisent une subdivision conforme déterministe, six tétraèdres autour d'une même diagonale de chaque cellule, selon les six permutations des axes. [Matplotlib](../figures4.py) réalise les vues statiques 3D hors écran par projection des faces, ainsi que les coupes et courbes.

![Cellule et patch](../figures/phase4/mesh.png)

## 2. Équations et conventions

### 2.1 Équilibre, cinématique et matériau

Soit $\Omega\subset\mathbb R^3$ un solide, $\mathbf x=(x,y,z)$ sa position de référence, $\mathbf n$ la normale extérieure et $\mathbf u=(u,v,w)$ le déplacement en m. On note $\mathbf b$ la densité de force en N/m³ et $\bar{\mathbf t}$ la traction en N/m². Les parties de frontière $\Gamma_D$ et $\Gamma_N$ définissent, par composante, les déplacements et tractions prescrits. La somme des efforts sur tout sous-volume et le théorème de la divergence donnent la forme forte. La conservation du moment sans couples internes impose un tenseur de Cauchy symétrique.

$$-\operatorname{div}\boldsymbol\sigma=\mathbf b\quad\text{dans }\Omega,\qquad
\mathbf u=\bar{\mathbf u}\quad\text{sur }\Gamma_D,\qquad
\boldsymbol\sigma\mathbf n=\bar{\mathbf t}\quad\text{sur }\Gamma_N.$$

Les tractions non spécifiées sur les composantes libres sont nulles. Les déformations proviennent de la partie symétrique du gradient, ce qui élimine toute rotation infinitésimale rigide.

$$\boldsymbol\varepsilon=\tfrac12(\nabla\mathbf u+\nabla\mathbf u^T),\qquad
\boldsymbol\sigma=2\mu\boldsymbol\varepsilon+\lambda\,\mathrm{tr}(\boldsymbol\varepsilon) I,\qquad
\mu=\frac E{2(1+\nu)},\quad \lambda=\frac{E\nu}{(1+\nu)(1-2\nu)}.$$

$I$ est l'identité, $\mathrm{tr}$ la trace, $E$ le module de Young en Pa et $\nu$ le coefficient de Poisson sans dimension. Les modules de Lamé $\lambda,\mu$ sont en Pa. Le code exige $E>0$ et $-1<\nu<1/2$. On obtient ici $\mu=6,53846$ et $\lambda=9,80769$ GPa.

### 2.2 Voigt et travail interne

L'ordre choisi est **xx, yy, zz, xy, yz, zx**. Avec la virgule pour une dérivée, les deux vecteurs sont

$$e=(u_{,x},v_{,y},w_{,z},u_{,y}+v_{,x},v_{,z}+w_{,y},w_{,x}+u_{,z})^T,$$
$$s=(\sigma_{xx},\sigma_{yy},\sigma_{zz},\tau_{xy},\tau_{yz},\tau_{zx})^T.$$

Les trois dernières composantes de $e$ sont des distorsions $\gamma_{ij}=2\varepsilon_{ij}$. Les composantes de $s$ restent les cisaillements physiques. Ainsi $s^Te=\boldsymbol\sigma:\boldsymbol\varepsilon$, où les deux points désignent la double contraction. La matrice $C$ de $s=Ce$ est

$$C=\begin{bmatrix}
d&\lambda&\lambda&0&0&0\\
\lambda&d&\lambda&0&0&0\\
\lambda&\lambda&d&0&0&0\\
0&0&0&\mu&0&0\\
0&0&0&0&\mu&0\\
0&0&0&0&0&\mu
\end{bmatrix},\qquad d=\lambda+2\mu.$$

### 2.3 Formulation variationnelle et potentiel

Multiplier la forme forte par un déplacement virtuel $\mathbf v$ nul sur les degrés imposés et intégrer par parties. Le terme de bord devient le travail des tractions prescrites. La symétrie de $\boldsymbol\sigma$ annule le produit avec la partie antisymétrique du gradient du test. Chercher $\mathbf u\in[H^1(\Omega)]^3$ satisfaisant les traces imposées tel que pour tout test admissible

$$a(\mathbf v,\mathbf u)=\int_\Omega e(\mathbf v)^TCe(\mathbf u)\,dV
=\int_\Omega \mathbf v\cdot\mathbf b\,dV+\int_{\Gamma_N}\mathbf v\cdot\bar{\mathbf t}\,dS
=\ell(\mathbf v).$$

$H^1$ impose des champs et dérivées premières de carré intégrable. Pour des forces indépendantes de $\mathbf u$, le potentiel $\Pi=a(\mathbf u,\mathbf u)/2-\ell(\mathbf u)$ a pour variation $a(\mathbf v,\mathbf u)-\ell(\mathbf v)$. La stationnarité donne le système précédent. Le minimum est unique lorsque les contraintes cinématiques éliminent les modes sans énergie sur un maillage connecté et mécaniquement stable.

## 3. Tétraèdre T4 et assemblage

### 3.1 Transformation

Dans le simplexe de référence $\xi,\eta,\zeta\ge0$ avec $\xi+\eta+\zeta\le1$, les fonctions de forme sont

$$N=(1-\xi-\eta-\zeta,\ \xi,\ \eta,\ \zeta).$$

Elles interpolent les quatre sommets, somment à un et reproduisent exactement un champ affine. Position et déplacement sont interpolés avec les mêmes fonctions. La transformation est $\mathbf x=\mathbf x_1+J(\xi,\eta,\zeta)^T$ avec

$$J=[\mathbf x_2-\mathbf x_1\quad\mathbf x_3-\mathbf x_1\quad\mathbf x_4-\mathbf x_1],\qquad
V_e=\det J/6,\qquad
G=\begin{bmatrix}-1&-1&-1\\1&0&0\\0&1&0\\0&0&1\end{bmatrix}J^{-1}.$$

Les lignes de $G$ sont les gradients physiques. Les générateurs orientent les cellules avant assemblage. Le moteur rejette les éléments inversés ou de déterminant inférieur ou égal à $10^{-13}\|J\|_F^3$ et les $\kappa_2(J)>10^8$. Ces seuils sont des garde-fous numériques. Le moteur contrôle aussi les cellules dupliquées, nœuds inutilisés, faces avec plus de deux incidences et composantes déconnectées. Ces tests n'excluent pas tout chevauchement géométrique possible.

### 3.2 Matrice B et rigidité

Pour le sommet $i$, écrire $(a_i,b_i,c_i)=\nabla N_i$. Le bloc suivant provient directement des six dérivées de la convention de Voigt.

$$B_i=\begin{bmatrix}
a_i&0&0\\0&b_i&0\\0&0&c_i\\
b_i&a_i&0\\0&c_i&b_i\\c_i&0&a_i
\end{bmatrix},\quad B=[B_1\ B_2\ B_3\ B_4].$$

L'ordre nodal est $(u_1,v_1,w_1,\dots,u_4,v_4,w_4)$. Pour les 12 déplacements $d_e$, $e_e=Bd_e$. $B$ est de taille 6 × 12 et constant. L'intégration dans la forme faible donne donc exactement

$$K_e=\int_{\Omega_e} B^TC_eB\,dV=V_e B^TC_eB\in\mathbb R^{12\times12},\quad (K_e)_{ij}=V_e B_i^TC_e B_j.$$

Les deux modules peuvent être scalaires ou fournis par élément. Les unités sont $m^3\times m^{-2}\times N/m^2=N/m$. La symétrie résulte de celle de $C_e$. Un T4 non dégénéré possède six déformations indépendantes et six modes rigides.

### 3.3 Charges, résolution et post-traitement

Avec $H=[N_1 I_3,\dots,N_4 I_3]$, le chargement élémentaire est $\int H^T\mathbf b\,dV+\int H^T\bar{\mathbf t}\,dS$. Une charge volumique constante donne $\mathbf b V_e/4$ à chaque nœud. Une traction constante donne $\bar{\mathbf t} A_f/3$ à chacun des trois sommets de la face d'aire $A_f$. Les tractions linéaires sont intégrées exactement par trois points barycentriques $(2/3,1/6,1/6)$ et permutations. Pour les charges volumiques variables, le code emploie la quadrature décrite en section 5.

L'assemblage additionne les contributions locales dupliquées en COO puis convertit en CSR. Les composantes libres portent NaN dans le tableau de conditions aux limites. Pour les ensembles libres $l$ et prescrits $c$,

$$K_{ll}d_l=f_l-K_{lc}d_c,\qquad R_c=(Kd-f)_c,\qquad U=\tfrac12 d^TKd.$$

Le rang des trois translations et des trois rotations centrées, restreintes aux composantes fixées, doit être six. Une factorisation creuse directe résout le système réduit. Le résidu libre n'est pas réutilisé comme réaction. La vérification du travail inclut $R_c^Td_c$ pour les déplacements prescrits non nuls.

Pour les déformations principales, les trois cisaillements du vecteur sont divisés par deux avant diagonalisation. Les deux tenseurs symétriques sont diagonalisés et triés par valeurs propres décroissantes. En notant $\sigma_i$ les contraintes principales,

$$\sigma_\mathrm{VM}=\sqrt{[(\sigma_1-\sigma_2)^2+(\sigma_2-\sigma_3)^2+(\sigma_3-\sigma_1)^2]/2}.$$

Les contraintes et déformations sont constantes par T4 et donc généralement discontinues entre cellules. Aucune extrapolation nodale des contraintes n'est appliquée.

## 4. Vérifications analytiques

### 4.1 Patch affine 3D

Cube de 100 mm de côté, 4 × 4 × 4 cellules, 384 T4. On perturbe chaque coordonnée intérieure de ±3 mm au maximum, graine 47. Sur la frontière seule, on impose le champ suivant, en mètres :

$$\mathbf u=10^{-4}\begin{bmatrix}2&1&-0.5\\0.4&-1&2\\1&0.5&3\end{bmatrix}\mathbf x
+10^{-4}(1,-2,3)^T.$$

La déformation exacte vaut $10^{-4}(2,-1,3,1.4,2.5,0.5)^T$. La contrainte est uniforme, donc de divergence nulle. L'erreur absolue maximale sur les composantes vaut $3,253\,10^{-19}$ m en déplacement et $1,939\,10^{-17}$ en déformation.

### 4.2 Cubes en traction, compression et cisaillement

Sur le même cube régulier, les plans de coordonnées nulles ont chacun leur déplacement normal nul. La face $x=0,1$ m reçoit $S=\pm1$ MPa dans la direction $x$, soit ±10 kN. Les autres tractions libres sont nulles. L'inversion de la loi donne $\mathbf u=(S/E)(x,-\nu y,-\nu z)$, avec seule contrainte non nulle $\sigma_{xx}=S$. Les déplacements terminaux valent ±5,88235 µm et l'énergie vaut 0,0294118 J. L'erreur maximale de contrainte est inférieure à $7,69\,10^{-9}$ Pa.

Le cisaillement simple impose $u=\gamma y$ sur les deux faces de normale $y$, $v=0$ sur les deux faces de normale $x$, et $w=0$ sur la base $z=0$. Les autres composantes sont libres. Pour $\gamma=0,001$, le champ exact $(\gamma y,0,0)$ donne $\tau_{xy}=\mu\gamma=6,53846$ MPa, les contraintes principales $(+\tau,0,-\tau)$, les déformations principales $(+\gamma/2,0,-\gamma/2)$ et $\sigma_\mathrm{VM}=\sqrt3|\tau|=11,32495$ MPa. Le calcul donne 3,26923 J et moins de $6,19\,10^{-8}$ Pa d'erreur de contrainte.

### 4.3 Matériaux différents et réduction en contraintes planes

Le test de deux couches en série emploie deux longueurs de 1 m, $E_1=2$ GPa, $E_2=10$ GPa et $\nu=0$ pour supprimer le couplage transverse. Sous 1 MPa, la continuité des déplacements et la conservation de la traction conduisent à une même contrainte, des déformations $5\,10^{-4}$ et $10^{-4}$, et un déplacement terminal de 0,6 mm. Le test automatisé retrouve ces valeurs.

Pour comparer avec les triangles T3 historiques, on prend une plaque de 100 × 100 mm d'épaisseur 100 mm en contraintes planes sous la même traction uniaxiale que le cube. Malgré cette forte épaisseur, la solution uniforme exacte satisfait ici $\sigma_{zz}=\tau_{xz}=\tau_{yz}=0$ et les déplacements dans le plan ne dépendent pas de $z$. La différence maximale sur les déplacements communs est $2,965\,10^{-20}$ m et l'écart relatif d'énergie $4,00\,10^{-15}$. Cette équivalence ne s'étend pas aux sollicitations hors plan ou aux zones d'appui quelconques.

## 5. Solution manufacturée et convergence

Sur le cube unité de côté $D=1$ m, poser $(X,Y,Z)=(x,y,z)/D$ et $A=10^{-4}$ m. Le champ exact est

$$\mathbf u^*=A(X^2+Y^2,-2XY+Z^2,XY)^T.$$

Sa divergence est nulle. Sa déformation de Voigt est $(A/D)(2X,-2X,0,0,2Z+X,Y)^T$. Par dérivation de la loi de Hooke, $\mathbf b=-\mu\Delta\mathbf u^*-(\lambda+\mu)\nabla\operatorname{div}\mathbf u^*=-\mu A(4,2,0)^T/D^2$. On impose les valeurs exactes aux nœuds du bord. L'approximation affine de la trace quadratique fait partie de l'erreur.

Pour $\mathbf r=\mathbf u_h-\mathbf u^*$, les normes relatives sont

$$\eta_0=\sqrt{\frac{\int_\Omega \mathbf r^T\mathbf r\,dV}{\int_\Omega \mathbf u^{*T}\mathbf u^*\,dV}},
\qquad\eta_E=\sqrt{\frac{a(\mathbf r,\mathbf r)}{a(\mathbf u^*,\mathbf u^*)}}.$$

La deuxième quantité mesure l'erreur de champ en norme d'énergie, distincte de l'écart entre énergies scalaires. Le calcul utilise 4 × 4 × 4 points de Gauss sur le cube unité par la transformation de Duffy $(r,s,t)\mapsto(r,(1-r)s,(1-r)(1-s)t)$ de jacobien $(1-r)^2(1-s)$. Les poids sont normalisés pour multiplier le volume physique. L'intégrande d'erreur de déplacement est quartique avant transformation et au plus de degré six par variable après inclusion du jacobien. La règle est exacte jusqu'au degré sept dans chaque direction.

Pour un maillage régulier de pas $h=D/n$, l'ordre est $\log(\eta_i/\eta_{i+1})/\log(n_{i+1}/n_i)$. Cette expression accepte aussi le passage de 8 à 12 subdivisions. La perte d'un degré par dérivation explique l'ordre un attendu en énergie. Le taux deux en déplacement suppose la régularité suffisante de la solution et du problème dual.

| n | T4 | Erreur L² relative | Erreur énergie relative | p L² | p énergie | Temps (s) | Pic (Mio) |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 2 | 48 | 9,6481 % | 39,3700 % | — | — | 0,049 | 102,20 |
| 4 | 384 | 2,4120 % | 19,6850 % | 2,000 | 1,000 | 0,163 | 103,79 |
| 8 | 3 072 | 0,6030 % | 9,8425 % | 2,000 | 1,000 | 0,731 | 119,17 |
| 12 | 10 368 | 0,2680 % | 6,5617 % | 2,000 | 1,000 | 2,139 | 161,91 |

Cette vérification porte sur un champ polynomial lisse de divergence nulle avec charge volumique non nulle. Les autres essais couvrent des changements de volume. Ces taux ne doivent pas être appliqués automatiquement aux singularités d'encastrement.

## 6. Flexion du prisme encastré

La poutre s'étend suivant $x$ sur $L=400$ mm, avec une section carrée de côté $H=40$ mm. Les trois déplacements sont bloqués à $x=0$. La traction uniforme sur la face opposée vaut $(0,0,-P/H^2)$ avec $P=100$ N. La flèche positive $\delta=f^Td/P$ est une moyenne cohérente de la composante descendante sur la section terminale. L'encastrement équilibre la force et un moment de 40 N·m.

Sous les hypothèses d'Euler–Bernoulli (sections planes normales à l'axe, petites rotations, cisaillement transverse négligé), le moment $P(L-x)$ donne $EI\delta''(x)=P(L-x)$. Les conditions de déplacement et de pente nuls à l'origine donnent, avec $I=H^4/12$,

$$\delta(L)=PL^3/(3EI)=0,588235\ \mathrm{mm}.$$

| Cellules en hauteur | T4 | Flèche (mm) | Écart signé | Pic VM (MPa) | Pic VM pour x > 40 mm (MPa) |
|---:|---:|---:|---:|---:|---:|
| 2 | 480 | 0,298606 | −49,24 % | 2,018 | 1,890 |
| 3 | 1 620 | 0,405226 | −31,11 % | 2,583 | 2,434 |
| 4 | 3 840 | 0,466632 | −20,67 % | 2,928 | 2,732 |
| 6 | 12 960 | 0,525821 | −10,61 % | 3,314 | 3,018 |
| 8 | 30 720 | 0,551079 | −6,32 % | 3,625 | 3,141 |

La flèche croît encore d'environ 4,80 % entre les deux derniers maillages. La rigidité excessive des T4 grossiers est cohérente avec leur déformation constante par cellule. La référence de poutre ne tient pas compte des effets tridimensionnels près des extrémités. L'écart à cette référence ne borne donc pas l'erreur de discrétisation. Le pic de von Mises croît encore de 9,4 % sur le dernier raffinement. L'exclusion d'une hauteur côté encastrement réduit cette sensibilité mais ne prouve pas la convergence locale. La sélection utilise les barycentres des tétraèdres.

![Flexion et déformée](../figures/phase4/bending.png)

Les vues de flexion utilisent le maillage à six cellules sur la hauteur et une déformée ×100. La couleur de déplacement sur la peau est la moyenne des normes des trois sommets de chaque face. La coupe suivante utilise 720 triangles du plan interne $y=20$ mm. La contrainte est celle de la cellule adjacente située du côté des $y$ inférieurs.

![Coupe interne](../figures/phase4/section.png)

## 7. Torsion du cylindre

Un cylindre de rayon $R=20$ mm et longueur $L=400$ mm, suivant $z$, est encastré à $z=0$. Le couple imposé vaut $T=1$ N·m. Sur la section circulaire idéale, le champ de torsion de Saint-Venant est $\mathbf u=\beta z(-y,x,0)$, d'où $\tau_{xz}=-\mu\beta y$, $\tau_{yz}=\mu\beta x$. Le moment résultant est $T=\mu\beta J_p$, où le moment quadratique polaire vaut $J_p=\int_A(x^2+y^2)dA=\pi R^4/2$. La rotation en bout vaut donc

$$\theta=\frac{TL}{\mu J_p}=0,243413\ \mathrm{mrad}.$$

Ce champ satisfait l'équilibre, le blocage à la base, la surface latérale libre et la traction tangentielle linéaire sur l'extrémité circulaire. Le maillage Gmsh remplace cette surface par des facettes. La traction terminale est centrée sur le barycentre surfacique de la section polygonale puis normalisée par le couple nodal réellement intégré. Cela évite une force parasite. On mesure la rotation généralisée $\theta_h=f^Td/T$. Le champ exact donne cette même rotation dans la géométrie idéale.

| Taille cible (mm) | T4 | Rotation (mrad) | Écart signé | Temps (s) | Pic (Mio) |
|---:|---:|---:|---:|---:|---:|
| 14 | 869 | 0,154313 | −36,60 % | 0,246 | 112,29 |
| 10 | 2 830 | 0,192657 | −20,85 % | 0,784 | 123,48 |
| 8 | 4 976 | 0,200469 | −17,64 % | 1,575 | 135,72 |
| 6 | 11 579 | 0,218618 | −10,19 % | 3,740 | 173,67 |
| 5 | 19 384 | 0,224961 | −7,58 % | 5,983 | 218,48 |

Le raffinement réduit les écarts. L'erreur combine discrétisation de l'élasticité et approximation de la surface courbe. La dernière variation de rotation reste proche de 2,9 %. Le maillage illustré utilise une taille cible de 6 mm. Les flèches représentent les deux composantes transversales multipliées par 800.

![Torsion et déplacement de la section](../figures/phase4/torsion.png)

## 8. Contrôles numériques et limites

### Rigidité, conditionnement et équilibre

La matrice libre doit annuler les trois translations et trois rotations. Sur les cubes réguliers, un mode est considéré nul si $|\lambda_i|<10^{-10}\lambda_{\max}$ dans le spectre de la matrice libre. Les valeurs propres sont calculées sur les petits modèles seulement. Pour le conditionnement, on fixe ensuite la face $x=0$ dans toutes les directions.

| n | Modes nuls | Première valeur positive / maximum | Conditionnement 2 après blocage |
|---:|---:|---:|---:|
| 1 | 6 | 0,16610 | 21,88 |
| 2 | 6 | 0,02260 | 201,13 |
| 3 | 6 | 0,01150 | 407,60 |

Le conditionnement de la matrice globale contrainte augmente ici avec le raffinement. Il est distinct du conditionnement local du jacobien, dont le maximum observé sur les 23 lignes de calcul reste inférieur à 12,41. Aucune estimation spectrale globale sur les plus grandes matrices n'est revendiquée.

Pour chaque résolution, le bilan de force est $\|\sum_i(f_i+R_i)\|_2$ et le bilan de moment $\|\sum_i x_i\times(f_i+R_i)\|_2$ à l'origine. Les maxima des 23 calculs sont inférieurs aux valeurs suivantes.

| Indicateur | Majorant observé arrondi par excès |
|---|---:|
| Asymétrie $\max|K-K^T|/\max|K|$ | $2,16\,10^{-16}$ |
| Résidu de force | $1,04\,10^{-7}$ N |
| Résidu de moment | $7,90\,10^{-8}$ N·m |
| Défaut relatif de travail $|1-d^T(f+R)/(2U)|$ | $2,70\,10^{-11}$ |
| Écart relatif entre $U$ et $\sum_e V_e e_e^Ts_e/2$ | $6,84\,10^{-10}$ |

### Quasi-incompressibilité

Lorsque $\nu$ tend vers 0,5, $\lambda$ augmente fortement. L'énergie pénalise les variations de volume. Le champ T4 purement en déplacement a peu de liberté pour satisfaire la contrainte de divergence tout en fléchissant. À 3 840 T4 et $E$ constant :

| $\nu$ | 0,30 | 0,45 | 0,49 | 0,499 | 0,4999 |
|---|---:|---:|---:|---:|---:|
| Flèche (mm) | 0,46663 | 0,35460 | 0,17070 | 0,03133 | 0,00853 |

La chute est un indice fort de verrouillage volumique. Une partie de la variation peut aussi provenir du changement de comportement et du blocage transversal aux appuis. Il faudrait une formulation mixte ou une solution indépendante quasi incompressible pour isoler quantitativement ces contributions. Le code avertit pour $\nu>0,49$ et rejette $\nu\ge0,5$. Aucun correctif artificiel n'est appliqué.

![Convergence et sensibilité](../figures/phase4/convergence.png)

## 9. Performance, fichiers et reproduction

Chaque ligne de calcul utilise un processus Python indépendant. Le chronomètre couvre la génération du maillage, la construction et la résolution, les champs, et pour la solution manufacturée l'intégration des erreurs. Les imports, l'export VTK et les contrôles après calcul sont exclus du temps. Le pic de mémoire est le maximum de l'ensemble de travail du processus Windows au moment de la mesure, incluant interpréteur et bibliothèques. Il ne représente pas la seule matrice. Les temps et pics présentés sont ceux du [premier passage](../results/phase4/performance_first.csv) et fluctuent selon la machine.

Le prisme le plus fin comporte 6 561 nœuds, 19 683 degrés avant blocage et 742 387 coefficients stockés. La CSR finale occupe 8 987 380 octets. Le calcul a demandé 6,316 s et un pic de 276,93 Mio. La mémoire inclut les tableaux d'assemblage locaux, la conversion COO/CSR et la factorisation. Les grandes tailles demanderont une stratégie par blocs et un solveur adapté.

- [Références exactes](../results/phase4/exact.csv), [spectres](../results/phase4/spectrum.csv), [comparaison 2D/3D](../results/phase4/comparison.csv), [solution manufacturée](../results/phase4/manufactured.csv).
- [Flexion](../results/phase4/bend.csv), [torsion](../results/phase4/torsion.csv), [quasi-incompressibilité](../results/phase4/locking.csv). La colonne parameter est le nombre de cellules par côté ou en hauteur, la taille cible en m pour la torsion et le coefficient de Poisson pour locking. La colonne value exprime la flèche en m ou la rotation en rad.
- Sept fichiers VTK ASCII UNSTRUCTURED_GRID, type de cellule 10, contiennent les nœuds, connectivités, déplacements, charges et réactions, tenseurs, valeurs principales, von Mises, volumes et conditionnements. Les fichiers de flexion et torsion correspondent aux maillages illustrés. La solution manufacturée exportée utilise huit subdivisions.
- Les 15 fichiers graphiques associent PNG à 260 ppp, PDF et SVG. Les surfaces denses sont rasterisées dans les documents vectoriels pour maîtriser la taille. Les courbes et textes restent vectoriels.
- [Lanceur](../reproduce4.cmd), [pilote](../study4.py), [tests T4](../tests/test_tetra.py), [vérification des exports](../check4.py), [empreintes historiques](../results/phase4/baseline.sha256).

Les procédures vérifient des problèmes mathématiques contrôlés. Le modèle n'est pas qualifié pour l'incompressibilité, la rupture ou les concentrations singulières. Aucun calcul 3D sur une anatomie humaine n'a été effectué.
