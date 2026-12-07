/* === PLAY ARENA CONTROLLER (URL MODE ROUTER, DAS/ARR INPUT, HUD, RECORD SAVING) === */
(function (global) {
  "use strict";

  const Aether = global.Aether;
  const $ = (id) => document.getElementById(id);

  document.addEventListener("DOMContentLoaded", () => {
    // Parse mode from URL query route: play.html?mode=marathon|sprint|ultra|zen
    const params = new URLSearchParams(global.location.search);
    const requestedMode = (params.get("mode") || "marathon").toLowerCase();
    const activeMode = Aether.MODES[requestedMode] ? requestedMode : "marathon";
    const modeCfg = Aether.MODES[activeMode];

    // Highlight active mode chip
    document.querySelectorAll(".mode-chip[data-mode]").forEach((el) => {
      el.classList.toggle("active", el.dataset.mode === activeMode);
    });
    const ruleSummary = $("modeRuleSummary");
    if (ruleSummary) ruleSummary.textContent = `${modeCfg.name} (${modeCfg.tag}) · ${modeCfg.desc.split(".")[0]}`;

    const canvas = $("tetrisCanvas");
    const nextCanvas = $("nextCanvas");
    const holdCanvas = $("holdCanvas");
    const renderer = new Aether.Renderer.ArenaRenderer(canvas, nextCanvas, holdCanvas);

    let lastRunResult = null;
    let savedCurrentRun = false;

    const ui = {
      score: $("scoreDisplay"),
      secondaryLabel: $("secondaryLabel"),
      secondary: $("secondaryDisplay"),
      gridStatus: $("gridStatus"),
      level: $("levelDisplay"),
      lines: $("linesDisplay"),
      combo: $("comboDisplay"),
      goalLabel: $("goalLabel"),
      progressText: $("progressText"),
      levelProgress: $("levelProgress"),
      holdWrap: $("holdWrap"),
      holdStatus: $("holdStatus"),
      boardFrame: $("boardFrame"),
      overdriveFill: $("overdriveFill"),
      overdriveState: $("overdriveState"),
      overdrivePct: $("overdrivePct"),
      overdriveTag: $("overdriveTag"),
      overlay: $("gameOverlay"),
      overlayBadge: $("overlayBadge"),
      overlayTitle: $("overlayTitle"),
      overlayMessage: $("overlayMessage"),
      overlayScore: $("overlayScore"),
      saveRunBox: $("saveRunBox"),
      runPlayerName: $("runPlayerName"),
      saveRunBtn: $("saveRunBtn"),
      overlayStartBtn: $("overlayStartBtn"),
      overlayHallLink: $("overlayHallLink"),
      pauseBtn: $("pauseBtn"),
      restartBtn: $("restartBtn"),
      bgmBtn: $("bgmBtn"),
      sfxBtn: $("sfxBtn"),
      glowBtn: $("glowBtn"),
      settingsModal: $("settingsModal"),
      modalBgmToggle: $("modalBgmToggle"),
      modalSfxToggle: $("modalSfxToggle"),
      modalGlowToggle: $("modalGlowToggle"),
      modalGhostToggle: $("modalGhostToggle"),
      modalGridToggle: $("modalGridToggle"),
      modalShakeToggle: $("modalShakeToggle")
    };

    const engine = new Aether.TetrisEngine(renderer, {
      onStateChange: (snap) => updateHUD(snap),
      onTick: (snap) => updateTimers(snap),
      onToast: (msg) => Aether.Shell.toast(msg),
      onDangerChange: (isDanger) => document.body.classList.toggle("danger-zone", isDanger),
      onOverdriveChange: (isOv) => document.body.classList.toggle("overdrive-active", isOv),
      onShake: (kind) => {
        if (!Aether.Storage.getPrefs().shakeOn) return;
        const cls = kind === "quad" ? "shake-quad" : "shake-hard";
        ui.boardFrame.classList.remove("shake-hard", "shake-quad");
        void ui.boardFrame.offsetWidth;
        ui.boardFrame.classList.add(cls);
      },
      onPauseChange: (isPaused) => {
        if (isPaused) {
          ui.overlayBadge.textContent = "PAUSED";
          ui.overlayTitle.textContent = "JEDA SEMENTARA";
          ui.overlayMessage.textContent = "Permainan dijeda. Tekan lanjutkan untuk kembali ke arena.";
          ui.overlayScore.hidden = true;
          ui.saveRunBox.hidden = true;
          ui.overlayHallLink.hidden = true;
          ui.overlayStartBtn.textContent = "▶ LANJUTKAN";
          ui.overlay.classList.remove("hidden");
          ui.pauseBtn.textContent = "▶ RESUME";
        } else {
          ui.overlay.classList.add("hidden");
          ui.pauseBtn.textContent = "Ⅱ PAUSE";
        }
      },
      onGameEnd: (result) => {
        lastRunResult = result;
        savedCurrentRun = false;
        ui.pauseBtn.disabled = true;

        ui.overlayBadge.textContent = result.completed ? `${modeCfg.name.toUpperCase()} CLEAR!` : "SESSION ENDED";
        ui.overlayTitle.textContent = result.completed ? "MISI SELESAI!" : "PAPAN PENUH";
        ui.overlayMessage.textContent = result.mode === "sprint" && result.completed
          ? `40 baris selesai dalam ${Aether.formatTime(result.timeMs)}! Simpan rekor terbaikmu.`
          : `Lines: ${result.lines} · Max Combo: ×${result.maxCombo} · T-Spins: ${result.tSpins}`;

        ui.overlayScore.textContent = result.mode === "sprint" && result.completed
          ? `TIME  ${Aether.formatTime(result.timeMs)}`
          : `SCORE  ${result.score.toLocaleString("id-ID")}`;
        ui.overlayScore.hidden = false;

        ui.runPlayerName.value = Aether.Storage.getPrefs().playerName || "VioletPlayer";
        ui.saveRunBtn.disabled = false;
        ui.saveRunBtn.textContent = "★ SIMPAN KE HALL OF FAME";
        ui.saveRunBox.hidden = false;
        ui.overlayHallLink.hidden = false;
        ui.overlayStartBtn.textContent = "↻ MAIN LAGI";
        ui.overlay.classList.remove("hidden");
      }
    });

    engine.setMode(activeMode);

    // Initialize shared glass shell + navbar
    Aether.Shell.initNav("play", {
      onThemeChange: () => {
        engine.renderNow();
        renderer.drawHold(engine.holdType);
        renderer.drawNextQueue(engine.nextQueue);
      },
      onAudioChange: () => {
        syncPrefUI();
        if (Aether.Storage.getPrefs().bgmOn && engine.running && !engine.paused) {
          Aether.Audio.startBGM(() => engine.running && !engine.paused);
        }
      }
    });

    // Mode initial overlay text
    ui.overlayBadge.textContent = `${modeCfg.name.toUpperCase()} · ${modeCfg.tag}`;
    ui.overlayMessage.textContent = modeCfg.desc;
    ui.secondaryLabel.textContent = modeCfg.secondaryLabel;
    ui.goalLabel.textContent = modeCfg.goalLabel;

    function getBestDisplayValue() {
      const best = Aether.Storage.getBestForMode(activeMode);
      if (!best) return "000000";
      return String(best.score).padStart(6, "0");
    }

    function updateTimers(snap) {
      if (snap.mode === "sprint" || snap.mode === "zen") {
        ui.secondary.textContent = Aether.formatTime(snap.elapsedMs);
      } else if (snap.mode === "ultra") {
        const left = Math.max(0, Aether.MODES.ultra.durationMs - snap.elapsedMs);
        ui.secondary.textContent = Aether.formatTime(left);
        ui.levelProgress.style.width = `${(left / Aether.MODES.ultra.durationMs) * 100}%`;
        ui.progressText.textContent = `${Math.ceil(left / 1000)}s`;
      }

      // Live overdrive bar during active burn
      if (snap.overdriveActive) {
        const pct = Math.round(snap.overdriveCharge);
        ui.overdriveFill.style.width = `${pct}%`;
        ui.overdrivePct.textContent = `${(snap.overdriveTimer / 1000).toFixed(1)}s`;
      }
    }

    function updateHUD(snap) {
      ui.score.textContent = String(snap.score).padStart(6, "0");
      ui.level.textContent = String(snap.level).padStart(2, "0");
      ui.lines.textContent = String(snap.lines).padStart(2, "0");
      ui.combo.textContent = `×${snap.combo}`;

      if (snap.mode === "marathon") {
        const bestSaved = Aether.Storage.getBestForMode("marathon");
        const bestScore = Math.max(snap.score, bestSaved ? bestSaved.score : 0);
        ui.secondary.textContent = String(bestScore).padStart(6, "0");
        const prog = snap.lines % 10;
        ui.levelProgress.style.width = `${prog * 10}%`;
        ui.progressText.textContent = `${prog} / 10`;
      } else if (snap.mode === "sprint") {
        const target = Aether.MODES.sprint.targetLines;
        const pct = Math.min(100, (snap.lines / target) * 100);
        ui.levelProgress.style.width = `${pct}%`;
        ui.progressText.textContent = `${Math.min(snap.lines, target)} / ${target}`;
        ui.secondary.textContent = Aether.formatTime(snap.elapsedMs);
      } else if (snap.mode === "ultra") {
        updateTimers(snap);
      } else if (snap.mode === "zen") {
        const prog = snap.lines % 15;
        ui.levelProgress.style.width = `${(prog / 15) * 100}%`;
        ui.progressText.textContent = `${snap.lines} LINES`;
        ui.secondary.textContent = Aether.formatTime(snap.elapsedMs);
      }

      // Hold slot state
      ui.holdWrap.classList.toggle("locked", !snap.canHold && snap.running);
      ui.holdStatus.textContent = !snap.holdType ? "EMPTY" : (snap.canHold ? "READY" : "LOCKED");

      // Overdrive meter
      const ovPct = Math.round(snap.overdriveCharge);
      ui.overdriveFill.style.width = `${ovPct}%`;
      ui.overdriveState.textContent = snap.overdriveActive ? "OVERDRIVE ACTIVE!" : "PRISM ENERGY";
      ui.overdrivePct.textContent = snap.overdriveActive ? `${(snap.overdriveTimer / 1000).toFixed(1)}s` : `${ovPct}%`;
      ui.overdriveTag.textContent = snap.overdriveActive ? "ACTIVE 1.5×" : "1.5×";

      // Center status chip
      if (!snap.running) ui.gridStatus.textContent = snap.gameOver ? "ENDED" : "READY";
      else if (snap.paused) ui.gridStatus.textContent = "PAUSED";
      else if (snap.dangerActive) ui.gridStatus.textContent = "DANGER";
      else if (snap.overdriveActive) ui.gridStatus.textContent = "OVERDRIVE 1.5×";
      else ui.gridStatus.textContent = snap.b2b > 1 ? `B2B ×${snap.b2b}` : (snap.combo > 1 ? `FLOW ×${snap.combo}` : "LIVE");
    }

    function startNewRun() {
      ui.overlay.classList.add("hidden");
      ui.overlayScore.hidden = true;
      ui.saveRunBox.hidden = true;
      ui.overlayHallLink.hidden = true;
      ui.pauseBtn.disabled = false;
      ui.pauseBtn.textContent = "Ⅱ PAUSE";
      engine.start(activeMode);
    }

    ui.overlayStartBtn.addEventListener("click", () => {
      if (engine.paused) engine.togglePause();
      else startNewRun();
    });
    ui.pauseBtn.addEventListener("click", () => engine.togglePause());
    ui.restartBtn.addEventListener("click", startNewRun);

    ui.saveRunBtn.addEventListener("click", () => {
      if (!lastRunResult || savedCurrentRun) return;
      const playerName = ui.runPlayerName.value.trim() || "VioletPlayer";
      Aether.Storage.savePrefs({ playerName });
      Aether.Storage.addRecord(Object.assign({}, lastRunResult, { player: playerName }));
      savedCurrentRun = true;
      ui.saveRunBtn.disabled = true;
      ui.saveRunBtn.textContent = "✓ TERSIMPAN DI HALL OF FAME";
      Aether.Audio.sfxLevelUp();
      Aether.Shell.toast("SKOR DISIMPAN KE HALL OF FAME!");
    });

    /* === PREFERENCES & QUICK SETTINGS MODAL === */
    function syncPrefUI() {
      const p = Aether.Storage.getPrefs();
      Aether.Shell.applyPrefs(p);
      ui.bgmBtn.classList.toggle("is-active", p.bgmOn);
      ui.bgmBtn.classList.toggle("is-off", !p.bgmOn);
      ui.sfxBtn.classList.toggle("is-active", p.sfxOn);
      ui.sfxBtn.classList.toggle("is-off", !p.sfxOn);
      ui.glowBtn.classList.toggle("is-active", p.glowOn);
      ui.glowBtn.classList.toggle("is-off", !p.glowOn);

      [
        [ui.modalBgmToggle, p.bgmOn],
        [ui.modalSfxToggle, p.sfxOn],
        [ui.modalGlowToggle, p.glowOn],
        [ui.modalGhostToggle, p.ghostOn],
        [ui.modalGridToggle, p.gridOn],
        [ui.modalShakeToggle, p.shakeOn]
      ].forEach(([btn, on]) => {
        btn.textContent = on ? "ON" : "OFF";
        btn.classList.toggle("off", !on);
      });
      engine.renderNow();
    }

    function flipPref(key, label) {
      const curr = Aether.Storage.getPrefs()[key];
      const next = Aether.Storage.savePrefs({ [key]: !curr });
      syncPrefUI();
      if (key === "bgmOn") {
        if (next.bgmOn && engine.running && !engine.paused) {
          Aether.Audio.startBGM(() => engine.running && !engine.paused);
        } else {
          Aether.Audio.stopBGM();
        }
      }
      if (next.sfxOn) Aether.Audio.sfxClick();
      Aether.Shell.toast(`${label} ${next[key] ? "ON" : "OFF"}`);
    }

    ui.bgmBtn.addEventListener("click", () => flipPref("bgmOn", "BGM"));
    ui.sfxBtn.addEventListener("click", () => flipPref("sfxOn", "SFX"));
    ui.glowBtn.addEventListener("click", () => flipPref("glowOn", "AURORA GLOW"));
    ui.modalBgmToggle.addEventListener("click", () => flipPref("bgmOn", "BGM"));
    ui.modalSfxToggle.addEventListener("click", () => flipPref("sfxOn", "SFX"));
    ui.modalGlowToggle.addEventListener("click", () => flipPref("glowOn", "AURORA GLOW"));
    ui.modalGhostToggle.addEventListener("click", () => flipPref("ghostOn", "GHOST PIECE"));
    ui.modalGridToggle.addEventListener("click", () => flipPref("gridOn", "GRID LINES"));
    ui.modalShakeToggle.addEventListener("click", () => flipPref("shakeOn", "SCREEN SHAKE"));

    function openModal() {
      Aether.Audio.sfxClick();
      if (engine.running && !engine.paused) engine.togglePause();
      ui.settingsModal.classList.remove("hidden");
    }
    function closeModal() {
      Aether.Audio.sfxClick();
      ui.settingsModal.classList.add("hidden");
    }
    $("quickSettingsBtn").addEventListener("click", openModal);
    $("closeModalBtn").addEventListener("click", closeModal);
    $("modalDoneBtn").addEventListener("click", closeModal);
    ui.settingsModal.addEventListener("click", (e) => {
      if (e.target === ui.settingsModal) closeModal();
    });

    /* === RESPONSIVE BOARD RESIZE === */
    function resizeBoard() {
      const isMobile = global.innerWidth <= 900;
      let cell;
      if (isMobile) {
        const maxW = Math.min(310, global.innerWidth - 64);
        cell = Math.max(18, Math.floor(maxW / Aether.CONST.COLS));
      } else {
        const availH = Math.min(global.innerHeight - 230, 560);
        const availW = Math.min(300, global.innerWidth - 560);
        cell = Math.max(19, Math.min(27, Math.floor(availH / Aether.CONST.ROWS), Math.floor(availW / Aether.CONST.COLS)));
      }
      renderer.cell = cell;
      canvas.width = Aether.CONST.COLS * cell;
      canvas.height = Aether.CONST.ROWS * cell;
      canvas.style.width = `${canvas.width}px`;
      canvas.style.height = `${canvas.height}px`;
      engine.renderNow();
    }
    global.addEventListener("resize", resizeBoard);

    /* === SMOOTH DAS / ARR KEYBOARD HANDLING === */
    const dasTimers = { left: null, right: null, down: null };
    const dasIntervals = { left: null, right: null, down: null };

    function stopDas(dir) {
      clearTimeout(dasTimers[dir]);
      clearInterval(dasIntervals[dir]);
      dasTimers[dir] = null;
      dasIntervals[dir] = null;
    }

    function startDas(dir, action) {
      if (dasTimers[dir] || dasIntervals[dir]) return;
      const fast = Aether.Storage.getPrefs().dasPreset === "fast";
      const delay = dir === "down" ? 60 : (fast ? 115 : 165);
      const rate = dir === "down" ? 45 : (fast ? 34 : 52);
      action();
      dasTimers[dir] = setTimeout(() => {
        dasIntervals[dir] = setInterval(action, rate);
      }, delay);
    }

    document.addEventListener("keydown", (e) => {
      if (document.activeElement === ui.runPlayerName) return;
      if (["ArrowLeft", "ArrowRight", "ArrowDown", "ArrowUp", "Space"].includes(e.code)) {
        e.preventDefault();
      }
      if (e.code === "Escape" && !ui.settingsModal.classList.contains("hidden")) {
        closeModal();
        return;
      }
      if (e.code === "KeyP" && !e.repeat) { engine.togglePause(); return; }
      if (e.code === "KeyM" && !e.repeat) { flipPref("bgmOn", "BGM"); return; }
      if (e.code === "KeyR" && !e.repeat && ui.settingsModal.classList.contains("hidden") && engine.gameOver) {
        startNewRun();
        return;
      }
      if (!engine.running || engine.paused) return;

      switch (e.code) {
        case "ArrowLeft":
          if (!e.repeat) { stopDas("right"); startDas("left", () => engine.move(-1)); }
          break;
        case "ArrowRight":
          if (!e.repeat) { stopDas("left"); startDas("right", () => engine.move(1)); }
          break;
        case "ArrowDown":
          if (!e.repeat) startDas("down", () => engine.softDrop());
          break;
        case "ArrowUp":
        case "KeyX":
          if (!e.repeat) engine.rotate(1);
          break;
        case "KeyZ":
          if (!e.repeat) engine.rotate(-1);
          break;
        case "KeyA":
          if (!e.repeat) engine.rotate(2);
          break;
        case "Space":
          if (!e.repeat) engine.hardDrop();
          break;
        case "KeyC":
        case "ShiftLeft":
        case "ShiftRight":
          if (!e.repeat) engine.hold();
          break;
      }
    });

    document.addEventListener("keyup", (e) => {
      if (e.code === "ArrowLeft") stopDas("left");
      if (e.code === "ArrowRight") stopDas("right");
      if (e.code === "ArrowDown") stopDas("down");
    });

    global.addEventListener("blur", () => {
      stopDas("left"); stopDas("right"); stopDas("down");
    });

    /* === TOUCH PAD BINDINGS === */
    function bindTouch(id, action, repeat) {
      const el = $(id);
      if (!el) return;
      let t = null, iv = null;
      const stop = () => { clearTimeout(t); clearInterval(iv); t = iv = null; };
      el.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        action();
        if (repeat) t = setTimeout(() => { iv = setInterval(action, 75); }, 180);
      });
      ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => el.addEventListener(ev, stop));
      el.addEventListener("contextmenu", (e) => e.preventDefault());
    }

    bindTouch("btnLeft", () => engine.move(-1), true);
    bindTouch("btnRight", () => engine.move(1), true);
    bindTouch("btnDown", () => engine.softDrop(), true);
    bindTouch("btnRotate", () => engine.rotate(1));
    bindTouch("btnHold", () => engine.hold());
    bindTouch("btnHardDrop", () => engine.hardDrop());

    // Initial bootstrap
    resizeBoard();
    syncPrefUI();
    ui.secondary.textContent = activeMode === "marathon" ? getBestDisplayValue() : (activeMode === "ultra" ? "02:00.0" : "00:00.0");
    updateHUD(engine.getSnapshot());
  });
})(window);
