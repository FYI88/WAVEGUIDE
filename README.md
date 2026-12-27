<p align="center">
  <a href="https://waveg.vercel.app"><img src="assets/logo.webp" alt="WaveG" width="116"></a>
</p>

<h1 align="center">WaveG</h1>

<p align="center">Interactive waveguide &amp; wave propagation laboratory</p>
<p align="center"><strong>ENSA Tanger · GSR1 · 2026</strong><br>Réalisé par <strong>CHETAINE YOUNES</strong></p>

<p align="center">
  <a href="https://waveg.vercel.app"><img alt="Launch WaveG" src="https://img.shields.io/badge/Live%20demo-WaveG-e6b968?style=flat-square"></a>
  <a href="dist/WaveG-v23.5-Studio.html"><img alt="Version 23.5" src="https://img.shields.io/badge/version-23.5-171613?style=flat-square"></a>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/badge/license-MIT-475569?style=flat-square"></a>
  <img alt="Three.js r128" src="https://img.shields.io/badge/Three.js-r128-171613?style=flat-square&amp;logo=threedotjs">
  <a href="work/verify-studio.cjs"><img alt="54 numerical checkpoints" src="https://img.shields.io/badge/solver-54%20checkpoints-2f7666?style=flat-square"></a>
  <img alt="Offline standalone HTML" src="https://img.shields.io/badge/Offline-standalone%20HTML-2f7666?style=flat-square">
</p>

<p align="center">
  <a href="https://waveg.vercel.app"><img src="assets/waveg-studio.jpg" width="620" alt="WaveG Studio showing an analytical TE10 waveguide mode at 9 GHz"></a>
</p>
<p align="center"><sub>Desktop Studio v23.4 · TE₁₀ mode at 9 GHz · actual app capture (Canvas fallback).</sub></p>

## What is WaveG?

WaveG is a small interactive virtual laboratory for studying wave propagation, reflection and transmission. It runs in a browser with no server or installation.

| Laboratory | What you can explore |
| --- | --- |
| EM | Electromagnetic waves in a guide, tapers, reflected and transmitted power |
| Water | Shallow-water waves, depth and width changes, damping |
| Modes | Guided electromagnetic modes, cutoff frequency and dispersion |

## Get started

1. **Online:** [Open WaveG](https://waveg.vercel.app).
2. **Offline:** download [WaveG-v23.5-Studio.html](dist/WaveG-v23.5-Studio.html) and open it in a modern browser. The submission ZIP also includes a direct launcher named `WaveG.html`.
3. Pick a lab, open **Controls** to change the experiment and press **Play/Pause** to observe the field.

Drag to orbit, zoom with the mouse wheel or pinch and use **Inspect** for measurements. The reflection/transmission ring opens the energy breakdown, and the graph icon opens the history charts. **Guide** walks you through the labs. Phones start in Studio; laptops start in Dashboard. Switch layouts using the button next to Guide.

## Mobile playback

Phones start with **Smooth CW preview** for supported rectangular TE₁₀ continuous-wave experiments. The GPU animates an analytical forward-wave illustration immediately, then fits a harmonic playback to numerical snapshots. The exact 440 × 96 FDTD solver continues independently in a worker. The preview is labeled visual only; reflection/transmission values and charts still use the numerical solution. Pulse, below-cutoff, circular, dielectric, iris and inspection modes use exact snapshots. Disable the preview in **More** at any time.

The FPS badge counts changing visual frames rather than animation callbacks. **More → Performance** separates completed draw submissions, changing visual frames and fresh numerical states displayed. These are software measurements, not physical screen presentation measurements. The native screen pixel ratio, antialiasing and numerical grid remain unchanged.

<p align="center"><img src="assets/waveg-mobile.jpg" width="240" alt="WaveG phone layout showing an animated field preview"></p>

## Source code

| Path | Purpose |
| --- | --- |
| `dist/WaveG-v23.5-Studio.html` | Current app (HTML, CSS, JavaScript, embedded solver and renderer) |
| `dist/WaveG-v22.4-Native-Quality.html` | Reference solver for numerical regression |
| `work/mobile-playback-patch.py`, `work/mobile-cw-preview.js` | Reproducible v23.5 playback and scheduling changes |
| `source/`, `work/`, `vendor/` | Original source, legacy build patches, tests and bundled libraries |
| `index.html` | Earlier reproducible build, retained for legacy tests |
| `assets/` | Logo and screenshot |

The current standalone release is the entry point for development and demonstrations. The legacy build scripts reproduce the earlier root HTML.

## Verify the solver

With Node.js 22 or newer, run:

```sh
node work/verify-studio.cjs
node work/verify-mobile-playback.cjs
```

54 checkpoints compare the current worker against the serial reference, including six waveguide configurations and 36,590,400 field bytes. The result verifies regression equivalence for these cases. It does not establish full 3D physical accuracy.

WaveG uses reduced numerical models (EM FDTD, linear shallow-water and analytical modes) and a 3D visualization. Hardware-dependent performance varies. See [technical documentation](TECHNICAL.md), [validation record](VALIDATION.md) and [roadmap](ROADMAP.md) for assumptions, evidence and further tests.

## License

[MIT](LICENSE). Three.js r128 and GLTFLoader are included with their upstream MIT notices.
