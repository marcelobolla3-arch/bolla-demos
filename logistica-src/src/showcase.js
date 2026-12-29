import { t } from "./i18n.js";
import { track } from "./track.js";

const SOURCE_FRAMES = 240;
const SKIP_FROM = 138;
const SKIP_TO = 145;
const PLAYABLE = [];
for (let frame = 1; frame <= SOURCE_FRAMES; frame += 1) {
  if (frame < SKIP_FROM || frame > SKIP_TO) PLAYABLE.push(frame);
}
const FRAME_COUNT = PLAYABLE.length;
const LAST_FRAME = FRAME_COUNT - 1;
const MAX_FETCHES = 8;
const MAX_DECODES_MOBILE = 4;
const MAX_DECODES_DESKTOP = 3;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const CHAPTERS = [
  { until: 0.22, step: 0, kicker: "loadKicker", title: "loadTitle", text: "loadCopy", corridor: "corridorLoad" },
  { until: 0.36, step: 1, kicker: "routeKicker", title: "routeTitle", text: "routeCopy", corridor: "corridorRoute" },
  { until: 0.68, step: 2, kicker: "portKicker", title: "portTitle", text: "portCopy", corridor: "corridorPort" },
  { until: 1, step: 3, kicker: "airKicker", title: "airTitle", text: "airCopy", corridor: "corridorAir" },
];

function sourceFrame(playableIndex) {
  return PLAYABLE[Math.max(0, Math.min(LAST_FRAME, Math.round(playableIndex)))] ?? 1;
}

function playableIndexForFrame(frame) {
  const found = PLAYABLE.indexOf(frame);
  if (found >= 0) return found;
  let best = 0;
  for (let i = 0; i < PLAYABLE.length; i += 1) {
    if (PLAYABLE[i] <= frame) best = i;
  }
  return best;
}

function mobileViewport() {
  return window.innerWidth <= 768;
}

function frameUrl(index) {
  const base = import.meta.env.BASE_URL || "/logistica/";
  const folder = mobileViewport() ? "scroll-frames-m" : "scroll-frames";
  return `${base}${folder}/frame_${String(PLAYABLE[index] ?? 1).padStart(4, "0")}.webp`;
}

function chapterAtFrame(frame) {
  if (frame <= 52) return CHAPTERS[0];
  if (frame <= 110) return CHAPTERS[1];
  if (frame <= 188) return CHAPTERS[2];
  return CHAPTERS[3];
}

function lerp(a, b, t) {
  return a + (b - a) * clamp(t);
}

function speedAt(progress) {
  if (progress <= 0.36) {
    return { value: lerp(0, 86, progress / 0.36), unit: "km/h" };
  }
  if (progress <= 0.68) {
    const local = (progress - 0.36) / 0.32;
    if (local < 0.45) return { value: lerp(86, 18, local / 0.45), unit: "km/h" };
    return { value: lerp(6, 21, (local - 0.45) / 0.55), unit: "kn" };
  }
  return { value: lerp(240, 890, (progress - 0.68) / 0.32), unit: "km/h" };
}

function altitudeAtFrame(frame) {
  if (frame <= 48) return lerp(8, 40, (frame - 1) / 47);
  if (frame <= 78) return lerp(40, 1180, (frame - 48) / 30);
  if (frame <= 112) return lerp(1180, 12, (frame - 78) / 34);
  if (frame <= 186) return 12;
  if (frame <= 214) return lerp(12, 7600, (frame - 186) / 28);
  return lerp(7600, 10800, (frame - 214) / 26);
}

const numberFormats = new Map();

function formatNumber(value) {
  const lang = document.documentElement.lang || "es";
  const locale = lang.startsWith("de") ? "de-CH" : lang.startsWith("it") ? "it-IT" : "es-ES";
  let format = numberFormats.get(locale);
  if (!format) {
    format = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
    numberFormats.set(locale, format);
  }
  return format.format(Math.round(value));
}

export function mountShowcase() {
  const section = document.querySelector(".cinema");
  const stage = document.querySelector(".cinema-stage");
  const canvas = document.getElementById("cinema-canvas");
  const poster = document.querySelector(".cinema-poster");
  const thread = document.getElementById("dispatch-thread");
  const tourBtn = document.getElementById("tour-toggle");
  const tourLabel = document.getElementById("tour-label");
  const pin = document.querySelector(".cinema-pin");
  const cta = document.getElementById("cta-open");
  const dispatchSection = document.getElementById("despacho");
  const calcSection = document.getElementById("calcular");
  const kickerEl = document.getElementById("cinema-kicker");
  const titleEl = document.getElementById("cinema-title");
  const textEl = document.getElementById("cinema-text");
  const fillEl = document.getElementById("route-fill");
  const hud = document.querySelector(".hud");
  const progressEl = document.getElementById("hud-progress");
  const speedEl = document.getElementById("hud-speed");
  const altEl = document.getElementById("hud-alt");
  const corridorEl = document.getElementById("hud-corridor");
  const stepEls = [...document.querySelectorAll(".route-steps [data-step]")];
  const mobileCanvas = mobileViewport();
  const loader = document.getElementById("cinema-loader");
  const loaderFill = document.getElementById("cinema-loader-fill");
  let cinemaArmed = !mobileCanvas;
  let warmCache = false;
  const bitmapCtx = mobileCanvas ? canvas?.getContext("bitmaprenderer") : null;
  const ctx = bitmapCtx ? null : canvas?.getContext("2d", { alpha: false, desynchronized: true });
  let shownIndex = -1;

  const blobs = new Array(FRAME_COUNT);
  const bitmaps = new Array(FRAME_COUNT);
  const decoded = new Array(FRAME_COUNT).fill(false);
  const fetchInflight = new Set();
  const decodeInflight = new Set();
  const fetchWaiters = new Map();
  const decodeWaiters = new Map();
  const workerWaiters = new Map();
  let decodeWorker = null;
  let decodeWorkerFailed = false;
  let workerSeq = 0;
  let releaseTimer = 0;

  function ensureDecodeWorker() {
    if (decodeWorkerFailed || typeof Worker !== "function" || typeof createImageBitmap !== "function") return null;
    if (decodeWorker) return decodeWorker;
    try {
      decodeWorker = new Worker(new URL("./frame-decode.worker.js", import.meta.url), { type: "module" });
      decodeWorker.onmessage = (event) => {
        const { id, bitmap, error } = event.data || {};
        const waiter = workerWaiters.get(id);
        if (!waiter) {
          if (bitmap && typeof bitmap.close === "function") bitmap.close();
          return;
        }
        workerWaiters.delete(id);
        if (error || !bitmap) waiter.reject(new Error(error || "decode"));
        else waiter.resolve(bitmap);
      };
      decodeWorker.onerror = () => {
        decodeWorkerFailed = true;
        decodeWorker?.terminate();
        decodeWorker = null;
        for (const waiter of workerWaiters.values()) waiter.reject(new Error("decode-worker"));
        workerWaiters.clear();
      };
      return decodeWorker;
    } catch {
      decodeWorkerFailed = true;
      return null;
    }
  }

  function decodeOnWorker(blob) {
    const worker = ensureDecodeWorker();
    if (!worker) return null;
    const id = ++workerSeq;
    return new Promise((resolve, reject) => {
      workerWaiters.set(id, { resolve, reject });
      worker.postMessage({ id, blob });
    });
  }

  function scheduleRelease() {
    if (!mobileMemory()) return;
    if (performance.now() < scrollingUntil) {
      if (!releaseTimer) {
        releaseTimer = window.setTimeout(() => {
          releaseTimer = 0;
          scheduleRelease();
        }, 280);
      }
      return;
    }
    releaseFarBitmaps();
  }

  let chatMode = "idle";
  let customAsk = "";
  let maxStage = "01";
  let current = 0;
  let target = 0;
  let drawnKey = "";
  let raf = 0;
  let lastTime = 0;
  let cssW = 0;
  let cssH = 0;
  let fit = "cover";
  let dirty = true;
  let lastStep = -1;
  let velocity = 0;
  let lastScrollY = window.scrollY;
  let lastScrollAt = performance.now();
  let scale = 1.01;
  let touring = false;
  let tourRaf = 0;
  let tourStarted = 0;
  let tourFrom = 0;
  let tourTo = 0;
  let tourDuration = 1;
  let fetchActive = 0;
  let decodeActive = 0;
  let pumpQueued = false;
  let scrollDir = 1;
  let scrollingUntil = 0;
  let cinemaStart = 0;
  let cinemaSpan = 1;
  let scrollQueued = false;
  let chromeRaf = 0;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let pendingProgress = 0;
  let lastChromeAt = 0;
  let lastChrome = "";
  let lastCtaHidden = null;
  let lastPinDone = null;
  let resizeDecodeWidth = 0;
  let dispatchTop = dispatchSection?.offsetTop ?? Infinity;
  let dispatchHeight = dispatchSection?.offsetHeight ?? 0;
  let calcTop = calcSection?.offsetTop ?? Infinity;
  let calcHeight = calcSection?.offsetHeight ?? 0;

  function mobileMemory() {
    return window.innerWidth <= 768;
  }

  function decodeBudget() {
    return mobileMemory() ? MAX_DECODES_MOBILE : MAX_DECODES_DESKTOP;
  }

  function windowSpan() {
    return mobileMemory() ? { behind: 8, ahead: 36 } : { behind: 12, ahead: 28 };
  }

  function isKeyframe(index) {
    return index === 0 || index === LAST_FRAME || index % 6 === 0;
  }

  function cacheCinemaBounds() {
    if (!section) return;
    cinemaStart = section.offsetTop;
    cinemaSpan = Math.max(1, section.offsetHeight - window.innerHeight);
  }

  function cinemaProgress() {
    return clamp((window.scrollY - cinemaStart) / cinemaSpan);
  }

  function frameReady(index) {
    return Boolean((decoded[index] && bitmaps[index]) || (bitmapCtx && index === shownIndex));
  }

  function nearest(index) {
    if (frameReady(index) && (bitmaps[index] || index === shownIndex)) return index;
    if (mobileMemory()) {
      let best = -1;
      let bestDist = Infinity;
      for (let i = 0; i <= LAST_FRAME; i += 1) {
        if (!(decoded[i] && bitmaps[i])) continue;
        const dist = Math.abs(i - index);
        if (dist < bestDist || (dist === bestDist && i < best)) {
          best = i;
          bestDist = dist;
        }
      }
      if (best >= 0) return best;
      if (bitmapCtx && shownIndex >= 0) return shownIndex;
      return -1;
    }
    for (let d = 1; d < FRAME_COUNT; d += 1) {
      const prev = index - d;
      const next = index + d;
      if (prev >= 0 && decoded[prev] && bitmaps[prev]) return prev;
      if (next < FRAME_COUNT && decoded[next] && bitmaps[next]) return next;
      if (bitmapCtx && prev >= 0 && prev === shownIndex) return prev;
      if (bitmapCtx && next < FRAME_COUNT && next === shownIndex) return next;
    }
    return -1;
  }

  function inWindow(index) {
    const center = Math.round(target);
    const { behind, ahead } = windowSpan();
    const delta = (index - center) * (scrollDir >= 0 ? 1 : -1);
    if (delta >= 0) return delta <= ahead;
    return -delta <= behind;
  }

  function aheadWindowReady() {
    const center = Math.round(target);
    const dir = scrollDir >= 0 ? 1 : -1;
    for (let d = 0; d <= 8; d += 1) {
      const index = center + dir * d;
      if (index < 0 || index > LAST_FRAME) continue;
      if (!frameReady(index)) return false;
    }
    return true;
  }

  function releaseFarBitmaps() {
    if (!mobileMemory()) return;
    const center = Math.round(target);
    const { behind, ahead } = windowSpan();
    const keep = Math.max(behind, ahead) + 2;
    for (let i = 0; i < FRAME_COUNT; i += 1) {
      if (!decoded[i] || isKeyframe(i)) continue;
      if (Math.abs(i - center) <= keep) continue;
      const bitmap = bitmaps[i];
      if (bitmap && typeof bitmap.close === "function") bitmap.close();
      bitmaps[i] = null;
      decoded[i] = false;
    }
  }

  function schedulePump() {
    if (pumpQueued) return;
    pumpQueued = true;
    queueMicrotask(() => {
      pumpQueued = false;
      pump();
    });
  }

  function priorityOrder() {
    const center = Math.round(clamp(target, 0, LAST_FRAME));
    const dir = scrollDir >= 0 ? 1 : -1;
    const { behind, ahead } = windowSpan();
    const seen = new Uint8Array(FRAME_COUNT);
    const ordered = [];
    const add = (index) => {
      if (index < 0 || index > LAST_FRAME || seen[index]) return;
      seen[index] = 1;
      ordered.push(index);
    };

    add(center);
    add(Math.floor(target));
    add(Math.ceil(target));
    add(center + dir);
    add(center + dir * 2);

    if (mobileMemory() && !cinemaArmed) {
      const need = Math.min(LAST_FRAME, 27);
      for (let i = 0; i <= need; i += 1) add(i);
    }

    if (mobileMemory()) {
      for (let d = 3; d <= ahead; d += 1) add(center + dir * d);
      for (let d = 1; d <= behind; d += 1) add(center - dir * d);
      for (let i = 0; i <= LAST_FRAME; i += 1) add(i);
    }

    const keys = [];
    for (let i = 0; i < FRAME_COUNT; i += 1) {
      if (isKeyframe(i)) keys.push(i);
    }
    keys.sort((a, b) => {
      const aAhead = (a - center) * dir >= 0;
      const bAhead = (b - center) * dir >= 0;
      if (aAhead !== bAhead) return aAhead ? -1 : 1;
      return Math.abs(a - center) - Math.abs(b - center);
    });
    keys.forEach(add);

    if (!mobileMemory()) {
      for (let d = 3; d <= ahead; d += 1) add(center + dir * d);
      for (let d = 1; d <= behind; d += 1) add(center - dir * d);
    }

    const scrolling = performance.now() < scrollingUntil;
    if (!mobileMemory() || !scrolling || aheadWindowReady()) {
      for (let d = 0; d < FRAME_COUNT; d += 1) {
        add(center + dir * d);
        add(center - dir * d);
      }
    }
    return ordered;
  }

  function firstSegmentReady() {
    const need = Math.min(LAST_FRAME, warmCache ? 11 : 27);
    for (let i = 0; i <= need; i += 1) {
      if (!blobs[i] && !(decoded[i] && bitmaps[i]) && !(bitmapCtx && i === shownIndex)) return false;
    }
    return true;
  }

  function updateLoader() {
    if (!loader || cinemaArmed) return;
    const need = Math.min(LAST_FRAME, warmCache ? 11 : 27);
    let have = 0;
    for (let i = 0; i <= need; i += 1) {
      if (blobs[i] || (decoded[i] && bitmaps[i]) || (bitmapCtx && i === shownIndex)) have += 1;
    }
    if (loaderFill) loaderFill.style.width = `${Math.round((have / (need + 1)) * 100)}%`;
    if (firstSegmentReady()) armCinema();
  }

  function armCinema() {
    if (cinemaArmed) return;
    cinemaArmed = true;
    loader?.classList.add("is-done");
    document.documentElement.classList.remove("cinema-wait");
    try {
      localStorage.setItem("bolla_logistica_frames", "1");
    } catch {
      /* Private mode can block storage; the next visit just preloads again. */
    }
  }

  function settleFetch(index, blob) {
    const waiters = fetchWaiters.get(index);
    fetchWaiters.delete(index);
    if (waiters) waiters.forEach((resolve) => resolve(blob));
  }

  async function fetchBlob(index) {
    if (blobs[index]) return blobs[index];
    if (fetchInflight.has(index)) {
      return new Promise((resolve) => {
        const waiters = fetchWaiters.get(index) || [];
        waiters.push(resolve);
        fetchWaiters.set(index, waiters);
      });
    }
    fetchInflight.add(index);
    fetchActive += 1;
    let blob = null;
    try {
      const response = await fetch(frameUrl(index), { priority: "high" });
      if (response.ok) {
        blob = await response.blob();
        blobs[index] = blob;
      }
    } catch {
      blob = null;
    } finally {
      fetchInflight.delete(index);
      fetchActive = Math.max(0, fetchActive - 1);
      settleFetch(index, blob);
      updateLoader();
      schedulePump();
    }
    return blob;
  }

  async function decodeBlob(blob) {
    if (typeof createImageBitmap === "function") {
      try {
        const transferred = mobileMemory() ? null : decodeOnWorker(blob);
        if (transferred) return await transferred;
      } catch {
        /* Worker decode can fail on older Safari; fall through. */
      }
      try {
        return await createImageBitmap(blob);
      } catch {
        /* Older browsers fall through to img.decode(). */
      }
    }
    const url = URL.createObjectURL(blob);
    try {
      const img = new Image();
      img.decoding = "async";
      img.src = url;
      if (typeof img.decode === "function") await img.decode();
      else {
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
        });
      }
      return img;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  function settleDecode(index, bitmap) {
    const waiters = decodeWaiters.get(index);
    decodeWaiters.delete(index);
    if (waiters) waiters.forEach((resolve) => resolve(bitmap));
  }

  async function decodeIndex(index) {
    if (bitmapCtx && index === shownIndex) return bitmaps[index] || true;
    if (decoded[index] && bitmaps[index]) return bitmaps[index];
    if (decodeInflight.has(index)) {
      return new Promise((resolve) => {
        const waiters = decodeWaiters.get(index) || [];
        waiters.push(resolve);
        decodeWaiters.set(index, waiters);
      });
    }
    decodeInflight.add(index);
    decodeActive += 1;
    try {
      const blob = blobs[index] || (await fetchBlob(index));
      if (!blob) {
        settleDecode(index, null);
        return null;
      }
      const bitmap = await decodeBlob(blob);
      bitmaps[index] = bitmap;
      decoded[index] = true;
      if (Math.abs(index - target) <= 2 || drawnKey === "") {
        dirty = true;
        requestDraw();
      }
      settleDecode(index, bitmap);
      return bitmap;
    } catch {
      settleDecode(index, null);
      return null;
    } finally {
      decodeInflight.delete(index);
      decodeActive = Math.max(0, decodeActive - 1);
      if (mobileMemory()) scheduleRelease();
      schedulePump();
    }
  }

  function loadFrame(index) {
    if (decoded[index] && bitmaps[index]) return Promise.resolve(bitmaps[index]);
    schedulePump();
    if (decodeInflight.has(index) || blobs[index]) return decodeIndex(index);
    return fetchBlob(index).then(() => decodeIndex(index));
  }

  function pump() {
    const order = priorityOrder();
    const scrolling = performance.now() < scrollingUntil;

    if (!mobileMemory()) {
      const keyBudget = 2;
      let keyStarts = 0;
      for (const index of order) {
        if (keyStarts >= keyBudget || fetchActive >= MAX_FETCHES) break;
        if (!isKeyframe(index) || blobs[index] || fetchInflight.has(index)) continue;
        fetchBlob(index);
        keyStarts += 1;
      }
    }
    for (const index of order) {
      if (fetchActive >= MAX_FETCHES) break;
      if (blobs[index] || fetchInflight.has(index)) continue;
      fetchBlob(index);
    }

    for (const index of order) {
      if (decodeActive >= decodeBudget()) break;
      if (frameReady(index)) continue;
      if (!blobs[index] || decodeInflight.has(index)) continue;
      if (mobileMemory() && scrolling && !inWindow(index) && Math.abs(index - target) > 42) continue;
      decodeIndex(index);
    }
  }

  function resize() {
    if (!canvas || (!ctx && !bitmapCtx)) return;
    const narrow = window.innerWidth < 1024;
    fit = narrow ? "contain" : "cover";
    cssW = canvas.clientWidth || window.innerWidth;
    cssH = canvas.clientHeight || window.innerHeight;
    const cap = window.innerWidth <= 768 ? 1.5 : 2;
    const dpr = Math.min(window.devicePixelRatio || 1, cap);
    if (!bitmapCtx) {
      canvas.width = Math.max(1, Math.round(cssW * dpr));
      canvas.height = Math.max(1, Math.round(cssH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    const nextDecodeWidth = mobileMemory() ? Math.max(1, Math.round(cssW * dpr)) : 0;
    if (mobileMemory() && resizeDecodeWidth && nextDecodeWidth !== resizeDecodeWidth) {
      for (let i = 0; i < FRAME_COUNT; i += 1) {
        const bitmap = bitmaps[i];
        if (bitmap && typeof bitmap.close === "function") bitmap.close();
        bitmaps[i] = null;
        decoded[i] = false;
      }
    }
    resizeDecodeWidth = nextDecodeWidth;
    dispatchTop = dispatchSection?.offsetTop ?? Infinity;
    dispatchHeight = dispatchSection?.offsetHeight ?? 0;
    calcTop = calcSection?.offsetTop ?? Infinity;
    calcHeight = calcSection?.offsetHeight ?? 0;
    cacheCinemaBounds();
    dirty = true;
    paint(current);
    schedulePump();
  }

  function drawBitmap(bitmap, alpha) {
    const ir = bitmap.width / bitmap.height;
    const cr = cssW / cssH;
    let dw;
    let dh;
    if (fit === "contain") {
      if (cr > ir) {
        dh = cssH;
        dw = cssH * ir;
      } else {
        dw = cssW;
        dh = cssW / ir;
      }
    } else if (cr > ir) {
      dw = cssW;
      dh = cssW / ir;
    } else {
      dh = cssH;
      dw = cssH * ir;
    }
    const dx = (cssW - dw) / 2;
    const dy = (cssH - dh) / 2;
    ctx.globalAlpha = alpha;
    ctx.drawImage(bitmap, dx, dy, dw, dh);
    ctx.globalAlpha = 1;
  }

  function markReady(base) {
    drawnKey = `${base}:${cssW}x${cssH}`;
    dirty = false;
    canvas.classList.add("is-ready");
    if (poster) poster.hidden = true;
    canvas.dataset.frame = String(PLAYABLE[base] ?? 1);
  }

  function paintBitmap(frame) {
    const want = Math.round(clamp(frame, 0, LAST_FRAME));
    if (!dirty && shownIndex === want) return;
    let base = decoded[want] && bitmaps[want] ? want : -1;
    if (base < 0 && shownIndex === want) return;
    if (base < 0) base = nearest(want);
    if (base < 0 || !bitmaps[base]) return;
    const bitmap = bitmaps[base];
    try {
      if (canvas.width !== bitmap.width || canvas.height !== bitmap.height) {
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
      }
      bitmapCtx.transferFromImageBitmap(bitmap);
    } catch {
      return;
    }
    bitmaps[base] = null;
    decoded[base] = false;
    shownIndex = base;
    markReady(base);
  }

  function paint(frame) {
    if (bitmapCtx) {
      paintBitmap(frame);
      return;
    }
    if (!ctx) return;
    const idx0 = Math.floor(clamp(frame, 0, LAST_FRAME));
    const idx1 = Math.min(idx0 + 1, LAST_FRAME);
    const frac = frame - idx0;
    const base = decoded[idx0] && bitmaps[idx0] ? idx0 : nearest(idx0);
    if (base < 0 || !bitmaps[base]) return;
    const crossfade = !mobileMemory() && frac > 0.02 && decoded[idx1] && bitmaps[idx1] && base === idx0;
    const key = `${base}:${crossfade ? idx1 : -1}:${crossfade ? frac.toFixed(3) : "0"}:${cssW}x${cssH}`;
    if (!dirty && key === drawnKey) return;

    ctx.fillStyle = "#07080b";
    ctx.fillRect(0, 0, cssW, cssH);
    drawBitmap(bitmaps[base], 1);
    if (crossfade) drawBitmap(bitmaps[idx1], frac);
    drawnKey = key;
    dirty = false;
    canvas.classList.add("is-ready");
    if (poster) poster.hidden = true;
    canvas.dataset.frame = String(PLAYABLE[base] ?? 1);
  }

  function setText(node, value) {
    if (node && node.textContent !== value) node.textContent = value;
  }

  function paintChrome(progress) {
    const frame = sourceFrame(target);
    const chapter = chapterAtFrame(frame);
    const speed = speedAt(progress);
    const progressLabel = `${Math.round(progress * 100)}%`;
    const speedLabel = `${formatNumber(speed.value)} ${speed.unit}`;
    const altLabel = `${formatNumber(altitudeAtFrame(frame))} m`;
    const corridorKey = chapter.step === 2 && progress > 0.64 ? "corridorSea" : chapter.corridor;
    const chromeKey = `${chapter.step}:${progressLabel}:${speedLabel}:${altLabel}:${corridorKey}:${document.documentElement.lang}`;
    if (chromeKey !== lastChrome) {
      lastChrome = chromeKey;
      setText(kickerEl, t(chapter.kicker));
      setText(titleEl, t(chapter.title));
      setText(textEl, t(chapter.text));
      setText(progressEl, progressLabel);
      setText(speedEl, speedLabel);
      setText(altEl, altLabel);
      setText(corridorEl, t(corridorKey));
      if (fillEl) fillEl.style.width = `${(progress * 100).toFixed(2)}%`;
      if (chapter.step !== lastStep) {
        stepEls.forEach((item) => {
          const active = Number(item.dataset.step) === chapter.step;
          item.classList.toggle("is-active", active);
          item.setAttribute("aria-current", active ? "true" : "false");
        });
        if (hud && lastStep !== -1) {
          hud.classList.remove("is-shift");
          requestAnimationFrame(() => hud.classList.add("is-shift"));
          window.setTimeout(() => hud.classList.remove("is-shift"), 700);
        }
        const stageLabel = ["01", "02", "03", "04"][chapter.step] || "01";
        if (stageLabel > maxStage) {
          maxStage = stageLabel;
          track("usage", "stage", { stage: stageLabel, detail: stageLabel });
        }
        lastStep = chapter.step;
      }
    }

    if (cta) {
      const viewH = window.innerHeight;
      const hide =
        document.body.classList.contains("modal-open") ||
        [
          [dispatchTop, dispatchHeight],
          [calcTop, calcHeight],
        ].some(([top0, height]) => {
          const top = top0 - window.scrollY;
          const bottom = top + height;
          return top < viewH * 0.78 && bottom > 96;
        });
      if (hide !== lastCtaHidden) {
        lastCtaHidden = hide;
        cta.style.opacity = hide ? "0" : "1";
        cta.style.pointerEvents = hide ? "none" : "auto";
      }
    }
  }

  function scheduleChrome(progress) {
    pendingProgress = progress;
    if (chromeRaf) return;
    const wait = mobileMemory() ? Math.max(0, 90 - (performance.now() - lastChromeAt)) : 0;
    const run = () => {
      chromeRaf = 0;
      lastChromeAt = performance.now();
      paintChrome(pendingProgress);
    };
    if (wait > 0) {
      chromeRaf = requestAnimationFrame(() => {
        chromeRaf = 0;
        scheduleChrome(pendingProgress);
      });
    } else chromeRaf = requestAnimationFrame(run);
  }

  function applyScale(dt) {
    if (mobileMemory()) {
      if (stage && scale !== 1) {
        scale = 1;
        stage.style.transform = "";
      }
      return false;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    velocity *= Math.exp(-3.4 * dt);
    const targetScale = reduce ? 1.01 : 1.01 + clamp(velocity / 1600) * 0.045;
    scale += (targetScale - scale) * (1 - Math.exp(-10 * dt));
    if (stage) stage.style.transform = `scale(${scale.toFixed(4)})`;
    return Math.abs(targetScale - scale) > 0.0004 || velocity > 2;
  }

  function tick(now) {
    raf = 0;
    if (!lastTime) lastTime = now;
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const reduce = reduceMotion;
    if (reduce || mobileMemory()) current = target;
    else current += (target - current) * (1 - Math.exp(-12 * dt));
    if (Math.abs(target - current) <= 0.002) current = target;

    const moving = Math.abs(target - current) > 0.002;
    if (moving || dirty) paint(current);
    const scaling = applyScale(dt);
    if (moving || scaling || dirty) raf = requestAnimationFrame(tick);
    else lastTime = 0;
  }

  function requestDraw() {
    if (!raf) {
      lastTime = 0;
      raf = requestAnimationFrame(tick);
    }
  }

  function noteScroll() {
    const now = performance.now();
    const dy = window.scrollY - lastScrollY;
    const dt = Math.max(0.008, (now - lastScrollAt) / 1000);
    const instant = Math.abs(dy) / dt;
    velocity += (instant - velocity) * 0.28;
    if (dy !== 0) scrollDir = dy > 0 ? 1 : -1;
    lastScrollY = window.scrollY;
    lastScrollAt = now;
    scrollingUntil = now + 240;
  }

  function syncFromScroll() {
    noteScroll();
    if (!cinemaArmed) {
      window.scrollTo(0, 0);
      return;
    }
    const progress = cinemaProgress();
    target = progress * LAST_FRAME;
    scheduleChrome(progress);
    if (pin && section) {
      const done = window.scrollY >= cinemaStart + cinemaSpan - 8;
      if (done !== lastPinDone) {
        lastPinDone = done;
        pin.classList.toggle("is-done", done);
      }
    }
    schedulePump();
    dirty = true;
    requestDraw();
  }

  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      scrollQueued = false;
      syncFromScroll();
    });
  }

  function cinemaBounds() {
    cacheCinemaBounds();
    return { start: cinemaStart, end: cinemaStart + cinemaSpan, span: cinemaSpan };
  }

  function scrollToFrame(frame) {
    if (!section) return;
    stopTour();
    const { start, span } = cinemaBounds();
    const progress = playableIndexForFrame(Number(frame) || 1) / LAST_FRAME;
    window.scrollTo({ top: start + span * progress + 1, behavior: "auto" });
    current = playableIndexForFrame(Number(frame) || 1);
    target = current;
    dirty = true;
    loadFrame(Math.round(current));
    paint(current);
    paintChrome(progress);
  }

  function updateTourButton() {
    if (!tourBtn || !tourLabel) return;
    tourBtn.setAttribute("aria-pressed", touring ? "true" : "false");
    tourLabel.textContent = `${touring ? "⏸" : "▶"} ${t(touring ? "tourPause" : "tourPlay")}`;
  }

  function stopTour() {
    if (!touring && !tourRaf) {
      updateTourButton();
      return;
    }
    touring = false;
    if (tourRaf) cancelAnimationFrame(tourRaf);
    tourRaf = 0;
    updateTourButton();
  }

  function tourStep(now) {
    if (!touring) return;
    const t = clamp((now - tourStarted) / tourDuration);
    const eased = t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
    window.scrollTo(0, tourFrom + (tourTo - tourFrom) * eased);
    if (t < 1) tourRaf = requestAnimationFrame(tourStep);
    else stopTour();
  }

  function startTour() {
    if (!section) return;
    const { start, end } = cinemaBounds();
    const here = window.scrollY;
    tourFrom = here >= end - 4 ? start : Math.max(start, here);
    tourTo = end;
    const distance = Math.max(1, tourTo - tourFrom);
    tourDuration = Math.max(7000, (distance / (window.innerHeight * 0.34)) * 1000);
    tourStarted = performance.now();
    touring = true;
    updateTourButton();
    tourRaf = requestAnimationFrame(tourStep);
  }

  function line(role, text) {
    const li = document.createElement("li");
    li.className = role;
    li.textContent = text;
    return li;
  }

  function renderChat(mode = chatMode) {
    chatMode = mode;
    if (!thread) return;
    thread.innerHTML = "";
    thread.append(line("them", t("chatHello")));
    if (mode === "quote") {
      thread.append(line("me", t("chatQuoteAsk")));
      thread.append(line("them", t("chatQuoteReply")));
    } else if (mode === "track") {
      thread.append(line("me", t("chatTrackAsk")));
      thread.append(line("them", t("chatTrackReply")));
    } else if (mode === "custom" && customAsk) {
      thread.append(line("me", customAsk));
      thread.append(line("them", replyFor(customAsk)));
    } else {
      thread.append(line("them", t("chatHint")));
    }
    thread.scrollTop = thread.scrollHeight;
  }

  function replyFor(text) {
    const value = text.toLowerCase();
    if (/bol-?\d+|segu|track|dove|wo ist|dónde|donde/.test(value)) return t("chatTrackReply");
    if (/cotiz|quot|preis|prevent|offert|precio|genova|génova|rotterdam|róterdam/.test(value)) return t("chatQuoteReply");
    return `${t("chatFallback")} (${text})`;
  }

  document.querySelectorAll("[data-dispatch]").forEach((btn) => {
    btn.addEventListener("click", () => {
      track("usage", "dispatch", { stage: maxStage, detail: btn.getAttribute("data-dispatch") || "" });
      renderChat(btn.getAttribute("data-dispatch"));
    });
  });

  document.getElementById("dispatch-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const input = document.getElementById("dispatch-input");
    const text = input?.value.trim() || "";
    if (!text) return;
    customAsk = text.slice(0, 240);
    input.value = "";
    track("usage", "dispatch_input", { stage: maxStage, detail: customAsk });
    renderChat("custom");
  });

  document.querySelectorAll(".route-steps [data-frame]").forEach((btn) => {
    btn.addEventListener("click", () => {
      track("usage", "stage_pill", { stage: maxStage, detail: btn.textContent || "" });
      scrollToFrame(Number(btn.getAttribute("data-frame")));
    });
  });

  tourBtn?.addEventListener("click", () => {
    track("usage", "tour", { stage: maxStage, detail: touring ? "pause" : "play" });
    if (touring) stopTour();
    else startTour();
  });

  const pauseFromUser = (event) => {
    if (!touring) return;
    if (event?.type === "pointerdown" && event.target?.closest?.("#tour-toggle")) return;
    stopTour();
  };
  window.addEventListener("touchstart", pauseFromUser, { passive: true });
  window.addEventListener("touchmove", pauseFromUser, { passive: true });
  window.addEventListener("wheel", pauseFromUser, { passive: true });
  window.addEventListener("pointerdown", pauseFromUser, { passive: true });

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    resize();
    syncFromScroll();
  });

  if (mobileCanvas && poster) {
    poster.src = frameUrl(0);
    poster.width = 560;
    poster.height = 315;
  }
  if (mobileCanvas) {
    try {
      warmCache = localStorage.getItem("bolla_logistica_frames") === "1";
    } catch {
      warmCache = false;
    }
    if (warmCache) armCinema();
    else document.documentElement.classList.add("cinema-wait");
  }
  cacheCinemaBounds();
  resize();
  syncFromScroll();
  if (mobileCanvas) {
    window.setTimeout(() => armCinema(), 2500);
  }
  document.fonts?.ready?.then(() => {
    resize();
    syncFromScroll();
  });
  renderChat("idle");
  updateTourButton();
  loadFrame(0).then(() => {
    dirty = true;
    paint(0);
    schedulePump();
  });
  schedulePump();

  return {
    refresh() {
      lastChrome = "";
      renderChat(chatMode);
      updateTourButton();
      syncFromScroll();
    },
    progress: cinemaProgress,
    frame: () => sourceFrame(current),
    scrollToFrame,
    dispose() {
      stopTour();
      if (raf) cancelAnimationFrame(raf);
      if (chromeRaf) {
        cancelAnimationFrame(chromeRaf);
        window.clearTimeout(chromeRaf);
      }
      if (releaseTimer) window.clearTimeout(releaseTimer);
      decodeWorker?.terminate();
    },
  };
}
