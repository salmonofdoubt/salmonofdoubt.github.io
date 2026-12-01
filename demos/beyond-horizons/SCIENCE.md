# Scientific provenance and integrity · Beyond Horizons v0.7.0

Source verification: 1 December 2026. This is an independent educational implementation, not a publication by the cited authors, ESA or Planck. Published findings do not constitute validation of this software.

## Claim-to-source register

| Laboratory | Claim / quantity | Basis and status |
|---|---|---|
| 01 | D=aχ; v=HD | Davis & Lineweaver (2004), §2 and Appendix A; Davis et al. (2003), §II, p. 359. Model definitions. |
| 01 | Bound systems | Carrera & Giulini (2010), review of local dynamics. No universal distance threshold is asserted. |
| 01 | Redshift | Bunn & Hogg (2009): accumulated infinitesimal local Doppler shifts along the light path are an alternative interpretation, not a rival observable prediction. |
| 01 | Density | For conserved nonrelativistic matter, ρ∝a⁻³; for free radiation, number dilution and photon energy redshift give ρ∝a⁻⁴; constant Λ has constant density. Model scalings, not simulated local dynamics. |
| 02 | dD/dt=HD−c; superluminal recession and arrival | Davis & Lineweaver (2004), Fig. 1, §§2–3 and Appendix A; independent calculated paths. |
| 03 | Hubble sphere, particle/event horizons | Davis & Lineweaver (2004), §2 and Appendix A; Hogg (1999) for comoving distance and lookback time. |
| 03 | One-way / round-trip access | Derived here using remaining conformal distance, comoving endpoints and immediate reply. No claim of actual communication with catalogued objects. |
| 04 | Last scattering near 380,000 years | ESA (2013); Planck Collaboration (2020). Single-epoch approximation, not recombination simulation. |
| 04 | CMB temperature | Fixsen (2009), 2.72548 ± 0.00057 K; implementation rounds to 2.7255 K. T∝1/a; wavelength example is representative. |
| 04 | CMB photon and source distances | Independent integration using chosen model; not measured trajectories. ESA observational map is linked, not reproduced. |
| 05 | Horizon overlap | Derived from Euclidean geometry; requires simply connected flat spatial slices and same cosmic age. Not a published Davis–Lineweaver result. |
| 06 | Compactness versus local flatness; matched circles | Planck Collaboration (2016); hypothetical topology examples and geometric calculations, not evidence that the actual universe is finite or infinite. |
| 06 | Unbounded recession | Davis et al. (2003), §II, p. 359; conditional extrapolation to infinite homogeneous FLRW. Finite separations yield finite recession rates at finite positive H. |
| Science | Three spacetime diagrams | Independent radial-distance plots motivated by Fig. 1, Davis & Lineweaver (2004), with horizontal time axes and a single radial direction. No original figure artwork is embedded. |
| Science | H₀=67.4, Ωm=0.315 | Planck Collaboration (2020), base ΛCDM fit; approximate radiation component is a demonstrator modelling choice, not a full Planck likelihood calculation. |
| Science | 23σ supernova result | Reported by Davis & Lineweaver (2004), not independently replicated. It tests their specific SR-only redshift/distance interpretation, not the general validity of local Doppler descriptions. |

## Independent derivations

Use c=1 Gly/Gyr, a=1 today and η=∫da/(a²H), measured as conformal distance in these units. For an incoming photon χ̇=−c/a; differentiating D=aχ gives Ḋ=HD−c. A signal between fixed comoving endpoints separated by χ needs conformal distance χ, and a complete immediate-reply round trip needs 2χ. Finite arrival requires strictly less than the remaining conformal distance; equality is asymptotic in the accelerating models.

For two Euclidean spheres of radius R separated by d≤2R, the intersection consists of two spherical caps of height h=R−d/2. Using Vcap=πh²(R−h/3), dividing twice this volume by 4πR³/3 gives 1−3d/(4R)+d³/(16R³). At d=R the fraction is 5/16. For d≥2R the overlap is zero. This is spatial overlap, not shared spacetime events.

For the cubic torus, along an axis the shortest separation is min(x mod L, L−x mod L), and V=L³. The two equal last-scattering spheres in the covering space separated by L intersect if L<2χ*. Their intersection circle subtends α=arccos[L/(2χ*)]. This is a geometric necessary opportunity for matched circles, not a prediction of detection significance. A light signal completes the axial loop only if L is smaller than the remaining conformal distance. Planck (2016) gives an inscribed-radius bound Rᵢ>0.97χrec for the cubic torus at Δlnℒ>−5 relative to its simply connected flat best-fit model. No general bound on all compact topologies follows.

The three-sphere has circumference 2πr along a great circle and volume 2π²r³; the flat-model horizon is only a comparison ruler in this mode. No curved FLRW expansion is calculated.

In infinite homogeneous flat space at a fixed epoch, vrec/c=D/RH. For every finite N there is a finite D=N RH at which vrec=Nc. There is no point at infinite distance and no actual infinite local speed. The slider ceiling is arbitrary. In compact space at a fixed epoch, shortest separations are bounded; repeated laps do not increase that separation.

## Verification scope

Bibliographic metadata and relevant claims were checked using publisher records, the authors’ 2003 full-text PDF (p. 359), the 2004 article record and author preprint Figure 1, institutional records for Planck topology, the Fixsen journal abstract, Hogg's arXiv record, and ESA’s mission release. Publisher access for some full texts was unavailable; this is not a full-text systematic review. See README for the complete reference list. Numerical regression tests are engineering verification only. No independent scientific review, new observations, or cosmological parameter estimation was performed.

## Independence and scientific attribution

Beyond Horizons is an independently developed scientific and educational demonstrator inspired by Davis and Lineweaver (2004) and other published cosmological research. Its numerical implementations, interactive experiments and explanatory visualisations are independent implementations. The project is not affiliated with, commissioned by, or endorsed by the cited authors, their institutions, the Astronomical Society of Australia or Cambridge University Press & Assessment. Copyright in the referenced publications remains with their respective rights holders.

## Laboratory 07 · Hypothesis and radial acceleration

Source: Carrera & Giulini (2010), DOI 10.1103/RevModPhys.82.169; author manuscript arXiv:0810.2712, equations (12a) and (15). For zero angular momentum, r̈ = −GM/r² + Kr, with K = H₀²(ΩΛ − Ωm/(2a³) − Ωr/a⁴). Units: SI. Magnitude crossing (GM/|K|)^(1/3) is cancellation only for K > 0. Static control K=H=0 retains Newtonian attraction and corresponds to the weak-field limit of a non-expanding isolated mass spacetime. H₁ is not a derived theory: the strict version assumes zero gravity without expansion; the broad version lacks quantitative predictions. Model comparison is not empirical falsification or statistical significance testing. Screening GM/(rc²)<0.001 and Hr/c<0.1 is conservative, not sufficient for validity. No mass profile, angular momentum, backreaction, nonlinear field solution or actual observational fit is implemented.
