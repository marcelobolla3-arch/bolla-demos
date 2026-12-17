/* Prova reale (simulazione): Email (firme YouSign simulate) + WhatsApp + SMS dopo una prenotazione o una vendita.
   La pagina invia i dati al proxy Vercel /api/bc-demo-notify, che inoltra alla routine di Bolla Studio. Nessun segreto nel browser. */
(function (G) {
  const ENDPOINT = "https://bc-demo-notify.vercel.app/api/bc-demo-notify";
  const KEY = "bc_demo_dest";
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { return {}; } };
  const write = d => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const okEmail = e => /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(e || "");
  const okPhone = p => String(p || "").replace(/[^\d]/g, "").length >= 9;
  let touched = false;
  let status = { cls: "gray", t: "Inserisci email e cellulare: dopo la prenotazione ti arrivano Email, WhatsApp e SMS (simulazione)." };
  const T = (...a) => { try { G.bsEv && G.bsEv(...a); } catch (e) {} };

  function ready() { const d = read(); return okEmail(d.email) || okPhone(d.phone); }
  function idleStatus() {
    const d = read();
    if (okEmail(d.email) || okPhone(d.phone)) status = { cls: "ok", t: "✓ Invio automatico attivato: controlla Email (firme YouSign simulate), WhatsApp e SMS" };
    else status = { cls: "gray", t: "Inserisci email e cellulare: dopo la prenotazione ti arrivano Email, WhatsApp e SMS (simulazione)." };
  }
  function paint() { document.querySelectorAll(".bcn-status").forEach(el => { el.className = "pill bcn-status " + status.cls; el.textContent = status.t; }); }
  function setStatus(cls, t) { touched = true; status = { cls, t }; paint(); }

  function box() {
    const d = read();
    return '<div class="card bcn-box"><div class="bcn-head"><h3>📬 Dati per la prova reale (simulazione)</h3><span class="pill ex">simulazione</span></div>' +
      '<p class="small muted" style="margin:4px 0 10px">Scrivi qui la tua email e il tuo cellulare <b>prima</b> di provare (li scrivi una volta sola, restano salvati su questo dispositivo). Quando chiudi una prenotazione con Giulia o confermi una vendita nel modulo 02, ti arrivano davvero: <b>Email</b> con i documenti e le firme YouSign simulate, <b>WhatsApp</b> con il riepilogo di acquisto e appuntamento, <b>SMS</b> di conferma. Tutti i messaggi sono marcati come demo.</p>' +
      '<div class="bcn-row"><label class="ckf"><span>Email</span><input type="email" class="bcn-email" placeholder="nome@esempio.it" value="' + esc(d.email || "") + '" autocomplete="email"></label>' +
      '<label class="ckf"><span>Cellulare (WhatsApp / SMS)</span><input type="tel" class="bcn-phone" placeholder="+39 3xx xxx xxxx" value="' + esc(d.phone || "") + '" autocomplete="tel"></label>' +
      '<button class="bcn-save">Salva</button></div>' +
      '<div style="margin-top:8px"><span class="pill bcn-status ' + status.cls + '">' + esc(status.t) + '</span></div></div>';
  }
  function bind() {
    if (!touched) idleStatus();
    document.querySelectorAll(".bcn-box").forEach(b => {
      const s = b.querySelector(".bcn-save"); if (!s || s.dataset.b) return; s.dataset.b = 1;
      const save = () => {
        const email = b.querySelector(".bcn-email").value.trim(), phone = b.querySelector(".bcn-phone").value.trim();
        if (email && !okEmail(email)) { setStatus("red", "Email non valida"); return; }
        if (phone && !okPhone(phone)) { setStatus("red", "Cellulare non valido (es. +39 333 123 4567)"); return; }
        write({ email, phone }); T("prova-reale", "dati-salvati");
        document.querySelectorAll(".bcn-email").forEach(i => i.value = email); document.querySelectorAll(".bcn-phone").forEach(i => i.value = phone);
        touched = false; idleStatus(); paint();
      };
      s.onclick = save;
      b.querySelectorAll("input").forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter") save(); }));
    });
    paint();
  }

  async function post(data, opts) {
    opts = opts || {};
    const d = read();
    if (!ready()) { setStatus("tbc", "Prenotazione fatta, ma non hai inserito email/cellulare nel box «Dati per la prova reale»: nessun invio."); return { ok: false, error: "no_dest" }; }
    const body = Object.assign({}, data, { email: okEmail(d.email) ? d.email : "", phone: okPhone(d.phone) ? d.phone : "" });
    if (!Array.isArray(body.bookings)) body.bookings = [pick(data)];   /* assistente-commerciale e invii singoli: bookings con un solo elemento */
    setStatus("tbc", "⏳ Invio in corso di Email, WhatsApp e SMS (simulazione)…");
    try {
      const r = await fetch(ENDPOINT, Object.assign({ method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }, opts.keepalive ? { keepalive: true } : {}));
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.ok) {
        const f = j.forwarded || {}; const ch = [f.email ? "Email (firme YouSign simulate)" : "", f.whatsapp ? "WhatsApp" : "", f.sms ? "SMS" : ""].filter(Boolean).join(", ");
        setStatus("ok", "✓ Invio automatico partito: controlla " + ch + (j.skipped && j.skipped.length ? " · " + (j.skipped.includes("email") ? "email" : "cellulare") + " non ancora abilitato per la demo" : ""));
        T("prova-reale", "invio-ok", data.kind); return j;
      }
      const msg = j.error === "recipient_not_allowlisted" ? "Questi recapiti non sono ancora abilitati per la demo: chiedi a Marcelo di attivarli." : j.error === "rate_limited" ? "Troppi invii ravvicinati: riprova tra qualche minuto." : j.error === "not_configured" ? "Invio automatico in attivazione: riprova tra poco." : "Invio non riuscito (" + (j.error || r.status) + ").";
      setStatus("red", "⛔ " + msg); T("prova-reale", "invio-ko", j.error || String(r.status)); return j;
    } catch (e) { setStatus("red", "⛔ Invio non riuscito: connessione assente."); return { ok: false }; }
  }

  /* Ogni prenotazione chiusa da Giulia (voce o chat ElevenLabs) passa da Engine.toolBlocca.
     Più trattamenti prenotati nella stessa chiamata vengono raggruppati: si aspetta BATCH_MS dall'ultima prenotazione
     e poi parte UN solo invio con tutti i trattamenti (evita due invii contemporanei che si sovrappongono su WhatsApp). */
  const BATCH_MS = 8000;
  const FIELDS = ["treatment", "sede", "date", "time", "price", "deposit", "balance", "sessions", "payment", "code", "cabina", "summary"];
  function pick(o) { const b = {}; FIELDS.forEach(k => { b[k] = o && o[k] != null ? String(o[k]) : ""; }); return b; }
  let pending = [];      /* prenotazioni in attesa: { data, booking } */
  let batchTimer = null;
  const uniq = arr => [...new Set(arr.filter(Boolean))];
  const joinUniq = (arr, sep) => uniq(arr).join(sep);

  function buildBatch(list) {
    const items = list.map(x => x.data);
    if (items.length === 1) { const one = Object.assign({}, items[0]); delete one._telefono; return Object.assign(one, { bookings: [pick(items[0])] }); }
    const bookings = items.map(pick);
    const canali = joinUniq(items.map(x => x.source), " + ");
    const nomi = joinUniq(items.map(x => x.name), " / ");
    const lines = bookings.map((b, i) => (i + 1) + ") " + b.treatment + " a " + b.sede + (b.cabina ? " (" + b.cabina + ")" : "") + ", " + b.date + " alle " + b.time +
      ". Prezzo: " + (b.price || "da confermare") + ". Codice: " + (b.code || "-") + ".");
    const extra = items.map(x => x._telefono).filter(Boolean);
    const summary = "Prenotazioni chiuse da Giulia (" + (canali.replace(/giulia-/g, "") || "telefono") + "): " + items.length + " trattamenti nella stessa chiamata.\n" +
      lines.join("\n") + "\nNome: " + (nomi || "") + (extra.length ? ", telefono indicato in chiamata: " + joinUniq(extra, " / ") : "") + ".";
    return {
      kind: "prenotazione", source: canali || "giulia-voce", name: nomi,
      treatment: items.map(x => x.treatment).filter(Boolean).join(" + "),
      sede: joinUniq(items.map(x => x.sede), " / "),
      date: joinUniq(items.map(x => x.date), " / "),
      time: items.map(x => x.time).filter(Boolean).join(" / "),
      price: items.map(x => x.price).filter(Boolean).join(" + "),
      code: items.map(x => x.code).filter(Boolean).join(", "),
      cabina: joinUniq(items.map(x => [x.sede, x.cabina].filter(Boolean).join(" ")), " / "),
      summary, bookings
    };
  }
  function flushBatch(keepalive) {
    if (batchTimer) { clearTimeout(batchTimer); batchTimer = null; }
    if (!pending.length) return null;
    const list = pending; pending = [];
    try {
      const payload = buildBatch(list);
      if (!ready()) { setStatus("tbc", "Prenotazione fatta, ma non hai inserito email/cellulare nel box «Dati per la prova reale»: nessun invio."); return null; }
      if (list.length > 1) setStatus("tbc", "⏳ " + list.length + " trattamenti prenotati: preparo un unico invio…");
      T("prova-reale", "batch-invio", String(list.length));
      return post(payload, { keepalive: !!keepalive });
    } catch (e) { return null; }
  }
  function queueBooking(data) {
    pending.push({ data });
    if (batchTimer) clearTimeout(batchTimer);
    batchTimer = setTimeout(() => { batchTimer = null; flushBatch(false); }, BATCH_MS);
    if (ready()) setStatus("tbc", "⏳ Prenotazione registrata: l'invio di Email, WhatsApp e SMS parte tra qualche secondo (un unico messaggio se prenoti più trattamenti)…");
  }
  /* Se la pagina si chiude, passa in background o finisce la chiamata, le prenotazioni in attesa partono subito (keepalive) */
  window.addEventListener("pagehide", () => flushBatch(true));
  window.addEventListener("beforeunload", () => flushBatch(true));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden") flushBatch(true); });
  /* Fine sessione voce: il widget ElevenLabs non espone un evento di fine chiamata, quindi osserviamo il suo shadow DOM
     (messaggio "Hai chiuso la chiamata" / "Giulia ha chiuso la chiamata" / pulsante "Nuova chiamata"). */
  const END_RE = /hai chiuso la chiamata|giulia ha chiuso la chiamata|nuova chiamata|si è verificato un errore/i;
  function watchWidget() {
    const w = document.querySelector("elevenlabs-convai"); if (!w || w.__bcnWatch) return;
    const root = w.shadowRoot; if (!root) return; w.__bcnWatch = 1;
    let ended = END_RE.test(root.textContent || "");
    new MutationObserver(() => {
      const now = END_RE.test(root.textContent || "");
      if (now && !ended && pending.length) setTimeout(() => flushBatch(false), 300);
      ended = now;
    }).observe(root, { childList: true, subtree: true, characterData: true });
  }
  setInterval(watchWidget, 1500);

  function hookEngine() {
    const E = G.Engine; if (!E || E.__bcn) return; E.__bcn = 1;
    const orig = E.toolBlocca;
    E.toolBlocca = async function (p, canale) {
      const r = await orig.apply(this, arguments);
      try {
        if (r && r.ok) {
          const m = E.matchServizio(p.trattamento || "", { bookable: true }); const it = m && m.item;
          const price = it && it.p ? it.p + " €" : "da confermare in consulenza";
          queueBooking({ kind: "prenotazione", source: canale === "chat" ? "giulia-chat" : "giulia-voce", name: p.nome || "", treatment: (it && it.n) || p.trattamento || "", sede: r.sede || p.sede || "",
            date: r.giorno || p.giorno || "", time: r.ora || p.ora || "", price, code: r.codice || "", cabina: r.cabina || "", _telefono: p.telefono || "",
            summary: "Prenotazione chiusa da Giulia (" + (canale || "telefono") + "): " + ((it && it.n) || p.trattamento || "") + " a " + (r.sede || "") + ", " + (r.giorno || "") + " alle " + (r.ora || "") + ". Nome: " + (p.nome || "") + ", telefono indicato in chiamata: " + (p.telefono || "") + ". Prezzo da listino: " + price + "." });
        }
      } catch (e) {}
      return r;
    };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", hookEngine); else hookEngine();
  hookEngine();

  /* Anteprima documenti legali (YouSign — simulazione) per il modulo 02 */
  function docs(f, sent) {
    const eur = n => "€" + Math.round(+n || 0).toLocaleString("it-IT");
    const st = sent ? '<span class="pill ok">inviato via email · firma richiesta</span>' : '<span class="pill gray">pronto</span>';
    const d = [
      ["📄", "Contratto di servizio", "Percorso «" + esc(f.tratt) + "»: " + esc(f.sedute) + " sedute, totale " + eur(f.totale) + ", acconto " + eur(f.acconto) + " (" + esc(f.pagamento) + "), saldo " + eur((+f.totale || 0) - (+f.acconto || 0)) + " · " + esc(f.saldo) + "."],
      ["🩺", "Consenso informato", "Trattamento: " + esc(f.tratt) + ". Informazioni su modalità, possibili effetti e controindicazioni, valutate in consulenza."],
      ["🔒", "Informativa privacy (GDPR)", "Trattamento dei dati personali e consenso ai promemoria su WhatsApp, SMS ed email."]
    ];
    return '<div class="card" style="margin-top:14px"><div class="bcn-head"><h3>✍️ Documenti e firme legali (YouSign — simulazione)</h3><span class="pill ex">simulazione</span></div>' +
      '<p class="small muted" style="margin:4px 0 10px">Sono gli stessi documenti che arrivano nell\'email di prova: oggi a Cagliari i contratti si caricano a mano su YouSign; qui l\'agente li prepara dalla scheda della vendita e li manda a firmare. Nessuna firma ha valore legale.</p>' +
      '<div class="grid g3">' + d.map(x => '<div class="sede-card"><div style="font-size:22px">' + x[0] + '</div><h4>' + x[1] + '</h4><p class="small muted" style="margin:4px 0 8px">' + x[2] + '</p>' + st + '<div class="tiny muted" style="margin-top:6px">Firma: ' + esc(f.cliente) + ' · OTP via SMS (simulato)</div></div>').join("") + '</div></div>';
  }

  G.BCNotify = { box, bind, post, docs, ready, ENDPOINT, flushBatch, _pending: () => pending.length, _buildBatch: buildBatch };
})(window);
