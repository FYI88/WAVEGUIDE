# Validation record — v18 initial import (2026-12-12)

## Reproduced checks

- 12 inline scripts parsed by Node; 183 unique literal HTML IDs; no remote script tags.
- Fast legacy regression passed: Glass/Docked, compact telemetry, field rendering branches, probes, five EM profiles, analytic matching, sweep cancellation, setup round-trip, rectangular and circular CPU simulations, GLB handling. Renderer is mocked; this is NOT a browser screenshot or GPU validation.
- New integration regression (`V17_ONLY=1`): conductor loss ordering/PEC, PTFE and FR-4 inserts mutate live εr/σ, air clears slab; linked comparison matching and reset/step; water three-scenario numerical run and all heatmap selectors; foam/flume control and pulse validity; settled EM provider.
- Broadband optimizer unit/integration check: 176 candidate rows/8 families with additional prototypes enabled; finite results; unchanged live geometry; original theory agreement to 1e-8; export row counts and UI interaction. Full independent numerical sweep across candidate pairs is still pending.

## Water reference runs

3200 steps, CW, T=60 normalized, Δt=0.5, friction=0, source amplitude=.04, abrupt, widths 36→72 cells, shelf depth .3. Values from the independent port balance monitor (not a proof of convergence):

| Scenario | Ideal abrupt R | Numerical R | Numerical T | Signed storage | Closure residual |
|---|---:|---:|---:|---:|---:|
| Straight | 0.00% | 1.67% | 98.24% | 0.62% | −0.53% |
| Width expansion | 11.11% | 1.67% | 98.42% | 0.34% | −0.44% |
| Depth shelf | 8.54% | 7.50% | 92.22% | 0.89% | −0.61% |

The width case differs substantially from the ideal one-dimensional long-wave prediction. Possible causes include finite-width/transverse modes, lead geometry and port decomposition; do not infer an explanation without additional tests. The small residual does not establish that the scattering coefficients are accurate. Next validation should sweep width/wavelength and port position, compare with a 1D reference, refine the spatial and temporal grid, then revise readiness/validity flags as warranted.

## Blocked / unfinished

- Actual WebGL desktop/mobile rendering and performance (no accessible Chromium in current environment).
- Full broadband numerical sweep for selected optimizer designs, water-only sweep, finite-conductivity numerical boundary, whole-guide dielectric filling and pulse energy integration.
