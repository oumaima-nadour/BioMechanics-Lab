# Du voxel à une région estimée

Un voxel représente une cellule de volume du scanner. La segmentation lui attribue une classe à partir de critères numériques. Elle ne démontre pas la nature réelle du tissu.

$$
V_c=s_xs_ys_z\sum_{i=1}^{n}\mathbf 1_{\{c_i=c\}}
$$

Les pas $s_x,s_y,s_z$ sont en mm. $n$ est le nombre de voxels, $i$ leur indice, $c_i$ la classe attribuée au voxel et $c$ la classe recherchée. L’indicatrice vaut 1 si les classes coïncident et 0 sinon. Le volume estimé $V_c$ est en mm³.

Si 100 voxels de pas 0,703125 mm, 0,703125 mm et 2 mm sont retenus, le volume atteint environ 98,88 mm³. Un changement de seuil qui retire dix voxels réduit cette estimation d’environ 9,89 mm³.

## Portée de cette édition

Le scanner HFValid et la surface photographiée à Athènes décrivent deux anatomies distinctes. Les résultats CT publics sont agrégés. Cette fiche ne contient ni coupe individuelle ni masque anatomique.

[Attribution HFValid](credits6.txt)
