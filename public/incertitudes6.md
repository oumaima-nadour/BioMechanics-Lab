# Lire une analyse de sensibilité

Un plan en hypercube latin répartit les tirages dans des intervalles de même probabilité pour chaque entrée. Dans ce projet, 64 scénarios explorent notamment la direction de force et les propriétés des tissus.

## Corrélation de rang

La corrélation de Spearman mesure si une réponse tend à augmenter ou diminuer avec une entrée. Sans ex æquo, elle s’écrit

$$r_s=1-\frac{6\sum_{i=1}^{n}d_i^2}{n(n^2-1)}.$$

$n$ est le nombre de paires, $i$ leur indice et $d_i$ l’écart entre les deux rangs. Toutes ces quantités sont sans unité. Pour les rangs (1, 2, 3) et (3, 2, 1), la somme des carrés vaut 8, donc $r_s=-1$.

## Lire le projet

La corrélation entre direction et déplacement atteint environ −0,961 dans le plan étudié. La médiane du déplacement vaut 0,3961 mm. Les centiles 5 et 95 valent 0,1093 et 1,0232 mm. Ces chiffres dépendent des plages hypothétiques retenues.

![Répartition des scénarios](../figures/phase6/uncertainty.png)
