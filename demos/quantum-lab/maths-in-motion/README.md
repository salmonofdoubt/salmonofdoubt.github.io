# Maths in Motion · v0.2.1

Original scientific animations and interactive experiments for Salmon of Doubt.
This release extends v0.2.0; it uses the existing demo template, with a scoped PWA, static Install and DOI controls, and the original shared navigation/support/analytics integration.

## Integrated learning space
This exhibition is incorporated into the Mathematics & Quantum Lab. Open the parent learning space at `/demos/quantum-lab/`, choose Explore, or use this exhibition’s subject pages. A single installable PWA supplies the course and all mathematical laboratories. The original v0.2.1 ZIP remains the standalone release; this directory intentionally uses the parent manifest, DOI configuration, service worker and common controls.

## What's new in v0.2.1
The quantum oscillator now opens with a three-dimensional harmonic potential, fixed-scale probability density, quantum expectation position, independent classical trajectory, and a one-standard-deviation position ellipse. Switch between the energy and uncertainty plots. The measured norm, kinetic/position energy, position/momentum spreads, uncertainty products and centre separation are computed from the actual wavefunction. Diagnostic history uses complete solver steps only. The original slit and tunnelling solvers and their views remain intact. The harmonic trap solver and timestep are unchanged. The initial Gaussian is not generally an exact coherent state; the finite periodic grid approximates an unbounded oscillator.

## Broader exhibition (introduced in v0.2.0)
18 seekable cinematic studies across 13 subject laboratories, retaining 21 original interactive models (39 total). All new visuals are calculated from original mathematical models, with linked geometry, live parameter controls, synchronized chart cursors and formula/quantity readouts. Chapters are seekable; clicking a chapter pauses and seeks. Replay is deterministic for the new movies. The original simulations keep their existing controls and numerical implementations.

- Life: phyllotaxis in motion
- Water: Bernoulli/Venturi and Darcy groundwater
- Air: ideal flow around a cylinder
- Ecology: predator–prey phase portrait
- Art: complex Fourier composition
- Language: word-transition matrix from editable source text
- AI: computed gradient descent on a 3D quadratic loss surface
- Sound: wave interference
- Pure maths: complex exponential deformation
- Quantum: time-dependent two-eigenstate superposition, plus existing numerical wave experiments and linked Quantum & Linear Algebra course
- Thermodynamics: reversible Carnot cycle, analytic heat equation, statistical entropy/multiplicity
- Mechanics: projectile and nonlinear pendulum
- Electromagnetism/optics: electromagnetic plane wave, refraction and total internal reflection

All models are educational idealizations; no operational environmental forecasts or claims of actual LLM inference. Molecular/particle positions in the aquifer/piston diagrams are schematic, not molecular dynamics. The entropy film uses the discrete Ehrenfest urn. The field movie uses dimensionless units. The mathematical derivations and assumptions are documented on each lab. 
No external visualization service or package manager is required. CSS and module asset versions and the isolated service-worker cache are bumped to v0.2.1.

## Validation
The v0.2.1 oscillator was evolved for 250 full steps at frequencies 0.5, 1.05 and 2.0. Worst observed relative energy drift was 0.052%, norm error was below 4e-14, quantum/classical centre separation was under 0.01 model length units, and uncertainty products remained at or above 0.5. Manual solver operations, new canvas views, and desktop/portrait renders were tested. In the previous release, new model renderings were tested at three parameter values and five timeline positions plus portrait frames; source text checked with normal and empty input. All 39 model smoke tests repeated successfully for v0.2.1. Page/asset structure and install/upgrade paths tested with a temporary Git repository. A full desktop/mobile browser and PWA install pass remains to be done on the target repository; the local Chromium executable in the build environment is unavailable.

## v0.2.2: Emergence
Four additional models in the integrated learning space (14 laboratories, 43 experiments). See the parent README for the numerical methods and limitations.

## v0.2.3: one learning space
The former exhibition landing page redirects to the parent Mathematics & Quantum Lab entrance. All individual laboratory and experiment URLs remain intact; the parent Explore gallery includes every subject. Shared navigation, guided journey context, and lesson return links connect the course and simulations.
