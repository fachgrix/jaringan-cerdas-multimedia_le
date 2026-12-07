/* === AETHERSTACK CRYSTAL-GLASS CANVAS RENDERER === */
(function (global) {
  "use strict";

  const Aether = (global.Aether = global.Aether || {});

  function roundRectPath(context, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    context.beginPath();
    context.moveTo(x + rad, y);
    context.arcTo(x + w, y, x + w, y + h, rad);
    context.arcTo(x + w, y + h, x, y + h, rad);
    context.arcTo(x, y + h, x, y, rad);
    context.arcTo(x, y, x + w, y, rad);
    context.closePath();
  }

  function getTheme(themeId) {
    const id = themeId || (Aether.Storage ? Aether.Storage.getPrefs().theme : "amethyst");
    return Aether.THEMES[id] || Aether.THEMES.amethyst;
  }

  function drawCrystalBlock(context, gx, gy, size, color, options) {
    const opts = options || {};
    const pad = Math.max(1.2, size * 0.075);
    const px = gx * size + pad;
    const py = gy * size + pad;
    const bw = size - pad * 2;
    const bh = size - pad * 2;
    const rad = Math.max(3, size * 0.25);

    context.save();
    if (opts.ghost) {
      roundRectPath(context, px + 1, py + 1, bw - 2, bh - 2, rad);
      context.setLineDash([4, 3]);
      context.globalAlpha = 0.52;
      context.strokeStyle = color;
      context.lineWidth = 1.5;
      context.stroke();
      context.setLineDash([]);
      context.globalAlpha = 0.10;
      context.fillStyle = color;
      context.fill();
      context.restore();
      return;
    }

    // Soft glowing aura during overdrive or highlight
    if (opts.overdrive && size >= 16) {
      context.shadowColor = color;
      context.shadowBlur = 10;
    }

    // Translucent tinted glass body
    roundRectPath(context, px, py, bw, bh, rad);
    context.fillStyle = color;
    context.globalAlpha = opts.alpha !== undefined ? opts.alpha : 0.88;
    context.fill();
    context.shadowBlur = 0;

    // Inner crystal refraction gradient
    const sheen = context.createLinearGradient(px, py, px + bw, py + bh);
    sheen.addColorStop(0, "rgba(255, 255, 255, 0.56)");
    sheen.addColorStop(0.42, "rgba(245, 208, 254, 0.10)");
    sheen.addColorStop(1, "rgba(15, 5, 36, 0.30)");
    context.globalAlpha = 1;
    roundRectPath(context, px, py, bw, bh, rad);
    context.fillStyle = sheen;
    context.fill();

    // Inner crystal facet jewel core
    if (size >= 16) {
      const inset = bw * 0.22;
      roundRectPath(context, px + inset, py + inset, bw - inset * 2, bh - inset * 2, rad * 0.45);
      context.fillStyle = "rgba(255, 255, 255, 0.14)";
      context.fill();

      // Top glossy prism pill
      roundRectPath(context, px + bw * 0.16, py + bh * 0.11, bw * 0.68, bh * 0.21, rad * 0.6);
      context.fillStyle = "rgba(255, 255, 255, 0.46)";
      context.fill();
    }

    // Frosted outer glass rim
    roundRectPath(context, px + 0.5, py + 0.5, bw - 1, bh - 1, rad);
    context.strokeStyle = opts.overdrive ? "rgba(250, 232, 255, 0.65)" : "rgba(255, 255, 255, 0.36)";
    context.lineWidth = 1;
    context.stroke();
    context.restore();
  }

  function drawMiniPiece(context, type, boxX, boxY, boxW, boxH, size, themeId) {
    const matrix = Aether.SHAPES[type];
    if (!matrix) return;
    const palette = getTheme(themeId).palette;
    const color = palette[type];
    let minR = matrix.length, maxR = -1, minC = matrix[0].length, maxC = -1;

    matrix.forEach((row, r) => {
      row.forEach((v, c) => {
        if (v) {
          minR = Math.min(minR, r);
          maxR = Math.max(maxR, r);
          minC = Math.min(minC, c);
          maxC = Math.max(maxC, c);
        }
      });
    });

    const pw = (maxC - minC + 1) * size;
    const ph = (maxR - minR + 1) * size;
    const ox = boxX + (boxW - pw) / 2 - minC * size;
    const oy = boxY + (boxH - ph) / 2 - minR * size;

    matrix.forEach((row, r) => {
      row.forEach((v, c) => {
        if (v) drawCrystalBlock(context, ox / size + c, oy / size + r, size, color);
      });
    });
  }

  class ArenaRenderer {
    constructor(canvas, nextCanvas, holdCanvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.nextCanvas = nextCanvas;
      this.nextCtx = nextCanvas ? nextCanvas.getContext("2d") : null;
      this.holdCanvas = holdCanvas;
      this.holdCtx = holdCanvas ? holdCanvas.getContext("2d") : null;
      this.cell = 26;

      this.particles = [];
      this.dropTrails = [];
      this.shockwaves = [];
      this.popups = [];
    }

    clearEffects() {
      this.particles = [];
      this.dropTrails = [];
      this.shockwaves = [];
      this.popups = [];
    }

    burst(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.1 + Math.random() * 3.8;
        this.particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.6,
          life: 24 + Math.random() * 22,
          maxLife: 46,
          size: 2 + Math.random() * 2.8,
          color
        });
      }
    }

    addShockwave(x, y, color, maxRadius) {
      this.shockwaves.push({
        x,
        y,
        r: 6,
        maxR: maxRadius || this.cell * 3.2,
        color,
        life: 20,
        maxLife: 20
      });
    }

    addDropTrail(piece, startY, endY) {
      if (endY <= startY) return;
      const color = getTheme().palette[piece.type];
      for (let r = 0; r < piece.matrix.length; r++) {
        for (let c = 0; c < piece.matrix[r].length; c++) {
          if (!piece.matrix[r][c]) continue;
          const y1 = (startY + r) * this.cell;
          const y2 = (endY + r + 1) * this.cell;
          this.dropTrails.push({
            x: (piece.x + c) * this.cell + 3,
            y: y1,
            w: this.cell - 6,
            h: Math.max(this.cell, y2 - y1),
            color,
            life: 15,
            maxLife: 15
          });
        }
      }
    }

    addPopup(text, x, y, color, scale) {
      this.popups.push({
        text,
        x: Math.max(66, Math.min(this.canvas.width - 66, x)),
        y: Math.max(30, Math.min(this.canvas.height - 24, y)),
        vy: -0.95,
        life: 52,
        color: color || "#f5d0fe",
        scale: scale || 1
      });
    }

    drawHold(holdType) {
      if (!this.holdCtx) return;
      this.holdCtx.clearRect(0, 0, this.holdCanvas.width, this.holdCanvas.height);
      if (holdType) {
        drawMiniPiece(this.holdCtx, holdType, 0, 0, this.holdCanvas.width, this.holdCanvas.height, 14);
      }
    }

    drawNextQueue(nextQueue) {
      if (!this.nextCtx) return;
      const w = this.nextCanvas.width;
      const h = this.nextCanvas.height;
      this.nextCtx.clearRect(0, 0, w, h);
      const count = Aether.CONST.NEXT_QUEUE_SIZE;
      const slotH = h / count;

      for (let i = 0; i < count; i++) {
        const piece = nextQueue[i];
        const y0 = i * slotH;
        if (i > 0) {
          this.nextCtx.strokeStyle = "rgba(216, 180, 254, 0.12)";
          this.nextCtx.beginPath();
          this.nextCtx.moveTo(14, y0);
          this.nextCtx.lineTo(w - 14, y0);
          this.nextCtx.stroke();
        }
        if (piece) {
          drawMiniPiece(this.nextCtx, piece.type, 0, y0 + 2, w, slotH - 4, i === 0 ? 14 : 11.5);
        }
      }
    }

    render(state) {
      const ctx = this.ctx;
      const prefs = Aether.Storage.getPrefs();
      const theme = getTheme(prefs.theme);
      const palette = theme.palette;
      const COLS = Aether.CONST.COLS;
      const ROWS = Aether.CONST.ROWS;
      const CELL = this.cell;

      // Board background
      ctx.fillStyle = theme.boardBg;
      ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      // Amethyst Overdrive subtle pulsing backdrop wash
      if (state.overdriveActive) {
        const ovGrad = ctx.createLinearGradient(0, 0, this.canvas.width, this.canvas.height);
        ovGrad.addColorStop(0, "rgba(168, 85, 247, 0.18)");
        ovGrad.addColorStop(0.5, "rgba(232, 121, 249, 0.08)");
        ovGrad.addColorStop(1, "rgba(99, 102, 241, 0.18)");
        ctx.fillStyle = ovGrad;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
      }

      // Danger zone glow at top 5 rows
      if (state.dangerActive) {
        const warnGrad = ctx.createLinearGradient(0, 0, 0, CELL * 5);
        warnGrad.addColorStop(0, "rgba(251, 113, 133, 0.24)");
        warnGrad.addColorStop(1, "transparent");
        ctx.fillStyle = warnGrad;
        ctx.fillRect(0, 0, this.canvas.width, CELL * 5);
      }

      // Subtle frosted grid lines
      if (prefs.gridOn) {
        ctx.strokeStyle = state.dangerActive ? theme.dangerGrid : theme.gridLine;
        ctx.lineWidth = 1;
        for (let x = 1; x < COLS; x++) {
          ctx.beginPath();
          ctx.moveTo(x * CELL + 0.5, 0);
          ctx.lineTo(x * CELL + 0.5, this.canvas.height);
          ctx.stroke();
        }
        for (let y = 1; y < ROWS; y++) {
          ctx.beginPath();
          ctx.moveTo(0, y * CELL + 0.5);
          ctx.lineTo(this.canvas.width, y * CELL + 0.5);
          ctx.stroke();
        }
      }

      // Drop trails
      this.dropTrails = this.dropTrails.filter((t) => t.life > 0);
      for (const t of this.dropTrails) {
        const grad = ctx.createLinearGradient(t.x, t.y, t.x, t.y + t.h);
        grad.addColorStop(0, "transparent");
        grad.addColorStop(1, t.color);
        ctx.save();
        ctx.globalAlpha = (t.life / t.maxLife) * 0.30;
        ctx.fillStyle = grad;
        ctx.fillRect(t.x, t.y, t.w, t.h);
        ctx.restore();
        t.life--;
      }

      // Placed board blocks + clearing flash rows
      for (let r = 0; r < ROWS; r++) {
        if (state.clearing.includes(r)) {
          ctx.save();
          const flashGrad = ctx.createLinearGradient(0, r * CELL, this.canvas.width, r * CELL);
          flashGrad.addColorStop(0, "#c084fc");
          flashGrad.addColorStop(0.5, theme.flash);
          flashGrad.addColorStop(1, "#e879f9");
          ctx.fillStyle = flashGrad;
          roundRectPath(ctx, 2, r * CELL + 2, this.canvas.width - 4, CELL - 4, 6);
          ctx.fill();
          ctx.restore();
          continue;
        }
        for (let c = 0; c < COLS; c++) {
          const cellType = state.board[r] && state.board[r][c];
          if (cellType) {
            drawCrystalBlock(ctx, c, r, CELL, palette[cellType] || cellType, {
              overdrive: state.overdriveActive
            });
          }
        }
      }

      // Ghost & Active piece
      if (state.current && !state.clearing.length) {
        const activeColor = palette[state.current.type];
        if (prefs.ghostOn && state.ghostY !== null) {
          state.current.matrix.forEach((row, r) => {
            row.forEach((v, c) => {
              if (v && state.ghostY + r >= 0) {
                drawCrystalBlock(ctx, state.current.x + c, state.ghostY + r, CELL, activeColor, { ghost: true });
              }
            });
          });
        }

        // Subtle pulse opacity if lock delay is almost expiring
        const lockAlpha = state.lockRatio > 0.35 ? 0.72 + Math.sin(performance.now() * 0.03) * 0.22 : 0.94;
        state.current.matrix.forEach((row, r) => {
          row.forEach((v, c) => {
            if (v && state.current.y + r >= 0) {
              drawCrystalBlock(ctx, state.current.x + c, state.current.y + r, CELL, activeColor, {
                overdrive: state.overdriveActive,
                alpha: lockAlpha
              });
            }
          });
        });
      }

      // Shockwaves
      this.shockwaves = this.shockwaves.filter((s) => s.life > 0);
      for (const s of this.shockwaves) {
        const progress = 1 - s.life / s.maxLife;
        s.r = 6 + (s.maxR - 6) * progress;
        ctx.save();
        ctx.globalAlpha = (s.life / s.maxLife) * 0.55;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        s.life--;
      }

      // Particles
      this.particles = this.particles.filter((p) => p.life > 0);
      ctx.save();
      for (const p of this.particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.life--;
        ctx.globalAlpha = Math.max(0, Math.min(1, p.life / 24));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.58, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Floating callout popups
      this.popups = this.popups.filter((f) => f.life > 0);
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const f of this.popups) {
        f.y += f.vy;
        f.life--;
        ctx.globalAlpha = Math.min(1, f.life / 18);
        ctx.font = `700 ${Math.round(12.5 * f.scale)}px 'Fira Code', monospace`;
        ctx.fillStyle = "rgba(8, 3, 20, 0.78)";
        ctx.fillText(f.text, f.x + 1.4, f.y + 1.4);
        ctx.fillStyle = f.color;
        ctx.fillText(f.text, f.x, f.y);
      }
      ctx.restore();
    }
  }

  Aether.Renderer = {
    ArenaRenderer,
    drawCrystalBlock,
    drawMiniPiece,
    getTheme
  };
})(window);
