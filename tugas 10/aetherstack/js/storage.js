/* === AETHERSTACK PERSISTENCE & TELEMETRY STORAGE === */
(function (global) {
  "use strict";

  const Aether = (global.Aether = global.Aether || {});
  const KEYS = Aether.CONST.STORAGE_KEYS;

  const DEFAULT_PREFS = {
    theme: "amethyst",
    playerName: "VioletPlayer",
    sfxOn: true,
    bgmOn: true,
    glowOn: true,
    ghostOn: true,
    gridOn: true,
    shakeOn: true,
    blurLevel: "normal", // low | normal | high
    bgmVol: 70,
    sfxVol: 80,
    dasPreset: "standard" // standard | fast
  };

  const DEFAULT_CAREER = {
    gamesPlayed: 0,
    totalLines: 0,
    totalQuads: 0,
    totalTSpins: 0,
    bestCombo: 0,
    bestScore: 0,
    bestSprintMs: null,
    overdrivesTriggered: 0
  };

  function safeRead(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return typeof fallback === "function" ? fallback() : JSON.parse(JSON.stringify(fallback));
      const parsed = JSON.parse(raw);
      return parsed;
    } catch (e) {
      return typeof fallback === "function" ? fallback() : JSON.parse(JSON.stringify(fallback));
    }
  }

  function safeWrite(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      // Ignore storage quota errors cleanly
    }
  }

  const Storage = {
    getPrefs() {
      return Object.assign({}, DEFAULT_PREFS, safeRead(KEYS.PREFS, DEFAULT_PREFS));
    },

    savePrefs(partial) {
      const next = Object.assign(this.getPrefs(), partial);
      safeWrite(KEYS.PREFS, next);
      return next;
    },

    getCareer() {
      return Object.assign({}, DEFAULT_CAREER, safeRead(KEYS.CAREER, DEFAULT_CAREER));
    },

    updateCareer(updater) {
      const current = this.getCareer();
      const updated = typeof updater === "function" ? updater(current) || current : Object.assign(current, updater);
      safeWrite(KEYS.CAREER, updated);
      return updated;
    },

    getRecords() {
      const list = safeRead(KEYS.RECORDS, []);
      return Array.isArray(list) ? list : [];
    },

    addRecord(entry) {
      const list = this.getRecords();
      const rec = {
        id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        player: (entry.player || this.getPrefs().playerName || "VioletPlayer").trim().slice(0, 18) || "VioletPlayer",
        mode: entry.mode || "marathon",
        score: Number(entry.score) || 0,
        lines: Number(entry.lines) || 0,
        level: Number(entry.level) || 1,
        timeMs: Number(entry.timeMs) || 0,
        maxCombo: Number(entry.maxCombo) || 0,
        tSpins: Number(entry.tSpins) || 0,
        quads: Number(entry.quads) || 0,
        completed: Boolean(entry.completed),
        date: new Date().toISOString()
      };
      list.unshift(rec);
      // Keep top 120 most recent runs
      safeWrite(KEYS.RECORDS, list.slice(0, 120));
      return rec;
    },

    getBestForMode(mode) {
      const records = this.getRecords().filter((r) => r.mode === mode);
      if (!records.length) return null;
      if (mode === "sprint") {
        const finished = records.filter((r) => r.completed && r.timeMs > 0);
        if (!finished.length) return null;
        finished.sort((a, b) => a.timeMs - b.timeMs);
        return finished[0];
      }
      records.sort((a, b) => b.score - a.score);
      return records[0];
    },

    getAchievements() {
      const unlocked = safeRead(KEYS.ACHIEVEMENTS, {});
      return unlocked && typeof unlocked === "object" ? unlocked : {};
    },

    unlockAchievement(id) {
      const unlocked = this.getAchievements();
      if (unlocked[id]) return false;
      unlocked[id] = new Date().toISOString();
      safeWrite(KEYS.ACHIEVEMENTS, unlocked);
      return true;
    },

    clearRecords() {
      safeWrite(KEYS.RECORDS, []);
      safeWrite(KEYS.CAREER, DEFAULT_CAREER);
      safeWrite(KEYS.ACHIEVEMENTS, {});
    }
  };

  Aether.Storage = Storage;
})(window);
