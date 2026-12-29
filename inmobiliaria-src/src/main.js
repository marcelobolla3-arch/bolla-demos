import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./styles.css";
import { copy, detectLang, persistLang } from "./i18n.js";
import { FLOORS, SIGNATURES, areaLabel, floorByNumber } from "./floors.js";
import { bindCadViewer, renderPins } from "./plan.js";
import { initCinema } from "./cinema.js";
import { bootTracking, track } from "./track.js";
import {
  bindNativeProgress,
  bindTouchProgress,
  floorBandHeight,
  floorBandTop,
  floorFromTowerY,
  isDesktopCinema,
  span,
} from "./flight.js";

if (window.matchMedia("(pointer: fine)").matches && window.innerWidth >= 1024) {
  gsap.registerPlugin(ScrollTrigger);
}

const state = {
  lang: detectLang(),
  floor: 11,
  planMode: "3d",
  progress: 0,
  floorLocked: false,
  lockProgress: 0,
  cadViewer: null,
  cinema: null,
};

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const desktopCinema = isDesktopCinema();

function t() {
  return copy[state.lang];
}

function roomsLabel(floor) {
  return t()[floor.layout];
}

function setShot(img, media, alt) {
  if (!img || !media) return;
  const picture = img.closest("picture");
  const avif = picture?.querySelector('source[type="image/avif"]');
  const webp = picture?.querySelector('source[type="image/webp"]');
  if (avif) {
    if (media.avif) avif.srcset = media.avif;
    else avif.removeAttribute("srcset");
  }
  if (webp) {
    if (media.webp) webp.srcset = media.webp;
    else webp.removeAttribute("srcset");
  }
  img.src = media.svg || media.jpg;
  img.loading = "eager";
  img.decoding = "async";
  if (media.webp && !media.svg) img.sizes = "(max-width: 768px) 100vw, 720px";
  else img.removeAttribute("sizes");
  if (alt) img.alt = alt;
}

function scrollToY(y) {
  window.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
}

function scrollToEl(selector) {
  const target = document.querySelector(selector);
  if (!target) return;
  scrollToY(target.getBoundingClientRect().top + window.scrollY);
}

function scrollToFlight(progress) {
  const section = document.querySelector(".flight");
  const total = Math.max(1, section.offsetHeight - window.innerHeight);
  scrollToY(section.offsetTop + total * progress);
}

function applyCopy() {
  const dict = t();
  document.documentElement.lang = dict.htmlLang;
  document.title = dict.title;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.lang === state.lang);
  });
  const hint = document.querySelector("[data-hint]");
  if (hint) hint.textContent = desktopCinema ? dict.towerHintDesktop : dict.towerHint;
  const input = document.querySelector("[data-chat-input]");
  if (input) input.placeholder = dict.chatPlaceholder;
  renderResidences();
  renderFloor(state.floor);
  renderChatChrome();
  state.cinema?.refreshCopy();
  persistLang(state.lang);
}

function renderResidences() {
  const track = document.querySelector("[data-residences]");
  const dict = t();
  track.innerHTML = SIGNATURES.map((item) => {
    const floor = floorByNumber(item.floor);
    const name = dict[item.typology];
    const lead = dict[`${item.typology}Lead`];
    return `
      <article class="residence">
        <figure>
          <picture>
            <source type="image/avif" srcset="${floor.interior.avif || ""}" sizes="(max-width: 768px) 100vw, 420px" />
            <source type="image/webp" srcset="${floor.interior.webp || ""}" sizes="(max-width: 768px) 100vw, 420px" />
            <img src="${floor.interior.jpg}" alt="${name}" decoding="async" width="800" height="450" />
          </picture>
        </figure>
        <div class="residence-meta">
          <div>
            <h3>${name}</h3>
            <p>${lead}</p>
            <p>${areaLabel(floor, dict)} · ${dict.terraceOwn} · ${roomsLabel(floor)} · ${dict.orientations[floor.orientation]}</p>
          </div>
        </div>
      </article>
    `;
  }).join("");
}

function pinLabels() {
  const dict = t();
  return {
    living: dict.living,
    kitchen: dict.kitchen,
    suite: dict.suite,
    bath: dict.bath,
    terrace: dict.terrace,
    dining: dict.dining,
    library: dict.library,
    gallery: dict.gallery,
    spa: dict.spa,
    suite01: dict.suite01,
    suite03: dict.suite03,
    wrapTerrace: dict.wrapTerrace,
    masterBath: dict.masterBath,
    bedroom: dict.bedroom,
  };
}

function renderFloor(n, { fromScroll = false } = {}) {
  const floor = floorByNumber(n);
  const dict = t();
  state.floor = floor.n;
  if (!fromScroll) {
    state.floorLocked = true;
    state.lockProgress = state.progress;
  }

  const floorLabel = String(floor.n).padStart(2, "0");
  document.querySelector("[data-floor-n]").textContent = floorLabel;
  document.querySelector("[data-floor-n-spec]").textContent = floorLabel;
  document.querySelector("[data-floor-name]").textContent = dict[floor.typology];
  document.querySelector("[data-floor-typology]").textContent = dict[floor.typology];
  document.querySelector("[data-floor-m2]").textContent = areaLabel(floor, dict);
  document.querySelector("[data-floor-terrace]").textContent = dict.terraceOwn;
  document.querySelector("[data-floor-ori]").textContent = dict.orientations[floor.orientation];
  document.querySelector("[data-floor-callout]").textContent = floor.m2 == null
    ? `${dict.floor} ${floorLabel} · ${dict[floor.typology]}`
    : `${dict.floor} ${floorLabel} · ${dict[floor.typology]} · ${areaLabel(floor, dict)}`;
  document.querySelectorAll("[data-floor-rail] button, [data-floor-hits] button").forEach((btn) => {
    const active = Number(btn.dataset.floor) === floor.n;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
  revealRailFloor(floor.n, { immediate: fromScroll });

  const plan3d = document.querySelector("[data-plan-3d-img]");
  const inside = document.querySelector("[data-inside-img]");
  const cad = document.querySelector("[data-plan-cad-img]");
  setShot(plan3d, floor.cutaway, dict[floor.typology]);
  setShot(inside, floor.interior, dict[floor.typology]);
  setShot(cad, floor.cadImage, dict.plan);
  setShot(document.querySelector("[data-preview-photo]"), floor.interior, dict[floor.typology]);
  setShot(document.querySelector("[data-preview-cad-img]"), floor.cadImage, dict.plan);
  plan3d.style.objectPosition = "center";
  inside.style.objectPosition = "center";
  renderPins(document.querySelector("[data-plan-pins]"), floor.cad, pinLabels());
  placeBand();
}

function revealRailFloor(n, { immediate = false } = {}) {
  const rail = document.querySelector("[data-floor-rail]");
  const btn = rail?.querySelector(`button[data-floor="${n}"]`);
  if (!rail || !btn || rail.scrollWidth <= rail.clientWidth + 2) return;
  const left = btn.offsetLeft - (rail.clientWidth - btn.offsetWidth) / 2;
  const max = Math.max(0, rail.scrollWidth - rail.clientWidth);
  const next = Math.max(0, Math.min(max, left));
  if (Math.abs(rail.scrollLeft - next) < 2) return;
  rail.scrollTo({ left: next, behavior: immediate || reduced ? "auto" : "smooth" });
}

function selectFloor(n) {
  renderFloor(n);
  paintFlight(state.progress);
}

function buildRail() {
  const rail = document.querySelector("[data-floor-rail]");
  rail.innerHTML = FLOORS.map(
    (floor) => `<button type="button" data-floor="${floor.n}" aria-pressed="false">${String(floor.n).padStart(2, "0")}</button>`
  ).join("");
  rail.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    selectFloor(Number(btn.dataset.floor));
    track({ kind: "usage", event: "floor", floor: Number(btn.dataset.floor) });
  });
  if (desktopCinema) {
    rail.addEventListener("pointerover", (event) => {
      const btn = event.target.closest("button");
      if (!btn) return;
      selectFloor(Number(btn.dataset.floor));
    });
  }
}

function buildFloorHits() {
  const hits = document.querySelector("[data-floor-hits]");
  hits.innerHTML = FLOORS.map((floor) => {
    const top = floorBandTop(floor.n);
    const height = floorBandHeight(floor.n);
    return `<button class="floor-hit" type="button" data-floor="${floor.n}" style="top:${top}%;height:${height}%" aria-label="${String(floor.n).padStart(2, "0")}" aria-pressed="false"></button>`;
  }).join("");
  hits.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    selectFloor(Number(btn.dataset.floor));
    track({ kind: "usage", event: "floor", floor: Number(btn.dataset.floor) });
  });
  const photo = document.querySelector("[data-tower-photo]");
  let pressY = 0;
  const floorAt = (clientY) => {
    const rect = photo.getBoundingClientRect();
    return floorFromTowerY(((clientY - rect.top) / rect.height) * 100);
  };
  photo.addEventListener("pointerdown", (event) => {
    pressY = event.clientY;
  });
  photo.addEventListener("pointerup", (event) => {
    if (Math.abs(event.clientY - pressY) > 12) return;
    const floor = floorAt(event.clientY);
    selectFloor(floor);
    track({ kind: "usage", event: "floor", floor });
  });
  if (desktopCinema) {
    photo.addEventListener("pointermove", (event) => {
      if (event.pointerType !== "mouse") return;
      selectFloor(floorAt(event.clientY));
    });
  }
}

function placeBand() {
  const band = flightEl("band", "[data-floor-band]");
  const callout = flightEl("callout", "[data-floor-callout]");
  if (!band || !callout) return;
  const top = floorBandTop(state.floor);
  band.style.top = `${top}%`;
  band.style.height = `${floorBandHeight(state.floor)}%`;
  band.style.marginTop = "0";
  band.style.transform = "translateY(-50%)";
  callout.style.top = desktopCinema ? `${top}%` : `calc(${top}% - 46px)`;
}

let lastTouchBeat = "";

function noteScroll(progress) {
  if (state.floorLocked && Math.abs(progress - state.lockProgress) > 0.08) {
    state.floorLocked = false;
  }
  if (!desktopCinema) {
    const beat = progress < 0.46 ? "facade" : progress < 0.74 ? "plan" : "inside";
    const onFlight = progress > 0.001 && progress < 0.999;
    if (beat === lastTouchBeat && document.body.classList.contains("on-flight") === onFlight) return;
    lastTouchBeat = beat;
  }
  paintFlight(progress);
}

const flightNodes = {};

function flightEl(key, selector) {
  if (!flightNodes[key]) flightNodes[key] = document.querySelector(selector);
  return flightNodes[key];
}

function paintFlight(progress) {
  state.progress = progress;
  const facade = flightEl("facade", '[data-shot="facade"]');
  const plan = flightEl("plan", '[data-shot="plan"]');
  const inside = flightEl("inside", '[data-shot="inside"]');
  const band = flightEl("band", "[data-floor-band]");
  const callout = flightEl("callout", "[data-floor-callout]");

  const touch = !desktopCinema;
  if (touch) {
    const section = flightEl("section", ".flight");
    const beat = progress < 0.46 ? "facade" : progress < 0.74 ? "plan" : "inside";
    const onFlight = progress > 0.001 && progress < 0.999;
    if (document.body.classList.contains("on-flight") !== onFlight) {
      document.body.classList.toggle("on-flight", onFlight);
    }
    if (section.dataset.beat === beat) return;
    section.dataset.beat = beat;
    const show = (node, on) => {
      if (!node) return;
      node.style.opacity = on ? "1" : "0";
      node.style.visibility = "visible";
    };
    show(facade, beat === "facade");
    show(plan, beat === "plan");
    show(inside, beat === "inside");
    show(band, beat === "facade");
    show(callout, beat === "facade");
    show(flightEl("facadeCopy", ".facade-copy"), beat === "facade");
    show(flightEl("planCopy", ".plan-copy"), beat === "plan");
    show(flightEl("insideCopy", ".inside-copy"), beat === "inside");
    facade.classList.toggle("is-interactive", beat === "facade");
    plan.classList.toggle("is-interactive", beat === "plan");
    flightEl("readout", ".floor-readout").classList.toggle("is-on", beat !== "inside");
    flightEl("rail", ".floor-rail").classList.toggle("is-on", beat === "facade");
    document.body.classList.toggle("facade-beat", beat === "facade");
    return;
  }

  const facadeOut = span(progress, 0.4, 0.52);
  const planIn = span(progress, 0.42, 0.54);
  const planOut = span(progress, 0.68, 0.78);
  const insideIn = span(progress, 0.76, 0.9);

  const facadeOpacity = 1 - facadeOut;
  const planOpacity = planIn * (1 - planOut);
  const setOpacity = (node, value) => {
    if (!node) return;
    const stepped = touch ? Math.round(value * 20) / 20 : value;
    const next = stepped.toFixed(3);
    if (node.dataset.opacity === next) return;
    node.dataset.opacity = next;
    node.style.opacity = next;
  };
  setOpacity(facade, facadeOpacity);
  facade.classList.toggle("is-interactive", facadeOpacity > 0.55);
  plan.classList.toggle("is-interactive", planOpacity > 0.55);
  const explorerOn = progress < 0.46;
  const showFloorUi = progress < 0.78;
  flightEl("readout", ".floor-readout").classList.toggle("is-on", showFloorUi);
  flightEl("rail", ".floor-rail").classList.toggle("is-on", explorerOn);
  document.body.classList.toggle("facade-beat", explorerOn);
  setOpacity(band, facadeOpacity);
  setOpacity(callout, facadeOpacity);

  setOpacity(plan, planOpacity);
  setOpacity(inside, insideIn);
  if (!reduced && !touch) {
    const planClip = `${Math.round((1 - planIn) * 14)}%`;
    const insideClip = `${Math.round((1 - insideIn) * 16)}%`;
    if (plan.dataset.clip !== planClip) {
      plan.dataset.clip = planClip;
      plan.style.clipPath = `inset(${planClip} ${Math.round((1 - planIn) * 8)}% ${planClip} ${Math.round((1 - planIn) * 8)}%)`;
    }
    if (inside.dataset.clip !== insideClip) {
      inside.dataset.clip = insideClip;
      inside.style.clipPath = `inset(${insideClip} ${Math.round((1 - insideIn) * 10)}% ${insideClip} ${Math.round((1 - insideIn) * 10)}%)`;
    }
  }
  setOpacity(flightEl("facadeCopy", ".facade-copy"), facadeOpacity);
  setOpacity(flightEl("planCopy", ".plan-copy"), planOpacity);
  setOpacity(flightEl("insideCopy", ".inside-copy"), insideIn);

  const onFlight = progress > 0.001 && progress < 0.999;
  if (document.body.classList.contains("on-flight") !== onFlight) {
    document.body.classList.toggle("on-flight", onFlight);
  }
}

function splitLines(el) {
  const text = el.textContent.trim();
  el.textContent = "";
  const words = text.split(/\s+/);
  const probes = words.map((word) => {
    const spanEl = document.createElement("span");
    spanEl.textContent = `${word} `;
    spanEl.style.display = "inline-block";
    el.appendChild(spanEl);
    return spanEl;
  });
  const lines = [];
  let top = null;
  let current = [];
  probes.forEach((spanEl) => {
    if (top === null) top = spanEl.offsetTop;
    if (spanEl.offsetTop !== top) {
      lines.push(current);
      current = [];
      top = spanEl.offsetTop;
    }
    current.push(spanEl.textContent.trim());
  });
  if (current.length) lines.push(current);
  el.textContent = "";
  lines.forEach((lineWords) => {
    const line = document.createElement("span");
    line.className = "line";
    const inner = document.createElement("span");
    inner.className = "line-inner";
    inner.textContent = lineWords.join(" ");
    line.appendChild(inner);
    el.appendChild(line);
  });
}

function prepareSplits() {
  document.querySelectorAll("[data-split]").forEach((el) => {
    const original = el.getAttribute("data-i18n");
    if (original) el.textContent = t()[original];
    splitLines(el);
  });
}

function animateSplits({ immediate = false } = {}) {
  if (reduced || immediate) {
    gsap.set(".line-inner", { yPercent: 0 });
    return;
  }
  document.querySelectorAll("[data-split]").forEach((el) => {
    const inners = el.querySelectorAll(".line-inner");
    const play = () => {
      gsap.fromTo(
        inners,
        { yPercent: 110 },
        { yPercent: 0, duration: 1, stagger: 0.08, ease: "power3.out" }
      );
    };
    if (!desktopCinema && "IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) return;
          observer.disconnect();
          play();
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.15 }
      );
      observer.observe(el);
      return;
    }
    gsap.fromTo(
      inners,
      { yPercent: 110 },
      {
        yPercent: 0,
        duration: 1,
        stagger: 0.08,
        ease: "power3.out",
        scrollTrigger: {
          trigger: el,
          start: "top 90%",
          once: true,
        },
      }
    );
  });
}

function initHorizontal() {
  const section = document.querySelector(".residences");
  const track = document.querySelector(".residences-track");
  if (!section || !track || !desktopCinema || reduced) return;

  gsap.to(track, {
    x: () => -(track.scrollWidth - window.innerWidth + 56),
    ease: "none",
    scrollTrigger: {
      trigger: section,
      pin: true,
      scrub: true,
      start: "top top",
      end: () => `+=${Math.max(track.scrollWidth - window.innerWidth, window.innerWidth)}`,
      invalidateOnRefresh: true,
    },
  });
}

function initMagnetic() {
  if (!desktopCinema || reduced) return;
  document.querySelectorAll(".magnetic").forEach((el) => {
    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" });
    el.addEventListener("pointermove", (event) => {
      const rect = el.getBoundingClientRect();
      xTo((event.clientX - rect.left - rect.width / 2) * 0.28);
      yTo((event.clientY - rect.top - rect.height / 2) * 0.28);
    });
    el.addEventListener("pointerleave", () => {
      xTo(0);
      yTo(0);
    });
  });
}

function initReveals() {
  const nodes = document.querySelectorAll(".statement, .residences, .concierge, .lead, .site-footer");
  if (reduced || !desktopCinema || !("IntersectionObserver" in window)) {
    nodes.forEach((node) => node.classList.add("is-revealed"));
    return;
  }
  document.documentElement.classList.add("reveals-on");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -4% 0px" }
  );
  nodes.forEach((node) => observer.observe(node));
}

function initFlight() {
  const section = document.querySelector(".flight");
  if (desktopCinema) bindNativeProgress(section, noteScroll);
  else bindTouchProgress(section, noteScroll);
  paintFlight(0);
  initReveals();
}

function setPlanMode(mode) {
  state.planMode = mode;
  document.querySelector(".plan-stage").dataset.mode = mode;
  document.querySelectorAll("[data-plan-mode]").forEach((btn) => {
    btn.classList.toggle("is-active", btn.dataset.planMode === mode);
  });
}

function openModal(n = state.floor) {
  const floor = floorByNumber(n);
  const dict = t();
  const modal = document.querySelector("[data-modal]");
  setShot(document.querySelector("[data-modal-cad]"), floor.cadImage, dict.plan);
  setShot(document.querySelector("[data-modal-image]"), floor.interior, dict[floor.view]);
  const viewLabel = document.querySelector("[data-modal-view]");
  if (viewLabel) viewLabel.textContent = dict[floor.view];
  renderPins(document.querySelector("[data-modal-pins]"), floor.cad, pinLabels());
  document.querySelector("[data-modal-n]").textContent = String(floor.n).padStart(2, "0");
  document.querySelector("[data-modal-name]").textContent = dict[floor.typology];
  document.querySelector("[data-modal-m2]").textContent = areaLabel(floor, dict);
  document.querySelector("[data-modal-terrace]").textContent = dict.terraceOwn;
  document.querySelector("[data-modal-rooms]").textContent = roomsLabel(floor);
  document.querySelector("[data-modal-ori]").textContent = dict.orientations[floor.orientation];
  modal.hidden = false;
  document.body.classList.add("modal-open");
  state.cadViewer?.reset();
  track({ kind: "usage", event: "cad", floor: floor.n });
}

function closeModal() {
  document.querySelector("[data-modal]").hidden = true;
  document.body.classList.remove("modal-open");
}

function addBubble(text, who) {
  const log = document.querySelector("[data-chat-log]");
  const bubble = document.createElement("div");
  bubble.className = `bubble ${who}`;
  bubble.textContent = text;
  log.appendChild(bubble);
  log.scrollTop = log.scrollHeight;
}

function renderChatChrome() {
  const dict = t();
  const log = document.querySelector("[data-chat-log]");
  const suggest = document.querySelector("[data-chat-suggest]");
  log.innerHTML = "";
  addBubble(dict.chatHello, "bot");
  suggest.innerHTML = [dict.chatQ1, dict.chatQ2, dict.chatQ3]
    .map((q) => `<button type="button">${q}</button>`)
    .join("");
}

function fill(template, vars) {
  return template.replace(/\{(\w+)\}/g, (_, key) => vars[key] ?? "");
}

function answerFor(text) {
  const dict = t();
  const value = text.toLowerCase();
  if (value.includes("jueves") || value.includes("gioved") || value.includes("donnerstag") || value.includes("visita") || value.includes("besicht")) {
    return dict.chatA3;
  }
  if (value.includes("alta") || value.includes("alti") || value.includes("oberen") || value.includes("penthouse") || value.includes("sky")) {
    return dict.chatA2;
  }
  const floor = floorByNumber(state.floor || 10);
  return fill(dict.chatA1, {
    n: String(floor.n),
    name: dict[floor.typology],
    m2: areaLabel(floor, dict),
    rooms: roomsLabel(floor),
    ori: dict.orientations[floor.orientation].toLowerCase(),
  });
}

function sendChat(text) {
  const clean = text.trim();
  if (!clean) return;
  addBubble(clean, "user");
  window.setTimeout(() => addBubble(answerFor(clean), "bot"), 280);
}

function initChat() {
  const form = document.querySelector("[data-chat-form]");
  const input = document.querySelector("[data-chat-input]");
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    sendChat(input.value);
    input.value = "";
  });
  document.querySelector("[data-chat-suggest]").addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (btn) sendChat(btn.textContent);
  });
  document.querySelector("[data-open-chat]").addEventListener("click", () => {
    scrollToEl("#concierge");
    input.focus();
  });
  document.querySelector("[data-lead-form]")?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const status = form.querySelector("[data-lead-status]");
    const payload = {
      agency: form.agency.value.trim(),
      name: form.contactName.value.trim(),
      contact: form.contact.value.trim(),
      lang: state.lang,
      ref: new URLSearchParams(location.search).get("ref") || "",
      owner: localStorage.getItem("bolla_owner") === "1",
      device: window.matchMedia("(max-width: 800px), (pointer: coarse)").matches ? "mobile" : "desktop",
    };
    status.textContent = t().leadSending;
    try {
      const base = import.meta.env.BASE_URL || "/inmobiliaria/";
      const response = await fetch(`${base}api/lead`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok && response.status !== 404) throw new Error("lead");
      form.reset();
      status.textContent = t().leadDone;
      track({ kind: "usage", event: "lead" });
    } catch {
      status.textContent = t().leadError;
    }
  });
}

function bindUI() {
  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lang = btn.dataset.lang;
      track({ kind: "usage", event: "language", lang: state.lang });
      applyCopy();
      prepareSplits();
      animateSplits({ immediate: true });
      if (!document.querySelector("[data-modal]").hidden) openModal(state.floor);
      if (desktopCinema) ScrollTrigger.refresh();
    });
  });

  document.querySelectorAll("[data-plan-mode]").forEach((btn) => {
    btn.addEventListener("click", () => setPlanMode(btn.dataset.planMode));
  });
  document.querySelector("[data-inspect-cad]").addEventListener("click", () => openModal(state.floor));
  document.querySelector("[data-preview-cad]").addEventListener("click", () => openModal(state.floor));
  document.querySelector("[data-open-floor]").addEventListener("click", () => openModal(state.floor));
  document.querySelector("[data-close-modal]").addEventListener("click", closeModal);
  document.querySelector("[data-modal]").addEventListener("click", (event) => {
    if (event.target.matches("[data-modal]")) closeModal();
  });
  document.querySelector("[data-inquire]").addEventListener("click", () => {
    closeModal();
    scrollToEl("#contacto");
    document.querySelector("[data-lead-form] input")?.focus();
  });
  document.querySelector("[data-zoom-in]").addEventListener("click", () => state.cadViewer?.zoomIn());
  document.querySelector("[data-zoom-out]").addEventListener("click", () => state.cadViewer?.zoomOut());
  document.querySelector("[data-zoom-reset]").addEventListener("click", () => state.cadViewer?.reset());
  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeModal();
  });
  window.addEventListener("resize", () => {
    placeBand();
    if (isDesktopCinema() !== desktopCinema) window.location.reload();
  });

  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href");
      if (id === "#torre") {
        event.preventDefault();
        scrollToFlight(0.08);
        return;
      }
      const target = id && id !== "#top" ? document.querySelector(id) : document.querySelector("#top");
      if (!target) return;
      event.preventDefault();
      scrollToY(target.getBoundingClientRect().top + window.scrollY);
    });
  });
}

async function decodeScrollImages() {
  const images = [...document.querySelectorAll("img")].filter((img) => {
    if (!img.getAttribute("src") && !img.currentSrc) return false;
    if (img.closest("[data-modal], [hidden]")) return false;
    return true;
  });
  for (const img of images) {
    try {
      if (!img.decode) continue;
      await Promise.race([
        img.decode(),
        new Promise((resolve) => window.setTimeout(resolve, 700)),
      ]);
    } catch {}
  }
  const deferred = [...document.querySelectorAll(".statement, .residences, .concierge, .lead, .site-footer")];
  deferred.forEach((node) => {
    node.style.contentVisibility = "visible";
  });
  document.body.offsetHeight;
  deferred.forEach((node) => {
    node.style.contentVisibility = "";
  });
}

async function boot() {
  bootTracking(() => state.lang);
  document.documentElement.classList.toggle("cinema-desktop", desktopCinema && !reduced);
  persistLang(state.lang);
  buildRail();
  buildFloorHits();
  setPlanMode("3d");
  state.cinema = initCinema({ reduced, getCopy: t });
  applyCopy();
  if (document.fonts?.ready) await document.fonts.ready;
  prepareSplits();
  animateSplits();
  initFlight();
  initHorizontal();
  initMagnetic();
  initChat();
  bindUI();
  state.cadViewer = bindCadViewer(
    document.querySelector("[data-cad-viewport]"),
    document.querySelector("[data-cad-frame]")
  );
  renderFloor(11, { fromScroll: true });
  if (desktopCinema) ScrollTrigger.refresh();
  if (!desktopCinema) {
    await decodeScrollImages();
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    window.dispatchEvent(new Event("cimera:scroll-ready"));
  }
}

boot();
