# Mathematics & Quantum Lab v4.3

[Open the lab](https://salmonofdoubt.github.io/demos/quantum-lab/) · [All demos](https://salmonofdoubt.github.io/demos/)

One learning space combining Maths in Motion v0.2.2 (43 models and cinematic studies in 14 subject laboratories) with the original Quantum & Linear Algebra Lab v4.0 course. The canonical entrance is the root URL, which always opens Explore. The old Maths in Motion landing URL redirects there; the individual laboratory URLs remain valid. The same six primary routes appear in the course and every laboratory. Learn resumes the saved course lesson, and explicit lesson and tab URLs support bookmarks and browser Back/Forward. Guided journeys link lessons and experiments in order, and lesson bridges return to the originating lesson. The original five visual simulations remain in Playground.

Independent physics-first quantum computing preparation. Twenty micro-lessons, sixty original questions, stepwise derivations, five visual experiments and local progress tracking.

## Emergence
Four reproducible numerical models: Kuramoto phase synchronisation (96 oscillators); Reynolds-inspired flocking (84 agents); Metropolis Ising model (48 × 48 periodic lattice); Watts-inspired threshold cascades (48 nodes). The live order parameters are calculated from the state, not prescribed. Reset uses fixed seeds. The cascade threshold restarts the fixed network; other parameters update in place. These are pedagogical finite systems, not forecasts or exact critical-point estimates. Related reaction–diffusion, ecological automata and complex-plane models are linked rather than duplicated.

## Experiments

- Bloch sphere and X/Y/Z measurement probabilities.
- Bell-state circuit and entanglement versus classical correlation.
- Matrix transformations and geometric basis vectors.
- X, H and Z gates and interference (real amplitudes).
- Sequential measurement and rapid switching versus coherent states.

Idealised simulations, not actual hardware or an official module syllabus. Progress stays in this browser; export/import JSON to transfer between devices or from the standalone HTML. External references and analytics require connectivity. The single installable app caches both the course and the integrated mathematics exhibition without deleting other demos’ caches.

## References

- [MIT 18.06SC Linear Algebra](https://ocw.mit.edu/courses/18-06sc-linear-algebra-fall-2011/), Gilbert Strang.
- [Strang textbook companion, 6th edition](https://math.mit.edu/~gs/linearalgebra/ila6/indexila6.html).
- [IBM Quantum Learning](https://quantum.cloud.ibm.com/learning/en/courses/basics-of-quantum-information).
- [3Blue1Brown: Essence of Linear Algebra](https://www.3blue1brown.com/topics/linear-algebra).
- [Feynman Lectures on Physics, Vol. III](https://www.feynmanlectures.caltech.edu/III_01.html).

## Maintenance

Static GitHub Pages app based on the canonical Salmon of Doubt template. lab.js preserves the v4 learning engine. app.js handles installation, DOI and service-worker registration. Bump asset query versions and cache name when publishing changes. Shared return and support controls, analytics, manifest and icon follow site conventions. CITATION.cff provides citation metadata. DOI is a template placeholder, not a registered record; cite the public URL until a project-specific DOI exists.

Original Maths in Motion experiments and posters are retained from v0.2.1; v0.2.2 adds Emergence. The nested exhibition uses the parent manifest, DOI config, and scoped service worker instead of a separate PWA. Existing course progress remains in the original localStorage key.

Regression test (Node 22 or later, no dependencies): `node demos/quantum-lab/tests/emergence.test.mjs`.

Navigation regression test: `node demos/quantum-lab/tests/navigation.test.mjs`.
