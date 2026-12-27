import {
  PRESETS,
  normalizeConfig,
  phaseDurationMs,
  phaseLabel,
  computeRemainingMs,
  formatClock,
  getDialScaleMinutes,
  computeWedgeFraction,
  describeWedgePath,
  nextPhaseState,
  encodeSetupHash,
  decodeSetupHash,
  createAudioEngine
} from "./timer.js";
import { downloadFocusSummaryPng } from "./card.js";

const STORAGE_KEY = "pomowedge_state_v1";

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function readStoredState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return parsed;
  } catch {
    return null;
  }
}

function writeStoredState(payload) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {}
}

function initHeaderMenu() {
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("is-open");
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
  });
}

function initServiceWorker() {
  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    });
  }
}

function initToolApp() {
  const root = document.getElementById("pomowedge-app");
  if (!root) return;

  const baseTitle = document.title;
  const pageConfig = normalizeConfig({
    focusMin: Number(root.dataset.focus || 25),
    shortMin: Number(root.dataset.short || 5),
    longMin: Number(root.dataset.long || 15),
    rounds: Number(root.dataset.rounds || 4),
    sound: root.dataset.sound || "off",
    chime: root.dataset.chime !== "false",
    autoAdvance: root.dataset.auto === "true",
    singleMode: root.dataset.single === "true"
  });

  // Check hash setup first (never overwrites saved state)
  const hashResult = decodeSetupHash(window.location.hash);
  let isSharedSetup = Boolean(hashResult.ok && hashResult.config);
  const setupKey = "pomowedge_setup_v1:" + window.location.pathname;
  const defaults = document.getElementById("btn-defaults");
  function readSetup() {
    try {
      return decodeSetupHash(localStorage.getItem(setupKey)).config;
    } catch {
      return null;
    }
  }
  const saved = !isSharedSetup && hashResult.ok && readSetup();
  let config = isSharedSetup ? normalizeConfig(hashResult.config) : saved || { ...pageConfig };
  if (defaults) defaults.hidden = !saved;

  function saveSetup() {
    if (isSharedSetup) return;
    const value = encodeSetupHash(config);
    const clear = value === encodeSetupHash(pageConfig);
    if (defaults) defaults.hidden = clear;
    try {
      if (clear) localStorage.removeItem(setupKey);
      else localStorage.setItem(setupKey, value);
      showStatus(clear ? "Page defaults restored." : "Setup saved on this device.");
    } catch {
      showStatus("Storage unavailable. Changes apply to this visit only.", true);
    }
  }
  defaults?.addEventListener("click", () => applyConfig(pageConfig));

  // Read-only restore of daily stats & tasks (zero writes on untouched load)
  const stored = readStoredState();
  const today = todayKey();
  let dailyStats = {
    date: today,
    roundsDone: 0,
    focusMinutes: 0,
    streakDays: 0
  };
  let tasks = [];

  if (stored) {
    if (Array.isArray(stored.tasks)) {
      tasks = stored.tasks.filter((t) => t && typeof t.id === "string" && typeof t.text === "string").slice(0, 30);
    }
    if (stored.dailyStats && stored.dailyStats.date === today) {
      dailyStats = {
        date: today,
        roundsDone: Math.max(0, Number(stored.dailyStats.roundsDone) || 0),
        focusMinutes: Math.max(0, Number(stored.dailyStats.focusMinutes) || 0),
        streakDays: Math.max(0, Number(stored.dailyStats.streakDays) || 0)
      };
    } else if (stored.dailyStats && stored.dailyStats.roundsDone > 0) {
      dailyStats.streakDays = Math.max(0, Number(stored.dailyStats.streakDays) || 0);
    }
  }

  let phase = "focus";
  let round = 1;
  let running = false;
  let endTimeMs = 0;
  let remainingMs = phaseDurationMs(phase, config);
  let rafId = null;
  let wakeLock = null;

  const audio = createAudioEngine();

  // DOM references
  const btnStart = document.getElementById("btn-start");
  const btnReset = document.getElementById("btn-reset");
  const btnSkip = document.getElementById("btn-skip");
  const btnShare = document.getElementById("btn-share");
  const btnChime = document.getElementById("btn-chime");
  const btnAuto = document.getElementById("btn-auto");
  const btnDownloadPng = document.getElementById("btn-download-png");
  const btnMinus5 = document.getElementById("btn-minus-5");
  const btnPlus5 = document.getElementById("btn-plus-5");
  const presetBtns = Array.from(document.querySelectorAll("[data-preset]"));
  const soundBtns = Array.from(document.querySelectorAll("[data-sound-mode]"));
  const phaseBtns = Array.from(document.querySelectorAll("[data-phase-select]"));

  const wedgePathEl = document.getElementById("wedge-arc");
  const clockEl = document.getElementById("clock-readout");
  const phaseBadgeEl = document.getElementById("phase-badge");
  const roundReadoutEl = document.getElementById("round-readout");
  const todayStatsEl = document.getElementById("today-stats");
  const statusBannerEl = document.getElementById("status-banner");
  const dialNumTop = document.getElementById("dial-num-top");
  const dialNumRight = document.getElementById("dial-num-right");
  const dialNumBottom = document.getElementById("dial-num-bottom");
  const dialNumLeft = document.getElementById("dial-num-left");

  const taskForm = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const taskListEl = document.getElementById("task-list");
  const taskEmptyEl = document.getElementById("task-empty");

  function persistUserState() {
    if (isSharedSetup) return;
    writeStoredState({
      dailyStats,
      tasks
    });
  }

  function showStatus(msg, isError = false) {
    if (!statusBannerEl) return;
    if (!msg) {
      statusBannerEl.textContent = "";
      statusBannerEl.hidden = true;
      statusBannerEl.classList.remove("is-error");
      return;
    }
    statusBannerEl.textContent = msg;
    statusBannerEl.hidden = false;
    statusBannerEl.classList.toggle("is-error", isError);
  }

  async function acquireWakeLock() {
    try {
      if ("wakeLock" in navigator && !wakeLock) {
        wakeLock = await navigator.wakeLock.request("screen");
        wakeLock.addEventListener("release", () => { wakeLock = null; });
      }
    } catch {}
  }

  function releaseWakeLock() {
    try {
      if (wakeLock) {
        wakeLock.release().catch(() => {});
        wakeLock = null;
      }
    } catch {}
  }

  function activePresetLabel() {
    const match = PRESETS.find(
      (p) => p.focusMin === config.focusMin && p.shortMin === config.shortMin && !config.singleMode
    );
    if (match) return match.label;
    if (config.singleMode) return `${config.focusMin}m Visual Wedge`;
    return `${config.focusMin}/${config.shortMin} Custom`;
  }

  function updateDialLabels(phaseMin) {
    const scale = getDialScaleMinutes(phaseMin);
    if (!dialNumTop || !dialNumRight || !dialNumBottom || !dialNumLeft) return;
    if (scale === 60) {
      dialNumTop.textContent = "0";
      dialNumRight.textContent = "15";
      dialNumBottom.textContent = "30";
      dialNumLeft.textContent = "45";
    } else if (scale === 90) {
      dialNumTop.textContent = "0";
      dialNumRight.textContent = "22";
      dialNumBottom.textContent = "45";
      dialNumLeft.textContent = "68";
    } else if (scale === 120) {
      dialNumTop.textContent = "0";
      dialNumRight.textContent = "30";
      dialNumBottom.textContent = "60";
      dialNumLeft.textContent = "90";
    } else {
      dialNumTop.textContent = "0";
      dialNumRight.textContent = "45";
      dialNumBottom.textContent = "90";
      dialNumLeft.textContent = "135";
    }
  }

  function render() {
    const phaseMin = phase === "short" ? config.shortMin : phase === "long" ? config.longMin : config.focusMin;
    const frac = computeWedgeFraction(remainingMs, phaseMin);
    const d = describeWedgePath(160, 160, 114, frac);
    const isBreak = phase !== "focus";

    if (wedgePathEl) {
      wedgePathEl.setAttribute("d", d);
      wedgePathEl.setAttribute("fill", isBreak ? "#0F5C4D" : "#D9381E");
    }

    updateDialLabels(phaseMin);

    const formatted = formatClock(remainingMs);
    if (clockEl) clockEl.textContent = formatted;
    if (phaseBadgeEl) {
      phaseBadgeEl.textContent = phaseLabel(phase).toUpperCase();
      phaseBadgeEl.classList.toggle("is-break", isBreak);
    }

    if (roundReadoutEl) {
      roundReadoutEl.textContent = config.singleMode
        ? `${config.focusMin}-minute countdown`
        : `Round ${round} of ${config.rounds}`;
    }

    if (todayStatsEl) {
      const rWord = dailyStats.roundsDone === 1 ? "round" : "rounds";
      todayStatsEl.textContent = `${dailyStats.focusMinutes}m today · ${dailyStats.roundsDone} ${rWord}`;
    }

    if (btnStart) {
      if (running) {
        btnStart.textContent = "Pause";
      } else {
        const fullMs = phaseDurationMs(phase, config);
        if (remainingMs > 0 && remainingMs < fullMs) {
          btnStart.textContent = "Resume";
        } else {
          btnStart.textContent = isBreak ? "Start break" : "Start focus";
        }
      }
      btnStart.setAttribute("aria-pressed", running ? "true" : "false");
    }

    if (btnChime) {
      btnChime.textContent = config.chime ? "Chime: On" : "Chime: Off";
      btnChime.setAttribute("aria-pressed", config.chime ? "true" : "false");
      btnChime.classList.toggle("is-active", config.chime);
    }

    if (btnAuto) {
      btnAuto.textContent = config.autoAdvance ? "Auto-next: On" : "Auto-next: Off";
      btnAuto.setAttribute("aria-pressed", config.autoAdvance ? "true" : "false");
      btnAuto.classList.toggle("is-active", config.autoAdvance);
    }

    presetBtns.forEach((btn) => {
      const p = PRESETS.find((item) => item.id === btn.dataset.preset);
      const active = Boolean(p && !config.singleMode && config.focusMin === p.focusMin && config.shortMin === p.shortMin);
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    soundBtns.forEach((btn) => {
      const active = btn.dataset.soundMode === config.sound;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    phaseBtns.forEach((btn) => {
      const active = btn.dataset.phaseSelect === phase;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });

    if (running) {
      document.title = `${formatted} · ${phaseLabel(phase)} — Pomowedge`;
    } else {
      document.title = baseTitle;
    }
  }

  function renderTasks() {
    if (!taskListEl || !taskEmptyEl) return;
    taskListEl.innerHTML = "";
    taskEmptyEl.hidden = tasks.length > 0;

    tasks.forEach((task) => {
      const li = document.createElement("li");
      li.className = "task-item" + (task.done ? " is-done" : "");

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "task-check";
      toggleBtn.setAttribute("aria-pressed", task.done ? "true" : "false");
      toggleBtn.setAttribute("aria-label", task.done ? `Mark "${task.text}" incomplete` : `Mark "${task.text}" complete`);
      toggleBtn.textContent = task.done ? "Done" : "To do";
      toggleBtn.addEventListener("click", () => {
        task.done = !task.done;
        persistUserState();
        renderTasks();
      });

      const span = document.createElement("span");
      span.className = "task-text";
      span.textContent = task.text;

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "task-del";
      delBtn.setAttribute("aria-label", `Remove "${task.text}"`);
      delBtn.textContent = "Remove";
      delBtn.addEventListener("click", () => {
        tasks = tasks.filter((t) => t.id !== task.id);
        persistUserState();
        renderTasks();
      });

      li.appendChild(toggleBtn);
      li.appendChild(span);
      li.appendChild(delBtn);
      taskListEl.appendChild(li);
    });
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function completeCurrentPhase(manualSkip = false) {
    stopLoop();
    running = false;
    releaseWakeLock();

    if (!manualSkip && config.chime) {
      audio.playChime();
    }

    const next = nextPhaseState({ phase, round, completedFocus: dailyStats.roundsDone }, config);
    if (!manualSkip && next.completedFocusMinutes > 0) {
      dailyStats.roundsDone += 1;
      dailyStats.focusMinutes += next.completedFocusMinutes;
      if (dailyStats.streakDays === 0) dailyStats.streakDays = 1;
      persistUserState();
    }

    phase = next.phase;
    round = next.round;
    remainingMs = next.durationMs;

    if (!manualSkip && next.shouldAutoStart) {
      startTimer();
    } else {
      render();
      if (!manualSkip) {
        showStatus(`Phase complete — ready for ${phaseLabel(phase)}.`);
      }
    }
  }

  function tick() {
    if (!running) return;
    remainingMs = computeRemainingMs(endTimeMs, Date.now());
    render();
    if (remainingMs <= 0) {
      completeCurrentPhase(false);
      return;
    }
    rafId = requestAnimationFrame(tick);
  }

  function startTimer() {
    if (running) return;
    if (remainingMs <= 0) {
      remainingMs = phaseDurationMs(phase, config);
    }
    running = true;
    endTimeMs = Date.now() + remainingMs;
    persistUserState();
    acquireWakeLock();
    if (config.sound !== "off") {
      audio.setAmbient(config.sound);
    }
    showStatus("");
    render();
    rafId = requestAnimationFrame(tick);
  }

  function pauseTimer() {
    if (!running) return;
    remainingMs = computeRemainingMs(endTimeMs, Date.now());
    running = false;
    stopLoop();
    releaseWakeLock();
    render();
  }

  function resetTimer() {
    running = false;
    stopLoop();
    releaseWakeLock();
    remainingMs = phaseDurationMs(phase, config);
    render();
  }

  function applyConfig(nextCfg) {
    running = false;
    stopLoop();
    releaseWakeLock();
    config = normalizeConfig(nextCfg);
    phase = "focus";
    round = 1;
    remainingMs = phaseDurationMs(phase, config);
    saveSetup();
    render();
  }

  // Wire controls
  if (btnStart) {
    btnStart.addEventListener("click", () => {
      if (running) pauseTimer();
      else startTimer();
    });
  }

  if (btnReset) {
    btnReset.addEventListener("click", () => {
      resetTimer();
    });
  }

  if (btnSkip) {
    btnSkip.addEventListener("click", () => {
      completeCurrentPhase(true);
    });
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = PRESETS.find((item) => item.id === btn.dataset.preset);
      if (!p) return;
      applyConfig({
        ...config,
        focusMin: p.focusMin,
        shortMin: p.shortMin,
        longMin: p.longMin,
        rounds: p.rounds,
        singleMode: false
      });
    });
  });

  if (btnMinus5) {
    btnMinus5.addEventListener("click", () => {
      const key = phase === "short" ? "shortMin" : phase === "long" ? "longMin" : "focusMin";
      const minVal = 1;
      const nextVal = Math.max(minVal, config[key] - 5);
      config = normalizeConfig({ ...config, [key]: nextVal });
      if (!running) {
        remainingMs = phaseDurationMs(phase, config);
      } else {
        endTimeMs = Math.max(Date.now() + 1000, endTimeMs - 5 * 60 * 1000);
        remainingMs = computeRemainingMs(endTimeMs, Date.now());
      }
      saveSetup();
      render();
    });
  }

  if (btnPlus5) {
    btnPlus5.addEventListener("click", () => {
      const key = phase === "short" ? "shortMin" : phase === "long" ? "longMin" : "focusMin";
      const maxVal = key === "focusMin" ? 180 : key === "longMin" ? 90 : 60;
      const nextVal = Math.min(maxVal, config[key] + 5);
      config = normalizeConfig({ ...config, [key]: nextVal });
      if (!running) {
        remainingMs = phaseDurationMs(phase, config);
      } else {
        endTimeMs += 5 * 60 * 1000;
        remainingMs = computeRemainingMs(endTimeMs, Date.now());
      }
      saveSetup();
      render();
    });
  }

  soundBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.soundMode || "off";
      config = normalizeConfig({ ...config, sound: mode });
      audio.setAmbient(mode);
      saveSetup();
      render();
    });
  });

  phaseBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.phaseSelect;
      if (!["focus", "short", "long"].includes(target)) return;
      running = false;
      stopLoop();
      releaseWakeLock();
      phase = target;
      remainingMs = phaseDurationMs(phase, config);
      render();
    });
  });

  if (btnChime) {
    btnChime.addEventListener("click", () => {
      config = normalizeConfig({ ...config, chime: !config.chime });
      if (config.chime) audio.playChime();
      saveSetup();
      render();
    });
  }

  if (btnAuto) {
    btnAuto.addEventListener("click", () => {
      config = normalizeConfig({ ...config, autoAdvance: !config.autoAdvance });
      saveSetup();
      render();
    });
  }

  if (btnShare) {
    btnShare.addEventListener("click", async () => {
      const hash = encodeSetupHash(config);
      const url = `${window.location.origin}${window.location.pathname}${hash}`;
      try {
        await navigator.clipboard.writeText(url);
        showStatus("Setup link copied to clipboard.");
      } catch {
        window.location.hash = hash;
        showStatus("Setup link updated in your address bar.");
      }
    });
  }

  if (btnDownloadPng) {
    btnDownloadPng.addEventListener("click", () => {
      const doneCount = tasks.filter((t) => t.done).length;
      downloadFocusSummaryPng({
        roundsDone: dailyStats.roundsDone,
        focusMinutes: dailyStats.focusMinutes,
        tasksDone: doneCount,
        totalTasks: tasks.length,
        targetRounds: config.rounds,
        presetLabel: activePresetLabel()
      });
      showStatus("Downloaded 1200×630 PNG focus summary card.");
    });
  }

  if (taskForm && taskInput) {
    taskForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = taskInput.value.trim();
      if (!text) return;
      tasks.push({
        id: String(Date.now()) + "-" + Math.random().toString(36).slice(2, 6),
        text: text.slice(0, 120),
        done: false
      });
      taskInput.value = "";
      persistUserState();
      renderTasks();
    });
  }

  // Keyboard shortcuts (ignored inside inputs)
  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.code === "Space") {
      e.preventDefault();
      if (running) pauseTimer();
      else startTimer();
    } else if (e.key === "r" || e.key === "R") {
      e.preventDefault();
      resetTimer();
    } else if (e.key === "s" || e.key === "S") {
      e.preventDefault();
      completeCurrentPhase(true);
    }
  });

  window.addEventListener("hashchange", () => {
    const res = decodeSetupHash(window.location.hash);
    if (res.ok && !res.config) {
      if (isSharedSetup) window.location.reload();
      return;
    }
    if (defaults) defaults.hidden = true;
    if (!res.ok && res.error) {
      isSharedSetup = false;
      running = false;
      stopLoop();
      releaseWakeLock();
      config = { ...pageConfig };
      phase = "focus";
      round = 1;
      remainingMs = phaseDurationMs(phase, config);
      showStatus(res.error, true);
      render();
    } else if (res.ok && res.config) {
      isSharedSetup = true;
      running = false;
      stopLoop();
      releaseWakeLock();
      config = normalizeConfig(res.config);
      phase = "focus";
      round = 1;
      remainingMs = phaseDurationMs(phase, config);
      showStatus("Loaded shared setup — your saved settings are untouched.");
      render();
    }
  });

  // Initial status message for shared/damaged hash
  if (!hashResult.ok && hashResult.error) {
    showStatus(hashResult.error, true);
  } else if (saved) {
    showStatus("Restored your saved setup on this device.");
  } else if (isSharedSetup) {
    showStatus("Loaded shared setup — your saved settings are untouched.");
  }

  render();
  renderTasks();
}

initHeaderMenu();
initServiceWorker();
initToolApp();
