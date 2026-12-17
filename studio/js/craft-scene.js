import * as THREE from "./vendor/three.bundle.min.js?v=3";
import {
  DEFAULT_DURATION_MS,
  HERO_CAMERA_END,
  clamp01,
  evaluateAssembly,
  getPhaseFocus,
  stepDamp
} from "./craft-timeline.js?v=5.1";
import { createKitchenMaterials, createStudioEnv, updateFacadeTone } from "./craft-textures.js?v=5.1";
import { buildKitchenAssembly } from "./craft-kitchen.js?v=5.1";

export function createCraftScene(opts) {
  const { container, initialTheme, initialTone, durationMs = DEFAULT_DURATION_MS, onPhaseChange, onProgress, onError } = opts;
  const isCoarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  let isDark = initialTheme === "dark";
  let renderer, envRT;

  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "default" });
  } catch (err) {
    if (onError) onError(err);
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = isDark ? 1.08 : 0.88;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCoarse ? 1.5 : 2));
  renderer.domElement.className = "craft-canvas";
  container.textContent = "";
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  try {
    envRT = createStudioEnv(THREE, renderer, isDark);
    scene.environment = envRT.texture;
  } catch (err) {
    renderer.dispose();
    if (onError) onError(err);
    return null;
  }

  const camera = new THREE.PerspectiveCamera(34, 4 / 3, 0.1, 30);
  camera.position.set(...HERO_CAMERA_END.pos);
  const lookAt = new THREE.Vector3(...HERO_CAMERA_END.target);

  const hemi = new THREE.HemisphereLight(isDark ? 0xd9d2c8 : 0xfffdf8, isDark ? 0x1a1714 : 0xb5aa9a, isDark ? 0.62 : 0.56);
  const key = new THREE.DirectionalLight(0xfff1dc, isDark ? 2.15 : 2.1);
  key.position.set(2.4, 6.4, 5.6);
  key.castShadow = true;
  const mapSz = isCoarse ? 1024 : 2048;
  key.shadow.mapSize.set(mapSz, mapSz);
  key.shadow.camera.near = 1;
  key.shadow.camera.far = 18;
  const d = 3.2;
  key.shadow.camera.left = -d;
  key.shadow.camera.right = d;
  key.shadow.camera.top = d;
  key.shadow.camera.bottom = -d;
  key.shadow.bias = -0.0002;
  key.shadow.normalBias = 0.02;
  key.shadow.radius = 3;
  const rim = new THREE.DirectionalLight(isDark ? 0xd4b58f : 0xdde7f6, isDark ? 0.85 : 0.45);
  rim.position.set(-4.5, 3.8, -3.5);
  scene.add(hemi, key, rim);

  const maxAniso = renderer.capabilities && renderer.capabilities.getMaxAnisotropy
    ? renderer.capabilities.getMaxAnisotropy() : 1;

  let materials, kitchen;
  try {
    materials = createKitchenMaterials(THREE, initialTone && initialTone.hex, initialTone && initialTone.finish, isDark, maxAniso);
    kitchen = buildKitchenAssembly(THREE, materials);
  } catch (err) {
    if (materials) materials.dispose();
    if (envRT) envRT.dispose();
    renderer.dispose();
    if (onError) onError(err);
    return null;
  }
  kitchen.setThemeShadow(isDark);
  scene.add(kitchen.root);

  let mode = "idle"; // "burst" | "phase" | "idle"
  let paused = false;
  let visible = true;
  let curT = 1;
  let targetT = 1;
  let camPos = [...HERO_CAMERA_END.pos];
  let camTarget = [...HERO_CAMERA_END.target];
  let desiredPos = [...HERO_CAMERA_END.pos];
  let desiredTarget = [...HERO_CAMERA_END.target];
  let dragYaw = 0, dragPitch = 0, curYaw = 0, curPitch = 0;
  let parYaw = 0, parPitch = 0;
  let aspectScale = 1;
  let lastPhase = "";
  let rafId = 0;
  let lastTs = 0;
  let warmupFrames = 0;
  let blendBurstCam = false;
  let disposed = false;

  const updateSize = (triggerSchedule = true) => {
    const rect = container.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    camera.aspect = w / h;
    aspectScale = camera.aspect < 1.05 ? Math.min(1.55, 1.15 / Math.max(0.65, camera.aspect)) : camera.aspect < 1.25 ? 1.12 : 1;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    if (triggerSchedule) schedule();
  };

  const applyFrame = (notify = true, preEv = null) => {
    const ev = preEv || evaluateAssembly(curT);
    kitchen.applyState(ev);
    if (notify && ev.activePhaseId !== lastPhase) {
      lastPhase = ev.activePhaseId;
      if (onPhaseChange) onPhaseChange(lastPhase);
    }
    if (notify && onProgress) onProgress(curT, mode === "burst");

    const ox = (camPos[0] - camTarget[0]) * aspectScale;
    const oy = (camPos[1] - camTarget[1]) * aspectScale;
    const oz = (camPos[2] - camTarget[2]) * aspectScale;
    const yaw = curYaw + parYaw;
    const cy = Math.cos(yaw), sy = Math.sin(yaw);
    camera.position.set(
      camTarget[0] + ox * cy - oz * sy,
      Math.max(0.35, camTarget[1] + oy + (curPitch + parPitch) * 1.4),
      camTarget[2] + ox * sy + oz * cy
    );
    lookAt.set(camTarget[0], camTarget[1], camTarget[2]);
    camera.lookAt(lookAt);
    renderer.render(scene, camera);
  };

  const tick = (ts) => {
    rafId = 0;
    if (disposed || !visible) return;
    let dt = lastTs ? (ts - lastTs) / 1000 : 1 / 60;
    lastTs = ts;
    if (warmupFrames > 0) {
      dt = Math.min(Math.max(0.001, dt), 1 / 60);
      warmupFrames--;
    } else {
      dt = Math.min(0.05, Math.max(0.001, dt));
    }

    const prevT = curT;
    const wasBurst = mode === "burst" && !paused;
    let burstEv = null;
    if (wasBurst) {
      curT = clamp01(curT + (dt * 1000) / Math.max(400, durationMs));
      burstEv = evaluateAssembly(curT);
      desiredPos = burstEv.camera.pos;
      desiredTarget = burstEv.camera.target;
      // Direct single-curve camera during burst (zero double-damping lag; optional blend when resuming mid-flight)
      if (!blendBurstCam) {
        camPos[0] = desiredPos[0]; camPos[1] = desiredPos[1]; camPos[2] = desiredPos[2];
        camTarget[0] = desiredTarget[0]; camTarget[1] = desiredTarget[1]; camTarget[2] = desiredTarget[2];
      }
      if (curT >= 1) { mode = "idle"; blendBurstCam = false; }
    } else if (mode === "phase" && !paused) {
      curT = stepDamp(curT, targetT, 11.5, dt);
      if (Math.abs(curT - targetT) < 0.001) { curT = targetT; mode = "idle"; }
    }

    if (!wasBurst || blendBurstCam) {
      const lam = blendBurstCam ? 10.5 : 7.8;
      for (let i = 0; i < 3; i++) {
        camPos[i] = stepDamp(camPos[i], desiredPos[i], lam, dt);
        camTarget[i] = stepDamp(camTarget[i], desiredTarget[i], lam, dt);
      }
      if (blendBurstCam && camPos.every((v, i) => Math.abs(v - desiredPos[i]) < 0.005)) {
        blendBurstCam = false;
      }
    }
    curYaw = stepDamp(curYaw, dragYaw, 8, dt);
    curPitch = stepDamp(curPitch, dragPitch, 8, dt);
    if (curT !== prevT) renderer.shadowMap.needsUpdate = true;
    applyFrame(true, burstEv);

    const settled =
      (mode === "idle" || paused) &&
      Math.abs(curYaw - dragYaw) < 0.0008 &&
      Math.abs(curPitch - dragPitch) < 0.0008 &&
      camPos.every((v, i) => Math.abs(v - desiredPos[i]) < 0.002) &&
      camTarget.every((v, i) => Math.abs(v - desiredTarget[i]) < 0.002);

    if (!settled) {
      rafId = requestAnimationFrame(tick);
    } else {
      lastTs = 0;
    }
  };

  const schedule = () => {
    if (!rafId && !disposed && visible) {
      lastTs = 0;
      warmupFrames = 2;
      rafId = requestAnimationFrame(tick);
    }
  };

  // Pointer drag + desktop hover parallax (touch-action: pan-y keeps mobile scroll smooth)
  let dragging = false, lastX = 0, lastY = 0;
  const el = renderer.domElement;
  const onDown = (e) => {
    dragging = true; lastX = e.clientX; lastY = e.clientY;
    try { el.setPointerCapture(e.pointerId); } catch (_) {}
    el.classList.add("is-dragging");
  };
  const onMove = (e) => {
    if (dragging) {
      dragYaw = Math.max(-0.56, Math.min(0.56, dragYaw - (e.clientX - lastX) * 0.0055));
      dragPitch = Math.max(-0.22, Math.min(0.14, dragPitch + (e.clientY - lastY) * 0.003));
      lastX = e.clientX; lastY = e.clientY;
      schedule();
    } else if (e.pointerType === "mouse") {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        parYaw = ((e.clientX - r.left) / r.width - 0.5) * -0.08;
        parPitch = ((e.clientY - r.top) / r.height - 0.5) * 0.04;
        schedule();
      }
    }
  };
  const onUp = (e) => {
    if (!dragging) return;
    dragging = false;
    el.classList.remove("is-dragging");
    try { el.releasePointerCapture(e.pointerId); } catch (_) {}
  };
  const onLeave = () => { parYaw = 0; parPitch = 0; schedule(); };
  const onContextLost = (e) => { e.preventDefault(); if (onError) onError(new Error("webglcontextlost")); };

  // Pre-compile all shaders & warm up GPU pipelines before revealing canvas / starting burst
  updateSize(false);
  camera.lookAt(lookAt);
  const prevVis = [];
  kitchen.root.traverse((o) => {
    if (o.isObject3D && !o.visible) { prevVis.push(o); o.visible = true; }
  });
  kitchen.setWarmLights(true);
  materials.shadowGap.opacity = 1;
  materials.doorGap.opacity = 1;
  materials.ao.opacity = 1;
  materials.aoFront.opacity = 1;
  renderer.shadowMap.needsUpdate = true;
  try {
    renderer.compile(scene, camera);
    renderer.render(scene, camera);
  } catch (err) {
    kitchen.dispose(); materials.dispose(); key.dispose();
    if (envRT) envRT.dispose(); renderer.dispose();
    if (onError) onError(err);
    return null;
  }
  for (const o of prevVis) o.visible = false;
  kitchen.setWarmLights(false);
  renderer.shadowMap.needsUpdate = true;
  applyFrame(false);

  el.addEventListener("pointerdown", onDown);
  el.addEventListener("pointermove", onMove);
  el.addEventListener("pointerup", onUp);
  el.addEventListener("pointercancel", onUp);
  el.addEventListener("pointerleave", onLeave);
  el.addEventListener("webglcontextlost", onContextLost);
  const ro = new ResizeObserver(() => updateSize(true));
  ro.observe(container);

  return {
    playBurst(fromStart = true) {
      if (disposed) return;
      paused = false; mode = "burst";
      dragYaw = 0; dragPitch = 0;
      if (fromStart) { curT = 0; lastPhase = ""; }
      const ev = evaluateAssembly(curT);
      desiredPos = ev.camera.pos; desiredTarget = ev.camera.target;
      if (fromStart) { camPos = [...ev.camera.pos]; camTarget = [...ev.camera.target]; blendBurstCam = false; }
      else { blendBurstCam = true; }
      renderer.shadowMap.needsUpdate = true;
      schedule();
    },
    focusPhase(phaseId, instant = false) {
      if (disposed) return;
      const f = getPhaseFocus(phaseId);
      paused = false; dragYaw = 0; dragPitch = 0;
      targetT = f.t;
      desiredPos = [...f.camera.pos];
      desiredTarget = [...f.camera.target];
      renderer.shadowMap.needsUpdate = true;
      if (instant) {
        curT = targetT; camPos = [...desiredPos]; camTarget = [...desiredTarget];
        mode = "idle"; applyFrame(false);
      } else {
        mode = "phase"; schedule();
      }
    },
    setPaused(p) { if (disposed) return; paused = Boolean(p); if (!paused) schedule(); },
    setCompleted() {
      if (disposed) return;
      mode = "idle"; paused = false; curT = 1; targetT = 1;
      dragYaw = 0; dragPitch = 0;
      camPos = [...HERO_CAMERA_END.pos]; camTarget = [...HERO_CAMERA_END.target];
      desiredPos = [...camPos]; desiredTarget = [...camTarget];
      renderer.shadowMap.needsUpdate = true;
      applyFrame(false);
    },
    setTheme(theme) {
      if (disposed) return;
      isDark = theme === "dark";
      renderer.toneMappingExposure = isDark ? 1.08 : 0.88;
      hemi.color.setHex(isDark ? 0xd9d2c8 : 0xfffdf8);
      hemi.groundColor.setHex(isDark ? 0x1a1714 : 0xb5aa9a);
      hemi.intensity = isDark ? 0.62 : 0.56;
      key.intensity = isDark ? 2.15 : 2.1;
      rim.color.setHex(isDark ? 0xd4b58f : 0xdde7f6);
      rim.intensity = isDark ? 0.85 : 0.45;
      let nextEnv;
      try {
        nextEnv = createStudioEnv(THREE, renderer, isDark);
      } catch (err) {
        if (onError) onError(err);
        return;
      }
      scene.environment = nextEnv.texture;
      if (envRT) envRT.dispose();
      envRT = nextEnv;
      materials.setTheme(isDark);
      kitchen.setThemeShadow(isDark);
      renderer.shadowMap.needsUpdate = true;
      applyFrame();
    },
    setTone(tone) {
      if (disposed || !tone) return;
      updateFacadeTone(materials, tone.hex, tone.finish, tone.id);
      applyFrame(false);
    },
    setVisible(v) {
      if (disposed) return;
      visible = Boolean(v);
      if (visible) schedule();
      else if (rafId) { cancelAnimationFrame(rafId); rafId = 0; lastTs = 0; }
    },
    dispose() {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("webglcontextlost", onContextLost);
      kitchen.dispose();
      materials.dispose();
      key.dispose();
      if (envRT) envRT.dispose();
      renderer.dispose();
    }
  };
}
