# BioMechanics-Lab · 2.0.0

**Understanding bone fragility through computational mechanics.**

[GitHub Pages demo](https://oumaima-nadour.github.io/BioMechanics-Lab/) · [Release notes](RELEASE.md) · [Data and licences](DATA_LICENSE.md) · [Security](SECURITY.md)

How do geometry, material properties and loading direction change the way a femur carries load? How reliably can a numerical model follow a crack on a controlled specimen? This portfolio project connects those questions through two distinct experiments. The French-language application runs entirely in a browser.

![Photogrammetric surface of the left femur in the opening scene](screens/home.png)

## Explore the experiments

1. Open **Anatomie**. Rotate the model, zoom in, select a cutting plane and separate the material regions. Select a node or a tetrahedron by its zero-based identifier.
2. In **Matériaux**, vary cortical thickness or the damage parameters. Each slider selects an existing result. Multivariate samples change several inputs together.
3. In **Sollicitations**, compare elastic compression, bending, torsion, combined loading and two inclined directions. Check the force and moment before comparing responses. The sensitivity charts below the viewer refer to separate idealised models.
4. In **Fracture 3D**, compare Référence and Double départ around steps 11–12. Switch the second trajectory to Flexion 15A for AT2. Playback follows the recorded increments. The closest available load and its offset are shown when two steps do not coincide. Each view has its own colour scale.
5. **Bibliothèque** provides 11 concepts and 16 worked cases with KaTeX equations. **Validation** shows the failed criteria alongside the successful checks.

| Elastic anatomy | Phase-field specimens |
|---|---|
| ![Exploded section with material regions](screens/anatomy.png) | ![Two recorded propagation paths](screens/fracture.png) |

[Material explorer](screens/material.png) · [Sensitivity](screens/loads.png) · [Isosurface](screens/iso.png) · [Library](screens/library.png) · [Validation](screens/validation.png) · [Mobile layout](screens/mobile-fracture.png)

## Scientific method

The public Athens surface is photographed geometry. Its interior is a modelling assumption. The elastic mesh has 795 nodes and 2,673 linear tetrahedra. Assumed regional Young's moduli are 17 GPa for cortex, 1 GPa for trabecular tissue and 0.01 GPa for the soft centre. Locations and displacements use mm, stresses MPa, and volumes mm³. A load factor scales a precomputed linear solution. Displacements are nodal. Stress and strain are constant per T4. Engineering shear strains are halved when forming the symmetric strain tensor. Cuts interpolate nodal values.

The elastic system and cortical screening index are

$$K(E,\nu)u=\alpha f,\qquad I=\max(0,\varepsilon_1/0.0073,-\varepsilon_3/0.0104).$$

The extreme principal strains are compared with assumed conventional limits. The index applies only within the cortical mask. Crossing one flags a location for investigation. It does not establish fracture.

**Continuum damage** uses a scalar stiffness reduction in the material study. The cyclic tissue comparison reports the median of per-test mean absolute errors on held-out trials. For cortical tissue, the error fell from 33.36 MPa with elasticity to 8.37 MPa with damage. The envelope-only comparison reached 7.58 MPa. These are tissue-level observations.

**Phase-field fracture** uses a separate notched beam with reduced units, irreversibility and a volumetric/deviatoric split. The surface functional is

$$\Gamma=cG_c\int_\Omega\left(w(d)/\ell+\ell|\nabla d|^2\right)\,dV.$$

AT1 uses a linear local term and coefficient 3/8. AT2 uses a quadratic term and coefficient 1/2. The degradation law leaves a residual stiffness of one millionth. The engineering parameters include Young's modulus, Poisson's ratio, mineral-density proxy, cortical thickness, damage onset and exponent, critical fracture energy and regularisation length. Toughness, anisotropy and porosity require additional evidence.

## Findings and limits

| Diagnostic | Observed | Interpretation |
|---|---:|---|
| Relative peak energy imbalance | 8.230% → 0.148% | A second initialisation changes the branch selected |
| Largest phase jump on that second path | 0.982 | Exceeds the 0.2 limit |
| Last spatial refinement, peak reaction | 5.28% | Above 5% |
| Last spatial refinement, surface energy increase | 7.46% | Above 5% |
| Total Sobol index for thickness | 0.674 | Idealised section, axial stiffness |
| Total Sobol index for load angle | 0.780 | Idealised section, mechanical index |
| Total Sobol index for critical energy | 0.519 | Homogeneous AT2 bar, peak reaction |

Sensitivity depends on the output and parameter ranges. The application retains an interrupted path and its resumed counterpart. Counts include their shared history. The phase isosurface is a regularised level set. Spatial convergence is incomplete, discontinuous jumps remain and fracture parameters are only partially informed by experiments. **There is no validated anatomical fracture simulation, clinical validation or patient-specific inference.**

## Software and verification

The static viewer loads gzip-compressed data on demand. Vanilla JavaScript coordinates Three.js, OrbitControls, Canvas 2D fallback, SVG plots and KaTeX. The original scientific environment stays separate. There is no upload route, remote solver or live finite-element recalculation. Download the static ZIP, extract the whole folder and open index.html in a recent Edge or Firefox browser. The hosted version uses the same relative paths.

For development with Node 24 and npm, run these commands in the public source tree.

~~~sh
npm ci --ignore-scripts
npm audit
npm test
npm run build
npm run verify
~~~

The public suite checks five viewer computations and the exact static manifest. The private research workspace also passed 174 historical Python tests and three legacy JavaScript tests. The audit checked 288 AT1 states from phase 15B and 21 AT2 states from 15A against scientific arrays. The two independent experimental categories must stay separate.

## Selected references

- [Bertsatos et al. (2022), Human Long Bone Dataset](https://doi.org/10.5281/zenodo.6614647).
- [Frank (2023), BoneMechDamage v2](https://doi.org/10.17632/hdpmjgx8rg.2).
- [Morgan, Unnikrisnan and Hussein (2018), Bone Mechanical Properties in Healthy and Diseased States](https://doi.org/10.1146/annurev-bioeng-062117-121139).
- [Bayraktar et al. (2004), femoral bone elastic and yield properties](https://www.sciencedirect.com/science/article/abs/pii/S0021929003002574).
- [Schileo et al., strain-based femoral failure criteria](https://pubmed.ncbi.nlm.nih.gov/18022179/).

Original authorised code is licensed under [Apache-2.0](LICENSE). Scientific material and third-party software retain their own terms. See [CITATION.cff](CITATION.cff).
