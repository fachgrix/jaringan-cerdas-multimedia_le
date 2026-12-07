/* === AETHERSTACK WEB AUDIO SYNTHWAVE & CRYSTAL SFX ENGINE === */
(function (global) {
  "use strict";

  const Aether = (global.Aether = global.Aether || {});

  let ctxAudio = null;
  let masterGain = null;
  let bgmGain = null;
  let sfxGain = null;
  let bgmInterval = null;
  let stepIndex = 0;
  let bgmPlayingCheck = () => false;

  // Dreamy minor-9th purple synthwave progression (D minor -> Bb maj7 -> F maj7 -> C add9)
  const bassNotes = [50, 50, 57, 50, 46, 46, 53, 46, 41, 41, 48, 41, 48, 48, 55, 48];
  const arpNotes  = [69, 74, 77, 81, 70, 74, 77, 82, 69, 72, 77, 81, 72, 76, 79, 84];
  const shimmerNotes = [86, 0, 81, 0, 82, 0, 77, 0, 81, 0, 76, 0, 84, 0, 79, 0];

  function getPrefs() {
    return Aether.Storage ? Aether.Storage.getPrefs() : { sfxOn: true, bgmOn: true, bgmVol: 70, sfxVol: 80 };
  }

  function ensureContext() {
    if (!ctxAudio) {
      const AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctxAudio = new AudioCtx();
      masterGain = ctxAudio.createGain();
      masterGain.gain.value = 0.72;
      masterGain.connect(ctxAudio.destination);

      sfxGain = ctxAudio.createGain();
      sfxGain.connect(masterGain);

      bgmGain = ctxAudio.createGain();
      bgmGain.connect(masterGain);
      syncVolume();
    }
    if (ctxAudio.state === "suspended") {
      ctxAudio.resume().catch(() => {});
    }
    return ctxAudio;
  }

  function syncVolume() {
    const p = getPrefs();
    if (sfxGain) sfxGain.gain.value = (p.sfxVol / 100) * 0.48;
    if (bgmGain) bgmGain.gain.value = (p.bgmVol / 100) * 0.22;
  }

  function midiToFreq(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function playNote(freq, duration, type = "sine", volume = 0.14, dest = sfxGain, slideTo = null) {
    const ac = ensureContext();
    if (!ac || !dest) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.009);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  function triggerBgmStep() {
    const p = getPrefs();
    if (!p.bgmOn || !bgmPlayingCheck() || !ctxAudio) return;
    const idx = stepIndex % 16;
    playNote(midiToFreq(bassNotes[idx]), 0.21, "sine", 0.16, bgmGain);
    playNote(midiToFreq(arpNotes[idx]), 0.15, "triangle", 0.065, bgmGain);
    if (shimmerNotes[idx]) {
      playNote(midiToFreq(shimmerNotes[idx]), 0.24, "sine", 0.035, bgmGain);
    }
    stepIndex++;
  }

  Aether.Audio = {
    ensureContext,
    syncVolume,

    sfxMove() {
      if (getPrefs().sfxOn) playNote(392, 0.03, "sine", 0.08, sfxGain, 440);
    },
    sfxRotate() {
      if (getPrefs().sfxOn) playNote(523, 0.055, "sine", 0.1, sfxGain, 740);
    },
    sfxSoftDrop() {
      if (getPrefs().sfxOn) playNote(260, 0.025, "sine", 0.065, sfxGain, 215);
    },
    sfxLock() {
      if (getPrefs().sfxOn) playNote(245, 0.045, "triangle", 0.1, sfxGain, 165);
    },
    sfxHold() {
      if (getPrefs().sfxOn) playNote(466, 0.07, "sine", 0.1, sfxGain, 698);
    },
    sfxClick() {
      if (getPrefs().sfxOn) playNote(660, 0.032, "sine", 0.075, sfxGain, 830);
    },
    sfxHardDrop() {
      if (!getPrefs().sfxOn) return;
      playNote(210, 0.11, "triangle", 0.15, sfxGain, 68);
      playNote(130, 0.09, "sine", 0.16, sfxGain, 52);
    },
    sfxLineClear(lineCount, comboCount, isTSpin) {
      if (!getPrefs().sfxOn) return;
      const baseMidi = 65 + Math.min(comboCount, 7) * 2;
      const offsets = isTSpin ? [0, 3, 7, 10, 14] : (lineCount >= 4 ? [0, 4, 7, 12, 16] : [0, 4, 7]);
      offsets.forEach((off, i) => {
        setTimeout(() => playNote(midiToFreq(baseMidi + off), 0.18, isTSpin ? "triangle" : "sine", 0.13, sfxGain), i * 42);
      });
    },
    sfxOverdrive() {
      if (!getPrefs().sfxOn) return;
      [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
        setTimeout(() => playNote(f, 0.26, "triangle", 0.12, sfxGain, f * 1.05), i * 52);
      });
    },
    sfxLevelUp() {
      if (!getPrefs().sfxOn) return;
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => playNote(f, 0.17, "sine", 0.12, sfxGain), i * 62);
      });
    },
    sfxGameOver() {
      if (!getPrefs().sfxOn) return;
      [349, 293, 233, 174].forEach((f, i) => {
        setTimeout(() => playNote(f, 0.24, "triangle", 0.12, sfxGain, f * 0.82), i * 115);
      });
    },
    sfxVictory() {
      if (!getPrefs().sfxOn) return;
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        setTimeout(() => playNote(f, 0.22, "sine", 0.14, sfxGain), i * 75);
      });
    },

    startBGM(shouldContinueFn) {
      bgmPlayingCheck = typeof shouldContinueFn === "function" ? shouldContinueFn : () => true;
      if (!getPrefs().bgmOn) return;
      ensureContext();
      syncVolume();
      if (bgmInterval !== null) return;
      stepIndex = 0;
      bgmInterval = setInterval(triggerBgmStep, 185);
    },

    stopBGM() {
      if (bgmInterval !== null) {
        clearInterval(bgmInterval);
        bgmInterval = null;
      }
    }
  };
})(window);
