# BioMechanics-Lab · v1.0.0

[Open the interactive atlas](https://oumaima-nadour.github.io/BioMechanics-Lab/) · [Pages verification](https://github.com/oumaima-nadour/BioMechanics-Lab/actions/workflows/pages.yml)

Explore how geometry, material assumptions and load direction affect simulated femoral stiffness. Rotate the Athens surface, inspect precomputed finite element fields, compare calibration assumptions and explore 64 uncertainty samples. The interface is in French.

![Interactive atlas in Edge](atlas.png)

## Interpreting the results

At 300 N the T10 fractional model gives 882.52 N/mm. The last displacement change is −0.98% by fractions and −27.24% by centroid. General mesh convergence remains open. The outer surface was observed by photogrammetry. Internal regions are estimates. The separate HFValid analysis has 42.293% of volume-weighted centroids outside calibration. Only aggregate CT results are included.

For research and teaching only. No matched experimental or clinical validation. No diagnostic use or individual fracture prediction.

## Run the static edition

Use Node 24. Run `npm ci`, `npm audit`, `npm test`, `npm run build` and `node verify.mjs`. Serve dist over HTTP. For a 2D fallback append `?2d` to the demo URL. All simulations are precomputed. No live solver or individual scans are provided.

## Credits

Apache-2.0 applies only to original software owned by the licensor. Keep [data credits](DATA_LICENSE.md), [third-party notices](public/notices.txt) and [citation metadata](CITATION.cff) with redistributions.
