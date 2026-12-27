// Pomowedge Core Timer Engine — pure ES module, zero external dependencies.

export const PRESETS = [
  { id: "classic", label: "25/5 Classic", focusMin: 25, shortMin: 5, longMin: 15, rounds: 4, singleMode: false },
  { id: "deep", label: "50/10 Deep", focusMin: 50, shortMin: 10, longMin: 20, rounds: 4, singleMode: false },
  { id: "sprint", label: "15/3 Sprint", focusMin: 15, shortMin: 3, longMin: 10, rounds: 4, singleMode: false },
  { id: "ultradian", label: "90/20 Ultradian", focusMin: 90, shortMin: 20, longMin: 30, rounds: 2, singleMode: false }
];

export const DEFAULT_CONFIG = {
  focusMin: 25,
  shortMin: 5,
  longMin: 15,
  rounds: 4,
  sound: "off",
  chime: true,
  autoAdvance: false,
  singleMode: false
};

export function clampInt(val, min, max, fallback) {
  const n = Number(val);
  if (!Number.isInteger(n) || n < min || n > max) return fallback;
  return n;
}

export function normalizeConfig(raw = {}) {
  const sound = ["off", "brown", "rain"].includes(raw.sound) ? raw.sound : "off";
  return {
    focusMin: clampInt(raw.focusMin, 1, 180, DEFAULT_CONFIG.focusMin),
    shortMin: clampInt(raw.shortMin, 1, 60, DEFAULT_CONFIG.shortMin),
    longMin: clampInt(raw.longMin, 1, 90, DEFAULT_CONFIG.longMin),
    rounds: clampInt(raw.rounds, 1, 12, DEFAULT_CONFIG.rounds),
    sound,
    chime: typeof raw.chime === "boolean" ? raw.chime : true,
    autoAdvance: typeof raw.autoAdvance === "boolean" ? raw.autoAdvance : false,
    singleMode: typeof raw.singleMode === "boolean" ? raw.singleMode : false
  };
}

export function phaseDurationMs(phase, config) {
  if (phase === "short") return config.shortMin * 60 * 1000;
  if (phase === "long") return config.longMin * 60 * 1000;
  return config.focusMin * 60 * 1000;
}

export function phaseLabel(phase) {
  if (phase === "short") return "Short Break";
  if (phase === "long") return "Long Break";
  return "Focus";
}

export function computeRemainingMs(endTimeMs, nowMs = Date.now()) {
  if (typeof endTimeMs !== "number" || !Number.isFinite(endTimeMs)) return 0;
  return Math.max(0, endTimeMs - nowMs);
}

export function formatClock(ms) {
  const safeMs = Math.max(0, Number(ms) || 0);
  const totalSec = Math.ceil(safeMs / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
}

export function getDialScaleMinutes(phaseDurationMin) {
  if (phaseDurationMin <= 60) return 60;
  if (phaseDurationMin <= 90) return 90;
  if (phaseDurationMin <= 120) return 120;
  return 180;
}

export function computeWedgeFraction(remainingMs, phaseDurationMin) {
  const scaleMin = getDialScaleMinutes(phaseDurationMin);
  const scaleMs = scaleMin * 60 * 1000;
  if (scaleMs <= 0) return 0;
  return Math.max(0, Math.min(1, remainingMs / scaleMs));
}

export function describeWedgePath(cx, cy, r, fraction) {
  const f = Math.max(0, Math.min(1, Number(fraction) || 0));
  if (f <= 0.0001) return "";
  if (f >= 0.9999) {
    return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx} ${cy + r} A ${r} ${r} 0 1 1 ${cx} ${cy - r} Z`;
  }
  const rad = f * Math.PI * 2;
  const ex = cx + r * Math.sin(rad);
  const ey = cy - r * Math.cos(rad);
  const largeArc = f > 0.5 ? 1 : 0;
  return `M ${cx} ${cy} L ${cx} ${cy - r} A ${r} ${r} 0 ${largeArc} 1 ${ex.toFixed(2)} ${ey.toFixed(2)} Z`;
}

export function nextPhaseState(state, config) {
  const currentPhase = state.phase || "focus";
  const currentRound = state.round || 1;
  const completedFocus = state.completedFocus || 0;

  if (config.singleMode) {
    const nextPhase = "focus";
    return {
      phase: nextPhase,
      round: 1,
      completedFocus: currentPhase === "focus" ? completedFocus + 1 : completedFocus,
      durationMs: phaseDurationMs(nextPhase, config),
      shouldAutoStart: false,
      completedFocusMinutes: currentPhase === "focus" ? config.focusMin : 0
    };
  }

  if (currentPhase === "focus") {
    const isLong = currentRound >= config.rounds;
    const nextPhase = isLong ? "long" : "short";
    return {
      phase: nextPhase,
      round: currentRound,
      completedFocus: completedFocus + 1,
      durationMs: phaseDurationMs(nextPhase, config),
      shouldAutoStart: Boolean(config.autoAdvance),
      completedFocusMinutes: config.focusMin
    };
  }

  if (currentPhase === "short") {
    const nextRound = Math.min(config.rounds, currentRound + 1);
    return {
      phase: "focus",
      round: nextRound,
      completedFocus,
      durationMs: phaseDurationMs("focus", config),
      shouldAutoStart: Boolean(config.autoAdvance),
      completedFocusMinutes: 0
    };
  }

  // From long break -> cycle back to round 1 focus
  return {
    phase: "focus",
    round: 1,
    completedFocus,
    durationMs: phaseDurationMs("focus", config),
    shouldAutoStart: Boolean(config.autoAdvance),
    completedFocusMinutes: 0
  };
}

export function encodeSetupHash(config) {
  const c = normalizeConfig(config);
  return `#s=f${c.focusMin}-s${c.shortMin}-l${c.longMin}-r${c.rounds}-a${c.sound}-c${c.chime ? 1 : 0}-x${c.autoAdvance ? 1 : 0}-m${c.singleMode ? 1 : 0}`;
}

export const DAMAGED_HASH_NOTICE = "That shared setup link could not be read — left as default.";

export function decodeSetupHash(hashStr) {
  if (!hashStr || typeof hashStr !== "string") {
    return { ok: true, config: null, error: null };
  }
  const clean = hashStr.trim();
  if (!clean || clean === "#") {
    return { ok: true, config: null, error: null };
  }
  if (!clean.startsWith("#s=")) {
    return { ok: true, config: null, error: null };
  }
  const payload = clean.slice(3);
  const m = payload.match(/^f(\d{1,3})-s(\d{1,2})-l(\d{1,2})-r(\d{1,2})-a(off|brown|rain)-c([01])-x([01])(?:-m([01]))?$/);
  if (!m) {
    return { ok: false, config: null, error: DAMAGED_HASH_NOTICE };
  }
  const focusMin = Number(m[1]);
  const shortMin = Number(m[2]);
  const longMin = Number(m[3]);
  const rounds = Number(m[4]);
  if (focusMin < 1 || focusMin > 180 || shortMin < 1 || shortMin > 60 || longMin < 1 || longMin > 90 || rounds < 1 || rounds > 12) {
    return { ok: false, config: null, error: DAMAGED_HASH_NOTICE };
  }
  return {
    ok: true,
    error: null,
    config: {
      focusMin,
      shortMin,
      longMin,
      rounds,
      sound: m[5],
      chime: m[6] === "1",
      autoAdvance: m[7] === "1",
      singleMode: m[8] === "1"
    }
  };
}

export function createAudioEngine() {
  let ctx = null;
  let noiseSource = null;
  let noiseGain = null;
  let currentMode = "off";

  function ensureContext() {
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) ctx = new AudioCtx();
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playChime() {
    const c = ensureContext();
    if (!c) return false;
    const now = c.currentTime;
    const notes = [528, 792];
    notes.forEach((freq, idx) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.16);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.16 : 0.1, now + idx * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.16 + 1.25);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now + idx * 0.16);
      osc.stop(now + idx * 0.16 + 1.3);
    });
    return true;
  }

  function stopAmbient() {
    if (noiseGain && ctx) {
      try {
        const now = ctx.currentTime;
        noiseGain.gain.cancelScheduledValues(now);
        noiseGain.gain.setValueAtTime(noiseGain.gain.value, now);
        noiseGain.gain.linearRampToValueAtTime(0.0001, now + 0.12);
      } catch {}
    }
    if (noiseSource) {
      const oldSrc = noiseSource;
      setTimeout(() => {
        try { oldSrc.stop(); oldSrc.disconnect(); } catch {}
      }, 150);
    }
    noiseSource = null;
    noiseGain = null;
    currentMode = "off";
  }

  function setAmbient(mode) {
    if (mode === "off") {
      stopAmbient();
      return "off";
    }
    if (mode === currentMode && noiseSource) return currentMode;
    stopAmbient();
    const c = ensureContext();
    if (!c) return "off";

    const seconds = 4;
    const len = c.sampleRate * seconds;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);

    if (mode === "brown") {
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.2;
      }
    } else {
      // Soft rain: pink-shaped noise with gentle natural texture
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        const pink = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.06;
        b6 = white * 0.115926;
        const droplet = Math.random() < 0.0008 ? (Math.random() - 0.5) * 0.25 : 0;
        data[i] = pink + droplet;
      }
    }

    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    const filter = c.createBiquadFilter();
    if (mode === "brown") {
      filter.type = "lowpass";
      filter.frequency.value = 380;
    } else {
      filter.type = "bandpass";
      filter.frequency.value = 1100;
      filter.Q.value = 0.55;
    }

    const gain = c.createGain();
    const targetGain = mode === "brown" ? 0.18 : 0.14;
    gain.gain.setValueAtTime(0.0001, c.currentTime);
    gain.gain.linearRampToValueAtTime(targetGain, c.currentTime + 0.25);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start();

    noiseSource = src;
    noiseGain = gain;
    currentMode = mode;
    return currentMode;
  }

  return { playChime, setAmbient, stopAmbient };
}
