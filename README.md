<p align="center">
  <a href="https://waveg.vercel.app"><img src="assets/logo.webp" alt="WaveG" width="116"></a>
</p>

<h1 align="center">WaveG</h1>

<p align="center">Interactive waveguide &amp; wave propagation laboratory</p>
<p align="center"><strong>ENSA Tanger · GSR1 · 2026</strong><br>Réalisé par <strong>CHETAINE YOUNES</strong></p>

<p align="center">
  <a href="https://waveg.vercel.app"><img alt="Launch WaveG" src="https://img.shields.io/badge/Live%20demo-WaveG-e6b968?style=flat-square"></a>
  <a href="dist/WaveG-v23.4-Studio.html"><img alt="Version 23.4" src="https://img.shields.io/badge/version-23.4-171613?style=flat-square"></a>
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?style=flat-square&amp;logo=javascript&amp;logoColor=black">
  <img alt="Three.js r128" src="https://img.shields.io/badge/Three.js-r128-171613?style=flat-square&amp;logo=threedotjs">
  <img alt="FDTD 440 × 96" src="https://img.shields.io/badge/FDTD-440%20x%2096-475569?style=flat-square">
  <img alt="Offline standalone HTML" src="https://img.shields.io/badge/Offline-standalone%20HTML-2f7666?style=flat-square">
</p>

<p align="center">
  <a href="https://waveg.vercel.app"><img src="assets/waveg-studio.jpg" width="680" alt="WaveG Studio showing an analytical TE10 waveguide mode at 9 GHz"></a>
</p>
<p align="center"><sub>WaveG Studio v23.4 · TE₁₀ mode at 9 GHz · captured from the live app in Canvas fallback view.</sub></p>

WaveG is an interactive electromagnetic waveguide and water-wave laboratory. Explore reflection, interference, impedance matching and energy transport through separate reduced numerical models. Designed for offline use and scientific demonstrations.

| Lab | Explore |
| --- | --- |
| **EM** | FDTD waveguide transitions, reflected/transmitted power, impedance matching and materials |
| **Water** | Shallow-water propagation, width and depth transitions, damping and pulse energy |
| **Modes** | Analytical guided modes, cutoff and dispersion |

## Run WaveG Studio

Open [waveg.vercel.app](https://waveg.vercel.app) or download [WaveG-v23.4-Studio.html](dist/WaveG-v23.4-Studio.html) and open it in a WebGL-capable browser. The release includes Three.js r128 and GLTFLoader under the MIT license. It runs offline. The root `index.html` remains the legacy reproducible build. The deployment workflow publishes the newest standalone file in `dist/`.

- Phones start in Studio and laptops in Dashboard. Tap the energy ring in EM or Water for details, or the graph icon for Charts & history.
- Use the layout button next to Guide to switch between Studio and Dashboard. The browser remembers your choice.
- Drag to orbit, pinch to zoom and tap the percentage to return to the starting view.
- Open **Controls** for parameters or **Inspect** for instruments. Use **Focus** to hide the workspace. **Guide** leads through the three labs and restores your view on exit.
- Tap the frame rate and select **Measure for 10 seconds** to test your device. EM reports rendered frames and fresh field updates separately. Both depend on the device and the selected experiment.

The EM worker uses the same 440 × 96 grid and fixed time step as v22.4. It adjusts the number of steps in a batch to keep input responsive. Under load, simulation time can advance more slowly. The renderer keeps native pixel density and WebGL antialiasing. Comparison mode and browsers without Worker support use the serial path.

Run `node work/verify-studio.cjs` with Node 22 or newer to compare the packaged worker with the v22.4 serial solver, including a pulse, a dielectric slab, an iris and a circular guide.

## Simulation and analysis features (v17–v20.3)

- **Materials lab:** smooth-wall conductor estimates (PEC, silver, copper, aluminium, gold, brass, stainless, tungsten, bronze, titanium and custom conductivity), physical dielectric insert presets and adjustable permittivity, loss and length. Wall conductor selection changes appearance and analytical attenuation estimates; the live wall boundary remains ideal PEC. The dielectric insert is actually represented in the field solver.
- **Reflection explorer:** incident, reflected, combined and standing-wave-envelope diagram driven by settled measured reflection magnitude. The phase is illustrative, not a measured complex S-parameter.
- **Water workbench:** straight reference, width/depth/friction/amplitude experiment controls, optional cosmetic 3D flume, selectable field layers, slices, probes, time histories, single step and snapshot. Analytic long-wave abrupt prediction is distinct from numerical flux data.
- **Linked EM ↔ Water comparison:** independent models on a common source-cycle clock, shared profile/dimensionless taper matching for supported cases, normalized plots and independent R/T/A/S.
- **Broadband optimizer:** rank length/profile combinations over a frequency band, compare candidate curves, export CSV, and apply supported designs for independent numerical validation. Three experimental profiles remain analytical only.
- **Numerical candidate validation:** private frozen FDTD sweeps compare selected broadband designs against analytical curves and exclude unreliable samples.
- **Water validation and pulse budgets:** independent 1D/2D CW references sweep periods, widths, port distance, grid and time step; the live solver measures integrated pulse budgets with arrival and quiet-tail validity.
- **Uniform-guide experiments:** independent dielectric-fill TE₁₀ dispersion, full lossless dielectric-filled rectangular taper FDTD sweeps via exact uniform-medium scaling, and finite-conductivity modal propagation with R/T/A and conserved wall loss. The conductive taper panel independently accumulates wall heat section by section and shows a matching PEC reference, while retaining ideal PEC walls in the live solver.
- **Render diagnostics:** measured draw intervals, context type, buffer dimensions, adaptive pixel density and reduced camera motion. Solver grids remain unchanged. An opt-in WebGL2 float-texture periodic shallow-water stencil compares readback with the CPU reference; it is an isolated feasibility experiment, not a live GPU backend.
- **Branding:** concentric geometric wave emblem, with the brass mark used by the current application and repository.

## Reproduce the legacy standalone build

From the repository root (Python 3 and Node.js):

```sh
python3 work/patch.py
python3 work/extract-scripts.py
npm install --prefix work
FAST=1 node work/test.cjs
V17_ONLY=1 node work/test.cjs
V19_ONLY=1 node work/test.cjs
node work/fill-test.cjs
node work/water-validation-test.cjs
node work/test-em-numeric-v19.cjs
node work/live-water-modal-test.cjs
node work/live-water-refinement-test.cjs
node work/live-water-damped-test.cjs
node work/live-water-sponge-test.cjs
node work/taper-loss-test.cjs
node work/gpu-eval-test.cjs
V20_ONLY=1 node work/test.cjs
```

The v20.3 release passed the [numerical workflow](https://github.com/FYI88/WAVEGUIDE/actions/runs/48968160439) and [real desktop/touch-mobile Chromium software-WebGL smoke](https://github.com/FYI88/WAVEGUIDE/actions/runs/48968160429) on the same code commit. All 12 screenshots were reviewed. The browser workflow retains screenshots and context diagnostics as artifacts. See [VALIDATION.md](VALIDATION.md) for exact evidence and limitations. Locally run `node work/browser-test.cjs` with Playwright and Chromium installed.

Omit `FAST=1` for the longer legacy sweep regression. `LAYOUT_ONLY=1`, `MOBILE=1` and `INITIAL_LAYOUT=docked` isolate layout tests. The source is structured as the original base HTML plus reproducible patches and pinned renderer code; generated `index.html` is the legacy distributable. The current Studio release is the separately packaged HTML in `dist/`; use the Studio verification command above for that release.

## Model limitations

- EM is a reduced rectangular TE₁₀ / circular TM₀₁ model, not general full 3D Maxwell FDTD. Smooth nonmagnetic conductor attenuation is a separate uniform-guide or reduced sampled-taper modal approximation; live reflections and transmission do not include finite wall conductivity. Taper loss uses real PEC modal impedance and phase, distributed weak-loss attenuation, ideal reciprocal junctions, and omits junction heating, reactive surface-impedance phase correction and higher-mode scattering. Live dielectrics are finite axial inserts. Independent uniform lossless dielectric dispersion, filled-taper numerical sweeps, and finite-conductivity modal experiments are explicitly separate from the visible live PEC air-port transition solver. Filled-taper power ratios are computed via the exact nondispersive frequency/time transformation; no lossy dielectric or dielectric interface is modeled in that experiment.
- Water uses a linear normalized shallow-water model, fixed shoreline and bathymetry. No turbulence, wetting/drying, physical breaking or deep-water dispersion. Foam and lab apparatus are cosmetic. Water pulsed readings use an integrated control-volume budget, not isolated first-pass scattering; results are withheld on significant downstream returns, missing arrival or poor closure.
- Measurement estimates carry settling and closure qualifiers. No forced 100% normalization. The DOM/Canvas regression suite uses CPU physics and Three.js geometries, with a mocked WebGL renderer; the independent Chromium workflow evaluates genuine WebGL software rendering, UI smoke and the experimental stencil. Desktop and emulated touch-mobile screenshots were reviewed; physical-device testing, accessibility audit and hardware acceleration/performance remain open.

See [development roadmap](ROADMAP.md) and [previous handoff](dist/HANDOFF-v16.md) for historical context.
