# BioMechanics-Lab · v1.1.0

[Open the interactive atlas](https://oumaima-nadour.github.io/BioMechanics-Lab/) · [Pages workflow](https://github.com/oumaima-nadour/BioMechanics-Lab/actions/workflows/pages.yml) · [Changes](CHANGELOG.md)

How much does a simulated femur bend under load, and how much of the answer depends on the model? Rotate a photogrammetric surface, inspect finite element fields and compare 64 uncertainty samples. The French interface works in a browser with no installation.

![Interactive atlas in Edge](atlas.png)

## Start with a question

Open **Le projet** for an illustrated path from anatomical observations to numerical uncertainty. Select a step to examine its assumptions and open the corresponding experiment.

![Seven stages of the study](project.png)

## Follow the mathematics

In **Bibliothèque**, choose the introductory level for ten worked examples, symbols and units. Switch to the mathematical level for proofs, matrices, tables and downloadable Markdown. The first five reports are preserved. Five new teaching notes explain the remaining topics without individual CT records. Formula rendering uses locally packaged KaTeX and MathML. Long equations scroll independently on narrow screens.

![Element stiffness and weak formulation](equations.png)

[Mobile preview in Firefox](mobile.png)

## Interpreting the results

The Athens T10 model with material fractions gives 882.52 N/mm under 300 N. The final displacement change is −0.98% by fractions and −27.24% by centroid. General convergence remains open. Internal tissue assignments are estimates. The separate HFValid study has 42.293% of volume-weighted centroids outside calibration. Only aggregate CT results are included.

For research and teaching only. No matched experimental or clinical validation. No diagnostic use or individual fracture prediction.

## Build the static edition

Use Node 24. Run `npm ci`, `npm audit`, `npm test`, `npm run build` and `node verify.mjs`. Serve dist over HTTP. Append `?2d` for the fallback. Simulations are precomputed. No live Python service or individual scans are provided.

## Credits

Apache-2.0 applies only to original software owned by the licensor. Preserve [data credits](DATA_LICENSE.md), [third-party notices](public/notices.txt) and [citation metadata](CITATION.cff).
