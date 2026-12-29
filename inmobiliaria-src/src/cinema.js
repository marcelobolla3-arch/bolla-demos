const FRAME_COUNT = 240;
const DAMPING = 12;

const STAGES = [
  { id: "tower", start: 0, end: 0.18, jump: 0, pill: "stageTower", kicker: "cineKicker1", title: "cineTitle1", line: "cineLine1" },
  { id: "cutaway", start: 0.18, end: 0.44, jump: 0.26, pill: "stageCutaway", kicker: "cineKicker2", title: "cineTitle2", line: "cineLine2" },
  { id: "living", start: 0.44, end: 0.8, jump: 0.5, pill: "stageLiving", kicker: "cineKicker3", title: "cineTitle3", line: "cineLine3" },
  { id: "gallery", start: 0.8, end: 0.96, jump: 0.83, pill: "stageGallery", kicker: "cineKicker4", title: "cineTitle4", line: "cineLine4" },
  { id: "spa", start: 0.96, end: 1, jump: 1, pill: "stageSpa", kicker: "cineKicker5", title: "cineTitle5", line: "cineLine5" },
];

const CAMERA_PATH = [
  { scroll: 0, x: 0.0847, y: 0.9116, look: -45 },
  { scroll: 0.25, x: 0.13, y: 0.8511, look: -42 },
  { scroll: 0.42, x: 0.202, y: 0.748, look: -58 },
  { scroll: 0.62, x: 0.2553, y: 0.6769, look: -85 },
  { scroll: 0.72, x: 0.2033, y: 0.5418, look: -90 },
  { scroll: 0.84, x: 0.2033, y: 0.3782, look: -95 },
  { scroll: 0.92, x: 0.2287, y: 0.2929, look: -135 },
  { scroll: 1, x: 0.2393, y: 0.2716, look: -145 },
];

function frameSrc(index) {
  const base = import.meta.env.BASE_URL || "/inmobiliaria/";
  const folder = isTouchCinema() ? "scroll-frames-m" : "scroll-frames";
  return `${base}${folder}/frame_${String(index + 1).padStart(4, "0")}.webp`;
}

function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

function chapterOpacity(progress, start, end) {
  const fade = 0.03;
  if (progress < start || progress > end) return 0;
  if (start > 0 && progress < start + fade) return (progress - start) / fade;
  if (end < 1 && progress > end - fade) return (end - progress) / fade;
  return 1;
}

function cameraAt(progress) {
  if (progress <= CAMERA_PATH[0].scroll) return CAMERA_PATH[0];
  for (let i = 1; i < CAMERA_PATH.length; i += 1) {
    const next = CAMERA_PATH[i];
    if (progress <= next.scroll) {
      const prev = CAMERA_PATH[i - 1];
      const t = (progress - prev.scroll) / (next.scroll - prev.scroll);
      return {
        x: prev.x + (next.x - prev.x) * t,
        y: prev.y + (next.y - prev.y) * t,
        look: prev.look + (next.look - prev.look) * t,
      };
    }
  }
  return CAMERA_PATH[CAMERA_PATH.length - 1];
}

function sourceSize(image) {
  return {
    width: image.width || image.naturalWidth || 960,
    height: image.height || image.naturalHeight || 540,
  };
}

function isTouchCinema() {
  return window.innerWidth <= 768 || window.matchMedia("(pointer: coarse)").matches;
}

export function initCinema({ reduced = false, getCopy } = {}) {
  const section = document.querySelector("[data-cinema]");
  const canvas = document.querySelector("[data-cinema-canvas]");
  const frameImg = document.querySelector("[data-cinema-frame]");
  const poster = document.querySelector("[data-cinema-poster]");
  const stillsRoot = document.querySelector("[data-cinema-stills]");
  const touchCinema = isTouchCinema();
  const STILL_FRAMES = [1, 80, 120, 200, 230];
  let activeStill = -1;
  const caption = document.querySelector("[data-cinema-caption]");
  const kicker = document.querySelector("[data-cinema-kicker]");
  const title = document.querySelector("[data-cinema-title]");
  const line = document.querySelector("[data-cinema-line]");
  const fill = document.querySelector("[data-cinema-progress-fill]");
  const vertical = document.querySelector("[data-cinema-progress-y]");
  const pills = document.querySelector("[data-cinema-stages]");
  const tourBtn = document.querySelector("[data-cinema-tour]");
  const radar = document.querySelector("[data-cinema-radar]");
  const radarToggle = document.querySelector("[data-radar-toggle]");
  const beacon = document.querySelector("[data-radar-beacon]");
  const cone = document.querySelector("[data-radar-cone]");
  if (!section || !canvas) return { refreshCopy() {} };

  const ctx = canvas.getContext("2d", { alpha: false });
  const frames = new Array(FRAME_COUNT);
  const loaded = new Array(FRAME_COUNT).fill(false);
  const pending = new Map();
  const loading = new Set();
  const failed = new Set();
  const waiters = new Map();
  let current = 0;
  let target = 0;
  let drawnKey = "";
  let raf = 0;
  let progress = 0;
  let lastTs = 0;
  let lastProgress = 0;
  let velocity = 0;
  let zoom = 1.01;
  let touring = false;
  let tourRaf = 0;
  let needsDraw = true;
  let radarOpen = false;
  let pinned = null;
  let scrolling = false;
  let scrollIdle = 0;
  let direction = 1;
  let worker = null;
  let workerFailed = false;
  let inflight = 0;
  let jobId = 0;
  let lastStageId = "";
  let lastCaptionKey = "";
  let lastRadarKey = "";
  let sectionTop = 0;
  let sectionSpan = 1;
  const loader = document.getElementById("cinema-loader");
  const loaderFill = document.getElementById("cinema-loader-fill");
  let cinemaArmed = !touchCinema;
  let lastCaptionProgress = -1;
  let lastPumpedFrame = -1;
  let warmCache = false;
  const FIRST_SEGMENT = 27;

  function frameReady(index) {
    return Boolean(loaded[index] && frames[index]);
  }

  function firstSegmentReady() {
    const need = Math.min(FRAME_COUNT - 1, warmCache ? 11 : FIRST_SEGMENT);
    for (let i = 0; i <= need; i += 1) {
      if (!frameReady(i)) return false;
    }
    return true;
  }

  function updateLoader() {
    if (!loader || cinemaArmed || !touchCinema) return;
    const need = Math.min(FRAME_COUNT - 1, warmCache ? 11 : FIRST_SEGMENT);
    let have = 0;
    for (let i = 0; i <= need; i += 1) {
      if (frameReady(i)) have += 1;
    }
    if (loaderFill) loaderFill.style.width = `${Math.round((have / (need + 1)) * 100)}%`;
    if (firstSegmentReady()) armCinema();
  }

  function armCinema() {
    if (cinemaArmed) return;
    cinemaArmed = true;
    loader?.classList.add("is-done");
    try {
      localStorage.setItem("bolla_inmobiliaria_frames", "1");
    } catch {}
  }

  function measureSection() {
    sectionTop = section.offsetTop;
    sectionSpan = Math.max(1, section.offsetHeight - window.innerHeight);
  }

  function cinemaProgress() {
    return clamp((window.scrollY - sectionTop) / sectionSpan);
  }

  function cinemaRange() {
    return { top: sectionTop, end: sectionTop + sectionSpan };
  }

  function nearestLoaded(index) {
    if (loaded[index]) return index;
    for (let distance = 1; distance < FRAME_COUNT; distance += 1) {
      const before = index - distance;
      const after = index + distance;
      if (before >= 0 && loaded[before]) return before;
      if (after < FRAME_COUNT && loaded[after]) return after;
    }
    return -1;
  }

  function canvasDpr() {
    const dpr = window.devicePixelRatio || 1;
    return window.innerWidth <= 768 ? Math.min(dpr, 1.5) : Math.min(dpr, 2);
  }

  function resize() {
    const dpr = canvasDpr();
    const width = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const height = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      needsDraw = true;
      drawnKey = "";
    }
  }

  function drawImage(image, alpha) {
    const size = sourceSize(image);
    const cw = canvas.width;
    const ch = canvas.height;
    const portrait = canvas.clientHeight > canvas.clientWidth;
    const scale = portrait
      ? Math.min(cw / size.width, ch / size.height)
      : Math.max(cw / size.width, ch / size.height);
    const dw = size.width * scale;
    const dh = size.height * scale;
    const dx = (cw - dw) / 2;
    const dpr = canvas.width / Math.max(1, canvas.clientWidth);
    const dy = portrait ? Math.round(168 * dpr) : (ch - dh) / 2;
    ctx.globalAlpha = alpha;
    ctx.drawImage(image, dx, dy, dw, dh);
  }

  function paintMobileFrame() {
    const base = Math.round(current);
    const index = nearestLoaded(base);
    if (index < 0) return;
    const image = frames[index];
    if (!image) return;
    if (image instanceof HTMLImageElement) {
      if (!frameImg) return;
      const src = frameSrc(index);
      if (frameImg.getAttribute("src") !== src) frameImg.src = src;
      frameImg.dataset.frameIndex = String(index);
      frameImg.hidden = false;
      canvas.hidden = true;
      if (poster) poster.hidden = true;
      drawnKey = String(index);
      needsDraw = false;
      return;
    }
    const size = sourceSize(image);
    if (canvas.width !== size.width || canvas.height !== size.height) {
      canvas.width = size.width;
      canvas.height = size.height;
    }
    const key = String(index);
    if (!needsDraw && key === drawnKey) return;
    ctx.drawImage(image, 0, 0, size.width, size.height);
    canvas.hidden = false;
    canvas.dataset.frameIndex = key;
    if (frameImg) frameImg.hidden = true;
    if (poster) poster.hidden = true;
    drawnKey = key;
    needsDraw = false;
  }

  function paintFrame() {
    if (touchCinema) {
      paintMobileFrame();
      return;
    }
    resize();
    const base = Math.floor(current);
    const next = Math.min(FRAME_COUNT - 1, base + 1);
    const frac = current - base;
    const baseIndex = nearestLoaded(base);
    const nextIndex = frac > 0.004 ? nearestLoaded(next) : -1;
    const key = `${baseIndex}:${nextIndex}:${frac.toFixed(3)}:${canvas.width}x${canvas.height}`;
    if (!needsDraw && key === drawnKey) return;
    if (baseIndex < 0) return;

    ctx.globalAlpha = 1;
    ctx.fillStyle = "#080807";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    drawImage(frames[baseIndex], 1);
    if (nextIndex >= 0 && nextIndex !== baseIndex && loaded[next] && frac > 0.004) {
      drawImage(frames[next], frac);
    }
    ctx.globalAlpha = 1;
    drawnKey = key;
    needsDraw = false;
    if (poster) poster.hidden = true;
  }

  function activeStage() {
    let active = STAGES[0];
    STAGES.forEach((stage) => {
      if (progress >= stage.start && (progress < stage.end || stage.end === 1)) active = stage;
    });
    return active;
  }

  function paintCaptions() {
    const dict = getCopy?.() || {};
    let active = STAGES[0];
    let opacity = 0;
    STAGES.forEach((stage) => {
      const next = chapterOpacity(progress, stage.start, stage.end);
      if (next > opacity) {
        opacity = next;
        active = stage;
      }
    });
    const captionKey = `${active.id}:${dict[active.title] || ""}:${touring ? 1 : 0}:${radarOpen ? 1 : 0}`;
    if (captionKey !== lastCaptionKey) {
      if (kicker) kicker.textContent = dict[active.kicker] || kicker.textContent;
      if (title) title.textContent = dict[active.title] || title.textContent;
      if (line) line.textContent = dict[active.line] || "";
      pills?.querySelectorAll("button").forEach((btn) => {
        const item = STAGES.find((entry) => entry.id === btn.dataset.stage);
        if (item && dict[item.pill]) btn.textContent = dict[item.pill];
        const on = btn.dataset.stage === active.id;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (tourBtn) {
        tourBtn.textContent = touring ? dict.tourPause || "Pausar" : dict.tourPlay || "Recorrido";
        tourBtn.setAttribute("aria-pressed", touring ? "true" : "false");
      }
      if (radarToggle) {
        radarToggle.textContent = radarOpen ? dict.radarHide || "Ocultar plano" : dict.radarShow || "Ver plano en vivo";
        radarToggle.setAttribute("aria-pressed", radarOpen ? "true" : "false");
      }
      lastCaptionKey = captionKey;
    }
    const captionOpacity = String(Math.max(opacity, progress < 0.02 ? 1 : opacity));
    if (caption && caption.dataset.opacity !== captionOpacity) {
      caption.dataset.opacity = captionOpacity;
      caption.style.opacity = captionOpacity;
    }
    if (fill) fill.style.transform = `scaleX(${progress})`;
    if (vertical) vertical.style.transform = `scaleY(${progress})`;
    const stage = activeStage();
    if (stage.id !== lastStageId) {
      lastStageId = stage.id;
      window.dispatchEvent(new CustomEvent("cimera:track", { detail: { kind: "usage", event: "stage", stage: stage.id } }));
    }
    const onCinema = window.scrollY < sectionTop + sectionSpan + window.innerHeight * 0.55;
    document.body.classList.toggle("on-cinema", onCinema);
    section.classList.toggle("is-radar-open", radarOpen);
  }

  function paintRadar() {
    if (!beacon || !cone) return;
    const cam = cameraAt(progress);
    const key = `${cam.x.toFixed(4)}:${cam.y.toFixed(4)}:${cam.look.toFixed(1)}`;
    if (key === lastRadarKey) return;
    lastRadarKey = key;
    beacon.style.left = `${cam.x * 100}%`;
    beacon.style.top = `${cam.y * 100}%`;
    cone.style.left = `${cam.x * 100}%`;
    cone.style.top = `${cam.y * 100}%`;
    cone.style.transform = `translate(-8%, -50%) rotate(${cam.look}deg)`;
    section.dataset.radarX = cam.x.toFixed(4);
    section.dataset.radarY = cam.y.toFixed(4);
    section.dataset.radarLook = cam.look.toFixed(1);
  }

  function applyZoom(dt) {
    if (isTouchCinema()) {
      lastProgress = progress;
      return false;
    }
    const speed = Math.abs(progress - lastProgress) / Math.max(dt, 0.001);
    const follow = 1 - Math.exp(-8 * dt);
    velocity += (speed - velocity) * follow;
    const nextZoom = 1.01 + clamp(velocity * 1.8, 0, 1) * 0.04;
    if (Math.abs(nextZoom - zoom) > 0.0008) {
      zoom = nextZoom;
      const transform = `scale(${zoom.toFixed(4)})`;
      canvas.style.transform = transform;
      if (poster) poster.style.transform = transform;
    }
    lastProgress = progress;
    return Math.abs(nextZoom - 1.01) > 0.002 || velocity > 0.01;
  }

  let cinemaVisible = true;
  if (!touchCinema && "IntersectionObserver" in window) {
    const visibility = new IntersectionObserver(
      (entries) => {
        cinemaVisible = entries.some((entry) => entry.isIntersecting);
        if (cinemaVisible) requestRender();
      },
      { rootMargin: "20% 0px" }
    );
    visibility.observe(section);
  }

  function cinemaOnScreen() {
    return cinemaVisible;
  }

  function render(ts) {
    raf = 0;
    if (!cinemaOnScreen()) {
      lastTs = 0;
      return;
    }
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (touchCinema) {
      progress = cinemaProgress();
      target = progress * (FRAME_COUNT - 1);
      current = target;
      syncTouchStill();
      const stage = activeStage();
      if (stage.id !== lastStageId) paintCaptions();
      const progressKey = progress.toFixed(3);
      if (fill && fill.dataset.progress !== progressKey) {
        fill.dataset.progress = progressKey;
        fill.style.transform = `scaleX(${progressKey})`;
      }
      lastTs = 0;
      return;
    }
    progress = cinemaProgress();
    const holding = pinned != null && Math.abs(progress - pinned) < 0.004;
    if (holding) progress = pinned;
    target = progress * (FRAME_COUNT - 1);
    if (reduced || holding || touchCinema) current = target;
    else current += (target - current) * (1 - Math.exp(-DAMPING * dt));
    if (Math.abs(target - current) < 0.01) current = target;
    if (holding) pinned = null;
    if (target > current + 0.2) direction = 1;
    else if (target < current - 0.2) direction = -1;
    paintFrame();
    if (!touchCinema || Math.abs(progress - lastCaptionProgress) > 0.02) {
      lastCaptionProgress = progress;
      paintCaptions();
      if (!touchCinema) paintRadar();
    }
    section.dataset.progress = progress.toFixed(4);
    section.dataset.frame = String(Math.floor(current) + 1).padStart(4, "0");
    section.dataset.cinemaStage = activeStage().id;
    const zooming = reduced ? false : applyZoom(dt);
    const moving = Math.abs(target - current) >= 0.01;
    if (touchCinema) {
      if (!scrolling || Math.round(current) !== lastPumpedFrame) {
        lastPumpedFrame = Math.round(current);
        pumpMobile();
      }
    } else pump();
    if (moving || zooming || touring) raf = requestAnimationFrame(render);
    else lastTs = 0;
  }

  function requestRender() {
    if (!raf) raf = requestAnimationFrame(render);
  }

  function settle(index, image) {
    loading.delete(index);
    if (!image) failed.add(index);
    if (image) {
      failed.delete(index);
      const previous = frames[index];
      if (previous && previous !== image && typeof previous.close === "function") previous.close();
      frames[index] = image;
      loaded[index] = true;
      const distance = Math.abs(index - current);
      const shown = Number(drawnKey);
      const closer = !Number.isFinite(shown) || Math.abs(index - current) <= Math.abs(shown - current);
      if (distance <= 2 || !drawnKey || (touchCinema && closer)) {
        needsDraw = true;
        requestRender();
      }
    }
    const pendingWaiters = waiters.get(index);
    if (pendingWaiters) {
      waiters.delete(index);
      pendingWaiters.forEach((resolve) => resolve(image || null));
    }
  }

  async function decodeOnMain(index) {
    const response = await fetch(frameSrc(index));
    if (!response.ok) return null;
    const blob = await response.blob();
    try {
      return await createImageBitmap(blob);
    } catch {
      const fallback = new Image();
      const url = URL.createObjectURL(blob);
      fallback.src = url;
      try {
        await fallback.decode();
        return fallback;
      } catch {
        URL.revokeObjectURL(url);
        return null;
      }
    }
  }

  function ensureWorker() {
    if (worker || workerFailed) return worker;
    try {
      worker = new Worker(new URL("./cinema-worker.js", import.meta.url), { type: "module" });
      worker.onmessage = (event) => {
        const { id, bitmap, error, aborted } = event.data || {};
        const index = pending.get(id);
        pending.delete(id);
        inflight = Math.max(0, inflight - 1);
        if (index == null) {
          bitmap?.close?.();
          if (touchCinema) pumpMobile();
          else pump();
          return;
        }
        if (aborted) {
          bitmap?.close?.();
          loading.delete(index);
          const pendingWaiters = waiters.get(index);
          if (pendingWaiters) {
            waiters.delete(index);
            pendingWaiters.forEach((resolve) => resolve(null));
          }
          if (touchCinema) pumpMobile();
          else pump();
          return;
        }
        settle(index, error ? null : bitmap);
        if (touchCinema) pumpMobile();
        else pump();
      };
      worker.onerror = () => {
        workerFailed = true;
        worker = null;
      };
    } catch {
      workerFailed = true;
      worker = null;
    }
    return worker;
  }

  const mobileWaiters = new Map();

  function loadMobileFrame(index) {
    if (index < 0 || index >= FRAME_COUNT) return Promise.resolve(null);
    if (loaded[index]) return Promise.resolve(frames[index]);
    if (failed.has(index)) return Promise.resolve(null);
    if (mobileWaiters.has(index)) return mobileWaiters.get(index);
    let finishLoad = null;
    const task = new Promise((resolve) => {
      finishLoad = (image) => {
        mobileWaiters.delete(index);
        resolve(image || null);
      };
    });
    mobileWaiters.set(index, task);
    const finish = (image) => finishLoad?.(image);
    {
      const activeWorker = touchCinema ? null : ensureWorker();
      if (activeWorker && !workerFailed) {
        loading.add(index);
        const id = ++jobId;
        pending.set(id, index);
        inflight += 1;
        const waitersForFrame = waiters.get(index) || [];
        waitersForFrame.push(finish);
        waiters.set(index, waitersForFrame);
        activeWorker.postMessage({ id, src: frameSrc(index) });
        return task;
      }
      loading.add(index);
      const image = new Image();
      image.decoding = "async";
      image.onload = () => {
        loading.delete(index);
        frames[index] = image;
        loaded[index] = true;
        needsDraw = true;
        requestRender();
        pumpMobile();
        finish(image);
      };
      image.onerror = () => {
        loading.delete(index);
        failed.add(index);
        pumpMobile();
        finish(null);
      };
      image.src = frameSrc(index);
    }
    return task;
  }

  function evictMobile() {
    if (scrolling || touring) return;
    const center = Math.round(current);
    for (let index = 0; index < FRAME_COUNT; index += 1) {
      if (!loaded[index]) continue;
      if (Math.abs(index - center) <= 24) continue;
      if (index % 12 === 0 || index === FRAME_COUNT - 1) continue;
      const image = frames[index];
      if (image && typeof image.close === "function") image.close();
      frames[index] = null;
      loaded[index] = false;
    }
  }

  function abortMobile(index) {
    if (!worker) return;
    for (const [id, pendingIndex] of pending) {
      if (pendingIndex !== index) continue;
      worker.postMessage({ id, abort: true });
    }
  }

  function pumpMobile() {
    const center = Math.max(0, Math.min(FRAME_COUNT - 1, Math.round(current)));
    const limit = scrolling || touring ? 3 : 4;
    const order = [];
    if (!cinemaArmed) {
      const need = Math.min(FRAME_COUNT - 1, warmCache ? 11 : FIRST_SEGMENT);
      for (let index = 0; index <= need; index += 1) order.push(index);
    }
    order.push(center);
    const ahead = scrolling || touring ? 20 : 10;
    for (let distance = 1; distance <= ahead; distance += 1) {
      order.push(center + direction * distance);
      if (!scrolling && !touring) order.push(center - direction * distance);
    }
    if (!scrolling && !touring) {
      for (let index = 0; index < FRAME_COUNT; index += 4) order.push(index);
      order.push(FRAME_COUNT - 1);
    }
    for (const index of order) {
      if (loading.size >= limit) break;
      if (index < 0 || index >= FRAME_COUNT || loaded[index] || loading.has(index) || failed.has(index)) continue;
      loadMobileFrame(index);
    }
    updateLoader();
    if (cinemaArmed) evictMobile();
  }

  function decodeFrame(index) {
    if (touchCinema) return loadMobileFrame(index);
    if (index < 0 || index >= FRAME_COUNT) return Promise.resolve(null);
    if (loaded[index]) return Promise.resolve(frames[index]);
    return new Promise((resolve) => {
      const list = waiters.get(index) || [];
      list.push(resolve);
      waiters.set(index, list);
      requestFrame(index, 0);
      pump();
    });
  }

  const queue = [];

  function requestFrame(index, priority) {
    if (index < 0 || index >= FRAME_COUNT || loaded[index] || loading.has(index) || failed.has(index)) return;
    const existing = queue.find((item) => item.index === index);
    if (existing) {
      existing.priority = Math.min(existing.priority, priority);
      return;
    }
    queue.push({ index, priority });
  }

  function nextJob() {
    if (!queue.length) return null;
    queue.sort((a, b) => a.priority - b.priority || Math.abs(a.index - current) - Math.abs(b.index - current));
    return queue.shift();
  }

  function concurrency() {
    if (scrolling || touring) return 1;
    return isTouchCinema() ? 2 : 3;
  }

  function planLoads() {
    const center = Math.round(current);
    const ahead = scrolling || touring ? 12 : 22;
    const behind = scrolling || touring ? 4 : 8;
    requestFrame(center, 0);
    requestFrame(center + direction, 0);
    for (let distance = 1; distance <= ahead; distance += 1) {
      requestFrame(center + direction * distance, 1);
    }
    for (let distance = 1; distance <= behind; distance += 1) {
      requestFrame(center - direction * distance, 2);
    }
    if (!scrolling && !touring) {
      for (let index = 0; index < FRAME_COUNT; index += 12) requestFrame(index, 4);
      requestFrame(FRAME_COUNT - 1, 4);
      if (!isTouchCinema()) {
        for (let index = 0; index < FRAME_COUNT; index += 1) requestFrame(index, 6);
      }
    }
  }

  function evictDistant() {
    if (!isTouchCinema()) return;
    const center = Math.round(current);
    const keep = scrolling || touring ? 18 : 28;
    for (let index = 0; index < FRAME_COUNT; index += 1) {
      if (!loaded[index]) continue;
      if (Math.abs(index - center) <= keep) continue;
      if (index % 12 === 0 || index === FRAME_COUNT - 1) continue;
      const image = frames[index];
      if (image && typeof image.close === "function") image.close();
      frames[index] = null;
      loaded[index] = false;
    }
  }

  async function runMainJob(index) {
    inflight += 1;
    try {
      const image = await decodeOnMain(index);
      settle(index, image);
    } catch {
      settle(index, null);
    } finally {
      inflight = Math.max(0, inflight - 1);
      pump();
    }
  }

  function pump() {
    planLoads();
    evictDistant();
    const limit = concurrency();
    const activeWorker = ensureWorker();
    while (inflight < limit) {
      const job = nextJob();
      if (!job) break;
      if (loaded[job.index] || loading.has(job.index)) continue;
      loading.add(job.index);
      if (activeWorker && !workerFailed) {
        const id = ++jobId;
        pending.set(id, job.index);
        inflight += 1;
        activeWorker.postMessage({ id, src: frameSrc(job.index) });
      } else {
        runMainJob(job.index);
      }
    }
  }

  function markScrolling() {
    if (touchCinema) return;
    scrolling = true;
    window.clearTimeout(scrollIdle);
    scrollIdle = window.setTimeout(() => {
      scrolling = false;
      failed.clear();
      pump();
    }, 280);
  }

  function stopTour() {
    touring = false;
    if (tourRaf) cancelAnimationFrame(tourRaf);
    tourRaf = 0;
    lastCaptionKey = "";
    paintCaptions();
  }

  function startTour() {
    pinned = null;
    measureSection();
    const range = cinemaRange();
    const from = clamp(window.scrollY, range.top, range.end);
    const distance = Math.max(1, range.end - from);
    const duration = Math.max(8000, (distance / Math.max(1, range.end - range.top)) * 22000);
    const started = performance.now();
    touring = true;
    lastCaptionKey = "";
    paintCaptions();
    const step = (now) => {
      if (!touring) return;
      const t = clamp((now - started) / duration);
      window.scrollTo(0, from + (range.end - from) * t);
      if (t < 1) tourRaf = requestAnimationFrame(step);
      else stopTour();
    };
    tourRaf = requestAnimationFrame(step);
    requestRender();
  }

  function scrollToStage(start) {
    stopTour();
    pinned = start;
    measureSection();
    const range = cinemaRange();
    const y = range.top + start * (range.end - range.top);
    window.scrollTo(0, y);
    current = start * (FRAME_COUNT - 1);
    target = current;
    needsDraw = true;
    requestRender();
  }

  pills?.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    const stage = STAGES.find((item) => item.id === btn.dataset.stage);
    if (!stage) return;
    if (touchCinema) {
      scrollToStage(stage.jump);
      window.dispatchEvent(new CustomEvent("cimera:track", { detail: { kind: "usage", event: "stage", stage: stage.id } }));
      return;
    }
    const index = Math.round(stage.jump * (FRAME_COUNT - 1));
    decodeFrame(index).finally(() => scrollToStage(stage.jump));
    window.dispatchEvent(new CustomEvent("cimera:track", { detail: { kind: "usage", event: "stage", stage: stage.id } }));
  });

  tourBtn?.addEventListener("click", () => {
    if (touring) stopTour();
    else {
      startTour();
      window.dispatchEvent(new CustomEvent("cimera:track", { detail: { kind: "usage", event: "tour" } }));
    }
  });

  radarToggle?.addEventListener("click", () => {
    radarOpen = !radarOpen;
    radar?.classList.toggle("is-open", radarOpen);
    lastCaptionKey = "";
    paintCaptions();
    window.dispatchEvent(new CustomEvent("cimera:track", { detail: { kind: "usage", event: "radar", open: radarOpen } }));
  });

  const pauseTour = () => {
    pinned = null;
    if (touring) stopTour();
  };
  window.addEventListener("wheel", pauseTour, { passive: true });
  if (!touchCinema) {
    window.addEventListener("touchstart", () => {
      pauseTour();
      markScrolling();
    }, { passive: true });
    window.addEventListener("touchmove", markScrolling, { passive: true });
  }
  window.addEventListener("keydown", (event) => {
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) pauseTour();
  });

  function stillIndexFor(progressValue) {
    const frame = Math.round(progressValue * (FRAME_COUNT - 1)) + 1;
    let index = 0;
    for (let i = 0; i < STILL_FRAMES.length; i += 1) {
      if (frame >= STILL_FRAMES[i]) index = i;
    }
    return index;
  }

  let stillImages = [];

  function syncTouchStill() {
    if (!stillsRoot) return;
    const next = stillIndexFor(progress);
    if (next === activeStill) return;
    const images = stillImages.length ? stillImages : [...stillsRoot.querySelectorAll("img")];
    const target = images[next];
    if (target && !target.complete) return;
    const previous = activeStill;
    activeStill = next;
    images.forEach((img, index) => {
      img.classList.toggle("is-active", index === next);
      img.classList.toggle("is-prev", index === previous && previous !== next);
    });
    window.clearTimeout(syncTouchStill.timer);
    syncTouchStill.timer = window.setTimeout(() => {
      images.forEach((img) => img.classList.remove("is-prev"));
    }, 600);
  }

  function stillSrc(frame) {
    const base = import.meta.env.BASE_URL || "/inmobiliaria/";
    return `${base}scroll-frames/frame_${String(frame).padStart(4, "0")}.webp`;
  }

  function armTouchStills() {
    if (!stillsRoot) return;
    stillsRoot.hidden = false;
    stillsRoot.innerHTML = STILL_FRAMES.map((frame, index) => {
      return `<img src="${stillSrc(frame)}" data-still="${frame}" alt="" width="960" height="540" decoding="async" class="${index === 0 ? "is-active" : ""}" />`;
    }).join("");
    if (canvas) canvas.hidden = true;
    if (frameImg) frameImg.hidden = true;
    const images = [...stillsRoot.querySelectorAll("img")];
    stillImages = images;
    const reveal = () => {
      if (poster) poster.hidden = true;
      armCinema();
      syncTouchStill();
    };
    window.addEventListener("cimera:scroll-ready", () => {
      document.documentElement.classList.remove("cinema-wait");
    }, { once: true });
    const decodeNext = (index) => {
      const img = images[index];
      if (!img) {
        reveal();
        return;
      }
      if (loaderFill) loaderFill.style.width = `${Math.round(((index + 1) / images.length) * 100)}%`;
      const next = () => decodeNext(index + 1);
      if (img.decode) img.decode().then(next).catch(next);
      else next();
    };
    decodeNext(0);
    window.setTimeout(reveal, 4200);
    window.setTimeout(() => {
      document.documentElement.classList.remove("cinema-wait");
    }, 5200);
  }

  if (touchCinema) {
    const syncTouchCinema = () => {
      if (!cinemaVisible) return;
      const nextProgress = cinemaProgress();
      const nextStill = stillIndexFor(nextProgress);
      progress = nextProgress;
      if (nextStill !== activeStill) syncTouchStill();
      const stage = activeStage();
      if (stage.id !== lastStageId) paintCaptions();
    };
    window.addEventListener("scroll", syncTouchCinema, { passive: true });
    syncTouchCinema();
  } else {
    window.addEventListener("scroll", () => {
      markScrolling();
      requestRender();
    }, { passive: true });
  }
  window.addEventListener("resize", () => {
    measureSection();
    needsDraw = true;
    drawnKey = "";
    requestRender();
  });
  measureSection();
  if (touchCinema) {
    if (frameImg) frameImg.hidden = true;
    if (canvas) canvas.hidden = true;
    if (poster) {
      poster.src = `${import.meta.env.BASE_URL || "/inmobiliaria/"}scroll-frames/frame_0001.webp`;
      poster.width = 960;
      poster.height = 540;
      poster.decoding = "async";
    }
    document.documentElement.classList.add("cinema-wait");
    armTouchStills();
  } else {
    if (frameImg) frameImg.hidden = true;
    resize();
    decodeFrame(0).finally(() => pump());
    requestRender();
  }

  return {
    refreshCopy() {
      lastCaptionKey = "";
      paintCaptions();
    },
  };
}
