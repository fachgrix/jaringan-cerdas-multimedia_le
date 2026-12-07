/* === AETHERSTACK SHARED CONFIGURATION === */
(function (global) {
  "use strict";

  const Aether = (global.Aether = global.Aether || {});

  Aether.CONST = {
    COLS: 10,
    ROWS: 20,
    NEXT_QUEUE_SIZE: 4,
    LINE_POINTS: [0, 100, 300, 500, 800],
    TSPIN_POINTS: [400, 800, 1200, 1600],
    LOCK_DELAY_MS: 500,
    MAX_LOCK_RESETS: 15,
    OVERDRIVE_MAX: 100,
    OVERDRIVE_DURATION_MS: 12000,
    OVERDRIVE_MULTIPLIER: 1.5,
    STORAGE_KEYS: {
      PREFS: "aetherstack_prefs_v2",
      RECORDS: "aetherstack_records_v2",
      CAREER: "aetherstack_career_v2",
      ACHIEVEMENTS: "aetherstack_ach_v2"
    }
  };

  Aether.THEMES = {
    amethyst: {
      id: "amethyst",
      name: "Amethyst",
      metaColor: "#090514",
      boardBg: "#0a051b",
      gridLine: "rgba(192, 132, 252, 0.10)",
      dangerGrid: "rgba(251, 113, 133, 0.24)",
      flash: "#f5d0fe",
      overdriveTint: "rgba(232, 121, 249, 0.14)",
      palette: {
        I: "#67e8f9",
        O: "#fde047",
        T: "#c084fc",
        S: "#6ee7b7",
        Z: "#f472b6",
        J: "#818cf8",
        L: "#fb923c"
      }
    },
    ultraviolet: {
      id: "ultraviolet",
      name: "Ultraviolet",
      metaColor: "#050516",
      boardBg: "#06061d",
      gridLine: "rgba(139, 92, 246, 0.11)",
      dangerGrid: "rgba(251, 113, 133, 0.24)",
      flash: "#e0e7ff",
      overdriveTint: "rgba(139, 92, 246, 0.16)",
      palette: {
        I: "#38bdf8",
        O: "#fbbf24",
        T: "#a78bfa",
        S: "#34d399",
        Z: "#fb7185",
        J: "#60a5fa",
        L: "#c084fc"
      }
    },
    lilac: {
      id: "lilac",
      name: "Lilac Frost",
      metaColor: "#f5f0ff",
      boardBg: "#180c30",
      gridLine: "rgba(216, 180, 254, 0.12)",
      dangerGrid: "rgba(244, 63, 94, 0.28)",
      flash: "#faf5ff",
      overdriveTint: "rgba(217, 70, 239, 0.18)",
      palette: {
        I: "#7dd3fc",
        O: "#fde68a",
        T: "#d8b4fe",
        S: "#86efac",
        Z: "#f9a8d4",
        J: "#a5b4fc",
        L: "#fdba74"
      }
    }
  };

  Aether.THEME_ORDER = ["amethyst", "ultraviolet", "lilac"];

  Aether.SHAPES = {
    I: [[0,0,0,0],[1,1,1,1],[0,0,0,0],[0,0,0,0]],
    O: [[1,1],[1,1]],
    T: [[0,1,0],[1,1,1],[0,0,0]],
    S: [[0,1,1],[1,1,0],[0,0,0]],
    Z: [[1,1,0],[0,1,1],[0,0,0]],
    J: [[1,0,0],[1,1,1],[0,0,0]],
    L: [[0,0,1],[1,1,1],[0,0,0]]
  };

  Aether.CODEX = [
    { type: "I", name: "Prism Beam (I)", role: "Quad Specialist", tip: "Simpan di Hold untuk mengeksekusi 4-Line Quad beruntun dan mengisi Overdrive cepat." },
    { type: "T", name: "Amethyst Crown (T)", role: "T-Spin Master", tip: "Putar masuk ke celah sempit untuk memicu T-Spin Bonus & Back-to-Back 1.5x." },
    { type: "O", name: "Quartz Core (O)", role: "Anchor Block", tip: "Tidak berubah saat diputar. Ideal untuk meratakan dasar tumpukan sisi kiri/kanan." },
    { type: "S", name: "Emerald Wave (S)", role: "Skim Builder", tip: "Cocok untuk menstabilkan tangga kanan dan membangun setup T-Spin overhang." },
    { type: "Z", name: "Orchid Zig (Z)", role: "Counter Balance", tip: "Pasangan cermin dari S-piece. Jaga lubang tetap rapi agar tidak membuat celah tertutup." },
    { type: "J", name: "Indigo Hook (J)", role: "Corner Lock", tip: "Sempurna untuk menutup lubang dalam dan membuat jembatan untuk T-Spin." },
    { type: "L", name: "Amber Crest (L)", role: "Edge Finisher", tip: "Gunakan untuk menjaga sisi kanan tetap rata sembari menyiapkan sumur Quad." }
  ];

  Aether.MODES = {
    marathon: {
      id: "marathon",
      name: "Marathon",
      tag: "ENDLESS",
      icon: "◈",
      desc: "Mode klasik tak terbatas. Naik level tiap 10 baris, kejar skor tertinggi & aktifkan Amethyst Overdrive.",
      goalLabel: "NEXT LVL",
      secondaryLabel: "BEST"
    },
    sprint: {
      id: "sprint",
      name: "40L Sprint",
      tag: "SPEEDRUN",
      icon: "⚡",
      desc: "Balapan melawan stopwatch! Bersihkan tepat 40 baris secepat mungkin dengan teknik hard drop & finesse.",
      goalLabel: "TARGET 40L",
      targetLines: 40,
      secondaryLabel: "TIME"
    },
    ultra: {
      id: "ultra",
      name: "2-Min Ultra",
      tag: "BLITZ",
      icon: "⏱",
      desc: "Score attack intens selama 120 detik. Maksimalkan Quad, T-Spin, dan Overdrive sebelum waktu habis!",
      goalLabel: "TIME LEFT",
      durationMs: 120000,
      secondaryLabel: "TIMER"
    },
    zen: {
      id: "zen",
      name: "Zen Flow",
      tag: "RELAX",
      icon: "✦",
      desc: "Gravitasi tenang tanpa tekanan game over. Jika papan penuh, kristal teratas otomatis mencair perlahan.",
      goalLabel: "ZEN FLOW",
      secondaryLabel: "TIME"
    }
  };

  Aether.ACHIEVEMENTS = [
    { id: "first_game", icon: "💎", title: "Crystal Initiate", desc: "Selesaikan sesi permainan pertama di mode apa saja." },
    { id: "quad_master", icon: "⚡", title: "Prism Quad", desc: "Lakukan clear 4 baris sekaligus (Quad) dalam satu drop." },
    { id: "tspin_arch", icon: "🔮", title: "T-Spin Architect", desc: "Eksekusi T-Spin Line Clear dengan rotasi presisi." },
    { id: "combo_5", icon: "🔥", title: "Chain Resonance", desc: "Capai kombo beruntun minimal ×5." },
    { id: "overdrive_on", icon: "🌌", title: "Amethyst Overdrive", desc: "Penuhi energi prism & aktifkan Amethyst Overdrive." },
    { id: "sprint_done", icon: "🏁", title: "Velocity 40L", desc: "Selesaikan mode 40L Sprint hingga garis finis." },
    { id: "score_20k", icon: "👑", title: "Violet Sovereign", desc: "Raih skor 20.000+ dalam satu sesi permainan." },
    { id: "lines_100", icon: "✨", title: "Centurion Stacker", desc: "Kumpulkan total 100 baris bersih sepanjang karier." }
  ];

  Aether.RANKS = [
    { name: "Novice Shard", minLines: 0 },
    { name: "Quartz Weaver", minLines: 25 },
    { name: "Amethyst Adept", minLines: 80 },
    { name: "Prism Architect", minLines: 200 },
    { name: "Ultraviolet Master", minLines: 450 },
    { name: "Aether Sovereign", minLines: 900 }
  ];

  Aether.formatTime = function (ms) {
    const clamped = Math.max(0, Math.floor(ms));
    const mins = Math.floor(clamped / 60000);
    const secs = Math.floor((clamped % 60000) / 1000);
    const tenths = Math.floor((clamped % 1000) / 100);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${tenths}`;
  };

  Aether.getRank = function (totalLines) {
    let rank = Aether.RANKS[0];
    for (const r of Aether.RANKS) {
      if (totalLines >= r.minLines) rank = r;
    }
    return rank;
  };
})(window);
