/* === HOME HUB PAGE CONTROLLER & LIVE AMBIENT TETRIS SHOWCASE === */
(function (global) {
  "use strict";

  const Aether = global.Aether;

  document.addEventListener("DOMContentLoaded", () => {
    Aether.Shell.initNav("home", {
      onThemeChange: () => { /* demo canvas auto-reads current theme each frame */ }
    });

    hydrateMetrics();
    renderModeCards();
    startAmbientDemo();
  });

  function hydrateMetrics() {
    const career = Aether.Storage.getCareer();
    const prefs = Aether.Storage.getPrefs();
    const rank = Aether.getRank(career.totalLines);

    const bestScoreEl = document.getElementById("hubBestScore");
    const bestSprintEl = document.getElementById("hubBestSprint");
    const totalLinesEl = document.getElementById("hubTotalLines");
    const rankEl = document.getElementById("hubRankBadge");
    const nameEl = document.getElementById("hubPlayerName");

    if (bestScoreEl) bestScoreEl.textContent = String(career.bestScore || 0).padStart(6, "0");
    if (bestSprintEl) bestSprintEl.textContent = career.bestSprintMs ? Aether.formatTime(career.bestSprintMs) : "--:--.-";
    if (totalLinesEl) totalLinesEl.textContent = String(career.totalLines || 0);
    if (rankEl) rankEl.textContent = rank.name.toUpperCase();
    if (nameEl) nameEl.textContent = prefs.playerName || "VioletPlayer";
  }

  function renderModeCards() {
    const grid = document.getElementById("modeGrid");
    if (!grid) return;
    grid.innerHTML = "";

    Object.values(Aether.MODES).forEach((mode) => {
      const best = Aether.Storage.getBestForMode(mode.id);
      let bestLabel = "BELUM ADA REKOR";
      if (best) {
        bestLabel = mode.id === "sprint"
          ? `BEST ${Aether.formatTime(best.timeMs)}`
          : `BEST ${best.score.toLocaleString("id-ID")}`;
      }

      const card = document.createElement("a");
      card.className = "glass-card mode-card";
      card.href = `play.html?mode=${mode.id}`;
      card.innerHTML = `
        <div class="mode-top">
          <div class="mode-icon">${mode.icon}</div>
          <span class="mode-tag">${mode.tag}</span>
        </div>
        <h3 class="mode-name">${mode.name}</h3>
        <p class="mode-desc">${mode.desc}</p>
        <div class="mode-footer">
          <span>${bestLabel}</span>
          <span>MAIN →</span>
        </div>
      `;
      card.addEventListener("mouseenter", () => {
        if (Aether.Audio) Aether.Audio.sfxMove();
      });
      grid.appendChild(card);
    });
  }

  /* Ambient mini-Tetris animation inside Hero Glass Card */
  function startAmbientDemo() {
    const canvas = document.getElementById("demoCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const COLS = 10;
    const ROWS = 13;
    const CELL = 22;
    const types = Object.keys(Aether.SHAPES);

    let grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
    let active = spawnDemoPiece();
    let lastStep = 0;

    function spawnDemoPiece() {
      const type = types[Math.floor(Math.random() * types.length)];
      const matrix = Aether.SHAPES[type].map((r) => [...r]);
      const maxX = Math.max(0, COLS - matrix[0].length);
      return {
        type,
        matrix,
        x: Math.floor(Math.random() * (maxX + 1)),
        y: -1,
        targetX: Math.floor(Math.random() * (maxX + 1))
      };
    }

    function canPlace(matrix, x, y) {
      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          if (!matrix[r][c]) continue;
          const nx = x + c, ny = y + r;
          if (nx < 0 || nx >= COLS || ny >= ROWS) return false;
          if (ny >= 0 && grid[ny][nx]) return false;
        }
      }
      return true;
    }

    function step() {
      if (active.x < active.targetX && canPlace(active.matrix, active.x + 1, active.y)) {
        active.x++;
      } else if (active.x > active.targetX && canPlace(active.matrix, active.x - 1, active.y)) {
        active.x--;
      }

      if (canPlace(active.matrix, active.x, active.y + 1)) {
        active.y++;
      } else {
        // Lock into demo grid
        let overflow = false;
        active.matrix.forEach((row, r) => {
          row.forEach((v, c) => {
            if (!v) return;
            if (active.y + r < 2) overflow = true;
            if (active.y + r >= 0 && active.y + r < ROWS) {
              grid[active.y + r][active.x + c] = active.type;
            }
          });
        });

        // Clear full rows
        for (let r = ROWS - 1; r >= 0; r--) {
          if (grid[r].every(Boolean)) {
            grid.splice(r, 1);
            grid.unshift(Array(COLS).fill(null));
            r++;
          }
        }

        if (overflow) {
          grid = Array.from({ length: ROWS }, () => Array(COLS).fill(null));
        }
        active = spawnDemoPiece();
      }
    }

    function drawDemo(now) {
      if (now - lastStep > 240) {
        step();
        lastStep = now;
      }

      const theme = Aether.Renderer.getTheme();
      const palette = theme.palette;

      ctx.fillStyle = theme.boardBg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = theme.gridLine;
      ctx.lineWidth = 1;
      for (let x = 1; x < COLS; x++) {
        ctx.beginPath(); ctx.moveTo(x * CELL + 0.5, 0); ctx.lineTo(x * CELL + 0.5, canvas.height); ctx.stroke();
      }
      for (let y = 1; y < ROWS; y++) {
        ctx.beginPath(); ctx.moveTo(0, y * CELL + 0.5); ctx.lineTo(canvas.width, y * CELL + 0.5); ctx.stroke();
      }

      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c]) {
            Aether.Renderer.drawCrystalBlock(ctx, c, r, CELL, palette[grid[r][c]]);
          }
        }
      }

      // Ghost preview in demo
      let gy = active.y;
      while (canPlace(active.matrix, active.x, gy + 1)) gy++;
      active.matrix.forEach((row, r) => {
        row.forEach((v, c) => {
          if (v && gy + r >= 0) {
            Aether.Renderer.drawCrystalBlock(ctx, active.x + c, gy + r, CELL, palette[active.type], { ghost: true });
          }
        });
      });

      active.matrix.forEach((row, r) => {
        row.forEach((v, c) => {
          if (v && active.y + r >= 0) {
            Aether.Renderer.drawCrystalBlock(ctx, active.x + c, active.y + r, CELL, palette[active.type], { overdrive: true });
          }
        });
      });

      requestAnimationFrame(drawDemo);
    }

    requestAnimationFrame(drawDemo);
  }
})(window);
