/* BOLLA STUDIO · contatori d'uso (GoatCounter, senza cookie). Mai testo digitato, nomi, email o telefoni: solo categorie. */
function bsMakeCore(W, BASE) {
  var D = W.document, last = {}, total = 0, MAX = 800, onceSet = {};
  function isInternal() {
    try { if (W.localStorage.getItem("skipgc") === "t") return true; } catch (e) {}
    try { if (/(?:^|; )bolla_internal=1(?:;|$)/.test(D.cookie || "")) return true; } catch (e) {}
    return false;
  }
  function slug(s, n) {
    s = String(s == null ? "" : s).toLowerCase();
    try { s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    return s.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, n || 40) || "x";
  }
  /* categoria di un messaggio (it/en/es): il testo NON esce mai dal browser, solo la categoria */
  function cat(text) {
    var t = String(text || "").toLowerCase();
    try { t = t.normalize("NFD").replace(/[\u0300-\u036f]/g, ""); } catch (e) {}
    if (/@/.test(t) || /\d[\d\s.\-]{6,}\d/.test(t)) return "dati-contatto";
    if (/sono qui|sono arrivat|i'?m here|i am here|estoy aqui|ya llegue/.test(t)) return "sono-qui";
    if (/person|operator|titolare|umano|parlare con|human|someone|speak to|hablar con|alguien/.test(t)) return "persona";
    if (/annull|cancell|disdic|cancel|anular/.test(t)) return "annulla";
    if (/spost|cambia|anticip|posticip|rinvi|riprogramm|resched|change my|move my|cambiar|mover|aplazar/.test(t)) return "sposta";
    if (/prenot|appuntament|fissare|posto|disponibil|libero|liber[ai]|book|appointment|available|reserv|cita|turno|disponib/.test(t)) return "prenota";
    if (/quanto cost|prezz|costa|costano|listino|tariff|euro|how much|price|cost|cuanto|precio|cuesta|tarifa/.test(t)) return "prezzi";
    if (/apert|chius|orari|sabato|domenica|giorni|quando|open|opening|hours|closed|saturday|sunday|abiert|horario|cerrad|sabado|domingo/.test(t)) return "orari";
    if (/trattament|fate|laser|cera|ceretta|massagg|oxygeneo|needling|dermo|viso|epilaz|geneo|peeling|depila|wax|facial|massage|treatment|tratamiento|waxing/.test(t)) return "trattamenti";
    if (/^\s*(si|ok|va bene|certo|confermo|dai|volentieri|perfetto|yes|yeah|sure|vale|claro|de acuerdo)\b/.test(t)) return "conferma";
    if (/^\s*(no|no grazie|niente|basta|nope|no thanks)\b/.test(t)) return "no";
    if (/^\s*(ciao|salve|buongiorno|buonasera|hello|hi|hey|hola|buenas|buenos)\b/.test(t)) return "saluto";
    return "altro";
  }
  /* ev("chat","msg","prezzi") -> BASE/ev/chat/msg/prezzi ; stessa voce al massimo una volta ogni 3 s */
  function ev() {
    try {
      if (typeof W.bsTrack !== "function" || total >= MAX || isInternal()) return false;
      var parts = [], i;
      for (i = 0; i < arguments.length; i++) { var a = arguments[i]; if (a !== "" && a != null) parts.push(slug(a)); }
      if (!parts.length) return false;
      var path = BASE + "/ev/" + parts.join("/"), now = Date.now();
      if (last[path] && now - last[path] < 3000) return false;
      last[path] = now; total++;
      W.bsTrack(path, "BC ev " + parts.join(" "));
      return true;
    } catch (e) { return false; }
  }
  function once(key) { if (onceSet[key]) return false; onceSet[key] = 1; return true; }
  function evOnce() { var k = [].join.call(arguments, "/"); if (!once(k)) return false; return ev.apply(null, arguments); }
  function sessOnce(key) {
    try { var k = "bsev:" + BASE + ":" + key; if (W.sessionStorage.getItem(k)) return false; W.sessionStorage.setItem(k, "1"); return true; } catch (e) { return once("s:" + key); }
  }
  /* tempo sulla pagina (solo a scheda visibile): 30 s, 2 min, 5 min, 10 min; ritorno alla scheda */
  function engagement() {
    var vis = 0, lastTick = Date.now(), hiddenAt = 0, B = [[30, "30s"], [120, "2m"], [300, "5m"], [600, "10m"]];
    function hid() { return !!D.hidden; }
    setInterval(function () {
      try {
        var n = Date.now(); if (!hid()) vis += n - lastTick; lastTick = n;
        for (var i = 0; i < B.length; i++) if (vis >= B[i][0] * 1000 && sessOnce("t" + B[i][1])) ev("tempo", B[i][1]);
      } catch (e) {}
    }, 1000);
    D.addEventListener("visibilitychange", function () {
      try {
        var n = Date.now();
        if (hid()) { vis += n - lastTick; hiddenAt = n; } else { if (hiddenAt && n - hiddenAt >= 5000) ev("tempo", "ritorno-alla-scheda"); hiddenAt = 0; }
        lastTick = n;
      } catch (e) {}
    });
  }
  function scrollDepth() {
    var T = [25, 50, 75, 90], busy = 0;
    W.addEventListener("scroll", function () {
      if (busy) return; busy = 1;
      setTimeout(function () {
        busy = 0;
        try {
          var h = D.documentElement, max = Math.max(1, (h.scrollHeight || 1) - (W.innerHeight || 1)), p = Math.round(100 * (W.pageYOffset || h.scrollTop || 0) / max);
          for (var i = 0; i < T.length; i++) if (p >= T[i]) evOnce("scroll", String(T[i]));
        } catch (e) {}
      }, 400);
    }, { passive: true });
  }
  return { cat: cat, ev: ev, once: once, evOnce: evOnce, slug: slug, isInternal: isInternal, engagement: engagement, scrollDepth: scrollDepth };
}
(function (W) {
  "use strict";
  try {
    var D = W.document, C = bsMakeCore(W, "/beauty-clinic-centro"), ev = C.ev, slug = C.slug;
    if (C.isInternal()) return;
    var VIEWS = ["panoramica", "guida", "chat", "voce", "inbox", "agenda", "prenotazioni", "followup", "richiamate", "controllo", "programma", "listino"];
    var isGuidaPage = /guida\.html$/i.test(W.location.pathname);

    function $(s) { return D.querySelector(s); }
    function curView() { var h = (W.location.hash || "").slice(1).split("?")[0]; return VIEWS.indexOf(h) >= 0 ? h : "panoramica"; }
    function attr(el, n) { return el && el.getAttribute ? el.getAttribute(n) : null; }
    function txt(el) { return ((el && el.textContent) || "").replace(/\s+/g, " ").trim(); }

    var cat = C.cat;
    function ctlCat(text) {
      var t = String(text || "").toLowerCase();
      if (/aiuto|help|comandi/.test(t)) return "aiuto";
      if (/lead|richiam/.test(t)) return "lead";
      if (/conflit|overbook|doppi/.test(t)) return "conflitti";
      if (/conferma\s+b\d+/.test(t)) return "conferma";
      if (/in sede|arrivat|chi c/.test(t)) return "in-sede";
      if (/oggi|domani|agenda|appuntament/.test(t)) return "agenda";
      return "altro";
    }

    /* ---- sorgente dell'ultima azione (per dire da dove viene una prenotazione) ---- */
    var srcNow = "", srcAt = 0;
    function setSrc(s) { srcNow = s; srcAt = Date.now(); }
    function curSrc() { return Date.now() - srcAt < 8000 && srcNow ? srcNow : curView(); }

    /* ---- sezioni / tab (anche il primo caricamento) ---- */
    var firstHash = true;
    function onView() {
      try {
        var v = curView(), h = W.location.hash || "";
        if (firstHash) { firstHash = false; ev("avvio", h ? v : "senza-hash"); }
        ev("tab", v);
        if (/[?&]q=/.test(h)) ev("guida", "frase-pronta-aperta");
        if (v === "guida") setTimeout(function () { observeGuida($("#v-guida"), "guida-app"); }, 150);
      } catch (e) {}
    }

    /* ---- guida: passi visti ---- */
    var io = null;
    function observeGuida(root, area) {
      try {
        if (!root || !("IntersectionObserver" in W)) return;
        if (!io) io = new W.IntersectionObserver(function (es) {
          es.forEach(function (en) {
            if (!en.isIntersecting || !(en.intersectionRatio >= 0.3 || en.intersectionRect.height >= 0.4 * (W.innerHeight || 800))) return;
            var el = en.target, a = attr(el, "data-bsarea") || area, id = el.id || "";
            if (/^p\d+$/.test(id)) C.evOnce(a, "passo-" + id.slice(1), "visto");
            else if (id) C.evOnce(a, "sezione-" + id, "vista");
          });
        }, { threshold: [0, 0.1, 0.2, 0.3, 0.5, 0.8] });
        root.querySelectorAll(".gstep, h2.g-h").forEach(function (el) { if (!el.__bsObs) { el.__bsObs = 1; el.setAttribute("data-bsarea", area); io.observe(el); } });
      } catch (e) {}
    }

    /* ---- identità di un controllo ---- */
    var ACT = { selsc: "carica-pacchetto-scegli-scontrino", acc: "acconto-online-paga", alt: "scegli-alternativa-orario", mail: "vedi-email", goin: "whatsapp-in-inbox", firme: "controllo-firme",
      cli: "apri-vista-cliente", dormf: "dormienti-filtro", dzsend: "dormienti-invia", dzrisp: "dormienti-risponde-si", dzstop: "dormienti-stop", dzbook: "dormienti-prenota-orario",
      campq: "marketing-invia-alla-coda", lead: "nuovo-lead-ads", lead6: "simula-6-minuti", call: "chiamo-io", callai: "chiama-assistente", meta: "meta-simula", ag: "reparto",
      sub: "vai-a", dbl: "prova-stesso-posto-due-volte", bconf: "conferma-prenotazione", bann: "annulla-prenotazione", prop: "invia-proposta-whatsapp", cassa: "porta-in-cassa",
      tab1: "invia-tabella-operatrice", taball: "invia-tutte-le-tabelle", st: "stato-appuntamento", pi: "operatori-pi-nota-salvata", waq: "wa-frase-rapida", wacall: "offri-chiamata",
      wacall2: "cliente-risponde-chiamami", trip: "riprogramma-compito", tdone: "compito-fatto", clisay: "cliente-frase-rapida" };
    var ACTVAL = { dormf: "m", campq: "k", meta: "t", ag: "k", sub: "s", st: "s" };

    function progSub() { var b = $("#bcSub .on"); return b ? attr(b, "data-s") : (attr($("#bcSub button"), "data-s") || "gest"); }

    function genericLabel(b) {
      var id = attr(b, "id");
      if (id) return id;
      var dk = ["data-act", "data-view", "data-ch", "data-e", "data-a", "data-all", "data-call", "data-ai", "data-n"];
      for (var i = 0; i < dk.length; i++) if (b.hasAttribute && b.hasAttribute(dk[i])) return dk[i].slice(5) + "-" + (attr(b, dk[i]) || "");
      if (b.closest && b.closest("[data-d],[data-id],[data-o],[data-c],[data-v],[data-b]") && !/^(BUTTON|A)$/.test(b.tagName)) return "elemento";
      var t = txt(b); return t.length <= 40 ? t : t.slice(0, 40);
    }

    function onClick(e) {
      try {
        var t = e.target; if (!t || !t.closest) return;
        var v = curView(), el;
        /* PDF (guida) */
        if ((el = t.closest("a[href]")) && /guida\.pdf(\?|#|$)/i.test(attr(el, "href") || "")) { ev("guida", "pdf"); return; }
        if ((el = t.closest("a.pdfl"))) { ev(v, "pdf-esempio-aperto"); return; }
        /* reset */
        if (t.closest("#resetBtn")) { ev("reset", "click"); return; }
        /* modale appuntamento (agenda, prenotazioni, programma) */
        if ((el = t.closest("#modalCard"))) {
          var b = t.closest("button"); if (!b) return;
          if (b.id === "mOk") { setSrc("agenda-manuale"); ev("appuntamento", "blocca"); return; }
          if (b.id === "mvGo") { ev("appuntamento", "sposta"); return; }
          if (b.hasAttribute("data-a")) { var s = attr(b, "data-a"); ev("appuntamento", { confermato: "conferma", arrivata: "arrivata", completato: "completato", cancellato: "cancella" }[s] || s); return; }
          if (b.id === "cmOpen") { ev("programma", "contr", "documento-apri"); return; }
          if (b.id === "cmSign") { ev("programma", "contr", "documento-firma"); return; }
          return;
        }
        /* guida (scheda o pagina) */
        var gRoot = t.closest("#v-guida, #root");
        if (gRoot) {
          var area = isGuidaPage ? "guida" : "guida-app", g = t.closest("a.gbtn, a[href]");
          if (g) { var st = g.closest(".gstep"), lbl = slug(txt(g), 30); ev(area, st ? "passo-" + st.id.slice(1) : "indice", "clic", lbl); }
          return;
        }
        /* tab (la navigazione la conta hashchange) */
        if (t.closest("#tabs, header .brand")) return;
        /* demo scritta */
        if (v === "chat" && t.closest("#v-chat")) {
          if ((el = t.closest("#chChips button"))) { ev("chat", "canale", attr(el, "data-ch")); return; }
          if ((el = t.closest("#engSeg button"))) { ev("chat", "motore", attr(el, "data-e")); return; }
          if ((el = t.closest("#pQuick button"))) { setSrc("chat"); ev("chat", "msg", cat(txt(el))); ev("chat", "msg-origine", "frase-rapida"); return; }
          if ((el = t.closest(".cit"))) { setSrc("chat"); ev("catalogo", "chat", slug((D.querySelector) && txt(el.querySelector("span")) || txt(el), 40)); ev("chat", "msg-origine", "catalogo"); return; }
          if (t.closest("#simNew")) { ev("chat", "nuova-conversazione"); return; }
          if (t.closest("#simSteal")) { setSrc("sim-ruba-slot"); ev("chat", "sim-altra-cliente-prende-orario"); return; }
          if (t.closest("#simNudge")) { ev("chat", "sim-follow-up-lead-tiepido"); return; }
          if (t.closest("#simDay")) { ev("chat", "vai-al-giorno"); return; }
          if ((el = t.closest("#cFu button"))) { ev("chat", "followup-cliente", el.hasAttribute("data-all") ? "tutti" : "singolo"); return; }
          if ((el = t.closest("[data-all]"))) { ev("catalogo", "chat", attr(el, "data-all") === "1" ? "apri-tutto" : "chiudi"); return; }
          if ((el = t.closest("summary"))) { ev("catalogo", "chat", "categoria", slug(txt(el.querySelector("b")), 30)); return; }
        }
        /* demo voce */
        if (v === "voce" && t.closest("#v-voce")) {
          if ((el = t.closest("#vEng button"))) { ev("voce", "motore", attr(el, "data-e") === "el" ? "elevenlabs" : "browser"); return; }
          if (t.closest("#vBtn, #orb")) { ev("voce", "pulsante-chiamata"); return; }
          if ((el = t.closest("#vQuick button"))) { setSrc("voce"); ev("voce", "frase-rapida", cat(txt(el))); return; }
          if ((el = t.closest(".cit"))) { setSrc("voce"); ev("catalogo", "voce", slug(txt(el.querySelector("span")) || txt(el), 40)); return; }
          if ((el = t.closest("[data-all]"))) { ev("catalogo", "voce", attr(el, "data-all") === "1" ? "apri-tutto" : "chiudi"); return; }
          if ((el = t.closest("summary"))) { ev("catalogo", "voce", "categoria", slug(txt(el.querySelector("b")), 30)); return; }
        }
        /* agenda */
        if (v === "agenda" && t.closest("#v-agenda")) {
          if ((el = t.closest(".occ>div"))) { ev("agenda", "sede", attr(el, "data-s")); return; }
          if (t.closest(".days button")) { ev("agenda", "giorno"); return; }
          if (t.closest("#simDbl")) { setSrc("sim-doppia-prenotazione"); ev("agenda", "simula-doppia-prenotazione"); return; }
          if (t.closest("#dblX")) { ev("agenda", "chiudi-doppia-prenotazione"); return; }
          if (t.closest(".col .slot")) { ev("agenda", "slot-libero-tocca"); return; }
          if (t.closest(".bk")) { ev("agenda", "apri-appuntamento"); return; }
        }
        /* prenotazioni */
        if (v === "prenotazioni" && t.closest("#v-prenotazioni")) {
          if (t.closest("#pCsv")) { ev("prenotazioni", "esporta-csv"); return; }
          if (t.closest("[data-c]")) { ev("prenotazioni", "conferma"); return; }
          if (t.closest("[data-o]")) { ev("prenotazioni", "apri-prenotazione"); return; }
        }
        /* inbox */
        if (v === "inbox" && t.closest("#v-inbox")) {
          if (t.closest(".item[data-id]")) { ev("inbox", "apri-conversazione"); return; }
          if (t.closest("#take")) { ev("inbox", "prendo-io"); return; }
          if (t.closest("#giveBack")) { ev("inbox", "restituisci-all-assistente"); return; }
          if (t.closest("#toCal")) { ev("inbox", "vai-all-agenda"); return; }
        }
        /* controllo WhatsApp & Telegram */
        if (v === "controllo" && t.closest("#v-controllo")) {
          if ((el = t.closest(".acts button"))) { ev("controllo", attr(el, "data-k") === "tg" ? "telegram" : "whatsapp", "pulsante", slug(attr(el, "data-a") || txt(el), 30)); return; }
        }
        /* programma BC */
        if (v === "programma" && t.closest("#v-programma")) {
          var sub = progSub();
          if ((el = t.closest("#bcSub button"))) { ev("programma", "tab", attr(el, "data-s")); return; }
          if ((el = t.closest("#cliCh button"))) { ev("programma", "cliente", "canale", attr(el, "data-c")); return; }
          if ((el = t.closest("[data-act]")) && !/^(SELECT|INPUT)$/.test(el.tagName)) {
            var act = attr(el, "data-act"), name = ACT[act] || slug(act), val = ACTVAL[act] ? attr(el, "data-" + ACTVAL[act]) : "";
            if (act === "ag") { ev("programma", "reparto", val); return; }
            if (act === "pi") { ev("programma", "operatori-pi", "nota-salvata"); return; }
            if (act === "clisay") { ev("programma", "cliente", "frase-rapida", cat(attr(el, "data-q"))); return; }
            if (act === "waq") { ev("programma", "wa", "frase-rapida", cat(txt(el))); return; }
            if (act === "tab1" || act === "taball" || act === "trip" || act === "tdone") { ev("programma", sub, name); return; }
            ev("programma", sub, name, val); return;
          }
          if ((el = t.closest("button, a")) && !t.closest("form")) { ev("programma", sub, "clic", genericLabel(el)); return; }
          return;
        }
        /* altro (follow-up, richiamate, listino, panoramica...) */
        if ((el = t.closest("#main button, #main a, #main summary")) && !t.closest("form")) {
          var vv = (t.closest(".view") || {}).id; vv = vv ? vv.replace(/^v-/, "") : v;
          if (vv === "panoramica" || vv === "followup" || vv === "richiamate" || vv === "listino" || vv === "controllo") ev(vv, "clic", slug(genericLabel(el), 40));
        }
      } catch (er) {}
    }

    function onSubmit(e) {
      try {
        var f = e.target; if (!f || !f.id && !f.getAttribute) return;
        var id = f.id || "", v = curView(), inp;
        if (id === "pForm") { setSrc("chat"); inp = $("#pIn"); ev("chat", "msg", cat(inp && inp.value)); ev("chat", "msg-origine", "scritto"); var ph = $("#v-chat .phone"); var m = ph && /th-([a-z-]+)/.exec(ph.className); if (m) ev("chat", "msg-via", m[1]); return; }
        if (id === "vForm") { setSrc("voce"); inp = $("#vIn"); ev("voce", "testo-senza-microfono", cat(inp && inp.value)); return; }
        if (id === "ibForm") { ev("inbox", "risposta-staff"); return; }
        if (f.closest && f.closest("#v-controllo")) { inp = f.querySelector("input"); ev("controllo", attr(f, "data-k") === "tg" ? "telegram" : "whatsapp", "comando", ctlCat(inp && inp.value)); return; }
        if (f.closest && f.closest("#v-programma")) {
          var sub = progSub(), map = { scForm: "scontrino-simula", ldForm: "carica-pacchetto", vForm: "vendita-a-mano", bkForm: "prenota-a-mano", cmForm: "commerciale-prepara", waForm: "wa-messaggio", tkForm: "compito-aggiunto", cliForm: "cliente-messaggio" };
          if (id === "waForm") { ev("programma", "wa", "messaggio", cat(((f.querySelector("input[name=q]") || {}).value))); return; }
          if (id === "cliForm") { ev("programma", "cliente", "messaggio", cat(((f.querySelector("#cliIn") || {}).value))); return; }
          ev("programma", sub, map[id] || slug(id)); return;
        }
        ev(v, "invio", slug(id || "form"));
      } catch (er) {}
    }

    var selVal = { fCh: 1, fSe: 1, fSt: 1, pSrc: 1, pSe: 1, pSt: 1, proSe: 1 };
    function onChange(e) {
      try {
        var t = e.target; if (!t || t.tagName !== "SELECT") return;
        var v = curView(), id = t.id || attr(t, "data-cab") || t.name || (t.hasAttribute("data-promo") ? "promo" : t.hasAttribute("data-mv") ? "sposta" : "select");
        var area = t.closest("#modalCard") ? "appuntamento" : v, sub = v === "programma" ? progSub() : "";
        if (v === "programma" && !t.closest("#modalCard")) ev("programma", sub, "seleziona", slug(id), selVal[t.id] ? t.value : "");
        else ev(area, "seleziona", slug(id), selVal[t.id] ? t.value : "");
      } catch (er) {}
    }
    function onInput(e) {
      try { var t = e.target; if (t && t.id === "lq") ev("listino", "ricerca"); } catch (er) {}
    }

    /* ---- esiti dal motore (prenotazione riuscita/rifiutata, stato appuntamento) ---- */
    function hookEngine() {
      try {
        var E = W.Engine; if (!E || !E.on) return;
        E.on(function (x) {
          try {
            if (!x) return;
            if (x.type === "booked") ev("esito", "prenotazione-ok", curSrc(), (x.booking && x.booking.canale) || "");
            else if (x.type === "refused") ev("esito", "prenotazione-rifiutata", curSrc());
            else if (x.type === "stato" && x.booking) ev("esito", "stato", x.booking.stato);
            else if (x.type === "reset") ev("esito", "dati-ripristinati");
          } catch (e) {}
        });
      } catch (e) {}
    }

    /* ---- eventi pubblici per i punti del codice (voce, reset...) ---- */
    W.bsEv = function () { try { return ev.apply(null, arguments); } catch (e) { return false; } };
    W.bsEvCat = cat;

    D.addEventListener("click", onClick, true);
    D.addEventListener("submit", onSubmit, true);
    D.addEventListener("change", onChange, true);
    D.addEventListener("input", onInput, true);
    if (!isGuidaPage) W.addEventListener("hashchange", onView);
    hookEngine();
    if (isGuidaPage) { observeGuida($("#root"), "guida"); C.scrollDepth(); ev("guida", "aperta"); }
    else onView();
    C.engagement();
  } catch (e) {}
})(window);
