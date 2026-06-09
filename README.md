# Will it fit? — LLM inference calculator

A tiny, dependency-free web app that estimates whether a large language model
**fits in memory** and roughly **how fast it generates tokens** on a given
machine. Compare an **NVIDIA DGX Spark** against a configurable **Apple Mac
Studio** (M4 Max / M3 Ultra) in real time.

Bilingual interface: **🇵🇹 Português / 🇬🇧 English** (toggle in the top-right).
Every control has an **ⓘ info tooltip** (hover or tap) explaining the concept
and its implication, so it doubles as a small learning tool.

> ⚠️ The numbers are first-order **planning estimates, not guarantees**. Real
> throughput depends on context length, the inference backend, kernels,
> batching and more.

---

## Why these two numbers matter

Local inference is governed by two different limits:

- **Memory capacity** decides whether the model *fits at all*.
- **Memory bandwidth** decides *how fast* it streams tokens.

This is exactly why the DGX Spark and the Mac Studio behave so differently: the
Spark has lots of capacity (128 GB) but modest bandwidth (273 GB/s), so it can
*hold* huge models but generates slowly — which makes Mixture-of-Experts (MoE)
models, where only a fraction of parameters are active per token, its sweet
spot.

## The formulas

```
memory_required (GB)  ≈  total_params(B) × bytes_per_param × 1.15
tokens_per_second     ≈  bandwidth(GB/s) ÷ (active_params(B) × bytes_per_param)
```

- `bytes_per_param`: FP16 = 2, FP8/INT8 = 1, INT4/FP4 = 0.5
- `× 1.15` reserves ~15% for KV cache and runtime overhead
- usable memory is taken as **85%** of total
- displayed speed is a **realistic ~0.7×** of the theoretical maximum

For a **dense** model, active = total. For an **MoE** model, only the active
experts count toward speed, while the full parameter count still counts toward
memory.

All tunable constants live at the bottom of [`js/data.js`](js/data.js)
(`OVERHEAD`, `USABLE_FRACTION`, `REALISM`) and set the **defaults**. You can
also adjust all three live in the app's **Advanced settings** panel without
touching the code; the "Reset to defaults" button restores these values.

## Hardware reference

| Machine | Chip | Bandwidth | Memory options |
|---|---|---:|---|
| DGX Spark | GB10 | 273 GB/s | 128 GB |
| Mac Studio | M4 Max (32-core GPU) | 410 GB/s | 36 / 48 / 64 / 128 GB |
| Mac Studio | M4 Max (40-core GPU) | 546 GB/s | 48 / 64 / 128 GB |
| Mac Studio | M3 Ultra | 819 GB/s | 96 / 256 / 512 GB |

Sources: NVIDIA DGX Spark (GB10) specs; Apple Mac Studio (2025) tech specs.
Availability of some Mac memory tiers varies over time.

---

## Project structure

```
.
├── index.html              # markup + i18n hooks
├── css/
│   └── styles.css          # all styling
├── js/
│   ├── data.js             # machine specs, model presets, tunable constants
│   ├── i18n.js             # PT / EN translation strings
│   └── app.js              # UI wiring + calculations
├── .github/workflows/
│   └── deploy.yml          # GitHub Pages deploy (GitHub Actions)
├── README.md
└── LICENSE
```

No build step, no framework, no npm — it is plain HTML/CSS/JS.

## Run locally

Because the scripts are loaded as plain `<script>` tags, you can just open
`index.html` in a browser. If your browser is strict about local files, serve
the folder instead:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Deploy (GitHub Pages via Actions)

1. Push this repo to GitHub (default branch `main`).
2. In the repo: **Settings → Pages → Build and deployment → Source =
   "GitHub Actions"**.
3. The included workflow ([`.github/workflows/deploy.yml`](.github/workflows/deploy.yml))
   runs on every push to `main` and publishes the static files.
4. Your site goes live at `https://<user>.github.io/<repo>/`.

You can also trigger it manually from the **Actions** tab (`workflow_dispatch`).

## Extending it

- **Add a machine or chip** → edit `MACHINES` in `js/data.js`.
- **Add a model preset** → edit `MODEL_PRESETS` in `js/data.js`.
- **Add a language** → copy a block in `js/i18n.js`, translate the values, and
  add its code to `LANGS`. The UI picks up the new toggle automatically if you
  add a matching `<button data-lang="xx">` in `index.html`.

### Ideas / roadmap

- Side-by-side machine comparison
- More hardware (RTX 4090/5090, dual-Spark for ~405B, etc.)
- Persist the chosen language and last config
- Context-length-aware KV cache estimate

## License

[MIT](LICENSE) — do whatever you like, no warranty.
