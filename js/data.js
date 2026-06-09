/* ------------------------------------------------------------------
   data.js — hardware specs & model presets
   Edit here to add machines, chips or model presets.
   Memory bandwidth figures: Apple Mac Studio (2025) official tech specs,
   NVIDIA DGX Spark (GB10) official specs.
-------------------------------------------------------------------*/

const MACHINES = {
  spark: {
    nameKey: "spark",
    mem: 128,
    bw: 273,
    configurable: false,
    descKey: "sparkDesc"
  },
  mac: {
    nameKey: "mac",
    configurable: true,
    descKey: "macDesc",
    chips: [
      { id: "m4max32", label: "M4 Max", sub: "32c · 410 GB/s", bw: 410, mems: [36, 48, 64, 128], defMem: 64 },
      { id: "m4max40", label: "M4 Max", sub: "40c · 546 GB/s", bw: 546, mems: [48, 64, 128],      defMem: 128 },
      { id: "m3ultra", label: "M3 Ultra", sub: "819 GB/s",     bw: 819, mems: [96, 256, 512],     defMem: 256 }
    ]
  }
};

/* Model presets. type "dense" => active == total.
   type "moe" => provide active (a) and a short label (alabel). */
const MODEL_PRESETS = [
  { type: "dense", t: 8 },
  { type: "dense", t: 32 },
  { type: "dense", t: 70 },
  { type: "moe", t: 120, a: 5.1, alabel: "5B" },
  { type: "moe", t: 235, a: 22,  alabel: "22B" },
  { type: "moe", t: 671, a: 37,  alabel: "37B" }
];

/* Tunable constants for the estimates */
const OVERHEAD = 1.15;        // +15% memory for KV cache / runtime
const USABLE_FRACTION = 0.85; // share of total memory usable for weights
const REALISM = 0.7;          // realistic tok/s as fraction of theoretical max
