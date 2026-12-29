export function isDesktopCinema() {
  return window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 1024;
}

export function clamp(value, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value));
}

export function span(progress, start, end) {
  return clamp((progress - start) / (end - start));
}

let flightTop = 0;
let flightSpan = 1;

export function measureFlight(section) {
  flightTop = section.offsetTop;
  flightSpan = Math.max(1, section.offsetHeight - window.innerHeight);
}

export function nativeFlightProgress(section) {
  if (!flightSpan || flightSpan === 1) measureFlight(section);
  return clamp((window.scrollY - flightTop) / flightSpan);
}

// Measured balcony bands on tower_elevation_9x16.jpg (percent from the top).
// Twenty-four occupied bands run from the crown down to floor 01.
const SLAB_EDGES = [
  7.42, 11.95, 14.84, 18.75, 21.64, 25.55, 28.44, 31.88, 35.31, 38.75, 42.19, 45.62, 49.14,
  52.66, 56.17, 59.69, 63.75, 67.34, 70.39, 74.53, 77.58, 81.8, 84.92, 88.59, 92.2,
];

function bandFor(floor) {
  const n = Math.min(24, Math.max(1, floor));
  // Floor 24 is the crown. Each lower floor owns the next slab, down to floor 01.
  const index = 24 - n;
  return { top: SLAB_EDGES[index], bottom: SLAB_EDGES[index + 1] };
}

export function floorBandTop(floor) {
  const band = bandFor(floor);
  return (band.top + band.bottom) / 2;
}

export function floorBandHeight(floor) {
  const band = bandFor(floor);
  return Math.max(2.2, band.bottom - band.top - 0.25);
}

export function floorFromTowerY(percent) {
  const clamped = Math.min(92.2, Math.max(7.42, percent));
  let index = 0;
  for (let i = 0; i < SLAB_EDGES.length - 1; i += 1) {
    if (clamped >= SLAB_EDGES[i] && clamped <= SLAB_EDGES[i + 1]) {
      index = i;
      break;
    }
    if (clamped > SLAB_EDGES[i]) index = i;
  }
  return 24 - index;
}

export function photoZoom(progress, start, end) {
  return 1 + span(progress, start, end) * 0.05;
}

export function bindTouchProgress(section, onProgress) {
  measureFlight(section);
  const onScroll = () => onProgress(nativeFlightProgress(section));
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", () => {
    measureFlight(section);
    onScroll();
  }, { passive: true });
  onScroll();
}

export function bindNativeProgress(section, onProgress) {
  let raf = 0;
  let last = -1;

  const tick = () => {
    raf = 0;
    const next = nativeFlightProgress(section);
    if (Math.abs(next - last) < 0.0004) return;
    last = next;
    onProgress(next);
  };

  const request = () => {
    if (!raf) raf = requestAnimationFrame(tick);
  };

  measureFlight(section);
  window.addEventListener("scroll", request, { passive: true });
  window.addEventListener("resize", () => {
    measureFlight(section);
    request();
  }, { passive: true });
  request();

  return () => {
    window.removeEventListener("scroll", request);
    window.removeEventListener("resize", request);
    if (raf) cancelAnimationFrame(raf);
  };
}
