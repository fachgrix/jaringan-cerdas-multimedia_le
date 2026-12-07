/* === AETHERSTACK CORE TETRIS ENGINE (SRS, LOCK DELAY, T-SPIN, OVERDRIVE, 4 MODES) === */
(function (global) {
  "use strict";

  const Aether = (global.Aether = global.Aether || {});
  const C = Aether.CONST;
  const TYPES = Object.keys(Aether.SHAPES);

  class TetrisEngine {
    constructor(renderer, hooks) {
      this.renderer = renderer;
      this.hooks = hooks || {};
      this.mode = "marathon";

      this.board = this.emptyBoard();
      this.bag = [];
      this.nextQueue = [];
      this.current = null;
      this.holdType = null;
      this.canHold = true;

      this.score = 0;
      this.lines = 0;
      this.level = 1;
      this.combo = 0;
      this.maxCombo = 0;
      this.b2b = 0;
      this.tSpins = 0;
      this.quads = 0;

      this.overdriveCharge = 0;
      this.overdriveActive = false;
      this.overdriveTimer = 0;

      this.running = false;
      this.paused = false;
      this.gameOver = false;
      this.completed = false;
      this.dangerActive = false;
      this.elapsedMs = 0;

      this.dropTimer = 0;
      this.dropSpeed = 840;
      this.lockTimer = 0;
      this.lockResets = 0;
      this.lastMoveWasRotate = false;

      this.clearing = [];
      this.clearTimer = 0;
      this.pendingClearMeta = null;

      this.lastTime = 0;
      this.raf = null;
    }

    emptyBoard() {
      return Array.from({ length: C.ROWS }, () => Array(C.COLS).fill(null));
    }

    setMode(modeId) {
      this.mode = Aether.MODES[modeId] ? modeId : "marathon";
    }

    shuffledType() {
      if (!this.bag.length) {
        this.bag = [...TYPES];
        for (let i = this.bag.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [this.bag[i], this.bag[j]] = [this.bag[j], this.bag[i]];
        }
      }
      return this.bag.pop();
    }

    makePiece(type) {
      const matrix = Aether.SHAPES[type].map((row) => [...row]);
      return {
        type,
        matrix,
        x: Math.floor(C.COLS / 2) - Math.ceil(matrix[0].length / 2),
        y: type === "I" ? -1 : 0
      };
    }

    refillQueue() {
      while (this.nextQueue.length < C.NEXT_QUEUE_SIZE) {
        this.nextQueue.push(this.makePiece(this.shuffledType()));
      }
    }

    valid(matrix, x, y) {
      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          if (matrix[r][c]) {
            const nx = x + c;
            const ny = y + r;
            if (nx < 0 || nx >= C.COLS || ny >= C.ROWS) return false;
            if (ny >= 0 && this.board[ny][nx]) return false;
          }
        }
      }
      return true;
    }

    rotateMatrix(matrix, dir) {
      const n = matrix.length;
      const out = Array.from({ length: n }, () => Array(n).fill(0));
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          if (dir === 1) out[c][n - 1 - r] = matrix[r][c];
          else if (dir === -1) out[n - 1 - c][r] = matrix[r][c];
          else out[n - 1 - r][n - 1 - c] = matrix[r][c];
        }
      }
      return out;
    }

    isGrounded() {
      return this.current && !this.valid(this.current.matrix, this.current.x, this.current.y + 1);
    }

    touchLockReset() {
      if (this.isGrounded() && this.lockResets < C.MAX_LOCK_RESETS) {
        this.lockTimer = 0;
        this.lockResets++;
      }
    }

    ghostY() {
      if (!this.current) return null;
      let y = this.current.y;
      while (this.valid(this.current.matrix, this.current.x, y + 1)) y++;
      return y;
    }

    move(dx) {
      if (!this.running || this.paused || this.clearing.length || !this.current) return false;
      if (this.valid(this.current.matrix, this.current.x + dx, this.current.y)) {
        this.current.x += dx;
        this.lastMoveWasRotate = false;
        this.touchLockReset();
        Aether.Audio.sfxMove();
        this.renderNow();
        return true;
      }
      return false;
    }

    rotate(dir = 1) {
      if (!this.running || this.paused || this.clearing.length || !this.current) return false;
      if (this.current.type === "O") return false;
      const rotated = this.rotateMatrix(this.current.matrix, dir);
      const kicks = this.current.type === "I"
        ? [[0,0],[-1,0],[1,0],[-2,0],[2,0],[0,-1],[-1,-1],[1,-1],[0,1]]
        : [[0,0],[-1,0],[1,0],[0,-1],[-1,-1],[1,-1],[-1,1],[1,1],[0,1],[-2,0],[2,0]];

      for (const [dx, dy] of kicks) {
        if (this.valid(rotated, this.current.x + dx, this.current.y + dy)) {
          this.current.matrix = rotated;
          this.current.x += dx;
          this.current.y += dy;
          this.lastMoveWasRotate = true;
          this.touchLockReset();
          Aether.Audio.sfxRotate();
          this.renderNow();
          return true;
        }
      }
      return false;
    }

    softDrop() {
      if (!this.running || this.paused || this.clearing.length || !this.current) return;
      if (this.valid(this.current.matrix, this.current.x, this.current.y + 1)) {
        this.current.y++;
        this.lastMoveWasRotate = false;
        this.score += this.overdriveActive ? 2 : 1;
        this.dropTimer = 0;
        Aether.Audio.sfxSoftDrop();
        this.emitUpdate();
        this.renderNow();
      } else {
        this.lockPiece();
      }
    }

    hardDrop() {
      if (!this.running || this.paused || this.clearing.length || !this.current) return;
      const startY = this.current.y;
      let dist = 0;
      while (this.valid(this.current.matrix, this.current.x, this.current.y + 1)) {
        this.current.y++;
        dist++;
      }
      if (dist > 0) this.lastMoveWasRotate = false;
      this.renderer.addDropTrail(this.current, startY, this.current.y);
      const bonus = Math.round(dist * 2 * (this.overdriveActive ? C.OVERDRIVE_MULTIPLIER : 1));
      this.score += bonus;

      const palette = Aether.Renderer.getTheme().palette;
      const color = palette[this.current.type];
      const cx = (this.current.x + this.current.matrix[0].length / 2) * this.renderer.cell;
      const cy = (this.current.y + this.current.matrix.length * 0.72) * this.renderer.cell;

      this.renderer.burst(cx, cy, 14, color);
      this.renderer.addShockwave(cx, cy, color, this.renderer.cell * 2.4);
      if (dist >= 5) this.renderer.addPopup(`+${bonus}`, cx, cy - 12, color, 0.9);

      Aether.Audio.sfxHardDrop();
      if (this.hooks.onShake) this.hooks.onShake("hard");

      this.lockPiece();
      this.renderNow();
    }

    hold() {
      if (!this.running || this.paused || this.clearing.length || !this.current || !this.canHold) return;
      Aether.Audio.sfxHold();
      const outType = this.current.type;
      if (!this.holdType) {
        this.holdType = outType;
        this.spawn();
      } else {
        const inType = this.holdType;
        this.holdType = outType;
        this.current = this.makePiece(inType);
        if (!this.valid(this.current.matrix, this.current.x, this.current.y)) {
          this.handleTopOut();
          return;
        }
      }
      this.canHold = false;
      this.dropTimer = 0;
      this.lockTimer = 0;
      this.lockResets = 0;
      this.lastMoveWasRotate = false;
      this.renderer.drawHold(this.holdType);
      this.emitUpdate();
      this.renderNow();
    }

    detectTSpin() {
      if (!this.current || this.current.type !== "T" || !this.lastMoveWasRotate) return false;
      const cx = this.current.x + 1;
      const cy = this.current.y + 1;
      const corners = [
        [cx - 1, cy - 1],
        [cx + 1, cy - 1],
        [cx - 1, cy + 1],
        [cx + 1, cy + 1]
      ];
      let blocked = 0;
      for (const [x, y] of corners) {
        if (x < 0 || x >= C.COLS || y < 0 || y >= C.ROWS || (y >= 0 && this.board[y][x])) {
          blocked++;
        }
      }
      return blocked >= 3;
    }

    addOverdriveEnergy(amount) {
      if (this.overdriveActive) return;
      this.overdriveCharge = Math.min(C.OVERDRIVE_MAX, this.overdriveCharge + amount);
      if (this.overdriveCharge >= C.OVERDRIVE_MAX) {
        this.overdriveActive = true;
        this.overdriveTimer = C.OVERDRIVE_DURATION_MS;
        Aether.Audio.sfxOverdrive();
        this.renderer.addPopup("AMETHYST OVERDRIVE! 1.5×", this.renderer.canvas.width / 2, this.renderer.canvas.height * 0.28, "#e879f9", 1.15);
        this.renderer.addShockwave(this.renderer.canvas.width / 2, this.renderer.canvas.height / 2, "#e879f9", this.renderer.canvas.width * 0.65);
        if (this.hooks.onToast) this.hooks.onToast("AMETHYST OVERDRIVE ACTIVATED! (1.5× SCORE)");
        if (this.hooks.onOverdriveChange) this.hooks.onOverdriveChange(true);
        Aether.Storage.updateCareer((c) => { c.overdrivesTriggered += 1; });
        this.tryUnlock("overdrive_on");
      }
    }

    lockPiece() {
      if (!this.current) return;
      const isTSpin = this.detectTSpin();

      for (let r = 0; r < this.current.matrix.length; r++) {
        for (let c = 0; c < this.current.matrix[r].length; c++) {
          if (this.current.matrix[r][c]) {
            const y = this.current.y + r;
            const x = this.current.x + c;
            if (y < 0) {
              this.handleTopOut();
              return;
            }
            this.board[y][x] = this.current.type;
          }
        }
      }

      Aether.Audio.sfxLock();
      this.canHold = true;
      this.lockTimer = 0;
      this.lockResets = 0;
      this.checkLines(isTSpin);
    }

    checkLines(isTSpin) {
      const full = [];
      for (let r = 0; r < C.ROWS; r++) {
        if (this.board[r].every(Boolean)) full.push(r);
      }

      if (full.length) {
        this.clearing = full;
        this.clearTimer = 220;
        this.combo++;
        if (this.combo > this.maxCombo) this.maxCombo = this.combo;

        const isDifficult = full.length === 4 || isTSpin;
        const b2bBonus = isDifficult && this.b2b > 0;
        this.b2b = isDifficult ? this.b2b + 1 : 0;

        let basePoints = isTSpin ? C.TSPIN_POINTS[Math.min(full.length, 3)] : C.LINE_POINTS[full.length];
        basePoints *= this.level;
        if (b2bBonus) basePoints = Math.round(basePoints * 1.5);
        const comboBonus = this.combo > 1 ? (this.combo - 1) * 75 * this.level : 0;
        let gained = basePoints + comboBonus;
        if (this.overdriveActive) gained = Math.round(gained * C.OVERDRIVE_MULTIPLIER);

        this.pendingClearMeta = { count: full.length, isTSpin, b2bBonus, gained };

        Aether.Audio.sfxLineClear(full.length, this.combo, isTSpin);
        const midY = full[Math.floor(full.length / 2)] * this.renderer.cell + this.renderer.cell / 2;
        const palette = Aether.Renderer.getTheme().palette;
        this.renderer.burst(this.renderer.canvas.width * 0.22, midY, 14, palette.T);
        this.renderer.burst(this.renderer.canvas.width * 0.5, midY, 20, "#f5d0fe");
        this.renderer.burst(this.renderer.canvas.width * 0.78, midY, 14, palette.I);
        this.renderer.addShockwave(this.renderer.canvas.width / 2, midY, isTSpin ? "#e879f9" : "#c084fc", this.renderer.canvas.width * 0.55);

        let label = full.length === 4 ? "PRISM QUAD!" : full.length === 3 ? "TRIPLE!" : full.length === 2 ? "DOUBLE!" : "CLEAR!";
        if (isTSpin) label = `T-SPIN ${full.length === 3 ? "TRIPLE" : full.length === 2 ? "DOUBLE" : "SINGLE"}!`;
        if (b2bBonus) label = `B2B ${label}`;

        if (full.length === 4 || isTSpin) {
          if (this.hooks.onShake) this.hooks.onShake("quad");
        }
        if (this.hooks.onToast) this.hooks.onToast(`${label} +${gained.toLocaleString("id-ID")}`);

        this.renderer.addPopup(label, this.renderer.canvas.width / 2, midY - 12, full.length === 4 || isTSpin ? "#fcd34d" : "#faf5ff", full.length === 4 || isTSpin ? 1.15 : 1.0);
        if (this.combo > 1) {
          this.renderer.addPopup(`COMBO ×${this.combo}`, this.renderer.canvas.width / 2, midY + 14, "#e879f9", 0.96);
        }

        // Charge Amethyst Overdrive
        const chargeGain = full.length * 14 + (isTSpin ? 24 : 0) + (full.length === 4 ? 22 : 0) + Math.min(this.combo * 5, 25);
        this.addOverdriveEnergy(chargeGain);
      } else {
        if (isTSpin) {
          const tMini = 250 * this.level;
          this.score += tMini;
          this.renderer.addPopup(`T-SPIN +${tMini}`, this.renderer.canvas.width / 2, this.renderer.canvas.height * 0.45, "#c084fc", 0.95);
        }
        this.combo = 0;
        this.spawn();
      }
      this.evaluateDanger();
      this.emitUpdate();
    }

    finishClear() {
      const meta = this.pendingClearMeta || { count: this.clearing.length, isTSpin: false, gained: 0 };
      const count = this.clearing.length;
      this.clearing.sort((a, b) => b - a).forEach((r) => this.board.splice(r, 1));
      for (let i = 0; i < count; i++) this.board.unshift(Array(C.COLS).fill(null));

      this.score += meta.gained;
      this.lines += count;
      if (count === 4) {
        this.quads++;
        this.tryUnlock("quad_master");
      }
      if (meta.isTSpin) {
        this.tSpins++;
        this.tryUnlock("tspin_arch");
      }
      if (this.combo >= 5) this.tryUnlock("combo_5");
      if (this.score >= 20000) this.tryUnlock("score_20k");

      // Perfect Clear / All Clear check!
      const isAllClear = this.board.every((row) => row.every((cell) => !cell));
      if (isAllClear) {
        const acBonus = 2000 * this.level;
        this.score += acBonus;
        this.renderer.addPopup(`ALL CLEAR! +${acBonus}`, this.renderer.canvas.width / 2, this.renderer.canvas.height * 0.4, "#5eead4", 1.25);
        if (this.hooks.onToast) this.hooks.onToast("PERFECT ALL CLEAR!");
        Aether.Audio.sfxLevelUp();
      }

      // Leveling logic
      if (this.mode === "marathon" || this.mode === "ultra") {
        const nextLvl = Math.floor(this.lines / 10) + 1;
        if (nextLvl > this.level) {
          this.level = nextLvl;
          this.renderer.addPopup(`LEVEL ${this.level}`, this.renderer.canvas.width / 2, this.renderer.canvas.height * 0.34, "#c084fc", 1.15);
          if (this.hooks.onToast) this.hooks.onToast(`LEVEL ${this.level} UNLOCKED`);
          Aether.Audio.sfxLevelUp();
        }
        this.dropSpeed = Math.max(85, 840 - (this.level - 1) * 66);
      } else if (this.mode === "sprint") {
        this.level = Math.floor(this.lines / 10) + 1;
        this.dropSpeed = Math.max(240, 720 - (this.level - 1) * 50);
      } else if (this.mode === "zen") {
        this.level = Math.floor(this.lines / 15) + 1;
        this.dropSpeed = 760;
      }

      this.clearing = [];
      this.pendingClearMeta = null;

      // Sprint victory check!
      if (this.mode === "sprint" && this.lines >= Aether.MODES.sprint.targetLines) {
        this.finishRun(true);
        return;
      }

      this.emitUpdate();
      this.spawn();
    }

    handleTopOut() {
      if (this.mode === "zen") {
        // Zen mode dissolves top 6 rows peacefully instead of ending game
        for (let r = 0; r < 6; r++) {
          this.board[r] = Array(C.COLS).fill(null);
        }
        this.renderer.burst(this.renderer.canvas.width / 2, this.renderer.cell * 3, 28, "#c084fc");
        this.renderer.addPopup("ZEN DISSOLVE", this.renderer.canvas.width / 2, this.renderer.cell * 3, "#e9d5ff", 1.05);
        if (this.hooks.onToast) this.hooks.onToast("ZEN FLOW: KRISTAL ATAS MENCAIR");
        this.spawn();
        return;
      }
      this.finishRun(false);
    }

    spawn() {
      this.refillQueue();
      this.current = this.nextQueue.shift();
      this.refillQueue();
      this.lockTimer = 0;
      this.lockResets = 0;
      this.lastMoveWasRotate = false;
      this.renderer.drawNextQueue(this.nextQueue);
      this.evaluateDanger();
      if (!this.valid(this.current.matrix, this.current.x, this.current.y)) {
        this.handleTopOut();
      }
    }

    evaluateDanger() {
      let highStack = false;
      for (let r = 0; r < 5; r++) {
        if (this.board[r] && this.board[r].some(Boolean)) {
          highStack = true;
          break;
        }
      }
      this.dangerActive = highStack && this.running && !this.gameOver && this.mode !== "zen";
      if (this.hooks.onDangerChange) this.hooks.onDangerChange(this.dangerActive);
    }

    tryUnlock(achId) {
      if (Aether.Storage.unlockAchievement(achId)) {
        const ach = Aether.ACHIEVEMENTS.find((a) => a.id === achId);
        if (ach && this.hooks.onToast) {
          this.hooks.onToast(`ACHIEVEMENT: ${ach.icon} ${ach.title.toUpperCase()}`);
        }
      }
    }

    start(modeId) {
      if (modeId) this.setMode(modeId);
      Aether.Audio.ensureContext();
      if (this.raf !== null) cancelAnimationFrame(this.raf);
      this.raf = null;

      this.board = this.emptyBoard();
      this.bag = [];
      this.nextQueue = [];
      this.holdType = null;
      this.canHold = true;

      this.score = 0;
      this.lines = 0;
      this.level = 1;
      this.combo = 0;
      this.maxCombo = 0;
      this.b2b = 0;
      this.tSpins = 0;
      this.quads = 0;

      this.overdriveCharge = 0;
      this.overdriveActive = false;
      this.overdriveTimer = 0;

      this.running = true;
      this.paused = false;
      this.gameOver = false;
      this.completed = false;
      this.dangerActive = false;
      this.elapsedMs = 0;

      this.dropTimer = 0;
      this.dropSpeed = this.mode === "sprint" ? 720 : (this.mode === "zen" ? 760 : 840);
      this.lockTimer = 0;
      this.lockResets = 0;
      this.clearing = [];
      this.pendingClearMeta = null;

      this.renderer.clearEffects();
      this.refillQueue();
      this.spawn();
      this.renderer.drawHold(null);

      if (this.hooks.onOverdriveChange) this.hooks.onOverdriveChange(false);
      if (this.hooks.onDangerChange) this.hooks.onDangerChange(false);
      this.emitUpdate();

      this.lastTime = performance.now();
      this.raf = requestAnimationFrame((t) => this.loop(t));
      Aether.Audio.startBGM(() => this.running && !this.paused);
      Aether.Audio.sfxHold();
    }

    togglePause() {
      if (!this.running || this.gameOver) return;
      this.paused = !this.paused;
      if (this.paused) {
        if (this.raf !== null) cancelAnimationFrame(this.raf);
        this.raf = null;
        Aether.Audio.stopBGM();
      } else {
        this.lastTime = performance.now();
        this.raf = requestAnimationFrame((t) => this.loop(t));
        Aether.Audio.startBGM(() => this.running && !this.paused);
      }
      if (this.hooks.onPauseChange) this.hooks.onPauseChange(this.paused);
      this.emitUpdate();
    }

    finishRun(completed) {
      this.running = false;
      this.gameOver = true;
      this.completed = Boolean(completed);
      this.dangerActive = false;
      this.overdriveActive = false;

      if (this.raf !== null) cancelAnimationFrame(this.raf);
      this.raf = null;
      Aether.Audio.stopBGM();
      if (this.completed) Aether.Audio.sfxVictory();
      else Aether.Audio.sfxGameOver();

      if (this.hooks.onOverdriveChange) this.hooks.onOverdriveChange(false);
      if (this.hooks.onDangerChange) this.hooks.onDangerChange(false);

      // Update career stats
      const career = Aether.Storage.updateCareer((c) => {
        c.gamesPlayed += 1;
        c.totalLines += this.lines;
        c.totalQuads += this.quads;
        c.totalTSpins += this.tSpins;
        if (this.maxCombo > c.bestCombo) c.bestCombo = this.maxCombo;
        if (this.score > c.bestScore) c.bestScore = this.score;
        if (this.mode === "sprint" && this.completed) {
          if (!c.bestSprintMs || this.elapsedMs < c.bestSprintMs) {
            c.bestSprintMs = this.elapsedMs;
          }
        }
      });

      this.tryUnlock("first_game");
      if (this.mode === "sprint" && this.completed) this.tryUnlock("sprint_done");
      if (career.totalLines >= 100) this.tryUnlock("lines_100");
      if (this.score >= 20000) this.tryUnlock("score_20k");

      this.renderNow();
      this.emitUpdate();
      if (this.hooks.onGameEnd) {
        this.hooks.onGameEnd({
          mode: this.mode,
          completed: this.completed,
          score: this.score,
          lines: this.lines,
          level: this.level,
          timeMs: this.elapsedMs,
          maxCombo: this.maxCombo,
          tSpins: this.tSpins,
          quads: this.quads
        });
      }
    }

    loop(now) {
      if (!this.running || this.paused) return;
      const dt = Math.min(now - this.lastTime, 50);
      this.lastTime = now;
      this.elapsedMs += dt;

      // Ultra 2-minute countdown check
      if (this.mode === "ultra" && this.elapsedMs >= Aether.MODES.ultra.durationMs) {
        this.elapsedMs = Aether.MODES.ultra.durationMs;
        this.finishRun(true);
        return;
      }

      // Overdrive timer countdown
      if (this.overdriveActive) {
        this.overdriveTimer -= dt;
        this.overdriveCharge = Math.max(0, (this.overdriveTimer / C.OVERDRIVE_DURATION_MS) * C.OVERDRIVE_MAX);
        if (this.overdriveTimer <= 0) {
          this.overdriveActive = false;
          this.overdriveCharge = 0;
          if (this.hooks.onOverdriveChange) this.hooks.onOverdriveChange(false);
        }
      }

      if (this.clearing.length) {
        this.clearTimer -= dt;
        if (this.clearTimer <= 0) this.finishClear();
      } else if (this.current) {
        if (this.isGrounded()) {
          this.lockTimer += dt;
          if (this.lockTimer >= C.LOCK_DELAY_MS) {
            this.lockPiece();
          }
        } else {
          this.lockTimer = 0;
          this.dropTimer += dt;
          if (this.dropTimer >= this.dropSpeed) {
            this.current.y++;
            this.lastMoveWasRotate = false;
            this.dropTimer = 0;
          }
        }
      }

      this.renderNow();
      if (this.hooks.onTick) this.hooks.onTick(this.getSnapshot());
      this.raf = requestAnimationFrame((t) => this.loop(t));
    }

    getSnapshot() {
      return {
        mode: this.mode,
        score: this.score,
        lines: this.lines,
        level: this.level,
        combo: this.combo,
        b2b: this.b2b,
        tSpins: this.tSpins,
        quads: this.quads,
        canHold: this.canHold,
        holdType: this.holdType,
        elapsedMs: this.elapsedMs,
        overdriveCharge: this.overdriveCharge,
        overdriveActive: this.overdriveActive,
        overdriveTimer: this.overdriveTimer,
        running: this.running,
        paused: this.paused,
        gameOver: this.gameOver,
        dangerActive: this.dangerActive
      };
    }

    emitUpdate() {
      if (this.hooks.onStateChange) this.hooks.onStateChange(this.getSnapshot());
    }

    renderNow() {
      this.renderer.render({
        board: this.board,
        current: this.current,
        ghostY: this.ghostY(),
        clearing: this.clearing,
        dangerActive: this.dangerActive,
        overdriveActive: this.overdriveActive,
        lockRatio: this.isGrounded() ? this.lockTimer / C.LOCK_DELAY_MS : 0
      });
    }
  }

  Aether.TetrisEngine = TetrisEngine;
})(window);
