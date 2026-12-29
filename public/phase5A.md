# Phase 5A · Tétraèdre quadratique isoparamétrique

## 1. Domaine et conventions

On reprend [la formulation faible, les unités SI et les repères de la phase 4](phase4.md). Petites déformations, statique linéaire, matériau isotrope par élément. Les axes sont cartésiens. Le déplacement nodal possède trois composantes en mètres, les tractions s'expriment en Pa et les forces volumiques en N/m³. Pour les essais $E=17$ GPa, $\nu=0,30$ sauf variation explicite. Les fichiers [quadratic.py](../biomechanics/quadratic.py) et [study5a.py](../study5a.py) réalisent la formulation et les comparaisons. L'ancien solveur reste inchangé.

## 2. Construction du T10

### Interpolation

Sur le simplexe de référence, les coordonnées barycentriques sont $L_1=1-\xi-\eta-\zeta$, $L_2=\xi$, $L_3=\eta$, $L_4=\zeta$, avec $L_i\ge0$ et $\sum_i L_i=1$. Leurs gradients lignes sont les lignes de

$$G=\begin{bmatrix}-1&-1&-1\\1&0&0\\0&1&0\\0&0&1\end{bmatrix}.$$

Les dix polynômes nodaux sont

$$N=(L_1(2L_1-1),L_2(2L_2-1),L_3(2L_3-1),L_4(2L_4-1),
4L_1L_2,4L_2L_3,4L_3L_1,4L_1L_4,4L_2L_4,4L_3L_4).$$

Cet ordre correspond au type VTK 24. Les quatre premiers polynômes valent un à leur sommet et zéro aux autres nœuds, les six suivants valent un au milieu de leur arête et zéro ailleurs. La somme vaut $2(\sum L_i)^2-\sum L_i=1$. L'espace complet des polynômes de degré au plus deux en trois variables est de dimension dix. L'interpolation nodale reproduit donc ses dix monômes. Le constructeur trie les paires globales de sommets et crée un seul nœud par arête, même si plusieurs cellules y sont incidentes.

### Géométrie et dérivées

Pour les sommets $D_i=(4L_i-1)G_i$. Pour une arête $D_{ij}=4(L_iG_j+L_jG_i)$. En assemblant ces dix lignes dans $D$ de dimension 10 × 3, avec $X$ la matrice 10 × 3 des coordonnées nodales,

$$\mathbf x=X^TN,\quad J=X^TD,\quad \nabla_x N=D J^{-1},\quad dV=\det J\,d\xi d\eta d\zeta.$$

Le même interpolant approxime le déplacement. Une arête dont le nouveau nœud est au milieu exact du segment donne, avec les cinq autres milieux exacts, une géométrie affine. Si ces points sont déplacés, $J$ devient en général variable. Le test courbe décale un nœud d'arête et vérifie la reproduction d'un champ physique affine. Le code rejette les déterminants non positifs ou quasi nuls aux points évalués. Il ne certifie pas la positivité continue sur tout élément courbe. Les comparaisons T4/T10 conservent volontairement les mêmes facettes planes, y compris celles du cylindre.

### Déformation, rigidité et quadrature

Pour la ligne physique $(a_i,b_i,c_i)$ du gradient,

$$B_i=\begin{bmatrix}
a_i&0&0\\0&b_i&0\\0&0&c_i\\b_i&a_i&0\\0&c_i&b_i\\c_i&0&a_i
\end{bmatrix},\qquad B=[B_1\ldots B_{10}]\in\mathbb R^{6\times30}.$$

Les composantes de Voigt sont $xx,yy,zz,xy,yz,zx$ avec cisaillements d'ingénieur pour la déformation. $C$ est la matrice de Hooke 3D de la phase 4. Les champs au point de quadrature sont $e=Bd_e$, $s=Ce$. La rigidité est

$$K_e=\int_{\hat T} B^TCB\det J\,d\hat V\simeq\sum_q\frac{w_q}{6}B_q^TCB_q\det J_q \in\mathbb R^{30\times30}.$$

Les poids sont normalisés à un. Pour la géométrie affine, $B$ est linéaire. Les quatre permutations de $(a,b,b,b)$, $a=(5+3\sqrt5)/20$ et $b=(1-a)/3$, de poids 1/4, intègrent exactement les produits quadratiques. La géométrie courbe utilise 4³ points par transformation de Duffy. L'inverse du jacobien peut être rationnel, cette règle n'est donc pas universellement exacte. Les charges variables utilisent également 4³ points dans le volume et 4² sur les faces. La mesure surfacique résulte du produit vectoriel des deux tangentes.

La force volumique constante donne $-V_e\mathbf b/20$ par sommet et $V_e\mathbf b/5$ par nœud d'arête. Cela découle des moyennes de $L_i,L_i^2,L_iL_j$ sur le tétraèdre, respectivement $1/4,1/10,1/20$. Sur une face plane sous traction constante, la charge cohérente est nulle aux sommets et vaut $A_f\mathbf t/3$ aux trois milieux. Les conditions de Dirichlet portent aussi sur les nœuds quadratiques. La résolution conserve le terme des déplacements prescrits. L'énergie est évaluée par $d^TKd/2$. Les contraintes exportées par cellule sont des **valeurs au barycentre**. Les normes d'erreur utilisent les champs évalués dans le volume.

## 3. Cas exacts et solution manufacturée

Les champs affines de la phase 4 sont réappliqués au cube de 100 mm à quatre subdivisions, soit 384 tétraèdres dans chaque formulation. La géométrie perturbée du patch utilise la même graine 47. La traction et la compression portent sur ±1 MPa, le cisaillement simple sur $\gamma=0,001$. Pour les quatre cas T10, le maximum des erreurs absolues nodales est $8,674\,10^{-19}$ m et celui des erreurs de contrainte au barycentre est $6,184\,10^{-7}$ Pa. Un autre test à déplacement quadratique et charge volumique constante vérifie la reproduction exacte dans la tolérance de calcul.

Pour éviter une erreur nulle par construction avec un T10, la solution de convergence est cubique. Sur le cube unité, poser $(X,Y,Z)=(x,y,z)/D$, $D=1$ m, $A=10^{-4}$ m et

$$\mathbf u^*=A(X^3+Y^3,\ Y^3+Z^3,\ Z^3+X^3)^T.$$

La déformation de Voigt vaut $(3A/D)(X^2,Y^2,Z^2,Y^2,Z^2,X^2)^T$. En développant $-\mu\Delta\mathbf u^*-(\lambda+\mu)\nabla\mathrm{div}\mathbf u^*$, on obtient

$$\mathbf b=-\frac{6A}{D^2}\left[(\lambda+2\mu)(X,Y,Z)^T+\mu(Y,Z,X)^T\right].$$

Les traces exactes sont prescrites aux nœuds du contour. L'erreur relative L² est $\|\mathbf u_h-\mathbf u^*\|_{L^2}/\|\mathbf u^*\|_{L^2}$ et l'erreur relative en énergie est $\sqrt{a(r,r)/a(u^*,u^*)}$, où $r$ désigne l'erreur, $a$ la forme bilinéaire élastique. Les deux intégrales utilisent 5³ points de Gauss par Duffy. Le carré du champ cubique est de degré six, au plus huit après transformation avec le poids jacobien. Ce degré est couvert par la règle. Les ordres sont calculés par $\log(\eta_i/\eta_j)/\log(n_j/n_i)$, $n$ étant le nombre de cellules par axe. Les valeurs ne sont pas forcées.

| Élément | n | DDL totaux | Erreur L² (%) | Énergie (%) | Ordre L² | Ordre énergie | s | Mio |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| T4 | 2 | 81 | 21,83 | 31,03 | — | — | 0,020 | 102,7 |
| T4 | 3 | 192 | 9,803 | 20,99 | 1,974 | 0,965 | 0,026 | 103,3 |
| T4 | 4 | 375 | 5,534 | 15,82 | 1,987 | 0,983 | 0,067 | 104,9 |
| T4 | 6 | 1 029 | 2,466 | 10,58 | 1,994 | 0,991 | 0,125 | 110,2 |
| T4 | 8 | 2 187 | 1,388 | 7,946 | 1,997 | 0,996 | 0,255 | 120,0 |
| T4 | 12 | 6 591 | 0,6174 | 5,302 | 1,998 | 0,998 | 0,979 | 162,4 |
| T10 | 2 | 375 | 0,9517 | 3,559 | — | — | 0,071 | 104,3 |
| T10 | 3 | 1 029 | 0,2820 | 1,582 | 3,000 | 2,000 | 0,145 | 108,1 |
| T10 | 4 | 2 187 | 0,1190 | 0,8898 | 3,000 | 2,000 | 0,272 | 114,9 |
| T10 | 6 | 6 591 | 0,03525 | 0,3955 | 3,000 | 2,000 | 1,676 | 144,0 |

Les trois pentes T10 proches des entiers découlent de ce champ et de ces subdivisions régulières. Les chiffres non arrondis figurent dans [benchmarks.csv](../results/phase5/benchmarks.csv). Une telle régularité ne constitue pas une garantie sur des géométries arbitraires.

## 4. Coût, flexion et torsion

**À maillage commun**, pour $n=4$ sur le cube, 384 cellules donnent une erreur L² de 5,534 % en T4 et 0,1190 % en T10 au prix de 375 et 2 187 DDL. **À DDL communs**, T4 à $2n$ et T10 à $n$ ont chacun $3(2n+1)^3$ composantes nodales avant élimination sur cette grille. À 2 187 DDL, le T10 divise l'erreur L² par environ 11,7 et l'erreur d'énergie par 8,9. **À coût voisin**, cette même paire a pris 0,255 et 0,272 s. À 375 DDL, les temps sont également proches mais le gain en précision est différent.

Les cas sont exécutés dans des processus séparés. Les secondes incluent génération, assemblage, conditions, résolution et champs, hors imports, intégration de l'erreur et export. Le pic de mémoire du processus Windows est relevé à cet instant, bibliothèques comprises. La construction T10 réutilise les contrôles de maillage du T4, dont l'assemblage initial contribue à son coût. Une mesure par ligne, machine partagée, donc aucune extrapolation universelle des vitesses. Les valeurs rapportées sont celles de l'exécution initiale.

![Précision et résultats mécaniques](../figures/phase5/T4_T10.png)
![Coûts](../figures/phase5/performance.png)

Prisme encastré $400\times40\times40$ mm, 100 N distribués en bout. La comparaison utilise la flèche moyenne pondérée par les forces et $PL^3/(3EI)=0,588235$ mm d'Euler–Bernoulli. À DDL appariés, voici les écarts signés et temps mesurés.

| DDL | T4 | T10 | T4 (s) | T10 (s) |
|---:|---:|---:|---:|---:|
| 3 075 | −20,673 % | −0,340 % | 0,146 | 0,244 |
| 8 967 | −10,610 % | −0,114 % | 0,694 | 0,948 |
| 19 683 | −6,317 % | −0,034 % | 3,744 | 19,281 |

Les temps élevés sur le dernier T10 et le pic de 339,8 Mio rappellent le coût du remplissage de la factorisation directe. La théorie de poutre néglige notamment le cisaillement et les effets d'extrémité. Une quasi-coïncidence avec cette valeur ne mesure pas l'erreur 3D exacte.

Cylindre de longueur 400 mm, rayon 20 mm, couple 1 N·m. La rotation conjuguée est $f^Td/T$, comparée à $TL/(\mu J_p)=0,243413$ mrad. Les écarts T4/T10 sont respectivement −36,60/+14,05 % à 14 mm, −20,85/+6,20 % à 10 mm et −17,64/+4,16 % à 8 mm. Le T10 à 10 mm (4,13 s) peut aussi être rapproché du T4 à 6 mm (3,45 s, −10,19 %). Les DDL diffèrent. La section polygonale approche le cercle par des cordes et change la rigidité torsionnelle. L'erreur de géométrie subsiste avec les milieux droits. Il ne faut pas interpréter le changement de signe comme une correction exacte.

## 5. Quasi-incompressibilité et limites

À deux cellules en hauteur pour les deux degrés, les flèches sont en mm.

| $\nu$ | 0,30 | 0,45 | 0,49 | 0,499 | 0,4999 |
|---|---:|---:|---:|---:|---:|
| T4 | 0,298606 | 0,177296 | 0,061857 | 0,012467 | 0,006480 |
| T10 | 0,586237 | 0,574748 | 0,565777 | 0,560218 | 0,559291 |

Le T10 réduit fortement la perte de souplesse sur cet essai. Les DDL sont différents et $\lambda$ diverge toujours quand $\nu\to0,5$. On ne dispose ici ni d'une solution mixte de contrôle ni d'une preuve d'absence de verrouillage. Le calcul strictement incompressible n'est pas pris en charge.

Les 43 lignes comprennent les deux degrés et les cinq valeurs de Poisson. Sur les T10, la norme du résidu global reste sous $5,78\,10^{-6}$ N, le moment sous $1,72\,10^{-6}$ N·m et le défaut relatif de travail sous $2,21\,10^{-9}$. Les fichiers VTK sont [flexion](../results/phase5/quadratic_bend.vtk), [torsion](../results/phase5/quadratic_torsion.vtk) et [champ cubique](../results/phase5/quadratic_cubic.vtk). Les T10 ont été évalués sur ces géométries simples. Les simulations anatomiques de [phase 5B](phase5B.md) utilisent le moteur T4.
