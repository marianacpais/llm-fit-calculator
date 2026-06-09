/* ------------------------------------------------------------------
   app.js — UI wiring, calculations and language rendering
-------------------------------------------------------------------*/
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);

  // ---- state ----
  let lang = (navigator.language || "pt").toLowerCase().startsWith("en") ? "en" : "pt";
  let bytes = 0.5;        // bytes per parameter (quantization)
  let dense = true;
  let machine = "spark";
  let memGB = MACHINES.spark.mem;
  let bwGBs = MACHINES.spark.bw;
  let activeChip = null;  // for mac

  // tunable margins (defaults from data.js, adjustable in the UI)
  let overhead = OVERHEAD;
  let usableFrac = USABLE_FRACTION;
  let realism = REALISM;

  const T = () => I18N[lang];

  // ---- helpers ----
  function setSlider(el) {
    const p = (el.value - el.min) / (el.max - el.min) * 100;
    el.style.setProperty("--p", p + "%");
  }
  function presetLabel(p) {
    return p.type === "dense"
      ? `${T().denseWord} ${p.t}B`
      : `MoE ${p.t}B·${p.alabel}`;
  }

  // ---- build dynamic UI (presets + machines) ----
  function buildPresets() {
    const wrap = $("presets");
    wrap.innerHTML = "";
    MODEL_PRESETS.forEach((p) => {
      const b = document.createElement("button");
      b.className = "preset";
      b.textContent = presetLabel(p);
      b.addEventListener("click", () => {
        const a = p.type === "dense" ? p.t : p.a;
        $("tot").value = p.t; $("act").value = a;
        dense = (p.type === "dense");
        $("denseToggle").classList.toggle("on", dense);
        $("act").disabled = dense;
        setSlider($("tot")); setSlider($("act")); compute();
      });
      wrap.appendChild(b);
    });
  }

  function selectMachine(id) {
    machine = id;
    $("machines").querySelectorAll(".machine").forEach((b) =>
      b.classList.toggle("on", b.dataset.id === id));
    if (!MACHINES[id].configurable) {
      $("macConfig").style.display = "none";
      memGB = MACHINES[id].mem; bwGBs = MACHINES[id].bw;
    } else {
      $("macConfig").style.display = "block";
      let active = $("chip").querySelector("button.on");
      if (!active) active = $("chip").querySelectorAll("button")[1]; // default M4 Max 40c
      applyChip(active.dataset.chipid, true);
    }
    updateSpecLine(); compute();
  }

  function buildChips() {
    const seg = $("chip");
    seg.innerHTML = "";
    MACHINES.mac.chips.forEach((c) => {
      const b = document.createElement("button");
      b.dataset.chipid = c.id;
      b.innerHTML = `${c.label}<small>${c.sub}</small>`;
      b.addEventListener("click", () => { applyChip(c.id, true); });
      seg.appendChild(b);
    });
  }

  function applyChip(chipId, useDefaultMem) {
    const chip = MACHINES.mac.chips.find((c) => c.id === chipId);
    activeChip = chip;
    $("chip").querySelectorAll("button").forEach((b) =>
      b.classList.toggle("on", b.dataset.chipid === chipId));
    bwGBs = chip.bw;
    // memory chips
    const wrap = $("macMem");
    wrap.innerHTML = "";
    chip.mems.forEach((m) => {
      const c = document.createElement("button");
      c.className = "chip" + ((useDefaultMem && m === chip.defMem) ? " on" : "");
      c.textContent = m + " GB"; c.dataset.m = m;
      c.addEventListener("click", () => {
        wrap.querySelectorAll(".chip").forEach((x) => x.classList.remove("on"));
        c.classList.add("on"); memGB = m; updateSpecLine(); compute();
      });
      wrap.appendChild(c);
    });
    if (useDefaultMem) memGB = chip.defMem;
    updateSpecLine(); compute();
  }

  function updateSpecLine() {
    $("specMemVal").textContent = memGB + " GB";
    $("specBwVal").textContent = bwGBs + " GB/s";
  }

  // ---- advanced settings ----
  function refreshSettingsLabels() {
    $("ovVal").textContent = "+" + Math.round((overhead - 1) * 100) + "%";
    $("usVal").textContent = Math.round(usableFrac * 100) + "%";
    $("reVal").textContent = realism.toFixed(2) + "×";
  }
  function syncSettingsInputs() {
    const ov = $("ov"), us = $("us"), re = $("re");
    ov.value = Math.round((overhead - 1) * 100);
    us.value = Math.round(usableFrac * 100);
    re.value = realism;
    [ov, us, re].forEach(setSlider);
    refreshSettingsLabels();
  }
  function wireSettings() {
    const ov = $("ov"), us = $("us"), re = $("re");
    ov.addEventListener("input", () => { overhead = 1 + parseFloat(ov.value) / 100; setSlider(ov); refreshSettingsLabels(); compute(); });
    us.addEventListener("input", () => { usableFrac = parseFloat(us.value) / 100; setSlider(us); refreshSettingsLabels(); compute(); });
    re.addEventListener("input", () => { realism = parseFloat(re.value); setSlider(re); refreshSettingsLabels(); compute(); });
    $("reset").addEventListener("click", () => {
      overhead = OVERHEAD; usableFrac = USABLE_FRACTION; realism = REALISM;
      syncSettingsInputs(); compute();
    });
  }

  // ---- core calculation ----
  function compute() {
    const Ttot = parseFloat($("tot").value);
    const A = dense ? Ttot : parseFloat($("act").value);
    const usable = memGB * usableFrac;
    const mem = Ttot * bytes * overhead;
    const theo = bwGBs / (A * bytes);
    const real = theo * realism;

    $("totVal").textContent = Ttot + " B";
    $("actVal").textContent = (dense ? Ttot : A) + " B";
    $("quantVal").textContent = bytes + " B/param";

    $("memV").innerHTML = mem.toFixed(mem < 10 ? 1 : 0) + "<small> GB</small>";
    const pct = Math.min(100, mem / usable * 100);
    const bar = $("memBar"); bar.style.width = pct + "%";

    const v = $("verdict"), icon = $("vIcon"), big = $("vBig"), small = $("vSmall");
    v.className = "verdict";
    const usedStr = mem.toFixed(mem < 10 ? 1 : 0);
    const usableStr = usable.toFixed(0);
    if (mem > usable) {
      v.classList.add("no"); icon.textContent = "✕"; big.textContent = T().nofit;
      bar.style.background = "var(--red)";
      small.textContent = T().sNoFit(mem.toFixed(0), usableStr);
    } else if (pct > 82) {
      v.classList.add("tight"); icon.textContent = "≈"; big.textContent = T().tight;
      bar.style.background = "var(--amber)";
      small.textContent = T().sTight(mem.toFixed(0), usableStr, pct.toFixed(0));
    } else {
      v.classList.add("fit"); icon.textContent = "✓"; big.textContent = T().fits;
      bar.style.background = "var(--teal)";
      small.textContent = T().sFits(usedStr, usableStr);
    }

    const theoStr = theo < 10 ? theo.toFixed(1) : Math.round(theo);
    $("spdV").innerHTML = (real < 10 ? real.toFixed(1) : Math.round(real)) + "<small> tok/s</small>";
    $("spdHint").textContent = T().spdHint(theoStr) + (mem > usable ? T().offload : "");
  }

  // ---- static text rendering (i18n) ----
  function renderStatic() {
    const t = T();
    document.documentElement.lang = lang;
    $("tagline").textContent = t.tagline;
    $("title").innerHTML = `${t.titlePre}<em>${t.titleEm}</em>${t.titlePost}`;
    $("subtitle").textContent = t.subtitle;

    $("machineH").textContent = t.machineH;
    $("specMemLabel").textContent = t.specMem + ": ";
    $("specBwLabel").textContent = t.specBw + ": ";
    $("chipLabel").textContent = t.chipLabel;
    $("memLabel").textContent = t.memLabel;
    // machine cards
    $("machines").querySelector('[data-id="spark"] .mname').textContent = t.spark;
    $("machines").querySelector('[data-id="spark"] .mdesc').textContent = t.sparkDesc;
    $("machines").querySelector('[data-id="mac"] .mname').textContent = t.mac;
    $("machines").querySelector('[data-id="mac"] .mdesc').textContent = t.macDesc;

    $("modelH").textContent = t.modelH;
    $("totLabel").textContent = t.totLabel;
    $("actLabel").innerHTML = `${t.actLabel} <span class="muted">${t.actHint}</span>`;
    $("denseToggleText").innerHTML =
      `${t.denseTogglePre}<b>${t.denseToggleBold}</b>${t.denseTogglePost}`;
    $("quantLabel").textContent = t.quantLabel;

    $("memMetric").textContent = t.memMetric;
    $("memHint").textContent = t.memHint;
    $("spdMetric").textContent = t.spdMetric;

    $("settingsH").textContent = t.settingsH;
    $("settingsHint").textContent = t.settingsHint;
    $("ovLabel").textContent = t.ovLabel;
    $("usLabel").textContent = t.usLabel;
    $("reLabel").textContent = t.reLabel;
    $("reset").textContent = t.reset;

    $("footer1").textContent = t.footer1;
    $("footer2").textContent = t.footer2;

    buildPresets(); // labels depend on language
    // populate info tooltips
    document.querySelectorAll(".info").forEach((ic) => {
      const key = ic.dataset.tip, tipEl = ic.querySelector(".tip");
      if (key && t[key] && tipEl) tipEl.textContent = t[key];
    });
    $("lang").querySelectorAll("button").forEach((b) =>
      b.classList.toggle("on", b.dataset.lang === lang));
  }

  function setLang(l) {
    if (!LANGS.includes(l)) return;
    lang = l; renderStatic(); compute();
  }

  // ---- model controls ----
  function wireModelControls() {
    const tot = $("tot"), act = $("act");
    [tot, act].forEach((el) => el.addEventListener("input", () => {
      setSlider(el);
      if (el === tot && dense) { act.value = tot.value; setSlider(act); }
      if (el === act && !dense && parseFloat(act.value) > parseFloat(tot.value)) {
        act.value = tot.value; setSlider(act);
      }
      compute();
    }));
    act.disabled = true;

    $("denseToggle").addEventListener("click", () => {
      dense = !dense; $("denseToggle").classList.toggle("on", dense);
      act.disabled = dense;
      if (dense) { act.value = tot.value; setSlider(act); }
      compute();
    });

    $("quant").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => {
      $("quant").querySelectorAll("button").forEach((x) => x.classList.remove("on"));
      b.classList.add("on"); bytes = parseFloat(b.dataset.b); compute();
    }));
  }

  // ---- info tooltips (tap to toggle on touch; hover handled by CSS) ----
  function wireInfo() {
    document.querySelectorAll(".info").forEach((ic) => {
      ic.addEventListener("click", (e) => {
        e.stopPropagation(); e.preventDefault();
        const wasOpen = ic.classList.contains("open");
        document.querySelectorAll(".info.open").forEach((x) => x.classList.remove("open"));
        if (!wasOpen) ic.classList.add("open");
      });
    });
    document.addEventListener("click", () =>
      document.querySelectorAll(".info.open").forEach((x) => x.classList.remove("open")));
  }

  // ---- init ----
  function init() {
    buildChips();
    wireModelControls();
    wireSettings();
    wireInfo();
    $("machines").querySelectorAll(".machine").forEach((b) =>
      b.addEventListener("click", () => selectMachine(b.dataset.id)));
    $("lang").querySelectorAll("button").forEach((b) =>
      b.addEventListener("click", () => setLang(b.dataset.lang)));
    renderStatic();
    syncSettingsInputs();
    setSlider($("tot")); setSlider($("act"));
    updateSpecLine();
    compute();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
