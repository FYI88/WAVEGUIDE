# WAVEG development roadmap

## Validated release increments
- [x] Import source, embedded renderer, repeatable build and user emblem to the repository.
- [x] v16.2 optional Glass/Docked layout, foldable controls and compact instrumentation.
- [x] v17 conductive-wall analytical catalogue and physical dielectric insert materials.
- [x] v17 reflection explorer with clearly marked measured versus illustrative data.
- [x] v17 water lab: uniform reference, configurable width/depth/friction/source, optional flume, field layers, slices, probe traces, snapshots, single step and cosmetic foam toggle.
- [x] v17.1 linked comparison dashboard: matched L/λ/profile in supported configurations, normalized centerline plots, independent solvers and source-cycle controls.

- [x] v18 EM analytical broadband matching ranker with variable length/profile grid, curve and ranking CSV, candidate application and three analytical-only prototypes.

- [x] v19 independent FDTD broadband candidate validation, with the selected cosine taper tested at all 61 samples.
- [x] v19 separate 1D and 2D water reference sweeps (CW, port/width/grid/time/friction), quantitative validation and CSV; not full live-solver convergence certification.
- [x] v19 live integrated water pulse control-volume budgets with readiness and invalid-state handling.
- [x] v19 Finite-conductivity uniform TE10 modal propagation with analytical wall heating and closure; lossless homogeneous filled guide dispersion including discrete eigenmode check.
- [x] v19 render diagnostics, adaptive rendering resolution and reduced camera motion (CPU physics unchanged).

## Next safe increments (continue in order)
- [x] Live-water fixed-grid CW propagating-mode/port diagnostic on four abrupt cases (see VALIDATION.md; exact live numerical update, rendering stubbed).
- [x] v20 live-water sensitivity: 16 controlled zero-friction CW abrupt/cosine runs (14 default + two optional third-resolution runs), matched physical geometry, three upstream/downstream ports, independent time-step and spatial refinement.
- [x] Damped live-water complex directional amplitude verification (seven straight/width/shelf cases, friction 0/.002/.01; discrete dispersion and admittance, no lossy directional power partition).
- [x] Eight controlled live-water downstream-sponge tests, comparing original 32-cell and 96-cell absorbing leads at periods 60/120; straight return substantially reduced but width scattering metric changes in both directions.
- [ ] Full live water convergence remains open: boundary-dependent scattering, broader spatial refinement and frequency/geometry coverage; lossy directional power partition requires treatment of interference. No production absorber change without independent accuracy/performance checks.
- [x] v19.1 whole-guide uniform lossless dielectric rectangular taper: independent numerical sweep mapped to the equivalent air problem, 61/61 usable samples in the PTFE-scaled benchmark; live air-port solver unchanged.
- [x] v20 reduced conductive taper modal experiment: sampled grid cross-sections, reciprocal modal cascade, independent distributed heat, PEC comparison and CSV; uniform/abrupt/passivity/section-grid tests pass.
- [ ] True lossy-wall FDTD boundary across a taper remains open. Requires physically derived surface-impedance update and independent validation; no ad hoc field damping.
- [x] Real desktop (1440×900) and emulated touch-mobile (390×844) Chromium/WebGL2 smoke and screenshot inspection. v20.1 fixed instrument-chart containment and diagnostics header interaction; v20.3 restored leading controls in the scrollable mobile toolbar. Final run [48968160429](https://github.com/FYI88/WAVEGUIDE/actions/runs/48968160429) passed both viewports, actual touch/button navigation, Glass/Docked switching, compact instruments, water explorer, chart bounds and GPU diagnostics/close; 12 screenshots reviewed. Software renderer only, not physical device performance.
- [ ] Broader accessibility audit (keyboard, screen reader, contrast), physical mobile/desktop hardware testing and profiling; further visual refinements based on those results.
- [x] v20 isolated periodic flat-bottom CPU stencil and strict numerical parity comparator. Optional float-texture WebGL2 benchmark implemented; not a live solver.
- [x] Genuine Chromium WebGL2 software-driver readback parity (64×64, 100 steps, max abs 6.30e-9; normalized RMS 8.34e-8).
- [ ] Hardware performance and more representative wet-mask/bathymetry/friction stencils before considering a live GPU backend. Non-linear/dispersive water physics is a separately scoped scientific expansion.

The v20.3 release passed the full numerical workflow [48968160439](https://github.com/FYI88/WAVEGUIDE/actions/runs/48968160439) and real desktop/mobile software-WebGL browser workflow above on commit `b2721c1b75a4b3571086058a2c7462bdf6fbf70e`. See VALIDATION.md for exact evidence and remaining boundaries.

## Autonomous handoff rules
Work within FYI88/WAVEGUIDE; preserve the latest remote commits, don't force-push, keep `index.html` regenerated from source and verify tests. Commit meaningful, tested increments; use a branch/PR when the default branch is protected. Report exactly what is done, what is unverified, numerical limitations and any blockers that actually require user input. Do not expand into unrelated projects. If the next step is blocked on permission, user input, or an unavailable browser, continue another safe unchecked item. Stop once the backlog is done or remaining work requires decisions/access; no fabricated test or physics claims.
