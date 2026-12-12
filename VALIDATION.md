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

## v19 verification (2026-12-12)

- The independent 1D reference recovered abrupt width R=11.1178% vs 11.1111% ideal; depth R=8.4447% vs 8.5393%. In the separate 2D bank-resolved reference, abrupt width R=1.5097% at dx=2 vs 1.5049% at dx=1. Port offset 12 gives 1.7144% vs a substantially different value at offset 30. The width result is sensitive to mode content and port position; do not assert one-dimensional equivalence or convergence of the live solver.
- Live water integrated pulses (abrupt, T=60, amplitude .04, friction .002): straight R=.746%, T=90.191%, A=9.070%, residual −.0107%; shelf R=7.555%, T=81.794%, A=10.664%, residual −.0127%; dry beach R=87.924%, T=0, A=12.084%, residual −.0145%. Width case withheld because backward output energy exceeds 5% of incident energy, even though residual is −.0117%.
- Actual isolated 8000-step FDTD broadband sweep: cosine, length 150 cells (=85.725 mm), ratio 1.525, design 7.8 GHz, sampled 7–8.2 GHz. All 61 usable under screening; worst S11 −21.6866 dB at 7 GHz vs analytical −21.6918 dB; mean absolute difference .8775 dB. Changed live preset mid-sweep, verified frozen candidate and live configuration remained independent. This is a sampled single-mode result, not global optimizer or convergence proof.
- Separate modal wall experiment tests: at 8 GHz, a=22.86 mm, b=10.16 mm, L=10 m, load Γ=.5, PEC R=.25/T=.75/A=0; copper R=.12667/T=.53386/A=.33947; representative stainless R=.00314/T=.08410/A=.91275. Each closes to floating-point precision. Smooth thick nonmagnetic wall perturbation only.
- Homogeneous lossless modal cutoff, propagation, group velocity derivative, and discrete-grid dispersion verification passed.
- Render diagnostics and motion/quality control tested via DOM mock. Real browser/GPU verification remains unavailable.
- Prior v18 CI run succeeded. v19 test suite includes an actual frozen numerical sweep.

## Live-water CW modal audit (2026-12-12)

Executed the exact generated v19 wet-mask builder and live step function with rendering arrays stubbed. Four zero-friction abrupt cases; 3600 warm-up steps followed by eight full source periods. The temporal harmonic is projected onto orthonormal transverse Neumann cosine modes; axial wavenumbers follow the discrete staggered-grid dispersion, with face averaging and half-step timing accounted for. Only propagating modes enter the power sums. R is local backward/forward power (not necessarily isolated junction reflection); downstream higher-mode fraction is forward higher-mode power divided by total forward power. These are fixed-grid checks, not full mesh convergence or GPU validation.

| Case | Period | Input R at x=70/85/100 | Output higher-mode fraction at x=132/150/175 |
|---|---:|---|---|
| straight | 60 | 1.734% / 1.734% / 1.734% | 0.000% / 0.000% / 0.000% |
| width | 60 | 1.757% / 1.764% / 1.760% | 56.923% / 56.957% / 56.908% |
| width | 120 | 23.049% / 23.055% / 23.054% | 0.000% / 0.000% / 0.000% |
| shelf | 60 | 7.360% / 7.360% / 7.360% | 0.000% / 0.000% / 0.000% |

Straight-case reflection below 3% and negligible higher-mode power, finite modal sums, width expansion higher-mode power above 1% at period 60, and no propagating higher-mode power at period 120 passed. Finite-domain echoes, evanescent fields near the junction, and temporal settling can still affect results. The live R/T display is unchanged; full live-grid refinement remains open. Reproduce: `node work/live-water-modal-test.cjs`.

## v19.1 independent filled-guide numerical sweep

- Nonmagnetic uniform nondispersive fill obeys Maxwell scaling: physical frequency is equivalent air frequency divided by √εr; time is multiplied by √εr; for the same electric field H is multiplied by √εr. The normalized power ratios are invariant. The private FDTD run freezes the geometry, clears finite inserts and irises, and uses the same validated port screening. The live air-port model remains unchanged.
- Test: cosine taper, length 150 cells, ratio 1.525, εr=2.1, physical design frequency 7.8/√2.1 GHz and 61 physical samples over [7, 8.2]/√2.1 GHz. Physical input cutoff 4.414605439 GHz (discrete model). Two independent 8000-step sweeps: all 61 samples usable, maximum R power difference versus the equivalent air problem 9.5409791e-17. This confirms the scaling and frozen solver plumbing, not independent Maxwell mesh convergence or finite-conductivity validation.
- Adaptive render resolution restores the original renderer pixel ratio when switching back to workspace-default mode, including after a lab switch.

## v20 matched-geometry live-water refinement audit

14 zero-friction CW runs, period 60, upstream ports x=70/85/100, downstream x=132/150/175 (abrupt) or 220/235/250 (cosine L=80). Physical grid/source strip/sponge extent held fixed; sponge damping and source increment time-scaled; 1800 normalized units warm-up + 480 sample duration. Refined extraction modifies the live wet-mask and staggered update only for scale and timestep; visual arrays stubbed. Upstream R ranges across three ports, downstream higher-mode fractions are forward-power fractions. Values in percent.

| Configuration | dx, dt | R at upstream ports | Downstream higher-mode forward fraction |
|---|---|---:|---:|
| Straight | 1, .5 | 1.7338 | negligible |
| Straight | 1, .25 | 1.7841 | negligible |
| Straight | .5, .25 | 1.5127 | negligible |
| Abrupt width | 1, .5 | 1.7572–1.7642 | 56.91–56.96 |
| Abrupt width | 1, .25 | 1.8129–1.8203 | 56.88–56.93 |
| Abrupt width | .5, .25 | 1.6490–1.6555 | 56.10–56.16 |
| Abrupt width | .5, .125 | 1.6726–1.6793 | 56.09–56.14 |
| Abrupt shelf | 1, .5 | 7.3599 | negligible |
| Abrupt shelf | 1, .25 | 7.3542 | negligible |
| Abrupt shelf | .5, .25 | 7.4855 | negligible |
| Cosine width | 1, .5 | 1.2557–1.2565 | 2.984–2.986 |
| Cosine width | .5, .25 | .9963–.9971 | 2.796–2.799 |
| Cosine shelf | 1, .5 | .05818 | negligible |
| Cosine shelf | .5, .25 | .04724 | negligible |

All finite-flux and control assertions passed. The width expansion excites substantial higher-order forward power, unlike the cosine taper at this particular period/geometry. R is local backward/forward power, not isolated junction reflection. Straight-guide R is nonzero because of finite-domain measurement/echo effects; compare trends, not universal taper superiority. One spatial doubling and zero friction do not establish full convergence. Reproduce: `node work/live-water-refinement-test.cjs`.

## v20 conductor taper and GPU feasibility

- Physically motivated *reduced* rectangular TE10 taper model: standard smooth-wall weak-loss attenuation, PEC real modal impedance and propagation phase, ideal lossless reciprocal scalar junctions. Distributed attenuation is applied with complex propagation, independently summing forward and backward power losses per section. This is not FDTD or a full local electromagnetic heat-field solution. Omitted: reactive conductor phase correction, junction/edge losses, evanescent and higher-mode coupling, roughness. Screens near cutoff, skin depth and weak-loss limits; flags higher-mode bands.
- Unit tests passed: uniform-guide analytic R/T/A for five terminations, all seven model profiles with PEC/copper/stainless and four loads, abrupt power formula, independent lossless single-layer closed-form interference, cutoff rejection, section-count refinement and sampled-grid section override. UI test froze live physics while selecting copper/PEC and verified unsupported dielectric insert readiness. For the default text cosine taper with copper: R=0.1940515%, T=99.7047341%, A=0.1012144%; PEC R=0.1941611%, T=99.8058389%, A=0; residual 3.10e-15 (within the reduced cascade).
- Isolated GPU evaluator: CPU seed and 100 periodic flat-bottom stencil steps preserve total elevation within 1e-4; comparator rejects wrong values and NaNs. WebGL2 RGBA32F ping-pong implementation requires EXT_color_buffer_float; compares 100-step readback to CPU within max absolute 2e-5 and normalized RMS 1e-4. No live state changed; actual GPU/GL execution not yet confirmed locally. Real Chromium software-WebGL workflow added; not hardware acceleration or visual verification yet.
- Local FAST DOM/CPU regression and v20 UI integration test passed, all inline scripts parsed. Local Chromium binary missing and browser downloads returned HTTP errors. CI will attempt independent genuine Chromium tests on desktop and touch/mobile viewports, capturing real draw counts, context details, observed frame intervals and screenshots; no claim yet on the outcome.

### Additional third-resolution water runs
Optional `WATER_REFINE_THIRD=only node work/live-water-refinement-test.cjs` ran both width transitions at dx=1/3 and dt=1/6, 13,680 steps each (96.572 seconds total locally). Abrupt R=1.6180–1.6244%, T=98.0058–98.3926%, higher forward fraction=55.8498–55.9046%. Cosine R=1.0367–1.0375%, T=98.9473–98.9536%, higher forward fraction=2.7885–2.7921%. T here is downstream net flux divided by upstream forward power at x=85. Nonmonotonic cosine R prevents claiming asymptotic convergence.

### Browser CI setup retry
Initial run 48967157555 stopped at dependency installation: `ubuntu-latest` resolved to Ubuntu 26.04, unsupported by Playwright 1.51.1. Pin Ubuntu 24.04, use the runner's preinstalled genuine Chrome when available, otherwise install the pinned Chromium build/dependencies. The application had not been launched; no WebGL result was produced by the failed setup.

### Exact live damped CW amplitude audit
Executed the generated wet-mask and staggered update for seven cases with uniform ports outside the sponge. For temporal phase θ=ω Δt and q=1−Δt·drag, D=exp(iθ/2)−q exp(−iθ/2). Discrete modal axial dispersion uses sin²(kx/2)=sin(θ/2)D/(2i q h Δt²)−sin²(πm/(2W)); modal velocity admittance is 2i q Δt sin(kx/2)/D. DCT transverse mode projection and staggered time/face corrections separate complex directional amplitudes. Verified measured transfer ratios versus the attenuating discrete root, with 0.5% relative complex-error tolerance.
- Straight, friction 0/.002/.01: forward amplitude per cell 1 / .9989987649 / .9949942781. x70→235 measured amplitudes 1 / .847650776 / .436914278 versus predicted 1 / .847650779 / .436914279. Worst forward error 3.62e-8; backward 9.34e-7 (finite sponge echo separated).
- Abrupt width, friction .002: x132→250 measured/predicted forward amplitude ratio mode 0 .888491/.888514; mode 2 .807895/.807895. Friction .01: mode 0 .553132/.553132; mode 2 .348009/.348009. Significant mode-2 to fundamental directional amplitude ratios at x132 1.59129 and 1.51464 (not a power share). Worst complex error 2.88e-5.
- Abrupt shelf, friction .002/.01: fundamental measured ratio .805327/.338028, agrees with prediction; worst error 2.41e-7. Antisymmetric modes negligible for centered symmetric excitation.
- All seven cases passed. These are uniform-port modal amplitude propagation tests, not proof of scattering convergence or lossy directional power partition: complex admittance permits interference terms in net flux. Live measurements/physics unchanged. Reproduce: `node work/live-water-damped-test.cjs`.

## v20.1 browser-discovered fixes
Real Chromium run 48967243647, Chrome 158.0.8127.88 on Ubuntu 24.04, ANGLE SwiftShader WebGL 2.0, desktop 1440×900: observed advancing draw calls for EM in Glass/Docked and water in Glass, compact telemetry and lab switches. Isolated 64×64 periodic stencil, 100 steps: max absolute difference 6.30e-9, relative RMS 8.34e-8 versus CPU (both pass thresholds). Software WebGL, not physical GPU speed. Observed EM frame intervals 290–723 ms and water 126.64 ms in this headless run, not hardware benchmarks. Workflow failed at diagnostics close click; mobile was not reached. Downloaded and inspected six genuine desktop screenshots.
- Docked screenshot exposed a legacy global canvas rule fixing instrument charts to the entire viewport. Scoped full-viewport canvas rules to the three scene canvases; charts use ordinary layout, preserving their aspect ratio. Applies to the water field explorer as well.
- Screenshot and timeout revealed diagnostics heading overlapped metric cards and close button inherited pointer-events:none from the original global header. Reset header position, padding and pointer events within diagnostics. Browser smoke now checks chart bounds/position, header layout, actual close interaction and water chart containment.
- Retry required to verify fixes and mobile. No hardware/GPU backend performance or visual completion claim.
- Full numerical GitHub Actions verification passed on v20 (run 48967157522) and the third-resolution/runner-fix increment (run 48967243691), including deterministic HTML, CPU/DOM integrations, 14-case refinement, modal/unit checks and both actual frozen FDTD sweeps.

## v20.2 water controls and boundary audit
- Browser screenshot showed the initial water scenario dropdown on Uniform while the live width transition was selected. Marked Width selected by default; real-browser test checks UI against live P.sc. The reference sweep used UI key `lin` while the reference accepted `linear`; introduced a read-only explicit adapter. Actual independent linear-run check: R=.0014872563, T=.9917828624, residual=.0024330522. Unit and DOM integration checks pass. Clarified that the reference is CW-only while live pulse budgets are separate.
- Test-only exact live water core, original right sponge length 32 vs 96 cells; fixed right sponge start x=268, source, junction, all ports, dt=.5 and dx=1; extend NX 300→364. Periods 60/120, warm-up 2400 normalized units plus eight periods. Left sponge unchanged, zero friction. Eight configurations completed. Straight R (fraction) at T60 .0173392→.0000026, T120 .0164323→.0000004, negligible higher modes. Abrupt width T60 upstream R .0183059–.0183395→.0286722–.0287207, output higher forward fraction .5677704–.5680409→.6206620–.6209435. At T120 R .2304740–.2305118→.1434359–.1434756, negligible higher forward fraction. The reduction in uniform-guide return does not imply a monotonic improvement of every scattering metric: width-transition modal/echo interference remains important. No live boundary alteration or convergence claim. Reproduce: `node work/live-water-sponge-test.cjs`.

## v20.3 mobile navigation correction
Run 48967637832 successfully completed the full genuine desktop browser smoke (2358 observed EM and 1610 water draw calls; chart containment, diagnostics close, water explorer and compact telemetry all passed; zero collected console/page/request errors; no live context loss). WebGL2 isolated stencil again matched CPU (max absolute 6.30e-9; relative RMS 8.34e-8). Reviewed actual screenshots: fixed docked instrument rail and diagnostics header were visually contained. At 390×844 emulated touch viewport real WebGL2 EM rendered (five sampled frame intervals, mean 96.66 ms in software driver) but attempt to tap Docked failed because the old end-aligned overflowing flex toolbar clipped the leading controls outside the scrollable viewport. Inspected mobile screenshots. v20.3 sets flex-start alignment for the scrollable toolbar and wraps reflection-zone text at small widths. Browser test now starts with mobile and asserts leading button is in bounds before actual taps. No claim yet of completed mobile validation.

- First v20.3 browser retry (48968039543) confirmed corrected mobile toolbar geometry (visible first button x=13–122.48 inside toolbar x=8–382, scrollWidth 962 vs clientWidth 372) but test stopped before taps because Chrome 158 serialized flex-start as `flow-start`. Accept equivalent logical computed alignment while retaining the actual geometry and touch interaction assertions.

## v20.3 final verification (2026-12-12)

Both numerical [run 48968160439](https://github.com/FYI88/WAVEGUIDE/actions/runs/48968160439) and real browser [run 48968160429](https://github.com/FYI88/WAVEGUIDE/actions/runs/48968160429) completed successfully on commit `b2721c1b75a4b3571086058a2c7462bdf6fbf70e` (the last change accepts Chrome's equivalent computed flex alignment, preserving the geometry and interaction checks). Generated standalone index.html: 1,177,726 bytes; SHA-256 `359b9b0425ccb4928b6f8e0a031542cf38cab8bb95fc3a1be2c5bbe602810d4d`.

- Numerical workflow checks deterministic generated HTML, CPU/DOM integration, optimizer/filled FDTD sweeps, reference-water tests, pulse budgets, live amplitude/port/refinement and absorber tests, conductor taper modal model and isolated CPU stencil; see individual scientific scope limits above.
- Browser: Chrome 158.0.8127.88, Ubuntu 24.04, ANGLE SwiftShader WebGL2 software renderer. Desktop 1440×900 and emulated touch-mobile 390×844 passed real draw checks (desktop EM 2360/water 1564; mobile EM 2898/water 1932 observed draws), Glass/Docked switches, compact instruments, lab switches, scenario synchronization, contained charts and water field explorer, diagnostics interaction and close, and isolated GPU parity. No collected page/console/request errors or live context loss.
- Actual WebGL2 RGBA32F readback after 100 periodic flat-bottom 64×64 stencil steps agreed with CPU: max absolute error 6.30e-9, normalized relative RMS 8.34e-8 on both viewports. Observed CPU times 10.8 ms (mobile) and 9.7 ms (desktop); GL submission plus finish 0.2/0.3 ms; readback 39.5/39.9 ms. These are isolated software-driver timings, not a live GPU solver benchmark or evidence of hardware acceleration.
- Observed mean render intervals in five-frame samples during scripted transitions: mobile EM 143.32/240/109.98 ms, water 123.36 ms; desktop EM 549.98/356.66/529.98 ms, water 169.98 ms. These describe only this headless software environment, not actual-device FPS.
- Downloaded and visually reviewed all 12 [screenshots](https://github.com/FYI88/WAVEGUIDE/actions/runs/48968160429/artifacts/16614088249): Glass EM, Docked EM, compact Glass EM, Glass water, water field explorer and GPU evaluator on each viewport. Compared against previous failing runs: charts stay inside panels, compact instrument readouts remain visible, leading mobile controls are now accessible with toolbar horizontal scrolling, and diagnostics controls work. Actual physical mobile hardware, broader accessibility, hardware performance and scene scientific visual accuracy remain outside this smoke test.
- Release boundaries: no claim of full live-water convergence or lossy directional power partition; no low-confidence production absorber modification; no finite-conductivity live FDTD boundary; no live GPU solver. These need independent derivation and tests rather than arbitrary damping or unvalidated performance claims.
