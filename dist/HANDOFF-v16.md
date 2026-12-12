# Wave Lab v16 — Engineering Workbench
**Release:** 12 December 2026  
**Entry point:** `wave-lab-v16.html` (open directly in a modern desktop browser with WebGL enabled).  
**Base:** `Waveguide & Water Wave Lab.html` (latest supplied version; v15 was retained as a rollback reference). No original file was overwritten.

## 1. Release intent
The project remains a reduced-dimensional virtual wave laboratory focused on minimizing reflection between differently sized guides, not a replacement for the separate full WebGPU project described in the earlier handoff. v16 keeps the existing electromagnetic, water and analytical modes labs, PBR materials, dielectric/slab and iris tools, dashboard, loupe, field render modes, presets and theory. It introduces a more scalable engineering workflow and stronger experiment reproducibility.

## 2. What is new

### Engineering workspace
- Left rail: original simulation parameters, scenarios, views, rendering mode, transition, excitation, material, obstacles, analysis and execution.
- Central viewport: independent camera projection and scissor rendering, responsive sizing, orbit/zoom, live field legend.
- Right rail: original energy balance plus new visualization, inspection, matching, setup and CAD tools. Both rails can be hidden; **Focus** expands the viewport. Mobile uses a parameter sheet and instruments overlay.
- Original dashboard and S-parameter/Compare panels remain accessible. The 3D loupe and its 2D plot use separate non-overlapping areas in the instruments rail.

### Visual and field explorer
- Field-only, low-resolution screen-space glow (toggleable), balanced/high-DPI/performance pixel ratio selection, grid toggle.
- Axial clipping plane with reversible direction, and physical-height-proportional view.
- Signed E-field, H-field magnitude and instantaneous Poynting vector arrows on the reduced simulation plane. Blue/orange represent signed Ez; magenta/green distinguish negative/positive axial power flow; purple H vectors.
- Cross-section plane and independently rendered heat map: electric field, magnetic magnitude, axial power and field-energy density. Input/transition/output presets, axial position slider, click-to-pick station, local peaks and signed net flux.
- Optical scale and clipping do **not** change the solver mask. The rectangular cross section is a height-extruded H-plane model; the circular one is reconstructed from the axisymmetric TM01 solver. The sample values are normalized units, not V/m, A/m or W. Field vectors are approximate Yee-centred instantaneous values, not time-averaged complex phasors.

### CAD reference
- Embedded glTF 2.0 binary (.glb) import using the Three.js r128-compatible GLTFLoader, entirely local.
- Auto-fit, rotation, scale, axial translation, reference-only view or overlay, and removal. Rejects invalid files, external dependencies, required compressed-mesh decoders and files above 50 MB.
- CAD geometry is a **visual reference only**, not the FDTD domain. A material texture image importer remains available from v15.
- Three.js and GLTFLoader and the original textures are bundled into the HTML. No CDN script requests or external web fonts are required. The included Three.js code is MIT-licensed.

### Matching and experiment workflow
- **Matching assistant**: choose a frequency band and maximum physical taper length; test the existing five profiles and candidate taper lengths (5-cell increments, including endpoints), rank the best length per profile by the worst predicted reflected power across 31 frequency samples. Apply a candidate, then run FDTD S-parameters for validation.
- Rectangular TE10 single-mode, taper-only approximation; it rejects below-cutoff/near-cutoff bands and active slab/iris. Warns when higher modes may propagate. The quarter-wave candidate uses its actual fixed design length. This is not a Klopfenstein or general spline optimizer.
- Save/load validated JSON experiment settings (geometry, excitation, visualization, material preset and inspector state). Imported custom images/CAD and simulation history are not embedded.
- Capture a cropped PNG of the central 3D viewport for reports. Capture and file-picker operations still need real-browser validation.

### Reliability improvements
- All five profiles now appear consistently in Compare and its dashboard. v15 added a fifth simulation without updating the four-profile rendering arrays; this could break comparison and quarter-wave dashboard selection.
- The EM loop now idles in both Water and Modes tabs.
- S-parameter sweep runs on private buffers with a frozen geometry/physics snapshot, does not remask live buffers, preserves dielectric damping, uses time-budgeted asynchronous batches, supports cancellation, and exports the exact experiment metadata with CSV.
- Sweep checks near-cutoff/weak incident bins and output-port placement, omits invalid numerical entries, and distinguishes missing/excess **modal** power from proven energy closure. Sweep visualization uses the frozen experiment rather than whatever model the user has selected since.
- The quarter-wave theory now evaluates a **fixed** geometry at every swept frequency, rather than silently recomputing its physical length at each frequency.
- Circular radial electric update now applies local damping in lossy dielectric cells; circular live sponge is kept separate from the rectangular sponge.
- Reset clears plotted fields immediately; frequency changes refresh damping masks, analytical curves and labels. Slab placement follows each compared profile.
- Energy balance keeps the signed stored-energy value and exposes closure deviations rather than normalizing missing power to a deceptively perfect 100%. Large residuals get a check-closure warning.
- Ratio slider accepts the actual 1.525 WR-90 → WR-137 starting ratio.

## 3. Suggested first run
1. Open `wave-lab-v16.html` in Chrome or Edge. The original scenario should appear in the central viewport without Internet access.
2. Set Scenario to the abrupt step, then compare to the raised-cosine taper. Enable **Compare all** for the five field maps, rays, theory curves and scorecard.
3. In Instruments, enable **E vectors**, **H vectors**, or **E × H**. Enable **Cross-section plane** and click Input, Transition or Output. Select a quantity or use Pick in 3D and click on the horizontal plane.
4. Try Axial cutaway and True height. Toggle Focus for presentations; open the loupe and its ≈ 2D graph to inspect the forward and backward component.
5. In Matching assistant, use the 7–8.2 GHz band and a max length of 85.7 mm; apply the best candidate. Run the S-parameter sweep and export CSV.
6. Save a setup JSON, load it again, and capture the scene. Import an embedded waveguide GLB only if desired; use it as a separate visual model.

## 4. Validation performed
The local Chromium launcher existed but its browser binary was absent; download of the test browser was blocked. The separate cloud browser security policy disallowed opening a local file. As a result **no real WebGL pixel-level inspection was possible**. Do not interpret the following checks as screenshot approval or full GPU validation.

A Node harness used the actual CPU simulation code, actual Three.js r128 scene geometry and GLTFLoader, a DOM implementation and native Canvas 2D context, with WebGLRenderer replaced by a no-op scene/matrix renderer. This exercised JavaScript, geometry creation and control logic, but not GPU shaders, lighting, visual clipping, browser file downloads or actual responsive rendering.

| Check | Outcome |
|---|---|
| All 11 script blocks parsed by Node | Pass |
| Literal HTML IDs and external resource check | 174 unique IDs; no external script, stylesheet or media elements |
| Initialization: all three lab scripts | Pass |
| Eight EM presets: textbook, abrupt, reverse, quarter-wave, slab quarter/half-wave, absorber, iris | Finite FDTD fields; pass |
| All six original EM rendering branches, three vector overlays, slice plot, cut/height callbacks | Pass in harness |
| Five-profile Compare, analytical charts and all three dashboard providers | Pass |
| Inactive lab guard on Water and Modes | Pass; EM tick unchanged |
| Matching assistant rank and unchanged live config | Pass |
| Full 8000-step lossy-slab sweep while switching live profile/frequency | Pass: 61 finite S11 samples; original snapshot preserved |
| Sweep cancellation | Pass |
| JSON setup round-trip, invalid settings rejected before mutation | Pass |
| Circular TM01 600 steps and cross-section sample | Finite; pass |
| Invalid GLB rejection and valid embedded triangle GLB import, render branch and removal | Pass |
| Originals' SHA-256 checks | Unchanged |

### Numerical spot-check (not convergence validation)
WR-90 to approximately WR-137, default 7.8 GHz, ratio 1.525, continuous excitation, no slab/iris; 3,800 CPU FDTD steps per case. The reflected-power reading below is the Poynting/decomposition energy monitor, not the analytical prediction or SWR meter.

| Model | R (measured) | T (measured) | S (stored-rate estimate) | Signed balance gap |
|---|---:|---:|---:|---:|
| Abrupt step | 3.14% | 93.97% | 6.70% | −3.81% |
| Raised cosine, 90 cells (~51.4 mm) | 0.231% | 96.24% | 8.46% | −4.93% |

The comparison indicates lower reflected power for the taper in this run. The several-percent closure residual and nonzero transient storage mean these are **preliminary numerical readings**, not a proof of absolute transmission or engineering-grade accuracy.

Example analytical matching result, 7–8.2 GHz, maximum 150 cells (~85.7 mm), default geometry and design frequency:

| Best candidate per profile | Length | Predicted worst-band S11 |
|---|---:|---:|
| Raised cosine | 85.7 mm | −21.69 dB |
| Exponential | 85.7 mm | −20.76 dB |
| Linear | 85.7 mm | −19.54 dB |
| Quarter-wave | 13.12 mm | −14.28 dB |
| Abrupt | 0 | −9.88 dB |

These are theoretical sampled rankings only, not broadband FDTD measurements.

## 5. Remaining limitations and recommended development
- First priority: test in the user's actual GPU browser at 1440×900, laptop and mobile widths. Inspect all panels, field glow, material appearance, clipping, loupe scissor, downloads, setup file selection and a real textured GLB. Improve individual visual issues from screenshots.
- Selective glow is a practical screen-space halo of field primitives, not a physically calibrated optical effect; it may leak at some open-metal edges. It is bypassed for the closed lid and reference-only mode.
- Reduced H-plane / axisymmetric FDTD remains unchanged in dimensionality. Circular TE11 and general 3D nonaxisymmetric modes require a different solver; circular live T is explicitly inferred as 1−R, not independent modal flux.
- Add complex modal port projection, rigorous port placement, time-stagger corrections, dynamic confidence gates and grid convergence. Audit loss factors and pulse energy integration. Establish validated CPML and compare against analytical and independent numerical reference cases.
- Add Klopfenstein impedance taper and multi-section/spline optimization after checking manufacturing constraints and modal validity. Use analytical shortlist + FDTD validation, not the simple cascade alone.
- Add dedicated Water field inspector and synchronized EM/water analogy rather than implying physical equivalence.
- Consider WebGPU/worker compute and module boundaries after a real-browser baseline. Retain a single-file release build for classroom sharing.

## 6. Developer continuation
Use the optional source kit. It keeps the original latest HTML under `source/`, the pinned rendering libraries in `vendor/`, and readable v16 additions under `work/`. `work/patch.py` deterministically creates the standalone release. The Node harness and extraction script are included for regression checks. This is an incremental build system, not a completed full architectural modularization.
