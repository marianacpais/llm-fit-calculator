/* ------------------------------------------------------------------
   i18n.js — translation strings
   To add a language: copy a block, translate the values, and add its
   code to LANGS below. Functions receive already-formatted strings.
-------------------------------------------------------------------*/

const LANGS = ["pt", "en"];

const I18N = {
  pt: {
    tagline: "Inferência local de LLMs",
    titlePre: "Cabe na minha ",
    titleEm: "máquina",
    titlePost: "?",
    subtitle: "Escolhe a máquina, mete os números do modelo, e vê se entra na memória e a que velocidade corre. Compara uma DGX Spark com um Mac Studio em tempo real.",

    machineH: "A máquina",
    spark: "DGX Spark",
    sparkDesc: "GB10 · 128 GB · 273 GB/s",
    mac: "Mac Studio",
    macDesc: "M4 Max / M3 Ultra · configurável",
    chipLabel: "Chip",
    memLabel: "Memória unificada",
    specMem: "Memória",
    specBw: "Largura de banda",

    modelH: "O modelo",
    denseWord: "Denso",
    totLabel: "Parâmetros totais",
    actLabel: "Parâmetros ativos",
    actHint: "(por token)",
    denseTogglePre: "Modelo ",
    denseToggleBold: "denso",
    denseTogglePost: " — ativos = totais (desliga para MoE)",
    quantLabel: "Quantização",

    settingsH: "Definições avançadas",
    settingsHint: "Ajusta as margens dos cálculos. Os valores por defeito são propositadamente conservadores.",
    ovLabel: "Overhead de memória (KV cache + runtime)",
    usLabel: "Memória utilizável",
    reLabel: "Fator de realismo (velocidade)",
    reset: "Repor predefinições",

    memMetric: "Memória necessária",
    memHint: "total × bytes/param + overhead",
    spdMetric: "Velocidade estimada",

    fits: "Cabe",
    tight: "Cabe à justa",
    nofit: "Não cabe",
    sFits: (used, usable) => `usa ${used} de ~${usable} GB úteis`,
    sTight: (used, usable, pct) => `usa ${used} de ~${usable} GB úteis (${pct}%)`,
    sNoFit: (need, usable) => `precisa ${need} GB · só há ~${usable} GB úteis`,
    spdHint: (theo) => `realista ~0.7× · máx teórico ${theo} tok/s`,
    offload: " · (sem caber → offload p/ disco, muito mais lento)",

    tipMachine: "A tua máquina impõe dois limites distintos: a memória decide se o modelo cabe; a largura de banda decide a que velocidade gera texto.",
    tipMem: "Memória total para os pesos do modelo. Se o modelo for grande de mais, não corre — ou passa para o disco, o que é lentíssimo.",
    tipBw: "Velocidade a que a máquina lê dados da memória. É o principal travão na geração: mais banda = mais tokens por segundo.",
    tipChip: "O chip define a largura de banda; a memória escolhe-se à parte. Ex.: o M3 Ultra tem muito mais banda que o M4 Max.",
    tipTot: "Total de pesos do modelo (em mil milhões). Determina quanta memória ocupa. Mais = mais capacidade, mas mais pesado.",
    tipAct: "Pesos realmente usados por cada token. Num modelo denso = todos. Num MoE = só uma fração. É isto que manda na velocidade.",
    tipDense: "Denso: usa todos os parâmetros a cada token. MoE: tem muitos no total mas só ativa alguns por token — cabe muito e corre rápido.",
    tipQuant: "Precisão com que cada peso é guardado. Menos bits = menos memória e mais velocidade, com pequena perda de qualidade. INT4 ≈ 0.5 bytes/peso.",
    tipMemReq: "Memória estimada = totais × bytes/peso + overhead. Se passar a memória utilizável, o modelo não cabe.",
    tipSpd: "Tokens por segundo ≈ banda ÷ (ativos × bytes/peso). Acima de ~15-20 tok/s já é confortável para conversar.",
    tipOv: "Margem extra de memória para o KV cache (o 'histórico' do contexto) e para o runtime. Contextos longos consomem mais.",
    tipUs: "Percentagem da memória total que dá mesmo para usar com o modelo — o sistema e outras coisas reservam o resto.",
    tipRe: "A velocidade real fica abaixo do máximo teórico (kernels, overhead). ~0.7× é uma estimativa prudente.",

    footer1: "Estimativas para planeamento, não garantias — depende de contexto, kernels e backend.",
    footer2: "RAM ≈ totais×B/param×1.15 · tok/s ≈ banda ÷ (ativos×B/param)"
  },

  en: {
    tagline: "Local LLM inference",
    titlePre: "Will it fit on my ",
    titleEm: "machine",
    titlePost: "?",
    subtitle: "Pick a machine, enter the model's numbers, and see whether it fits in memory and how fast it runs. Compare a DGX Spark against a Mac Studio in real time.",

    machineH: "The machine",
    spark: "DGX Spark",
    sparkDesc: "GB10 · 128 GB · 273 GB/s",
    mac: "Mac Studio",
    macDesc: "M4 Max / M3 Ultra · configurable",
    chipLabel: "Chip",
    memLabel: "Unified memory",
    specMem: "Memory",
    specBw: "Bandwidth",

    modelH: "The model",
    denseWord: "Dense",
    totLabel: "Total parameters",
    actLabel: "Active parameters",
    actHint: "(per token)",
    denseTogglePre: "",
    denseToggleBold: "Dense",
    denseTogglePost: " model — active = total (turn off for MoE)",
    quantLabel: "Quantization",

    settingsH: "Advanced settings",
    settingsHint: "Tune the calculation margins. The defaults are deliberately conservative.",
    ovLabel: "Memory overhead (KV cache + runtime)",
    usLabel: "Usable memory",
    reLabel: "Realism factor (speed)",
    reset: "Reset to defaults",

    memMetric: "Memory required",
    memHint: "total × bytes/param + overhead",
    spdMetric: "Estimated speed",

    fits: "Fits",
    tight: "Tight fit",
    nofit: "Doesn't fit",
    sFits: (used, usable) => `uses ${used} of ~${usable} GB usable`,
    sTight: (used, usable, pct) => `uses ${used} of ~${usable} GB usable (${pct}%)`,
    sNoFit: (need, usable) => `needs ${need} GB · only ~${usable} GB usable`,
    spdHint: (theo) => `realistic ~0.7× · theoretical max ${theo} tok/s`,
    offload: " · (won't fit → disk offload, far slower)",

    tipMachine: "Your machine sets two separate limits: memory decides whether the model fits; bandwidth decides how fast it generates text.",
    tipMem: "Total memory for the model's weights. If the model is too big it won't run — or it spills to disk, which is very slow.",
    tipBw: "How fast the machine reads data from memory. It's the main brake on generation: more bandwidth = more tokens per second.",
    tipChip: "The chip sets the bandwidth; memory is chosen separately. e.g. the M3 Ultra has far more bandwidth than the M4 Max.",
    tipTot: "Total weights in the model (in billions). Sets how much memory it needs. More = more capacity, but heavier.",
    tipAct: "Weights actually used per token. Dense model = all of them. MoE = only a fraction. This is what drives speed.",
    tipDense: "Dense: uses every parameter for each token. MoE: has many in total but activates only some per token — fits a lot and runs fast.",
    tipQuant: "How precisely each weight is stored. Fewer bits = less memory and more speed, with a small quality loss. INT4 ≈ 0.5 bytes/weight.",
    tipMemReq: "Estimated memory = total × bytes/weight + overhead. If it exceeds usable memory, the model doesn't fit.",
    tipSpd: "Tokens per second ≈ bandwidth ÷ (active × bytes/weight). Above ~15-20 tok/s already feels comfortable for chatting.",
    tipOv: "Extra memory margin for the KV cache (the context 'history') and the runtime. Long contexts use more.",
    tipUs: "Share of total memory you can actually use for the model — the OS and other things reserve the rest.",
    tipRe: "Real speed lands below the theoretical max (kernels, overhead). ~0.7× is a prudent estimate.",

    footer1: "Planning estimates, not guarantees — depends on context, kernels and backend.",
    footer2: "RAM ≈ total×B/param×1.15 · tok/s ≈ bandwidth ÷ (active×B/param)"
  }
};
