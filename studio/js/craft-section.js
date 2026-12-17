const $ = (id) => document.getElementById(id);
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function initCraft() {
  const data = window.SHOWROOM_DATA;
  const section = $("craft");
  if (!section || !data || !data.craft || data.craft.enabled === false) {
    if (section) section.hidden = true;
    return;
  }

  const cfg = data.craft;
  const phases = Array.isArray(cfg.phases) && cfg.phases.length ? cfg.phases : [];
  const tones = Array.isArray(data.tones) ? data.tones : [];
  const prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const stage = $("craft-stage");
  const poster = $("craft-poster");
  const host = $("craft-canvas-host");
  const video = $("craft-video");
  const hint = $("craft-drag-hint");
  const hintText = $("craft-drag-hint-text");
  const pauseBtn = $("craft-pause-btn");
  const replayBtn = $("craft-replay-btn");
  const tabsHost = $("craft-tabs");
  const pTitle = $("craft-phase-title");
  const pText = $("craft-phase-text");
  const pNote = $("craft-phase-note");
  const tonesWrap = $("craft-tones-wrap");
  const tonesRow = $("craft-tones-row");
  const toneName = $("craft-tone-name");

  if (hintText && cfg.dragHint) hintText.textContent = cfg.dragHint;

  let currentTheme = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
  let currentTone = tones[0] || { id: "cashmere", name: "Кашемир · орех", hex: "#C8BCAF", finish: "matte", lowerHex: "#64422C", lowerFinish: "wood" };
  let activePhaseId = phases[0] ? phases[0].id : "corpus";
  let scene = null;
  let sceneLoading = false;
  let sceneFailed = false;
  let paused = false;
  let armed = true;
  let inView = false;
  let pendingBurst = false;
  let pendingPhase = null;

  const hasVideo = Boolean(cfg.video && (cfg.video.light || cfg.video.dark));

  const updatePoster = () => {
    if (!poster) return;
    const src = currentTheme === "dark" ? (cfg.fallbackDark || cfg.fallbackLight) : (cfg.fallbackLight || cfg.fallbackDark);
    if (src) poster.src = src;
  };

  const setPauseIcon = (isPaused) => {
    paused = isPaused;
    if (!pauseBtn) return;
    const ip = pauseBtn.querySelector(".icon-pause");
    const il = pauseBtn.querySelector(".icon-play");
    if (ip) ip.hidden = paused;
    if (il) il.hidden = !paused;
    pauseBtn.setAttribute("aria-label", paused ? "Продолжить сборку" : "Пауза сборки");
  };

  const updateTabProgress = (t, isBurst) => {
    if (!tabsHost || !phases.length) return;
    const cuts = [0, 0.24, 0.44, 0.72, 1];
    tabsHost.querySelectorAll(".craft-tab").forEach((btn, i) => {
      if (!isBurst) { btn.style.setProperty("--tab-progress", btn.classList.contains("is-active") ? "1" : "0"); return; }
      const lo = cuts[i] ?? 0, hi = cuts[i + 1] ?? 1;
      const p = Math.max(0, Math.min(1, (t - lo) / Math.max(0.01, hi - lo)));
      btn.style.setProperty("--tab-progress", p.toFixed(3));
    });
  };
  const renderPhaseCopy = (phaseId) => {
    const ph = phases.find((p) => p.id === phaseId) || phases[0];
    if (!ph) return;
    activePhaseId = ph.id;
    if (pTitle) pTitle.textContent = ph.title || "";
    if (pText) pText.textContent = ph.text || "";
    if (pNote) pNote.textContent = ph.note || "";
    if (tabsHost) {
      tabsHost.querySelectorAll(".craft-tab").forEach((btn) => {
        const active = btn.getAttribute("data-phase") === ph.id;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
      });
    }
  };

  const buildToneDots = () => {
    if (!tonesRow || !tones.length || hasVideo) return;
    tonesRow.textContent = "";
    tones.forEach((t) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "craft-tone-dot";
      btn.setAttribute("role", "radio");
      btn.setAttribute("data-tone", t.id);
      btn.setAttribute("aria-label", t.name || t.id);
      btn.title = t.name || "";
      const sw = document.createElement("span");
      const top = HEX_RE.test(t.hex || "") ? t.hex : "#C8BCAF";
      const low = HEX_RE.test(t.lowerHex || "") ? t.lowerHex : null;
      sw.style.background = low && low.toLowerCase() !== top.toLowerCase()
        ? `linear-gradient(135deg, ${top} 50%, ${low} 50%)`
        : top;
      btn.appendChild(sw);
      btn.addEventListener("click", () => {
        currentTone = t;
        syncToneDots();
        if (scene) scene.setTone(t);
        document.dispatchEvent(new CustomEvent("showroom:tone", { detail: { tone: t, source: "craft" } }));
      });
      tonesRow.appendChild(btn);
    });
    syncToneDots();
  };

  const syncToneDots = () => {
    if (toneName) toneName.textContent = currentTone.name || "";
    if (!tonesRow) return;
    tonesRow.querySelectorAll(".craft-tone-dot").forEach((btn) => {
      const active = btn.getAttribute("data-tone") === currentTone.id;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-checked", active ? "true" : "false");
    });
  };

  if (tabsHost) {
    tabsHost.textContent = "";
    phases.forEach((ph) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "craft-tab";
      btn.setAttribute("role", "tab");
      btn.setAttribute("data-phase", ph.id);
      btn.textContent = ph.label || ph.id;
      btn.addEventListener("click", () => {
        renderPhaseCopy(ph.id);
        setPauseIcon(false);
        if (hasVideo && video && typeof ph.videoTime === "number") {
          video.currentTime = ph.videoTime;
          video.pause();
          setPauseIcon(true);
        } else if (scene) {
          pendingPhase = null;
          scene.focusPhase(ph.id, prefersReduced);
          updateTabProgress(1, false);
        } else {
          pendingPhase = ph.id;
          pendingBurst = false;
          updateTabProgress(1, false);
          loadScene();
        }
      });
      tabsHost.appendChild(btn);
    });
  }

  updatePoster();
  renderPhaseCopy(activePhaseId);
  updateTabProgress(1, false);

  const syncVideoTheme = () => {
    if (!hasVideo || !video) return;
    const src = currentTheme === "dark" ? (cfg.video.dark || cfg.video.light) : (cfg.video.light || cfg.video.dark);
    const pSrc = currentTheme === "dark" ? (cfg.video.posterDark || cfg.fallbackDark) : (cfg.video.posterLight || cfg.fallbackLight);
    if (pSrc) video.poster = pSrc;
    if (src && video.getAttribute("data-src") !== src) {
      video.setAttribute("data-src", src);
      video.src = src;
      video.load();
      if (inView && !paused && !prefersReduced) video.play().catch(() => {});
      else setPauseIcon(true);
    }
  };

  if (hasVideo && video && stage) {
    stage.classList.add("is-video-mode");
    video.hidden = false;
    if (hint) hint.hidden = true;
    if (tonesWrap) tonesWrap.hidden = true;
    syncVideoTheme();
  } else {
    buildToneDots();
  }

  const triggerBurst = (force = false) => {
    if (prefersReduced && !force) return;
    setPauseIcon(false);
    if (hasVideo && video) {
      video.currentTime = 0;
      video.play().catch(() => {});
      return;
    }
    if (scene) {
      scene.playBurst(true);
    } else if (!sceneFailed) {
      pendingBurst = true;
      loadScene();
    }
  };

  const loadScene = async () => {
    if (hasVideo || scene || sceneLoading || sceneFailed || !host) return;
    sceneLoading = true;
    try {
      const ver = window.SHOWROOM_ASSET_VERSION || "1";
      const mod = await import(`./craft-scene.js?v=${encodeURIComponent(ver)}`);
      const created = mod.createCraftScene({
        container: host,
        initialTheme: currentTheme,
        initialTone: currentTone,
        durationMs: cfg.durationMs || 3400,
        onPhaseChange: (id) => renderPhaseCopy(id),
        onProgress: (t, isBurst) => updateTabProgress(t, isBurst),
        onError: () => {
          sceneFailed = true;
          if (scene) { scene.dispose(); scene = null; }
          if (stage) stage.classList.remove("is-webgl-ready");
          if (hint) hint.hidden = true;
        }
      });
      if (!created || sceneFailed) { if (created) created.dispose(); return; }
      scene = created;
      if (stage) stage.classList.add("is-webgl-ready");
      scene.setVisible(inView);
      if (pendingPhase) {
        const pid = pendingPhase;
        pendingPhase = null;
        renderPhaseCopy(pid);
        scene.focusPhase(pid, prefersReduced);
        updateTabProgress(1, false);
      } else if (prefersReduced && !pendingBurst) {
        scene.setCompleted();
        renderPhaseCopy(phases[phases.length - 1]?.id || "softclose");
        updateTabProgress(1, false);
      } else if (pendingBurst && inView) {
        pendingBurst = false;
        scene.playBurst(true);
      }
    } catch (_) {
      sceneFailed = true;
      if (hint) hint.hidden = true;
    } finally {
      sceneLoading = false;
    }
  };

  if (replayBtn) replayBtn.addEventListener("click", () => { armed = false; triggerBurst(true); });
  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      const next = !paused;
      setPauseIcon(next);
      if (hasVideo && video) {
        if (next) video.pause();
        else video.play().catch(() => {});
      } else if (scene) {
        scene.setPaused(next);
      }
    });
  }

  document.addEventListener("showroom:tone", (e) => {
    const d = e.detail;
    if (!d || !d.tone || d.source === "craft") return;
    currentTone = d.tone;
    syncToneDots();
    if (scene) scene.setTone(d.tone);
  });

  document.addEventListener("showroom:theme", (e) => {
    const next = e.detail && e.detail.theme === "dark" ? "dark" : "light";
    if (next === currentTheme) return;
    currentTheme = next;
    updatePoster();
    if (hasVideo) syncVideoTheme();
    if (scene) scene.setTheme(next);
  });

  if ("IntersectionObserver" in window && stage) {
    const preIO = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) { preIO.disconnect(); loadScene(); }
    }, { rootMargin: "320px 0px" });
    preIO.observe(section);

    const viewIO = new IntersectionObserver((entries) => {
      const last = entries[entries.length - 1];
      const r = last ? last.intersectionRatio : 0;
      inView = r > 0;
      if (scene) scene.setVisible(inView);
      if (r >= 0.25 && armed) {
        armed = false;
        triggerBurst();
      } else if (r === 0) {
        armed = true;
        pendingBurst = false;
        if (hasVideo && video) video.pause();
      }
    }, { threshold: [0, 0.25] });
    viewIO.observe(stage);
  } else {
    inView = true;
    loadScene();
  }
}

if (window.SHOWROOM_READY) initCraft();
else document.addEventListener("showroom:ready", initCraft, { once: true });
