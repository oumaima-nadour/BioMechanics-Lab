# Phase 2 · Vérification d'un solveur T3 d'élasticité linéaire

## 1. Objet et conventions

L'étude mesure l'erreur de discrétisation sur des problèmes contrôlés. Les dimensions, charges et propriétés sont synthétiques. Aucune propriété du fémur n'a été identifiée. Le domaine plan $\Omega$ est homogène, isotrope, d'épaisseur constante $t$. On suppose de petites déformations, de petites rotations, un comportement élastique linéaire et un chargement statique indépendant du déplacement. Les contraintes normales positives sont des tractions.

| Symbole | Grandeur et unité SI |
|---|---|
| $x,y,z$ | coordonnées, $z$ dans l'épaisseur (m) |
| $\mathbf u=(u,v)$, $\mathbf w$ | déplacement et déplacement virtuel (m) |
| $\nabla,\ \mathrm{div}$ | gradient et divergence spatiale (m⁻¹) |
| $\boldsymbol\varepsilon,\gamma_{xy}$ | déformation symétrique et distorsion d'ingénieur (sans unité) |
| $\boldsymbol\sigma,\tau_{xy}$ | tenseur de Cauchy et cisaillement (Pa) |
| $\mathbf b,\bar{\mathbf p}$ | force par volume (N/m³) et traction de surface (N/m²) |
| $E,\nu,\mu,\lambda$ | module de Young, coefficient de Poisson sans unité, modules de Lamé (Pa) |
| $\mathbf n,\Gamma_D,\Gamma_N$ | normale unitaire extérieure, frontières de déplacement et traction imposés, par composante |
| $A_e,h,\ell$ | aire du triangle (m²), pas de grille et longueur d'arête (m) |
| $d,f,R,K$ | déplacements nodaux (m), forces et réactions nodales (N), rigidité (N/m) |
| $U,\Pi$ | énergie de déformation et énergie potentielle totale (J) |

## 2. Équilibre et élasticité

En sommant les forces de volume et de surface sur une partie quelconque puis en appliquant le théorème de la divergence, on obtient la forme forte. L'équilibre des moments sans couples impose la symétrie des contraintes.

$$-\mathrm{div}\,\boldsymbol\sigma=\mathbf b,\quad
\mathbf u|_{\Gamma_D}=\bar{\mathbf u},\quad
\boldsymbol\sigma\mathbf n|_{\Gamma_N}=\bar{\mathbf p}.$$

Les composantes libres sans charge prescrite ont une traction nulle. La partie symétrique du gradient élimine la rotation infinitésimale. Avec $I$ identité et $\mathrm{tr}$ trace, la loi de Hooke tridimensionnelle est

$$\boldsymbol\varepsilon=\tfrac12(\nabla\mathbf u+\nabla\mathbf u^T),\qquad
\boldsymbol\sigma=2\mu\boldsymbol\varepsilon+\lambda\,\mathrm{tr}(\boldsymbol\varepsilon)I,\quad
\mu=\frac{E}{2(1+\nu)},\quad\lambda=\frac{2\mu\nu}{1-2\nu}.$$

On écrit $e=(u_{,x},v_{,y},u_{,y}+v_{,x})^T$ et $s=(\sigma_{xx},\sigma_{yy},\tau_{xy})^T$. La virgule désigne une dérivée. Le dernier terme de $e$ est $\gamma_{xy}=2\varepsilon_{xy}$, d'où $s^Te=\boldsymbol\sigma:\boldsymbol\varepsilon$ pour les deux réductions, les deux points désignant la double contraction.

$$s=Ce,\qquad C=\begin{bmatrix}\lambda_*+2\mu&\lambda_*&0\\\lambda_*&\lambda_*+2\mu&0\\0&0&\mu\end{bmatrix}.$$

* **Contraintes planes**. Pour des faces libres et une faible épaisseur, imposer $\sigma_{zz}=0$ donne $\varepsilon_{zz}=-\lambda(e_1+e_2)/(\lambda+2\mu)$. Substitution dans les contraintes normales donne $\lambda_*=E\nu/(1-\nu^2)$.
* **Déformations planes**. Pour un champ invariant suivant $z$ et un déplacement hors plan empêché, $\varepsilon_{zz}=0$ donne $\lambda_*=\lambda$ et $\sigma_{zz}=\nu(\sigma_{xx}+\sigma_{yy})$. L'épaisseur définit la tranche étudiée. Dans les deux cas les cisaillements hors plan sont nuls.

## 3. Travail virtuel et stationnarité

Multiplier l'équilibre par $\mathbf w$ nulle sur les composantes imposées, intégrer par parties et utiliser la symétrie de $\boldsymbol\sigma$. Pour tout champ test admissible de classe $H^1$ (champ et dérivées premières de carré intégrable),

$$a(\mathbf u,\mathbf w)=t\int_\Omega e(\mathbf w)^TCe(\mathbf u)\,dA
=t\int_\Omega\mathbf w\cdot\mathbf b\,dA+t\int_{\Gamma_N}\mathbf w\cdot\bar{\mathbf p}\,d\ell
=\mathcal L(\mathbf w).$$

La symétrie de $C$ donne pour $\Pi(\mathbf u)=a(\mathbf u,\mathbf u)/2-\mathcal L(\mathbf u)$ la variation $\delta\Pi=a(\mathbf u,\mathbf w)-\mathcal L(\mathbf w)=0$. Après suppression des mouvements rigides, la positivité de $C$ rend ce point stationnaire minimal sur un domaine connecté. La rigidité non contrainte possède deux translations et une rotation par composante connexe libre.

## 4. Discrétisation et post-traitement

Sur le triangle de référence $\xi,\eta\ge0$, $\xi+\eta\le1$, les fonctions barycentriques sont $N=(1-\xi-\eta,\xi,\eta)$. Elles valent un au sommet associé et zéro aux autres. Elles reproduisent toute fonction affine puisque leur somme vaut un et $\mathbf x=\sum N_i\mathbf x_i$. Les colonnes de $J$ sont $\mathbf x_2-\mathbf x_1,\mathbf x_3-\mathbf x_1$. On exige $\det J>0$, $A_e=\det J/2$. Les gradients lignes vérifient $\nabla_x N_i=\nabla_{\xi,\eta} N_i J^{-1}$.

Pour $d_e=(u_1,v_1,u_2,v_2,u_3,v_3)^T$, juxtaposer les trois blocs

$$B_i=\begin{bmatrix}N_{i,x}&0\\0&N_{i,y}\\N_{i,y}&N_{i,x}\end{bmatrix},
\quad e=Bd_e,\qquad K_e=t A_e B^TCB.$$

$B$ est constant en m⁻¹. On retrouve N/m pour $K_e$. La matrice d'interpolation $H_e=[N_1I_2,N_2I_2,N_3I_2]$ donne $f_e=t\int H_e^T\mathbf b\,dA$. Sur une arête droite de traction constante, chaque extrémité reçoit $t\ell\bar{\mathbf p}/2$. Les contributions sont additionnées aux indices globaux entrelacés par nœud en COO puis CSR. SciPy fournit le stockage et la factorisation creuse. Les éléments et les chargements sont construits dans le projet.

Pour les indices libres $l$ et imposés $c$, résoudre $K_{ll}d_l=f_l-K_{lc}d_c$. Le résidu $Kd-f$ fournit les réactions sur $c$ et l'erreur d'équilibre sur $l$. Les bilans ci-dessous utilisent seulement les réactions sur $c$, y compris le travail des déplacements prescrits. $U=d^TKd/2$. Le contrôle scalaire est $|2U-d^T(f+R)|$.

Les valeurs propres dans le plan sont $m\pm\sqrt{[(\sigma_{xx}-\sigma_{yy})/2]^2+\tau_{xy}^2}$ avec $m=(\sigma_{xx}+\sigma_{yy})/2$. Ajouter $\sigma_{zz}$ et trier par ordre décroissant pour obtenir $\sigma_1,\sigma_2,\sigma_3$. La contrainte de von Mises est

$$\sigma_\mathrm{VM}=\sqrt{[(\sigma_1-\sigma_2)^2+(\sigma_2-\sigma_3)^2+(\sigma_3-\sigma_1)^2]/2}.$$

Les contraintes sont constantes par triangle et tracées sans lissage. Les déplacements sont continus et linéaires par morceaux. Les cartes utilisent les coordonnées initiales. Seule la vue de déformée multiplie les déplacements par 15.

## 5. Protocole et résultats

Dans tous les cas $E=17$ GPa, $\nu=0,30$, $t=10$ mm. Les rectangles sont divisés suivant la diagonale sud-ouest / nord-est. Les CSV en unités SI constituent les résultats de référence. Les erreurs de bilan sont calculées sans arrondir les champs.

### Champ affine

Sur 200 × 100 mm, 5 × 4 cellules, les nœuds intérieurs sont perturbés indépendamment de ±4 mm au maximum (graine 47). On impose sur le bord seul le champ en mètres

$$u=2\,10^{-5}+10^{-4}(2x-0.2y),\qquad v=-10^{-5}+10^{-4}(0.7x-y).$$

Les déformations exactes sont $(2,-1,0.5)10^{-4}$. Le champ donne une contrainte constante donc une divergence nulle. Les erreurs maximales sur les composantes de déplacement sont $1,36\,10^{-20}$ m en contraintes planes et $2,71\,10^{-20}$ m en déformations planes. L'écart absolu maximal sur les déformations est inférieur à $1,42\,10^{-18}$. L'asymétrie maximale par coefficient divisée par le plus grand coefficient absolu de $K$ reste sous $7,88\,10^{-17}$. Trois valeurs propres sont sous le seuil relatif $10^{-12}$ en valeur absolue. La première positive dépasse 0,0054 fois la plus grande dans les deux cas.

### Plaque et influence des appuis

Plaque 200 × 100 mm, 24 × 12 cellules. À gauche $u=0$ et seul le coin inférieur bloque $v$. À droite $\bar p_x=S=\pm1$ MPa soit ±1 kN. Les deux autres bords sont libres. Avec $\sigma_{yy}=\tau_{xy}=0$, l'inversion de la loi donne $(u,v)=(S/E)(x,-\nu y)$ en contraintes planes et $(S/E)((1-\nu^2)x,-\nu(1+\nu)y)$ en déformations planes.

| Réduction | Déplacement moyen droit analytique et EF (µm) | $\sigma_{zz}$ (MPa) | von Mises (MPa) | U (mJ) |
|---|---:|---:|---:|---:|
| Contraintes planes | ±11,7647 | 0 | 1,0000 | 5,88235 |
| Déformations planes | ±10,7059 | ±0,300 | 0,88882 | 5,35294 |

Le signe suit la charge. La moyenne est pondérée par les forces nodales cohérentes. En bloquant également toute la contraction latérale à gauche en traction, la moyenne passe à 11,6834 µm (−0,692 %) et 10,5585 µm (−1,376 %) respectivement. L'encastrement change le problème aux limites. La référence uniforme ne s'applique plus localement. Les valeurs de la colonne ux_free_ref_m restent celles de l'appui glissant.

### Poutre en contraintes planes

Longueur $L=400$ mm, hauteur $H=40$ mm, encastrement total à gauche. Une traction verticale de −0,25 MPa sur la section droite produit une résultante descendante $P=100$ N. La flèche positive est la moyenne pondérée $f^Td/P$. Les réactions théoriques donnent 100 N vers le haut et un moment de 40 N·m autour de l'origine en bas à gauche.

Pour des sections planes restant normales à l'axe et sans cisaillement transverse, la courbure de flexion vérifie $EI_z w''=P(L-x)$ avec $I_z=tH^3/12$, $w(0)=w'(0)=0$. Deux intégrations donnent $w(L)=PL^3/(3EI_z)=2,352941$ mm. Ce modèle de poutre élancée ne décrit ni les couches limites ni la déformation de cisaillement de l'élasticité 2D.

| Cellules | T3 | Flèche (mm) | Écart à Euler–Bernoulli | Pic de von Mises (MPa) |
|---|---:|---:|---:|---:|
| 20 × 2 | 80 | 1,27426 | −45,844 % | 8,11 |
| 40 × 4 | 320 | 1,94548 | −17,317 % | 12,06 |
| 80 × 8 | 1 280 | 2,24437 | −4,614 % | 14,54 |
| 160 × 16 | 5 120 | 2,33483 | −0,770 % | 16,46 |
| 320 × 32 | 20 480 | 2,35886 | +0,252 % | 18,69 |

La flèche augmente encore de 1,03 % entre les deux derniers maillages. L'écart à la théorie de poutre ne borne donc pas l'erreur EF. Les T3 grossiers sont trop rigides en flexion. La transition brutale entre encastrement et surface libre peut engendrer des singularités aux coins. Le pic de contrainte n'est pas convergé et ne fournit aucun seuil de rupture.

Au maillage fin, 21 186 inconnues avant élimination et 268 152 coefficients stockés non nuls. Énergie 0,117943 J. Les résidus de force, moment et travail sont respectivement $2,09\,10^{-7}$ N, $5,78\,10^{-8}$ N·m et $3,82\,10^{-11}$ J.

![Maillage et déformée](../figures/phase2/beam_geometry.png)
![Déplacements](../figures/phase2/displacement.png)
![Contraintes](../figures/phase2/stress.png)
![Principales](../figures/phase2/principal.png)

### Solution manufacturée et taux de convergence

Sur le carré de côté $D=1$ m en contraintes planes, poser $X=x/D$, $Y=y/D$, $\phi=X(1-X)Y(1-Y)$, $(u,v)=(a,b)\phi$ avec $a=10^{-4}$ m et $b=-6\,10^{-5}$ m. Le déplacement s'annule sur tout le contour. En posant $k=C_{11}$, $g=\mu$, la divergence de la loi donne les forces de volume exactes

$$b_x=-a(k\phi_{,xx}+g\phi_{,yy})-b(k-g)\phi_{,xy},$$
$$b_y=-b(g\phi_{,xx}+k\phi_{,yy})-a(k-g)\phi_{,xy}.$$

Ici $b$ sans indice est l'amplitude verticale. Les dérivées secondes physiques sont $-2Y(1-Y)/D^2$, $-2X(1-X)/D^2$ et $(1-2X)(1-2Y)/D^2$ pour $xx,yy,xy$. Cette construction impose une solution exacte indépendante de la discrétisation.

Les normes relatives divisent la norme de l'erreur par celle du champ exact. Le carré de la norme de déplacement est $t\int_\Omega\mathbf u\cdot\mathbf u\,dA$, celui de la norme d'énergie $a(\mathbf u,\mathbf u)$. La quadrature utilise 6 × 6 points de Gauss sur le carré unité avec changement de variables $\xi=r,\eta=(1-r)s$ et jacobien $1-r$. Les poids sont normalisés à un avant multiplication par l'aire. Le degré maximal de l'intégrande quadratique d'erreur de déplacement est huit, au plus neuf par variable après transformation, inférieur au degré onze intégré exactement. Le même schéma intègre les forces de volume.

Le pas de grille $h=D/n$ est divisé par deux entre deux lignes. L'ordre $p=\log_2(e_h/e_{h/2})$ s'applique aux erreurs relatives. Pour un champ lisse, l'interpolation affine a un reste de Taylor quadratique, donc un gradient d'erreur d'ordre un. La projection de Galerkin conserve l'ordre un en énergie. Le gain d'un ordre en norme L² suppose la régularité du problème dual. Les taux sont vérifiés ici sur cette solution, sans les extrapoler aux coins encastrés.

| n | Erreur L² | Erreur énergie | p L² | p énergie |
|---:|---:|---:|---:|---:|
| 4 | 0,193417 | 0,411668 | — | — |
| 8 | 0,053371 | 0,214161 | 1,858 | 0,943 |
| 16 | 0,013726 | 0,108231 | 1,959 | 0,985 |
| 32 | 0,003458 | 0,054263 | 1,989 | 0,996 |
| 64 | 0,00086614 | 0,027150 | 1,997 | 0,999 |

![Convergence](../figures/phase2/convergence.png)

## 6. Reproductibilité, domaine d'emploi et limites

Exécuter reproduce2.cmd depuis le projet après installation de requirements-phase2.txt. Les fichiers [patch](../results/phase2/patch.csv), [plaques](../results/phase2/plates.csv), [poutre](../results/phase2/beam.csv) et [solution manufacturée](../results/phase2/manufactured.csv) sont les sorties numériques. Dans les CSV, force_N, moment_Nm et work_J sont les défauts absolus d'équilibre ou de travail. Les figures sont également disponibles en SVG et PDF.

Les 36 tests comprennent les 18 tests historiques, les rigidités élémentaire et assemblée, l'identité énergétique par élément, le passage m–N–Pa vers mm–N–MPa, la quadrature, les contraintes principales et les contrôles des cas ci-dessus. Deux exécutions sur la même machine ont produit quatre CSV identiques octet par octet. Les 13 empreintes historiques ont été préservées. Les derniers chiffres peuvent dépendre de la bibliothèque numérique et de la plateforme.

Ce solveur vise des maillages conformes, connectés, d'orientation positive. Il ne vérifie pas toutes les intersections géométriques. Les T3 en déplacement peuvent souffrir de verrouillage volumique en déformations planes pour $\nu$ proche de 0,5. La sensibilité à la direction des diagonales n'a pas été quantifiée. Le modèle ignore anisotropie, hétérogénéité, endommagement, contact et charges physiologiques. Toute validation biomécanique exigerait une géométrie anatomique mesurée, une identification des propriétés et une comparaison indépendante avec des essais. Aucune conclusion diagnostique ni estimation de résistance osseuse n'est permise par ces cas.
