# WAVEG development roadmap

## Validated release increments
- [x] Import source, embedded renderer, repeatable build and user emblem to the repository.
- [x] v16.2 optional Glass/Docked layout, foldable controls and compact instrumentation.
- [x] v17 conductive-wall analytical catalogue and physical dielectric insert materials.
- [x] v17 reflection explorer with clearly marked measured versus illustrative data.
- [x] v17 water lab: uniform reference, configurable width/depth/friction/source, optional flume, field layers, slices, probe traces, snapshots, single step and cosmetic foam toggle.
- [x] v17.1 linked comparison dashboard: matched L/λ/profile in supported configurations, normalized centerline plots, independent solvers and source-cycle controls.

- [x] v18 EM analytical broadband matching ranker with variable length/profile grid, curve and ranking CSV, candidate application and three analytical-only prototypes.

## Next safe increments (continue in order)
- [ ] v18.1 numerical validation of selected broadband candidates; water-only design sweep.
- [ ] Quantitative water grid/time-step refinement; validate port spacing, near-field influence, damping and energy closure. Add integrated pulse energy with arrival windows and unmeasurable/invalid-state handling.
- [ ] Finite-conductivity wall physics (derive and validate a lossy boundary or modal approximation including energy accounting) and uniform whole-guide dielectric fill (cutoff, source, port decomposition and energy all must change together). Do not substitute an unphysical damping trick or mislabel analytical estimates as numerical results.
- [ ] Desktop/mobile real WebGL inspection, visual polish, accessibility and performance measurement. Fix any regressions found before claiming visual completion.
- [ ] Evaluate optional GPU acceleration only after validated CPU reference and equivalence tests; non-linear/dispersive water physics is a separately scoped scientific expansion.

## Autonomous handoff rules
Work within FYI88/WAVEGUIDE; preserve the latest remote commits, don't force-push, keep `index.html` regenerated from source and verify tests. Commit meaningful, tested increments; use a branch/PR when the default branch is protected. Report exactly what is done, what is unverified, numerical limitations and any blockers that actually require user input. Do not expand into unrelated projects. If the next step is blocked on permission, user input, or an unavailable browser, continue another safe unchecked item. Stop once the backlog is done or remaining work requires decisions/access; no fabricated test or physics claims.
