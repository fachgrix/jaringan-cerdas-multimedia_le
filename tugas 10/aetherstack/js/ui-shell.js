/* === AETHERSTACK SHARED UI SHELL (NAVBAR, THEME, TOAST) === */
(function (global) {
  "use strict";

  const Aether = (global.Aether = global.Aether || {});
  let toastTimer = null;

  const Shell = {
    applyPrefs(prefs) {
      const p = prefs || Aether.Storage.getPrefs();
      const themeCfg = Aether.THEMES[p.theme] || Aether.THEMES.amethyst;
      document.documentElement.setAttribute("data-theme", themeCfg.id);

      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute("content", themeCfg.metaColor);

      document.body.classList.toggle("glow-active", Boolean(p.glowOn));
      document.body.classList.remove("blur-low", "blur-high");
      if (p.blurLevel === "low") document.body.classList.add("blur-low");
      if (p.blurLevel === "high") document.body.classList.add("blur-high");

      const navBgm = document.getElementById("navBgmBtn");
      if (navBgm) {
        navBgm.classList.toggle("active", Boolean(p.bgmOn));
        navBgm.textContent = p.bgmOn ? "♪ BGM" : "♪ OFF";
      }
      const navThemeBtn = document.getElementById("navThemeBtn");
      if (navThemeBtn) {
        navThemeBtn.title = `Tema: ${themeCfg.name} (klik untuk ganti)`;
      }
      return p;
    },

    toast(message) {
      let el = document.getElementById("toast");
      if (!el) {
        el = document.createElement("div");
        el.id = "toast";
        el.className = "toast";
        document.body.appendChild(el);
      }
      el.textContent = message;
      el.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.remove("show"), 1600);
    },

    cycleTheme(onAfterChange) {
      const prefs = Aether.Storage.getPrefs();
      const idx = Aether.THEME_ORDER.indexOf(prefs.theme);
      const nextTheme = Aether.THEME_ORDER[(idx + 1) % Aether.THEME_ORDER.length];
      const updated = Aether.Storage.savePrefs({ theme: nextTheme });
      this.applyPrefs(updated);
      if (Aether.Audio) Aether.Audio.sfxClick();
      this.toast(`THEME: ${Aether.THEMES[nextTheme].name.toUpperCase()}`);
      if (typeof onAfterChange === "function") onAfterChange(updated);
    },

    initNav(activeRoute, callbacks) {
      const cb = callbacks || {};
      this.applyPrefs();

      document.querySelectorAll(".nav-link[data-route]").forEach((link) => {
        link.classList.toggle("active", link.dataset.route === activeRoute);
      });

      const navThemeBtn = document.getElementById("navThemeBtn");
      if (navThemeBtn) {
        navThemeBtn.addEventListener("click", () => this.cycleTheme(cb.onThemeChange));
      }

      const navBgmBtn = document.getElementById("navBgmBtn");
      if (navBgmBtn) {
        navBgmBtn.addEventListener("click", () => {
          const prefs = Aether.Storage.getPrefs();
          const updated = Aether.Storage.savePrefs({ bgmOn: !prefs.bgmOn });
          this.applyPrefs(updated);
          if (Aether.Audio) {
            Aether.Audio.syncVolume();
            if (updated.bgmOn) {
              Aether.Audio.sfxClick();
            } else {
              Aether.Audio.stopBGM();
            }
          }
          this.toast(updated.bgmOn ? "AMBIENT BGM ON" : "AMBIENT BGM MUTED");
          if (typeof cb.onAudioChange === "function") cb.onAudioChange(updated);
        });
      }
    }
  };

  Aether.Shell = Shell;
})(window);
