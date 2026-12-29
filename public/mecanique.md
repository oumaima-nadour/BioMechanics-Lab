# Mécanique axiale et vérification mathématique

## Hypothèses et conventions

Barre droite prismatique $0\le x\le L$, aire $A$, module de Young $E$, petites déformations, élasticité linéaire homogène et équilibre statique. Traction positive. Les unités internes sont le mètre, le newton et le pascal. $F$ est une force terminale en N et $q$ une charge axiale uniforme en N/m. Le modèle exclut flexion, cisaillement, flambement, anisotropie et rupture. En particulier la compression est étudiée sur la branche axiale seule.

## Solution forte

La déformation vaut $\varepsilon=u'$, la contrainte $\sigma=E u'$ et l'effort normal $N=A\sigma$. L'équilibre d'une tranche, $N(x+dx)-N(x)+q\,dx=0$, donne

$$N'+q=0,\qquad u(0)=0,\qquad N(L)=F.$$

Deux intégrations donnent

$$N(x)=F+q(L-x),\qquad u(x)=\frac{Fx+q(Lx-x^2/2)}{EA}.$$

La réaction extérieure est $R=-N(0)=-(F+qL)$. Pour $q=0$, le travail élastique stocké vaut $U=F^2L/(2EA)$.

## Formulation faible et assemblage

Multiplier l'équilibre par une fonction test $v$ nulle en zéro puis intégrer par parties. Chercher $u$ dans le même espace $H^1$ à trace nulle en zéro tel que

$$\int_0^L EA\,u'v'\,dx=Fv(L)+\int_0^L qv\,dx.$$

Sur un élément de longueur $h$, poser $s=(x-x_i)/h$, $H=[1-s,s]$ et $B=H'=[-1,1]/h$. L'interpolation est $u_h=H d_e$. Les intégrales élémentaires sont

$$K_e=\int_e B^T EA B\,dx=\frac{EA}{h}\begin{bmatrix}1&-1\\-1&1\end{bmatrix},\qquad
f_e=\int_e H^Tq\,dx=\frac{qh}{2}\begin{bmatrix}1\\1\end{bmatrix}.$$

Additionner les contributions aux deux indices globaux puis ajouter $F$ une seule fois au dernier nœud. L'appui élimine le mode de translation rigide. La matrice réduite est définie positive car une énergie nulle impose une fonction constante, nulle à gauche. Résoudre le système réduit par NumPy. La matrice dense est adaptée aux petits maillages de vérification. Sa mémoire croît en $O(n^2)$.

Calculer $R=(Ku-f)_0$, $U_h=u^TKu/2$ et $\sigma_e=E(u_{i+1}-u_i)/h$. Une contrainte constante appartient à chaque élément. Aucun lissage nodal n'est appliqué.

## Vérification indépendante des erreurs

Pour $q=0$, la solution appartient à l'espace P1. Un seul élément la reproduit à l'arrondi près. Pour $F=0$ et $q\ne0$, les valeurs nodales de la parabole exacte satisfont aussi le système discret, car sur chaque élément l'intégrale de la différence des dérivées entre la solution et son interpolant est nulle, et $EA v_h'$ est constant. Une étude limitée aux nœuds masquerait donc l'erreur.

Avec $c=q/(2EA)$ et $t=x-x_i$, l'erreur intérieure est $e=c t(h-t)$. Par intégration,

$$\int_e e^2 dx=c^2 h^5/30,\qquad \int_e (e')^2 dx=c^2 h^3/3.$$

Sur la barre entière, $\int u^2 dx=8c^2 L^5/15$ et $\int (u')^2 dx=4c^2 L^3/3$. Avec $n=L/h$ éléments uniformes, les normes relatives attendues sont

$$\frac{\|e\|_{L^2}}{\|u\|_{L^2}}=\frac1{4n^2},\qquad
\frac{\|e\|_E}{\|u\|_E}=\frac1{2n},\qquad
\|v\|_E^2=\int_0^L EA(v')^2 dx.$$

Le code calcule ces erreurs directement par quadrature de Gauss à trois points, exacte jusqu'au degré cinq. Les intégrandes atteignent le degré quatre. Le facteur constant $A/E$ se simplifie dans le rapport des normes d'énergie exprimé avec les contraintes. Cette norme diffère de l'erreur relative sur l'énergie scalaire stockée.

L'ordre observé est $p=\log_2(e_n/e_{2n})$. Le premier ordre est laissé vide dans le CSV. Les tests contrôlent les deux formules à chaque raffinement, l'équilibre, le signe des réactions, l'énergie, une charge mixte, les entrées invalides et le cas sans charge. Les erreurs relatives ne sont pas définies pour une référence nulle.
