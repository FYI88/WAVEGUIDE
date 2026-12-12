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
- [ ] Full live water solver convergence: refine the actual live grid/time step with matched physical geometry and absorbing boundaries; validate modal diagnostics beyond zero-friction abrupt uniform ports.
- [x] v19.1 whole-guide uniform lossless dielectric rectangular taper: independent numerical sweep mapped to the equivalent air problem, 61/61 usable samples in the PTFE-scaled benchmark; live air-port solver unchanged.
- [ ] Lossy wall FDTD boundary across a taper. Modal loss is implemented separately; do not substitute an unphysical damping trick.
- [ ] Desktop/mobile real WebGL inspection, visual polish, accessibility and performance measurement. Fix any regressions found before claiming visual completion.
- [ ] Evaluate optional GPU acceleration only after validated CPU reference and equivalence tests; non-linear/dispersive water physics is a separately scoped scientific expansion.

## Autonomous handoff rules
Work within FYI88/WAVEGUIDE; preserve the latest remote commits, don't force-push, keep `index.html` regenerated from source and verify tests. Commit meaningful, tested increments; use a branch/PR when the default branch is protected. Report exactly what is done, what is unverified, numerical limitations and any blockers that actually require user input. Do not expand into unrelated projects. If the next step is blocked on permission, user input, or an unavailable browser, continue another safe unchecked item. Stop once the backlog is done or remaining work requires decisions/access; no fabricated test or physics claims.
