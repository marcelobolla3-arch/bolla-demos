import { copy, getLang, ports, t } from "./i18n.js";

const CARGO = {
  c20: { key: "cargo20", base: 980, mile: 0.16, mode: "sea" },
  c40: { key: "cargo40", base: 1480, mile: 0.21, mode: "sea" },
  air: { key: "cargoAir", base: 720, mile: 1.15, mode: "air" },
  reefer: { key: "cargoReefer", base: 1860, mile: 0.28, mode: "sea" },
};

function toRad(v) {
  return (v * Math.PI) / 180;
}

export function milesBetween(a, b) {
  const R = 3958.8;
  const dLat = toRad(b.lat - a.lat);
  const dLon = toRad(b.lon - a.lon);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

function inMed(port) {
  return port.lat > 30 && port.lat < 46.5 && port.lon > -6 && port.lon < 37;
}

function inNorthEurope(port) {
  return port.lat >= 48 && port.lon > -12 && port.lon < 16;
}

export function routeMiles(a, b, mode) {
  const statute = milesBetween(a, b);
  if (mode === "air") return statute;
  const nautical = statute * 0.868976;
  let factor = 1.16;
  if ((inMed(a) && inNorthEurope(b)) || (inMed(b) && inNorthEurope(a))) factor = 3.55;
  else if (Math.abs(a.lon - b.lon) > 70 || Math.abs(a.lat - b.lat) > 40) factor = 1.22;
  return nautical * factor;
}

function formatMoney(value, lang) {
  return new Intl.NumberFormat(lang === "de" ? "de-CH" : lang === "it" ? "it-IT" : "es-AR", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(value);
}

function fillSelect(select, entries, selected) {
  const lang = getLang();
  select.innerHTML = "";
  entries.forEach(([id, label]) => {
    const opt = document.createElement("option");
    opt.value = id;
    opt.textContent = label[lang] ?? label.es ?? label;
    select.append(opt);
  });
  if (selected) select.value = selected;
}

export function mountCalculator() {
  const cargoEl = document.getElementById("cargo-type");
  const originEl = document.getElementById("origin");
  const destEl = document.getElementById("destination");
  const daysEl = document.getElementById("transit-days");
  const noteEl = document.getElementById("transit-note");
  const costEl = document.getElementById("ship-cost");
  const routeEl = document.getElementById("route-list");
  const trackEl = document.getElementById("track-timeline");
  if (!cargoEl || !originEl || !destEl) return { refresh() {} };

  function refreshOptions() {
    const cargo = cargoEl.value || "c40";
    const origin = originEl.value || "genoa";
    const dest = destEl.value || "rotterdam";
    fillSelect(
      cargoEl,
      Object.entries(CARGO).map(([id, item]) => [
        id,
        { es: copy.es[item.key], it: copy.it[item.key], de: copy.de[item.key] },
      ]),
      cargo,
    );
    fillSelect(originEl, Object.entries(ports), origin);
    fillSelect(destEl, Object.entries(ports), dest);
  }

  function compute() {
    const cargo = CARGO[cargoEl.value] || CARGO.c40;
    const origin = ports[originEl.value];
    const dest = ports[destEl.value];
    if (!origin || !dest) return;
    if (originEl.value === destEl.value) {
      daysEl.textContent = "—";
      costEl.textContent = "—";
      noteEl.textContent = t("samePort");
      routeEl.innerHTML = "";
      trackEl.innerHTML = "";
      return;
    }

    const inland = origin.inland || dest.inland;
    const road = inland && milesBetween(origin, dest) < 900 && cargo.mode !== "air";
    const miles = road ? milesBetween(origin, dest) : routeMiles(origin, dest, cargo.mode === "air" ? "air" : "sea");
    let days;
    let noteKey = "daysSea";
    if (cargo.mode === "air") {
      days = Math.max(1, Math.round(miles / 5200 + 1));
      noteKey = "daysAir";
    } else if (road) {
      days = Math.max(1, Math.round(miles / 480 + 1));
      noteKey = "daysRoad";
    } else {
      days = Math.round(miles / 384 + 1);
      if (inland) {
        days += 2;
        noteKey = "daysMixed";
      }
    }

    const cost = Math.round(cargo.base + miles * cargo.mile + (inland ? 180 : 0));
    daysEl.textContent = String(days);
    costEl.textContent = formatMoney(cost, getLang());
    noteEl.textContent = t(noteKey);

    const lang = getLang();
    const originName = origin[lang];
    const destName = dest[lang];
    routeEl.innerHTML = "";
    [
      [t("routePickup"), originName],
      [t("routeLine"), `${Math.round(miles)} ${cargo.mode === "air" || road ? "mi" : "nm"} · ${days} d`],
      [t("routeArrival"), destName],
    ].forEach(([label, value]) => {
      const li = document.createElement("li");
      const name = document.createElement("span");
      const detail = document.createElement("strong");
      name.textContent = label;
      detail.textContent = value;
      li.append(name, detail);
      routeEl.append(li);
    });

    trackEl.innerHTML = "";
    const yardLabel = cargo.mode === "air" ? t("trackAir") : road ? t("trackRoad") : t("trackYard");
    [t("trackBooked"), yardLabel, t("trackTransit"), t("trackEta")].forEach((label, i) => {
      const li = document.createElement("li");
      const name = document.createElement("span");
      const detail = document.createElement("strong");
      name.textContent = label;
      detail.textContent = i < 2 ? "OK" : i === 2 ? `${Math.max(1, days - 1)} d` : `${days} d`;
      li.append(name, detail);
      trackEl.append(li);
    });
  }

  function refresh() {
    refreshOptions();
    compute();
  }

  cargoEl.addEventListener("change", compute);
  originEl.addEventListener("change", compute);
  destEl.addEventListener("change", compute);
  refresh();
  return { refresh, compute };
}
