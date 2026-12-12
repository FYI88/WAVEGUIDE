# WAVEG — Next development plan: Water Wave Laboratory
**Baseline:** v16.2 (12 December 2026)

## Goal
Turn the Water Waves tab into a proper interactive wave-tank workbench. Its role is to give users an intuitive, experimentally measurable analogue of waveguide reflection, not to claim that water and electromagnetic waves obey identical physics.

## What already exists
- A 300 × 100 two-dimensional linear variable-depth shallow-water solver, with surface elevation η, horizontal velocities u/v, a fixed wet mask, depth map, bottom friction and absorbing ends.
- Three environments: channel expansion, deep-to-shallow shelf, and fixed shoreline/beach; abrupt, linear and raised-cosine transitions; continuous or Gaussian-packet excitation.
- A 3D surface and bed, depth-dependent water color, reflective shading, cosmetic foam, orbit/top/side/waterline cameras, standing-wave envelope and energy diagnostics.
- Shared WAVEG Glass/Docked UI and dashboard.

**Limits:** linear shallow-water dynamics, normalized simulation units, fixed shoreline, no turbulence, overturning breaking, moving wet/dry shoreline or general deep-water dispersion. Foam is a visual effect rather than a prediction of actual wave breaking.

## v16.2 — Completed compact-instrument refinement
- Minimizing the Glass instrument panel now retains live reflected and transmitted percentages in a compact glass card with colored energy stripe, absorption, signed stored-energy rate and validity/closure status.
- The old individual energy-HUD minimize button uses the same improved readout, including in Docked mode.
- Very small reflections display two decimal places below 1%. Unknown values are dashes, not false zeros. Inferred circular T is marked ≈, near-start estimates are withheld and unsettled values carry a measuring label.
- The Water tab reads the existing water energy monitor; Modes displays cutoff frequency and group velocity instead of fictitious R/T.
- Neither water nor electromagnetic solver was modified.

## v17 — WAVEG Water Workbench (recommended next release)

### 1. Visual wave tank
Build a realistic laboratory flume scene: glass/acrylic banks, visible bathymetry and seabed, depth scale, wave paddle, transition reference markers, adjustable cutaway and waterline views. Retain a scientific flat/heatmap mode. Improve water normals, depth tint, Fresnel reflections and optical clarity while keeping exaggerated wave height explicitly visual-only. Cosmetic foam can be turned off.

### 2. Water field explorer
Create selectable layers rather than piling everything onto the scene:
- Surface elevation η (signed crest/trough heatmap).
- Water depth h and local wave speed c = √(gh).
- Flow velocity vectors u/v, and depth-integrated discharge h·u/h·v.
- Instantaneous energy density and directional energy flux.
- Adjustable axial and transverse slices, with a physical cross-sectional chart.

Add upstream/downstream probe stations with draggable marker positions, synchronized time-series of η and velocity, wave arrival, reflected/incident amplitudes, phase, and measured R/T/A/S. Label all normalized quantities and distinguish instantaneous flux from averaged power.

### 3. Real experiment presets and credibility
Add a uniform straight-channel reference and variable input/output widths, depth ratio, taper length, period, source amplitude and friction. Include CW/pulse, pause, single-step, restart and experiment snapshots.

For the lowest long-wave mode with an abrupt junction, compare against an ideal admittance estimate Y ∝ width × √(gh), so reflected power R = ((Y₁ − Y₂)/(Y₁ + Y₂))². Existing nominal doubling of width gives 11.1% and the depth change 1 → 0.3 gives about 8.5%; these are ideal estimates, not measurements or universal predictions. Show the numerical result separately and warn at nonuniform/proximal probe planes, shoreline/damping regions and poor energy closure.

Audit port positions, startup/reset validity, CFL stability, boundary sponge, loss accounting and storage-rate signs. Compare uniform-channel transmission, abrupt theoretical limits, and gradual linear/cosine transitions; run grid/step refinement rather than promising a fixed accuracy before validation. For pulse experiments, integrate energy over the full relevant arrival window rather than using a CW standing-wave ratio.

### Acceptance checks for v17
- The original three scenarios remain functional and no regression of EM/Modes tools.
- All major water controls and both probe stations respond to model changes, and results are not mislabeled as measured during warmup or inadequate incident signal.
- Energy monitor shows R, T, A, signed storage and residual without forcing 100%.
- A straight uniform lead, abrupt width junction and abrupt depth junction have testable numerical results and separate analytical predictions.
- Real WebGL browser inspection at desktop and mobile resolutions verifies the rendering, panel layout and performance. The present environment has not been able to perform such an inspection.

## v17.1 — Linked EM / Water experiments
Add optional synchronized split-screen mode. Match profile and dimensionless taper length L/λ, rather than assigning arbitrary equal physical sizes. Link scenario selection, CW/pulse, reset/pause/single-step and normalized phase or travel-time markers while keeping independent physical solvers.

Compare normalized reflection, transmitted flux, storage, wavelength and standing-wave envelopes. Explain:
- Both models exhibit reflection at a change in impedance/admittance and interference between incident and reflected waves.
- The fixed-depth shallow-water long-wave model is non-dispersive with c = √(gh) and has no fundamental TE₁₀-style cutoff.
- The reduced electromagnetic waveguide model is dispersive near cutoff; a matching water geometry does not represent identical EM power coefficients.
- Matching dimensionless parameters makes comparisons meaningful but does not produce numerical equivalence.

## v18 — Matching and validation expansion
Extend the existing analytical taper ranker with candidate profile families, length sweep, broadband objective and numerical validation. Add a water-only design sweep with documented long-wave limitations; preserve separate theoretical/numerical readouts. Add side-by-side report-ready plots, CSV and experiment configuration export.

## Later, separate scope
If water physics itself becomes a project objective, evaluate a nonlinear shallow-water model with wetting/drying and a dispersive model for a wider wavelength range. Do not fake surf breaking or claim deep-water fidelity with the current model. A full 3D fluid simulation is unnecessary for the present waveguide analogy.

## v16.2 validation notes
The current work intentionally changes only the instrument display/UI. JavaScript syntax and layout logic were tested; the fast regression used actual CPU physics and Three.js geometry, a DOM/Canvas harness and mocked WebGL renderer. Compact readout checks used deterministic energy-provider inputs for tiny reflection, missing data, settling, signed storage, circular inference, switching Water and Modes. The compact card uses the same energy provider as the full HUD. Physical convergence and real browser pixel-level review remain outstanding.
