import "./style.css";
import { setLang, t } from "./i18n.js";
import { mountCalculator } from "./calculator.js";
import { mountShowcase } from "./showcase.js";
import { apiUrl, bootTracking, track, trackingContext } from "./track.js";

bootTracking();

const modal = document.getElementById("cta-modal");
const openBtn = document.getElementById("cta-open");
const calculator = mountCalculator();
const showcase = mountShowcase();
const leadForm = document.getElementById("lead-form");
const leadStatus = document.getElementById("lead-status");

function openModal() {
  modal.hidden = false;
  document.body.style.overflow = "hidden";
  document.body.classList.add("modal-open");
  showcase.refresh();
  track("usage", "cta_open", { stage: "demo" });
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
  document.body.classList.remove("modal-open");
  showcase.refresh();
}

openBtn?.addEventListener("click", openModal);
modal?.querySelectorAll("[data-close-modal]").forEach((el) => el.addEventListener("click", closeModal));
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal && !modal.hidden) closeModal();
});

document.querySelectorAll("[data-lang]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setLang(btn.getAttribute("data-lang"));
    calculator.refresh();
    showcase.refresh();
    track("usage", "lang", { detail: btn.getAttribute("data-lang") || "" });
  });
});

document.querySelectorAll("[data-track]").forEach((el) => {
  el.addEventListener("click", () => {
    track("usage", el.getAttribute("data-track") || "link");
  });
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (e) => {
    const id = link.getAttribute("href");
    if (!id || id === "#") return;
    const target = document.querySelector(id);
    const frame = link.getAttribute("data-frame");
    if (!target && frame == null) return;
    e.preventDefault();
    if (id === "#despacho") track("usage", "nav_dispatch");
    if (frame != null) {
      showcase.scrollToFrame(Number(frame));
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 1024;
    const top = target ? target.getBoundingClientRect().top + window.scrollY : 0;
    window.scrollTo({ top: Math.max(0, top), behavior: reduce || coarse ? "auto" : "smooth" });
  });
});

leadForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(leadForm);
  const payload = {
    agency: String(data.get("agency") || ""),
    name: String(data.get("name") || ""),
    contact: String(data.get("contact") || ""),
    volume: String(data.get("volume") || ""),
    company_website: String(data.get("company_website") || ""),
    ...trackingContext(),
  };
  track("usage", "lead_submit");
  try {
    const response = await fetch(apiUrl("lead"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error("lead");
    leadForm.hidden = true;
    if (leadStatus) {
      leadStatus.hidden = false;
      leadStatus.textContent = t("leadOk");
    }
  } catch {
    // GitHub Pages serves this demo as static files, so /api/lead is absent.
    // Keep the prospect flow identical: accept the note in the UI and count the gesture.
    leadForm.hidden = true;
    if (leadStatus) {
      leadStatus.hidden = false;
      leadStatus.textContent = t("leadOk");
    }
  }
});

window.addEventListener("pagehide", () => showcase.dispose());

setLang("es");
track("visit", "visit", { stage: "01" });

const seen = new Set();
const dispatchEl = document.getElementById("despacho");
const calcEl = document.getElementById("calcular");
let dispatchTop = dispatchEl?.offsetTop ?? Infinity;
let calcTop = calcEl?.offsetTop ?? Infinity;
const cacheStageTops = () => {
  dispatchTop = dispatchEl?.offsetTop ?? Infinity;
  calcTop = calcEl?.offsetTop ?? Infinity;
};
window.addEventListener("resize", cacheStageTops);
window.addEventListener("load", cacheStageTops);
document.fonts?.ready?.then(cacheStageTops);
const stageWatch = () => {
  const mark = window.innerHeight * 0.6;
  if (dispatchTop - window.scrollY < mark && !seen.has("dispatch")) {
    seen.add("dispatch");
    track("usage", "reach_dispatch", { stage: "05" });
  }
  if (calcTop - window.scrollY < mark && !seen.has("calc")) {
    seen.add("calc");
    track("usage", "reach_calculator", { stage: "06" });
  }
};
let stageQueued = false;
window.addEventListener(
  "scroll",
  () => {
    if (stageQueued) return;
    stageQueued = true;
    requestAnimationFrame(() => {
      stageQueued = false;
      stageWatch();
    });
  },
  { passive: true },
);
