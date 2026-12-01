# Beyond Horizons · v0.7.0

An interactive scientific companion to Davis & Lineweaver (2004), with seven laboratories and one scientific notebook. Open `index.html` in a browser or serve locally with `python3 -m http.server 8000`. No external runtime dependencies. Published at `demos/beyond-horizons/` on Salmon of Doubt.

## Citation

Baumann, A. (2026). *Beyond Horizons: An interactive scientific exploration of cosmic expansion, light and the observable universe* (Version 0.7.0) [Computer software]. Zenodo. https://doi.org/10.5281/zenodo.24728074

## Independence and scientific attribution

Beyond Horizons is an independently developed scientific and educational demonstrator inspired by Davis and Lineweaver (2004) and other published cosmological research. Its numerical implementations, interactive experiments and explanatory visualisations are independent implementations. The project is not affiliated with, commissioned by, or endorsed by the cited authors, their institutions, the Astronomical Society of Australia or Cambridge University Press & Assessment. Copyright in the referenced publications remains with their respective rights holders.

## v0.6.3 publication preparation

Renamed the demonstrator, clarified independent authorship, and redesigned the scientific notebook plots to show nonnegative radial distances against horizontal time axes. Published figure artwork is not embedded. The model, scientific data exports and six laboratories remain unchanged. Numerical regression tests passed; Chromium smoke checks at 1440 and 390 px passed all seven tabs without page errors or horizontal overflow. All three cosmological models rendered the redesigned plots and produced valid CSV/SVG exports. No trademark clearance or legal opinion has been obtained.

## Laboratories 01–06 (original release)

1. Expansion: comoving separations, observer recentering, scale factor, density and redshift scalings.
2. Light: instantaneous distance/rate experiment, full photon trajectory, local speed versus proper-distance derivative.
3. Observer: fixed-scale horizon map, lookback time and one-way/round-trip signals at selected epochs.
4. CMBR: radiation-inclusive Planck-based default, original 2004 comparison, simulated photon path and observed sky links.
5. Two observers: same-time particle spheres and shared spatial volume in simply connected flat space.
6. Infinity: hypothetical infinite flat, cubic torus and positively curved three-sphere geometry; matched-circle geometry and conditional unbounded recession for infinite flat space only.

The Science notebook includes three independently calculated, one-sided time-horizontal spacetime plots motivated by Figure 1, model comparison, methods, bibliography and CSV/SVG exports. The CMBR laboratory uses its own model selector; the other laboratories use the global model.

## v0.6.2 scientific integrity update

Complete consolidated bibliography, compact linked source notes for every laboratory, explicit provenance and model-dependence, alternative local-Doppler interpretation of cosmological redshift, exact Planck likelihood criterion and corrected documentation. The numerical engine and interaction controls are unchanged. See [SCIENCE.md](SCIENCE.md) for derivations, claim-by-claim source mapping and scope of verification. No independent peer review or human usability study has been completed.

## Model

Spatially flat FLRW: H(a)=H0 sqrt(Ωr/a^4+Ωm/a^3+ΩΛ). With a=1 today and c=1 Gly/Gyr, t(a)=∫da/(aH) and η(a)=∫da/(a²H). Proper distance is aχ. Incoming photons satisfy dD/dt=HD−c. Particle horizon=aη; event horizon=a(η∞−η); Hubble sphere=1/H. One-way comoving reachability requires χ<η∞−η, immediate reply requires 2χ<η∞−η. Equality is a limiting case. Lookback emission epoch solves η_emit=η_observe−χ. 

Three models: (1) original paper H0=70, Ωm=.3, ΩΛ=.7, no radiation; (2) Planck 2018-based H0=67.4, Ωm=.315, approximate Ωr=.000092, ΩΛ=1−Ωm−Ωr; (3) matter-only H0=70, Ωm=1, ΩΛ=0. Planck is a named published reference model, not a latest-fit assertion. Radiation approximates photons and relativistic neutrinos; no massive-neutrino transition, inflation, curvature, peculiar velocities, local gravitational structure, or dynamic dark energy. Very early calculations in model 1 are approximate. Future predictions assume the selected expansion law persists. The photon path is computed in the chosen coordinates, not a local superluminal motion. Spatial maps are not photographs. Causal visibility is not guaranteed actual visibility. The supernova test reported in the paper is discussed but not replicated.

## Numerical method and validation

32,000 midpoint intervals in log(a), from −24 to 18, with leading-order early-time and late-time asymptotic integrals. Interpolation and inversion use the same monotonic table. Matter-only time/conformal time use closed forms. Extremely near-horizon finite arrivals beyond the table are distinguished from impossible arrivals. Unreachable signal animations end at finite illustrative epochs, not physical termination. Figure plots are finite-resolution scientific illustrations, not copies of the published figures. The conformal figure approaches the finite future limit in accelerated models; matter-only uses a finite displayed time interval. CSV exports use Gly/Gyr and dimensionless velocity ratios; blank indicates undefined, Infinity indicates an infinite value. 

Run `node test-model.cjs` for numerical checks. The previous-version browser smoke test (Chromium, desktop 1440px and mobile 390px) verified the tabs, all models, photon presets/animation, four observer scenarios, successful and unsuccessful round trips, and scientific exports. These are engineering checks, not a human usability study or independent peer review.

## v0.6.2 validation

`node test-model.cjs` passed the full numerical regression suite. The JavaScript engine is byte-identical to v0.6.1. Chromium smoke checks at 1440 and 390 px passed all seven tabs, all six source notes, nine bibliography entries, validation display, topology loop, observer overlap and CMB preset. No page errors or horizontal overflow were observed. Tests loaded the HTML directly; outbound links were not clicked in the browser test. The scope of literature verification is recorded in SCIENCE.md.

## References

Bunn, E. F., & Hogg, D. W. (2009). The kinematic origin of the cosmological redshift. *American Journal of Physics, 77*(8), 688–694. https://doi.org/10.1119/1.3129103

Source type: Journal article.

Carrera, M., & Giulini, D. (2010). Influence of global cosmological expansion on local dynamics and kinematics. *Reviews of Modern Physics, 82*(1), 169–208. https://doi.org/10.1103/RevModPhys.82.169

Source type: Review article.

Davis, T. M., & Lineweaver, C. H. (2004). Expanding confusion: Common misconceptions of cosmological horizons and the superluminal expansion of the universe. *Publications of the Astronomical Society of Australia, 21*(1), 97–109. https://doi.org/10.1071/AS03040

Source type: Foundational journal article.

Davis, T. M., Lineweaver, C. H., & Webb, J. K. (2003). Solutions to the tethered galaxy problem in an expanding universe and the observation of receding blueshifted objects. *American Journal of Physics, 71*(4), 358–364. https://doi.org/10.1119/1.1528916

Source type: Journal article.

European Space Agency. (2013, March 21). *Planck reveals an almost perfect universe.* https://www.esa.int/articles/about-us/directorates/science/planck/planck-reveals-an-almost-perfect-universe

Source type: Official mission release.

Fixsen, D. J. (2009). The temperature of the cosmic microwave background. *The Astrophysical Journal, 707*(2), 916–920. https://doi.org/10.1088/0004-637X/707/2/916

Source type: Observational journal article.

Hogg, D. W. (1999). *Distance measures in cosmology.* arXiv. https://doi.org/10.48550/arXiv.astro-ph/9905116

Source type: Technical preprint; revised 2000, not peer-reviewed.

Planck Collaboration. (2016). Planck 2015 results. XVIII. Background geometry and topology of the Universe. *Astronomy & Astrophysics, 594*, A18. https://doi.org/10.1051/0004-6361/201525829

Source type: Observational journal article.

Planck Collaboration. (2020). Planck 2018 results. VI. Cosmological parameters. *Astronomy & Astrophysics, 641*, A6. https://doi.org/10.1051/0004-6361/201833910

Source type: Observational journal article.

## Salmon of Doubt deployment

Live path: https://salmonofdoubt.github.io/demos/beyond-horizons/ . Integrated using the canonical Demo Template: static Install and DOI controls, shared return and support controls, Cloudflare Web Analytics, build 20261201-071, demo-scoped service worker and manifest. Offline cache includes the shared controls used by this demo only. Zenodo DOI: [10.5281/zenodo.24728074](https://doi.org/10.5281/zenodo.24728074). Numerical engine unchanged.

## v0.7.0 · Laboratory 07: Where gravity meets expansion

H₀ is the standard gravitational baseline; H₁ is the speculative hypothesis that ongoing expansion is necessary for gravity. Two experiments calculate radial accelerations in the selected cosmology and compare with a static-background control. Zero-angular-momentum case of Carrera & Giulini (2010), eq. (12a) of the author manuscript. SI units and conservative weak-field/sub-Hubble screening. Equal magnitude is not necessarily cancellation or a binding boundary. No statistical hypothesis test or validated alternative theory is claimed. CSV export includes the selected configuration and radial curve. Scientific release build 20261201-070; regression tests include scaling, sign, balance, static and Solar System controls.
