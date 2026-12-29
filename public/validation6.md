# Mesurer la convergence

Le raffinement cherche à séparer l’effet du maillage de la réponse mécanique. Pour une erreur de référence $e_h$ positive et une taille de maille $h$ en mm, un modèle de convergence est

$$
e_h\simeq C h^p,\qquad p\simeq\frac{\ln(e_h/e_{h/2})}{\ln 2}.
$$

$p$ est un ordre sans unité. La constante $C$ dépend du problème et des unités de l’erreur. Si une erreur relative passe de 8 % à 1 % quand la taille est divisée par deux, l’ordre estimé vaut 3.

## Quand la solution exacte manque

On peut seulement comparer deux déplacements successifs $u_1$ et $u_2$ en mm.

$$r=100\frac{u_2-u_1}{u_1},\qquad u_1\ne0.$$

La variation $r$ en pourcentage vaut −0,98 % au dernier pas par fractions et −27,24 % au centroïde. Une petite variation ne borne pas à elle seule l’erreur réelle. Les pics près des appuis restent sensibles au maillage.

![Étude de convergence](../figures/phase6/refinement.png)
