/* Motore DEMO: UNA sola agenda condivisa da tutti i canali e da tutte le sedi.
   Uno slot è occupato se, nella stessa sede e giorno, si sovrappone a un appuntamento attivo
   sulla stessa CABINA o con la stessa OPERATRICE. Ogni prenotazione passa da un lock seriale:
   due richieste simultanee sullo stesso slot -> la prima vince, la seconda riceve alternative.
   In produzione: transazione nel database + vincolo di esclusione (es. PostgreSQL EXCLUDE). */
(function (G) {
  const D = G.DEMO;
  const KEY = "bc-demo-v2d";
  const S = { bookings: [], convs: [], notifs: [], leads: [], log: [], stats: { conflitti: 0, risposte: [] }, version: 0, seq: 100, base: null };
  const subs = [];
  let NOW = () => Date.now();
  const pad = n => String(n).padStart(2, "0");
  const hhmm = m => pad(Math.floor(m / 60)) + ":" + pad(m % 60);
  const toMin = s => { const m = String(s).match(/(\d{1,2})[:.,h ]?(\d{2})?/); return m ? (+m[1]) * 60 + (+(m[2] || 0)) : null; };
  const GIORNI = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
  const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
  const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const dayDate = id => { const [y, m, d] = id.split("-").map(Number); return new Date(y, m - 1, d); };
  const dayLabel = id => { const d = dayDate(id); return GIORNI[d.getDay()] + " " + d.getDate() + " " + MESI[d.getMonth()]; };
  const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

  /* GIORNI PER SEDE. Finestra = 10 giorni lavorativi da oggi; ogni sede è attiva solo nei giorni che conosciamo:
     "verificato" (es. Olbia: martedì, dalle conferme WhatsApp del centro) oppure "esempio" (agenda di prova, giorni da indicare). */
  function days(sedeId) {
    const out = [], d = new Date(NOW()); d.setHours(0, 0, 0, 0);
    while (out.length < 10) { if (d.getDay() > 0 && d.getDay() < 6) out.push(iso(d)); d.setDate(d.getDate() + 1); }
    return sedeId ? out.filter(x => dayKind(sedeId, x)) : out;
  }
  function dayKind(sedeId, day) {
    const s = D.sedi.find(z => z.id === sedeId); if (!s || !s.giorni) return null; const dow = dayDate(day).getDay();
    return s.giorni.verificati.includes(dow) ? "verificato" : s.giorni.esempio.includes(dow) ? "esempio" : null;
  }
  const giorniLabel = sedeId => { const s = D.sedi.find(z => z.id === sedeId); return s.giorni.etichetta; };
  const giorniNomi = sedeId => { const s = D.sedi.find(z => z.id === sedeId); return [...s.giorni.verificati, ...s.giorni.esempio].sort().map(i => GIORNI[i]); };
  const todayId = () => iso(new Date(NOW()));
  const nowMin = () => { const d = new Date(NOW()); return d.getHours() * 60 + d.getMinutes(); };

  function rng(seed) { let x = seed; return () => (x = (x * 16807) % 2147483647) / 2147483647; }

  function seed() {
    const r = rng(42), ds = days(), chans = ["whatsapp", "instagram", "facebook", "telefono", "web", "telegram", "landing", "callcenter"];
    const bookable = D.listino.filter(x => !x.noBook);
    S.bookings = []; S.seq = 100;
    for (const sede of D.sedi) for (let di = 0; di < ds.length; di++) {
      if (!dayKind(sede.id, ds[di])) continue;
      const n = Math.floor((sede.cabine.length * 3) * (0.55 + r() * 0.35));
      for (let i = 0; i < n; i++) {
        const sv = bookable[Math.floor(r() * bookable.length)];
        const start = (D.ORARI.open * 60) + Math.floor(r() * ((D.ORARI.close - D.ORARI.open) * 2 - 2)) * 30;
        const f = findFree(sede.id, ds[di], start, sv.dur);
        if (!f) continue;
        S.bookings.push({ id: "b" + (++S.seq), sede: sede.id, day: ds[di], start, dur: sv.dur, servizio: sv.id, cabina: f.cabina, op: f.op,
          cliente: D.NOMI[Math.floor(r() * D.NOMI.length)] + " (esempio)", canale: chans[Math.floor(r() * chans.length)],
          stato: di === 0 && start < nowMin() ? "completato" : (r() < 0.8 ? "confermato" : "bloccato"), createdAt: NOW() - 86400e3 * (1 + Math.floor(r() * 9)), seed: true });
      }
    }
  }

  function load() {
    try { const raw = G.localStorage && localStorage.getItem(KEY); if (raw) { const o = JSON.parse(raw); if (o.base === todayId()) { Object.assign(S, o); return; } } } catch (e) {}
    reset(false);
  }
  function save() { try { G.localStorage && localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function emit(ev) { S.version++; save(); subs.forEach(f => { try { f(ev); } catch (e) { console.error(e); } }); }
  function on(f) { subs.push(f); }
  function reset(doEmit = true) {
    S.convs = []; S.notifs = []; S.leads = []; S.bc = null; S.log = []; S.stats = { conflitti: 0, risposte: [] }; S.base = todayId();
    seed(); if (G.SEEDCONV) G.SEEDCONV(api);
    S.version = 1; save(); if (doEmit) emit({ type: "reset" });
  }

  const overlap = (a, b) => a.start < b.start + b.dur && b.start < a.start + a.dur;
  const active = b => b.stato !== "cancellato";
  const sedeOf = id => D.sedi.find(s => s.id === id);
  const servOf = id => D.listino.find(s => s.id === id);
  const svcName = x => !x ? "" : ["laser", "cera", "dermo"].includes(x.gruppo) && !/^Tricopig/.test(x.n) ? `${x.cat.replace(" (cera)", "")} – ${x.n.toLowerCase()}` : x.n;
  function conflicts(req) {
    return S.bookings.filter(b => active(b) && b.sede === req.sede && b.day === req.day && overlap(b, req) && (b.cabina === req.cabina || b.op === req.op));
  }
  function findFree(sede, day, start, dur) {
    const s = sedeOf(sede);
    if (!dayKind(sede, day)) return null;
    if (start < D.ORARI.open * 60 || start + dur > D.ORARI.close * 60) return null;
    for (let i = 0; i < s.cabine.length; i++) for (const op of [s.operatrici[i], ...s.operatrici.filter((_, j) => j !== i)]) {
      const r = { sede, day, cabina: s.cabine[i], op, start, dur };
      if (!conflicts(r).length) return r;
    }
    return null;
  }
  function availableSlots(sede, day, dur, step = 30) {
    const out = [], minStart = day === todayId() ? nowMin() + 60 : 0;
    for (let t = D.ORARI.open * 60; t + dur <= D.ORARI.close * 60; t += step) if (t >= minStart && findFree(sede, day, t, dur)) out.push(t);
    return out;
  }

  let chain = Promise.resolve();
  function withLock(fn) { const p = chain.then(() => new Promise(r => setTimeout(r, 60))).then(fn); chain = p.catch(() => {}); return p; }

  function book(req) {
    return withLock(() => {
      let r = { ...req };
      if (!r.cabina || !r.op) { const f = findFree(r.sede, r.day, r.start, r.dur); if (!f) return refuse(r); r.cabina = f.cabina; r.op = f.op; }
      const c = conflicts(r); if (c.length) return refuse(r, c[0]);
      const b = { id: "b" + (++S.seq), createdAt: NOW(), stato: r.stato || "bloccato", ...r };
      S.bookings.push(b);
      b.followups = followupsFor(b);
      notify({ kind: "prenotazione", title: "Nuova prenotazione", text: `${b.cliente} · ${svcName(servOf(b.servizio))} · ${sedeOf(b.sede).nome}, ${dayLabel(b.day)} alle ${hhmm(b.start)} (${b.cabina}). Canale: ${D.canali[b.canale]?.nome || b.canale}.`, ref: b.id, actions: ["Conferma", "Sposta", "Chiama"] });
      emit({ type: "booked", booking: b });
      return { ok: true, booking: b };
    });
  }
  function refuse(r, conflict) {
    if (!conflict) conflict = S.bookings.find(b => active(b) && b.sede === r.sede && b.day === r.day && overlap(b, r));
    const alts = availableSlots(r.sede, r.day, r.dur).filter(t => t !== r.start && Math.abs(t - r.start) <= 240).slice(0, 3);
    S.stats.conflitti++;
    notify({ kind: "conflitto", title: "Doppia prenotazione evitata", text: `${D.canali[r.canale]?.nome || r.canale} ha chiesto ${sedeOf(r.sede).nome}, ${dayLabel(r.day)} alle ${hhmm(r.start)}: lo slot era già preso${conflict ? " da " + conflict.cliente : ""}. Proposte alternative: ${alts.map(hhmm).join(", ") || "nessuna nello stesso giorno"}.` });
    emit({ type: "refused" });
    return { ok: false, reason: conflict ? "occupato" : (!dayKind(r.sede, r.day) ? "giorno_non_attivo" : "fuori_orario"), conflict, alternatives: alts };
  }
  /* Lo staff sposta un appuntamento: stesso lock, stessi controlli (giorno attivo della sede, cabina/operatrice libere) */
  function move(id, day, start) {
    return withLock(() => {
      const b = S.bookings.find(x => x.id === id); if (!b) return { ok: false, reason: "non_trovato" };
      if (day === todayId() && start < nowMin() && !(b.day === day && b.start === start)) return { ok: false, reason: "passato", alternatives: [] };
      const old = { day: b.day, start: b.start, stato: b.stato };
      b.stato = "cancellato"; // libera temporaneamente lo slot attuale
      const f = findFree(b.sede, day, start, b.dur);
      if (!f) { b.stato = old.stato || "confermato"; const r = refuse({ ...b, day, start, canale: "staff" }); return r; }
      b.stato = old.stato === "bloccato" ? "bloccato" : "confermato"; b.day = day; b.start = start; b.cabina = f.cabina; b.op = f.op; b.followups = followupsFor(b);
      notify({ kind: "info", title: "Appuntamento spostato", text: `${b.cliente} · ${svcName(servOf(b.servizio))}: da ${dayLabel(old.day)} ${hhmm(old.start)} a ${dayLabel(day)} ${hhmm(start)} (${sedeOf(b.sede).nome}, ${b.cabina}, ${b.op}). La cliente riceve il nuovo messaggio di conferma.`, ref: b.id });
      emit({ type: "stato", booking: b }); return { ok: true, booking: b };
    });
  }
  function setStato(id, stato) {
    const b = S.bookings.find(x => x.id === id); if (!b) return null; b.stato = stato;
    if (stato === "arrivata") notify({ kind: "arrivo", title: "Cliente arrivata", text: `${b.cliente} è in sede a ${sedeOf(b.sede).nome} per ${servOf(b.servizio).n} delle ${hhmm(b.start)}: ${b.cabina} da preparare.`, ref: b.id, actions: ["Cabina pronta"] });
    if (stato === "cancellato") notify({ kind: "info", title: "Appuntamento cancellato", text: `${b.cliente} · ${dayLabel(b.day)} ${hhmm(b.start)} a ${sedeOf(b.sede).nome} (${b.cabina}, ${b.op}): slot di nuovo libero in agenda.`, ref: b.id });
    emit({ type: "stato", booking: b }); return b;
  }

  /* FOLLOW-UP automatici (testi di esempio, li approva Beauty Clinic) */
  function istruzioni(sv) {
    if (sv.gruppo === "laser") return "Ricorda: non raderti prima dell'appuntamento, come ti indica il centro. Se hai dubbi (abbronzatura, farmaci) ne parli con l'estetista.";
    if (sv.gruppo === "dermo") return "Per qualsiasi dubbio sulla preparazione ti risponde l'estetista prima della seduta.";
    if (sv.gruppo === "medicina") return "La visita è con un professionista esterno: se hai esami recenti portali con te.";
    return "Se hai bisogno di spostare l'appuntamento rispondi pure a questo messaggio.";
  }
  function followupsFor(b) {
    const sv = servOf(b.servizio), se = sedeOf(b.sede), when = dayDate(b.day).getTime() + b.start * 60e3;
    const dove = se.indirizzoOk ? se.indirizzo : "l'indirizzo della sede di " + se.nome + " (te lo confermiamo nel messaggio di conferma)";
    const nome = (b.cliente || "").replace(/\s*\(.*\)/, "").split(" ")[0];
    const list = [
      { k: "conferma", at: NOW(), titolo: "Conferma immediata", testo: `Ciao ${nome}! Il tuo appuntamento per ${svcName(sv)} è ${dayLabel(b.day)} alle ${hhmm(b.start)} a ${se.nome}, ${dove}. Rispondi "OK" per confermare o "SPOSTA" se ti serve un altro orario.` },
      { k: "promemoria", at: Math.max(when - 24 * 3600e3, Math.min(NOW() + 3600e3, when - 3 * 3600e3)), titolo: "Promemoria il giorno prima + come venire", testo: `Ciao ${nome}, ti aspettiamo ${dayLabel(b.day)} alle ${hhmm(b.start)} a ${se.nome}${se.indirizzoOk ? ", " + se.indirizzo : ""} per ${svcName(sv)}. ${istruzioni(sv)}` },
      { k: "oggi", at: when - 2 * 3600e3, titolo: "Messaggio il giorno stesso", testo: `Ciao ${nome}, a dopo alle ${hhmm(b.start)} a ${se.nome} per ${svcName(sv)}! Quando arrivi scrivi pure "sono qui" e avvisiamo la tua estetista.` },
      { k: "dopo", at: when + 26 * 3600e3, titolo: "Dopo il trattamento", testo: `Ciao ${nome}, come ti sei trovata con ${svcName(sv)}? Se vuoi, ti proponiamo noi il momento giusto per la prossima volta: basta rispondere qui.` }
    ];
    return list.filter(f => f.k === "conferma" || f.at > NOW());
  }
  function fuStato(f) { return f.at <= NOW() ? "inviato" : "programmato"; }

  /* NOTIFICHE per la titolare: arrivano in UNA chat WhatsApp e UNA chat Telegram */
  function notify(n) { S.notifs.push({ id: "n" + (++S.seq), ts: NOW(), ...n }); }

  /* LEAD da landing / Ads: richiamata entro 5 minuti */
  function addLead(l) { const x = { id: "l" + (++S.seq), ts: NOW(), stato: "da_chiamare", ...l }; S.leads.push(x);
    notify({ kind: "lead", title: "Nuovo lead · richiamare entro 5 min", text: `${x.nome} da ${x.fonte} (${x.interesse}, ${sedeOf(x.sede).nome}). L'assistente le ha già scritto su WhatsApp.`, ref: x.id, actions: ["Chiamo io", "Fai chiamare l'assistente"] });
    emit({ type: "lead", lead: x }); return x; }
  function leadCalled(id, by) { const l = S.leads.find(x => x.id === id); if (!l) return; l.stato = "chiamato"; l.calledAt = NOW(); l.by = by; emit({ type: "lead" }); return l; }

  /* CONVERSAZIONI unificate */
  function conv(id) { return S.convs.find(c => c.id === id); }
  function addConv(c) { const x = { msgs: [], stato: "assistente", ts: NOW(), unread: 0, ...c }; S.convs.unshift(x); emit({ type: "conv" }); return x; }
  function addMsg(cid, who, text, opt = {}) { const c = conv(cid); if (!c) return; c.msgs.push({ who, text, ts: opt.ts || NOW() }); c.ts = NOW(); if (who === "in") c.unread++; if (opt.tag) c.tag = opt.tag; emit({ type: "msg", conv: c }); }
  function takeover(cid, who) { const c = conv(cid); if (!c) return; c.stato = who ? "umano" : "assistente"; c.owner = who || "Assistente";
    c.msgs.push({ who: "sys", text: who ? `${who} ha preso in carico la conversazione: l'assistente è in pausa.` : "Conversazione restituita all'assistente.", ts: NOW() }); emit({ type: "conv" }); }

  /* RICONOSCIMENTO trattamento / giorno (usato da chat, voce e strumenti AI) */
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9+ ]/g, " ").replace(/\s+/g, " ").trim();
  const STOP = new Set(["epilazione", "trattamento", "trattamenti", "seduta", "completo", "completa", "parziale", "massaggio", "dermopigmentazione", "visita", "laser", "cera", "classica", "uomo", "donna", "integrale", "alta", "bassa", "viso", "corpo", "tutti", "tutto", "tutte", "fate", "fare", "fai", "medicina", "specialistica", "card"]);
  const stem = w => w.length > 4 ? w.replace(/(a|e|i|o)$/, "") : w;
  const stemOk = (q, w) => q.length >= 5 && w.length >= 5 && stem(q).length >= 5 && stem(q) === stem(w);
  const nameWords = x => norm(x.n.replace(/\(.*\)/, "")).split(" ").filter(w => w.length >= 3);
  function matchServizio(text, opts = {}) {
    const t = " " + norm(text) + " ";
    const tw = t.trim().split(" ");
    const gruppo = /laser/.test(t) ? "laser" : /\bcera\b|ceretta|epilazione classica/.test(t) ? "cera" : null;
    const sesso = /\buomo\b|\bmaschile\b|\blui\b|\bmio marito\b|\bragazzo\b/.test(t) ? "uomo" : /\bdonna\b|\bfemminile\b|\blei\b/.test(t) ? "donna" : opts.sesso || null;
    const run = stemMode => {
      const scored = [];
      for (const x of D.listino) {
        if (opts.bookable && x.noBook) continue;
        if (x.req && !x.req.test(t)) continue;
        if (gruppo && x.gruppo !== gruppo) continue;
        if (x.gruppo === "laser" && sesso && x.sesso !== sesso) continue;
        const words = [...new Set(norm(x.k + " " + x.n).split(" "))].filter(w => w.length >= 3);
        let sc = 0, strong = false;
        for (const w of words) {
          const hit = stemMode ? tw.some(q => stemOk(q, w)) : t.includes(" " + w + " ");
          if (hit) { sc += STOP.has(w) ? 2 : Math.max(w.length, 4); if (!STOP.has(w)) strong = true; }
        }
        const base = norm(x.n.replace(/\(.*\)/, ""));
        if (base.includes(" ") && t.includes(" " + base + " ")) { sc += 20; strong = true; }
        if (!sc || !strong) continue;
        for (const w of ["completo", "completa", "parziale", "integrale", "alta", "bassa", "uomo", "donna"]) if (t.includes(" " + w + " ") && norm(x.n).split(" ").includes(w)) sc += 4;
        scored.push([sc, x]);
      }
      return scored;
    };
    let scored = run(false);
    if (!scored.length || Math.max(...scored.map(z => z[0])) < 4) scored = run(true);
    scored.sort((p, q) => q[0] - p[0]);
    const top = scored[0], ok = top && top[0] >= 4;
    let ties = ok ? scored.filter(z => z[0] === top[0]).map(z => z[1]) : [];
    if (ties.length > 1) { // stesso gruppo di prezzi: se un nome è contenuto in un altro (es. Needling / Needling frazionato) vince il più semplice
      const unm = x => nameWords(x).filter(w => !STOP.has(w) && !t.includes(" " + w + " ") && !tw.some(q => stemOk(q, w))).length;
      const minBy = {}; ties.forEach(x => { const u = unm(x); if (minBy[x.cat] == null || u < minBy[x.cat]) minBy[x.cat] = u; });
      ties = ties.filter(x => unm(x) === minBy[x.cat]);
    }
    return { item: ok ? ties[0] : null, ties, gruppo: gruppo || (ok ? ties[0].gruppo : null), sesso };
  }
  /* Categorie per l'elenco (chat e voce) */
  const CATMAP = [
    { key: "laser", label: "Epilazione laser", cats: ["Epilazione laser donna", "Epilazione laser uomo"], re: /laser/ },
    { key: "cera", label: "Epilazione classica (cera)", cats: ["Epilazione classica (cera)"], re: /\bcera\b|ceretta|epilazione classica|depilazion/ },
    { key: "viso", label: "Viso e corpo", cats: ["Viso e corpo"], re: /viso e corpo|trattament\w* (per il |del |di )?(viso|corpo)|\bpeeling|giornat/ },
    { key: "massaggi", label: "Massaggi", cats: ["Massaggi"], re: /massagg/ },
    { key: "dermo", label: "Dermopigmentazione", cats: ["Dermopigmentazione"], re: /dermo|pigmentazion|trucco permanente|microblading|micro blading/ },
    { key: "medicina", label: "Medicina specialistica", cats: ["Medicina specialistica (professionisti esterni)"], re: /medicina|visite|specialistic|\bmedic[oi]\b|dottor|esterni/ },
    { key: "card", label: "Card Sartoriali", cats: ["Card Sartoriali"], re: /\bcard\b|\bcarte\b|gift|credito|bonus/ },
    { key: "shop", label: "Shop GENEO (prodotti, non trattamenti)", cats: ["Shop GENEO (prodotti, non prenotabili)"], re: /\bshop\b|negozio|prodott|cosmetic|crem[ae]|solare|siero|detergent|skin ?care/ }
  ];
  const catItems = c => D.listino.filter(x => c.cats.includes(x.cat));
  const eurS = p => (p % 1 ? p.toFixed(2).replace(".", ",") : p) + " €";
  /* testo di ricerca "tipico" per un voce del listino (usato dai pulsanti del catalogo) */
  function queryFor(x) {
    if (x.gruppo === "laser") return `Epilazione laser ${x.sesso} ${x.n}`;
    if (x.gruppo === "cera") return `Ceretta ${x.n}`;
    if (x.gruppo === "dermo" && !/^Tricopig/.test(x.n)) return `Dermopigmentazione ${x.n.replace(/\(.*\)/, "")}`.trim();
    if (x.gruppo === "medicina") return x.n;
    return x.n.replace(/\(.*\)/, "").trim();
  }
  function matchSede(text) { const t = norm(text); return D.sedi.find(s => t.includes(s.id)) || null; }
  function parseGiorno(text) {
    const t = norm(text), ds = days();
    const m = String(text).match(/(\d{4})-(\d{2})-(\d{2})/); if (m && ds.includes(m[0])) return m[0];
    if (/\boggi\b/.test(t)) return ds.includes(todayId()) ? todayId() : null;
    const addDays = n => { const d = new Date(NOW()); d.setDate(d.getDate() + n); return iso(d); };
    if (/dopodomani/.test(t)) { const x = addDays(2); return ds.includes(x) ? x : null; }
    if (/domani/.test(t)) { const x = addDays(1); return ds.includes(x) ? x : null; }
    for (let i = 0; i < 7; i++) { const g = norm(GIORNI[i]).replace("i", "i"); if (new RegExp("\\b" + g.slice(0, -1)).test(t)) { const x = ds.find(id => dayDate(id).getDay() === i && id !== todayId()) || ds.find(id => dayDate(id).getDay() === i); if (x) return x; } }
    const dm = t.match(/\b(\d{1,2})\s*(dicembre|gennaio|febbraio|novembre)?\b/);
    if (dm && (dm[2] || /\bil \d/.test(t))) { const x = ds.find(id => dayDate(id).getDate() === +dm[1]); if (x) return x; }
    return null;
  }

  /* STRUMENTI per l'agente AI (ElevenLabs client tools) – leggono e scrivono la stessa agenda */
  function toolCerca(p) {
    const sede = sedeOf(String(p.sede || "").toLowerCase()); if (!sede) return { ok: false, errore: "sede sconosciuta", sedi: D.sedi.map(s => s.id) };
    const sv = matchServizio(p.trattamento, { bookable: true }).item || servOf("s" + (D.listino.length - 1));
    const wanted = p.giorno ? parseGiorno(p.giorno) : null;
    const giorni = (wanted && dayKind(sede.id, wanted) ? [wanted, ...days(sede.id).filter(d => d !== wanted)] : days(sede.id)).map(d => ({ data: d, giorno: dayLabel(d), orari: availableSlots(sede.id, d, sv.dur).slice(0, 4).map(hhmm) })).filter(g => g.orari.length).slice(0, 3);
    S.log.push({ ts: NOW(), tool: "cerca", p, sede: sede.id, servizio: sv.n }); emit({ type: "tool" });
    return { ok: true, sede: sede.nome, indirizzo: sede.indirizzoOk ? sede.indirizzo : "lo conferma lo staff nel messaggio di conferma", trattamento: sv.n,
      prezzo_listino: sv.p != null ? sv.p + " €" : "lo conferma lo staff", durata: sv.durOk ? sv.dur + " minuti" : "la conferma lo staff",
      giorno_richiesto_disponibile: wanted ? (giorni[0] && giorni[0].data === wanted) : null, giorni_della_sede: giorniLabel(sede.id), agenda_di_prova: !sede.giorni.verificati.length, nota: sede.giorni.verificati.length ? "giorni verificati: solo quelli indicati in giorni_della_sede" : "ATTENZIONE: i giorni reali di questa sede sono da indicare; gli orari in disponibilita sono di una agenda di prova ESEMPIO. Dillo alla cliente prima di proporli.", disponibilita: giorni };
  }
  async function toolBlocca(p, canale) {
    const sede = sedeOf(String(p.sede || "").toLowerCase()); const sv = matchServizio(p.trattamento, { bookable: true }).item || servOf("s" + (D.listino.length - 1));
    const day = parseGiorno(p.giorno) || p.giorno; const start = toMin(p.ora);
    if (!sede || !days(sede && sede.id).includes(day) || start == null) return { ok: false, errore: "dati non validi: usa data e ora restituite da bc_cerca_disponibilita" };
    const r = await book({ sede: sede.id, day, start, dur: sv.dur, servizio: sv.id, cliente: (p.nome || "Cliente") + "", tel: p.telefono || "", canale: canale || "telefono" });
    S.log.push({ ts: NOW(), tool: "blocca", p, ok: r.ok }); emit({ type: "tool" });
    if (r.ok) return { ok: true, codice: r.booking.id.toUpperCase(), sede: sede.nome, giorno: dayLabel(day), ora: hhmm(start), cabina: r.booking.cabina, nota: "slot bloccato nell'agenda condivisa; conferma e promemoria partono su WhatsApp" };
    return { ok: false, motivo: "orario appena preso da un altro canale", alternative: r.alternatives.map(hhmm), giorno: dayLabel(day) };
  }

  const api = { S, move, dayKind, giorniLabel, giorniNomi, svcName, on, emit, load, save, reset, days, todayId, nowMin, dayLabel, dayDate, hhmm, toMin, cap, conflicts, findFree, availableSlots, book, setStato,
    sedeOf, servOf, overlap, notify, addLead, leadCalled, conv, addConv, addMsg, takeover, matchServizio, CATMAP, catItems, queryFor, matchSede, parseGiorno, toolCerca, toolBlocca, fuStato, followupsFor, norm,
    setNow(fn) { NOW = fn; }, now: () => NOW() };
  G.Engine = api;
})(typeof window !== "undefined" ? window : globalThis);
