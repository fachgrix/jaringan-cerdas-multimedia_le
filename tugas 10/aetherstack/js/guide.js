/* === GUIDE, CODEX & GLASS STUDIO CONTROLLER === */
(function (global) {
  "use strict";

  const Aether = global.Aether;
  const $ = (id) => document.getElementById(id);

  document.addEventListener("DOMContentLoaded", () => {
    Aether.Shell.initNav("guide", {
      onThemeChange: () => {
        syncStudioUI();
        renderCodex();
      }
    });

    // Theme picker buttons
    document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const themeId = btn.dataset.themePick;
        const updated = Aether.Storage.savePrefs({ theme: themeId });
        Aether.Shell.applyPrefs(updated);
        Aether.Audio.sfxClick();
        Aether.Shell.toast(`TEMA: ${Aether.THEMES[themeId].name.toUpperCase()}`);
        syncStudioUI();
        renderCodex();
      });
    });

    // Blur intensity cycler
    const blurLevels = ["low", "normal", "high"];
    $("blurLevelBtn").addEventListener("click", () => {
      const curr = Aether.Storage.getPrefs().blurLevel;
      const next = blurLevels[(blurLevels.indexOf(curr) + 1) % blurLevels.length];
      const updated = Aether.Storage.savePrefs({ blurLevel: next });
      Aether.Shell.applyPrefs(updated);
      Aether.Audio.sfxClick();
      Aether.Shell.toast(`GLASS BLUR: ${next.toUpperCase()}`);
      syncStudioUI();
    });

    // Boolean preference switches
    const toggles = [
      ["stGlowBtn", "glowOn", "AURORA GLOW"],
      ["stGhostBtn", "ghostOn", "GHOST PIECE"],
      ["stGridBtn", "gridOn", "GRID LINES"],
      ["stShakeBtn", "shakeOn", "SCREEN SHAKE"]
    ];
    toggles.forEach(([id, key, label]) => {
      $(id).addEventListener("click", () => {
        const curr = Aether.Storage.getPrefs()[key];
        const updated = Aether.Storage.savePrefs({ [key]: !curr });
        Aether.Shell.applyPrefs(updated);
        Aether.Audio.sfxClick();
        Aether.Shell.toast(`${label} ${updated[key] ? "ON" : "OFF"}`);
        syncStudioUI();
      });
    });

    // DAS sensitivity toggle
    $("stDasBtn").addEventListener("click", () => {
      const curr = Aether.Storage.getPrefs().dasPreset;
      const next = curr === "fast" ? "standard" : "fast";
      Aether.Storage.savePrefs({ dasPreset: next });
      Aether.Audio.sfxClick();
      Aether.Shell.toast(`DAS HANDLING: ${next.toUpperCase()}`);
      syncStudioUI();
    });

    // Volume sliders
    const bgmRange = $("bgmVolRange");
    const sfxRange = $("sfxVolRange");

    bgmRange.addEventListener("input", () => {
      const val = Number(bgmRange.value);
      $("bgmVolVal").textContent = `${val}%`;
      Aether.Storage.savePrefs({ bgmVol: val });
      Aether.Audio.syncVolume();
    });

    sfxRange.addEventListener("input", () => {
      const val = Number(sfxRange.value);
      $("sfxVolVal").textContent = `${val}%`;
      Aether.Storage.savePrefs({ sfxVol: val });
      Aether.Audio.syncVolume();
    });
    sfxRange.addEventListener("change", () => Aether.Audio.sfxRotate());

    syncStudioUI();
    renderCodex();
  });

  function syncStudioUI() {
    const p = Aether.Storage.getPrefs();

    document.querySelectorAll("[data-theme-pick]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.themePick === p.theme);
    });

    $("blurLevelBtn").textContent = (p.blurLevel || "normal").toUpperCase();
    $("stDasBtn").textContent = p.dasPreset === "fast" ? "PRO FAST" : "STANDARD";

    [
      ["stGlowBtn", p.glowOn],
      ["stGhostBtn", p.ghostOn],
      ["stGridBtn", p.gridOn],
      ["stShakeBtn", p.shakeOn]
    ].forEach(([id, state]) => {
      const el = $(id);
      el.textContent = state ? "ON" : "OFF";
      el.classList.toggle("off", !state);
    });

    $("bgmVolRange").value = p.bgmVol;
    $("bgmVolVal").textContent = `${p.bgmVol}%`;
    $("sfxVolRange").value = p.sfxVol;
    $("sfxVolVal").textContent = `${p.sfxVol}%`;
  }

  function renderCodex() {
    const grid = $("codexGrid");
    if (!grid) return;
    grid.innerHTML = "";
    const themeId = Aether.Storage.getPrefs().theme;

    Aether.CODEX.forEach((item) => {
      const card = document.createElement("div");
      card.className = "glass-card codex-card";
      card.innerHTML = `
        <div class="codex-well">
          <canvas width="110" height="64" aria-label="Tetromino ${item.type}"></canvas>
        </div>
        <span class="glass-badge" style="font-size:9px;padding:2px 8px">${item.role}</span>
        <div class="codex-name">${item.name}</div>
        <div class="codex-tip">${item.tip}</div>
      `;
      const c = card.querySelector("canvas");
      const ctx = c.getContext("2d");
      Aether.Renderer.drawMiniPiece(ctx, item.type, 0, 0, c.width, c.height, 15, themeId);
      grid.appendChild(card);
    });
  }
})(window);
