/* === LEADERBOARD & ACHIEVEMENTS PAGE CONTROLLER === */
(function (global) {
  "use strict";

  const Aether = global.Aether;
  const $ = (id) => document.getElementById(id);

  let currentFilter = "all";

  document.addEventListener("DOMContentLoaded", () => {
    Aether.Shell.initNav("leaderboard");

    const prefs = Aether.Storage.getPrefs();
    const nameInput = $("profileNameInput");
    if (nameInput) nameInput.value = prefs.playerName || "VioletPlayer";

    $("saveProfileBtn").addEventListener("click", () => {
      const val = (nameInput.value || "").trim().slice(0, 18) || "VioletPlayer";
      Aether.Storage.savePrefs({ playerName: val });
      nameInput.value = val;
      Aether.Audio.sfxClick();
      Aether.Shell.toast(`NAMA PEMAIN: ${val.toUpperCase()}`);
    });

    document.querySelectorAll(".tab-btn[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        currentFilter = btn.dataset.filter;
        document.querySelectorAll(".tab-btn[data-filter]").forEach((b) => {
          b.classList.toggle("active", b.dataset.filter === currentFilter);
        });
        Aether.Audio.sfxClick();
        renderRecords();
      });
    });

    $("clearRecordsBtn").addEventListener("click", () => {
      if (!global.confirm("Hapus semua riwayat skor, statistik karier, dan achievement lokal?")) return;
      Aether.Storage.clearRecords();
      Aether.Audio.sfxClick();
      Aether.Shell.toast("SEMUA REKOR DIRESET");
      renderAll();
    });

    renderAll();
  });

  function renderAll() {
    renderCareer();
    renderRecords();
    renderAchievements();
  }

  function renderCareer() {
    const career = Aether.Storage.getCareer();
    const rank = Aether.getRank(career.totalLines);
    $("statRank").textContent = rank.name.toUpperCase();
    $("statLines").textContent = String(career.totalLines || 0);
    $("statQuads").textContent = String(career.totalQuads || 0);
    $("statTSpins").textContent = String(career.totalTSpins || 0);
    $("statCombo").textContent = `×${career.bestCombo || 0}`;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
    }[m]));
  }

  function renderRecords() {
    const all = Aether.Storage.getRecords();
    const filtered = currentFilter === "all"
      ? [...all]
      : all.filter((r) => r.mode === currentFilter);

    // Sort: Sprint sorts by fastest completed time, others by highest score
    if (currentFilter === "sprint") {
      filtered.sort((a, b) => {
        if (a.completed && !b.completed) return -1;
        if (!a.completed && b.completed) return 1;
        if (a.completed && b.completed) return a.timeMs - b.timeMs;
        return b.lines - a.lines;
      });
    } else {
      filtered.sort((a, b) => b.score - a.score);
    }

    const podium = $("podiumGrid");
    const tbody = $("recordsTableBody");
    const empty = $("emptyRecords");

    podium.innerHTML = "";
    tbody.innerHTML = "";

    if (!filtered.length) {
      empty.hidden = false;
      return;
    }
    empty.hidden = true;

    // Render top 3 Podium
    const top3 = filtered.slice(0, 3);
    const medals = ["#1 GOLD", "#2 VIOLET", "#3 QUARTZ"];
    top3.forEach((rec, idx) => {
      const modeName = Aether.MODES[rec.mode] ? Aether.MODES[rec.mode].name : rec.mode;
      const primaryMetric = rec.mode === "sprint" && rec.completed
        ? Aether.formatTime(rec.timeMs)
        : rec.score.toLocaleString("id-ID");

      const card = document.createElement("div");
      card.className = `glass-card podium-card rank-${idx + 1}`;
      card.innerHTML = `
        <div class="podium-medal">${medals[idx]}</div>
        <div class="podium-player">${escapeHtml(rec.player)}</div>
        <div class="podium-score">${primaryMetric}</div>
        <div class="podium-meta">${modeName} &middot; ${rec.lines} Lines &middot; LVL ${rec.level}</div>
      `;
      podium.appendChild(card);
    });

    // Render full history table
    filtered.slice(0, 40).forEach((rec, idx) => {
      const modeCfg = Aether.MODES[rec.mode];
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td class="mono">#${idx + 1}</td>
        <td><strong>${escapeHtml(rec.player)}</strong></td>
        <td><span class="glass-badge" style="padding:2px 8px;font-size:9px">${modeCfg ? modeCfg.name : rec.mode}</span></td>
        <td class="mono" style="color:var(--gold)">${rec.score.toLocaleString("id-ID")}</td>
        <td class="mono">${rec.lines}</td>
        <td class="mono">${Aether.formatTime(rec.timeMs)}</td>
        <td class="mono">&times;${rec.maxCombo}</td>
        <td class="mono">${rec.tSpins}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  function renderAchievements() {
    const grid = $("achievementsGrid");
    const unlocked = Aether.Storage.getAchievements();
    let count = 0;
    grid.innerHTML = "";

    Aether.ACHIEVEMENTS.forEach((ach) => {
      const isUnlocked = Boolean(unlocked[ach.id]);
      if (isUnlocked) count++;

      const card = document.createElement("div");
      card.className = `glass-card ach-card ${isUnlocked ? "unlocked" : ""}`;
      card.innerHTML = `
        <div class="ach-icon">${ach.icon}</div>
        <div class="ach-title">${ach.title}</div>
        <div class="ach-desc">${ach.desc}</div>
        <div class="ach-status">${isUnlocked ? "✓ UNLOCKED" : "LOCKED"}</div>
      `;
      grid.appendChild(card);
    });

    $("achCounter").textContent = `${count} / ${Aether.ACHIEVEMENTS.length} UNLOCKED`;
  }
})(window);
