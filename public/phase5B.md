# Rigidité apparente et travail des forces

La rigidité apparente relie un chargement à la réponse de toute la structure. Elle change avec les appuis, même à matériau identique.

## Du champ au déplacement

Une force répartie agit sur plusieurs nœuds. On définit un déplacement conjugué qui conserve le travail de cette charge.

$$
\delta=\frac{\mathbf f^T\mathbf u}{F},\qquad
k=\frac{F}{\delta},\qquad
U=\frac12 F\delta
$$

Le vecteur $\mathbf f$ contient les forces nodales en N, $\mathbf u$ les déplacements en mm. La transposition $T$ permet de former le produit scalaire. $F$ est l’intensité de la charge en N, $\delta$ le déplacement en mm et $k$ la rigidité en N/mm. L’énergie $U$ est en N·mm pour une montée linéaire depuis zéro.

## Comparer deux choix de matériau

Pour le modèle T10 d’Athènes à 3 000 faces, $300/882{,}52\simeq0{,}340$ mm par fractions volumiques. Au centroïde, la rigidité est de 698,33 N/mm et le déplacement de 0,4296 mm. Cette différence illustre la sensibilité à la représentation des interfaces.

![Effet du raffinement](../figures/phase6/refinement.png)
