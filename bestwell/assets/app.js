(function () {
  const KEY = "bolla-bestwell-demo-v2";
  const drawer = document.getElementById("drawer");
  const toastEl = document.getElementById("toast");
  const views = ["home", "assist", "agenda", "inbox", "reminders", "followup", "callback", "reactivate"];

  const treatments = [
    { id: "body", name: "Body Mapping / Lipo Advance", siteHint: "Prima visita di valutazione" },
    { id: "skin", name: "Check-up cutaneo", siteHint: "Valutazione dermatologica" },
    { id: "trap", name: "Visita T.R.A.P.", siteHint: "Percorso venoso, solo su indicazione medica" },
    { id: "leefen", name: "Consulenza LEEFEN", siteHint: "Colloquio preliminare" },
    { id: "hair", name: "Analisi del cuoio capelluto", siteHint: "Percorso Rigenhair" },
    { id: "leef", name: "Protocollo LEEF", siteHint: "Anamnesi e calendario di controllo" },
    { id: "tattoo", name: "Valutazione rimozione tatuaggi", siteHint: "Sedute successive da pianificare" },
    { id: "gyn", name: "Colloquio di rigenerazione ginecologica", siteHint: "Domande cliniche al team" },
  ];

  const sites = {
    cagliari: { name: "Cagliari", address: "Via Nuoro 10, 09125 Cagliari" },
    sassari: { name: "Sassari", address: "Via Porcellana 9, 07100 Sassari" },
  };

  const seed = () => ({
    chat: [{ who: "in", text: "Buonasera, sono la reception di Clinica Bestwell. Come posso aiutarla?" }],
    inbox: [
      { id: "th1", channel: "Sito", name: "Richiesta serale", site: "cagliari", topic: "Check-up cutaneo", status: "assistant", messages: ["Vorrei un appuntamento la settimana prossima."] },
      { id: "th2", channel: "WhatsApp", name: "Messaggio fuori orario", site: "sassari", topic: "Orari", status: "assistant", messages: ["Siete aperti sabato?"] },
      { id: "th3", channel: "Instagram", name: "Messaggio Instagram", site: "cagliari", topic: "Indicazione medica", status: "handoff", messages: ["Posso fare il trattamento se prendo questo farmaco?"] },
    ],
    slots: {
      cagliari: [
        { id: "c1", when: "Lunedì 09:30", treatment: "Check-up cutaneo", taken: false },
        { id: "c2", when: "Lunedì 11:00", treatment: "Body Mapping", taken: true, who: "Esempio A." },
        { id: "c3", when: "Martedì 10:00", treatment: "Analisi cuoio capelluto", taken: false },
        { id: "c4", when: "Mercoledì 16:00", treatment: "Consulenza LEEFEN", taken: false },
      ],
      sassari: [
        { id: "s1", when: "Lunedì 10:00", treatment: "Check-up cutaneo", taken: false },
        { id: "s2", when: "Martedì 15:30", treatment: "Visita T.R.A.P.", taken: true, who: "Esempio B." },
        { id: "s3", when: "Giovedì 09:30", treatment: "Protocollo LEEF", taken: false },
      ],
    },
    bookings: [],
    reminders: [
      { id: "r1", who: "Esempio A.", site: "cagliari", when: "Lunedì 11:00", kind: "Conferma", sent: true },
      { id: "r2", who: "Esempio B.", site: "sassari", when: "Martedì 15:30", kind: "Giorno prima", sent: false },
      { id: "r3", who: "Esempio C.", site: "cagliari", when: "Oggi 17:00", kind: "Stesso giorno", sent: false },
    ],
    followups: [
      { id: "f1", who: "Esempio D.", protocol: "Lipo Advance", phase: "Controllo di recupero", due: "Tra 10 giorni", done: false },
      { id: "f2", who: "Esempio E.", protocol: "Rigenhair", phase: "Mantenimento", due: "Tra 3 settimane", done: false },
      { id: "f3", who: "Esempio F.", protocol: "LEEF", phase: "Follow-up calendario", due: "Tra 1 mese", done: false },
    ],
    leads: [
      { id: "l1", name: "Modulo sito · check-up", channel: "Sito", wait: 4, status: "open" },
      { id: "l2", name: "Campagna · Body Mapping", channel: "Landing", wait: 11, status: "open" },
      { id: "l3", name: "WhatsApp · orari Sassari", channel: "WhatsApp", wait: 2, status: "open" },
    ],
    dormant: [
      { id: "d1", who: "Esempio G.", last: "Controllo non fissato", messages: 0, stop: false },
      { id: "d2", who: "Esempio H.", last: "Seduta tatuaggio da fissare di nuovo", messages: 1, stop: false },
      { id: "d3", who: "Esempio I.", last: "Ha scritto STOP", messages: 1, stop: true },
    ],
    notifications: [{ id: "n1", text: "Richiesta passata al team medico", read: false, at: "21:12" }],
    selectedThread: "th1",
    bookSite: "cagliari",
    bookTreatment: "skin",
    lastChat: null,
  });

  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.inbox && parsed.slots && parsed.leads) return parsed;
      }
    } catch (e) {}
    return seed();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function track(name) {
    if (typeof window.bsTrack === "function") window.bsTrack("/" + name, name);
  }
  function toast(text) {
    toastEl.hidden = false;
    toastEl.textContent = text;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { toastEl.hidden = true; }, 2400);
  }
  function notify(text) {
    state.notifications.unshift({ id: "n" + Date.now(), text, read: false, at: nowLabel() });
    save();
    paintBadge();
  }
  function nowLabel() {
    return new Date().toLocaleString("it-IT", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  }
  function paintBadge() {
    const n = state.notifications.filter((item) => !item.read).length;
    document.getElementById("noteCount").textContent = n ? String(n) : "";
  }
  function esc(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  function countLabel(n, one, many) {
    return n === 1 ? one : many;
  }
  function route() {
    const hash = (location.hash || "#home").slice(1);
    if (hash === "morning") return "home";
    return views.includes(hash) ? hash : "home";
  }
  function go(view) { location.hash = view; }

  function render() {
    const view = route();
    document.querySelectorAll(".tabs a").forEach((a) => a.classList.toggle("on", a.dataset.view === view));
    document.querySelectorAll(".view").forEach((node) => node.classList.remove("on"));
    ({
      home: renderHome, assist: renderAssist, agenda: renderAgenda, inbox: renderInbox,
      reminders: renderReminders, followup: renderFollowup, callback: renderCallback,
      reactivate: renderReactivate,
    })[view]();
    paintBadge();
    window.scrollTo(0, 0);
    document.documentElement.scrollLeft = 0;
    document.body.scrollLeft = 0;
  }

  function renderHome() {
    const el = document.getElementById("home");
    const openLeads = state.leads.filter((l) => l.status === "open");
    const free = [...state.slots.cagliari, ...state.slots.sassari].filter((s) => !s.taken).length;
    const handoffs = state.inbox.filter((t) => t.status === "handoff").length;
    const followOpen = state.followups.filter((f) => !f.done);
    el.innerHTML = `
      <section class="hero">
        <img src="assets/img/hero.webp" alt="">
        <div class="in">
          <div class="kicker">Demo personalizzata · dati di esempio</div>
          <h1>Chi scrive la sera trova risposta. La mattina l'agenda è già in ordine.</h1>
          <p>Cagliari e Sassari restano allineate: la reception prende la richiesta, propone uno slot libero e passa al team solo ciò che è clinico.</p>
          <div class="row">
            <button class="btn warm" data-go="assist">Apri assistente</button>
            <button class="btn ghost" data-go="agenda">Apri agenda</button>
          </div>
        </div>
      </section>
      <div class="grid g4">
        <div class="card kpi"><b>${openLeads.length}</b><span>${countLabel(openLeads.length, "Lead da richiamare", "Lead da richiamare")}</span></div>
        <div class="card kpi"><b>${free}</b><span>${countLabel(free, "Slot libero di esempio", "Slot liberi di esempio")}</span></div>
        <div class="card kpi"><b>${handoffs}</b><span>${countLabel(handoffs, "Passaggio al team", "Passaggi al team")}</span></div>
        <div class="card kpi"><b>${followOpen.length}</b><span>${countLabel(followOpen.length, "Follow-up aperto", "Follow-up aperti")}</span></div>
      </div>
      <div class="sites" style="margin-top:12px">
        <article class="card"><img src="assets/img/consult.webp" alt=""><h3>Cagliari</h3><p class="muted">${sites.cagliari.address}</p><p class="small">Lunedì–venerdì 9:00–18:00</p><p class="caption">Immagine illustrativa</p></article>
        <article class="card"><img src="assets/img/sassari.webp" alt=""><h3>Sassari</h3><p class="muted">${sites.sassari.address}</p><p class="small">Ricevimento su appuntamento</p><p class="caption">Immagine illustrativa</p></article>
      </div>
      <div class="card" style="margin-top:12px"><h2>Stamattina</h2>
        <p class="muted">Cosa resta aperto per la direzione: richiami, promemoria e controlli.</p>
        ${openLeads.map((l) => `<p class="small">Da richiamare: ${esc(l.name)}</p>`).join("")}
        ${state.reminders.filter((r) => !r.sent).map((r) => `<p class="small">Promemoria da inviare: ${esc(r.who)}</p>`).join("")}
        ${followOpen.map((f) => `<p class="small">Follow-up: ${esc(f.who)} · ${esc(f.phase)}</p>`).join("")}
        <p class="small muted">Dati di esempio. Le immagini sono illustrative. Nessun messaggio reale viene inviato.</p>
      </div>`;
    el.classList.add("on");
  }

  function renderAssist() {
    const el = document.getElementById("assist");
    el.innerHTML = `<div class="grid g2">
      <div class="phone">
        <div class="phone-head"><b>Clinica Bestwell</b><span>21:40 · chat</span></div>
        <div class="chat" id="chat">${state.chat.map((m) => `<div class="msg ${m.who}">${esc(m.text)}</div>`).join("")}</div>
        <div class="chips" id="chips">
          <button class="btn ghost" data-prompt="orari">Quali sono gli orari?</button>
          <button class="btn ghost" data-prompt="checkup">Vorrei un check-up cutaneo</button>
          <button class="btn ghost" data-prompt="clinica">Posso farlo se prendo questo farmaco?</button>
          <button class="btn ghost" data-prompt="prenota">Vorrei prenotare una visita</button>
        </div>
        <form class="composer" id="chat-form"><input id="chat-input" maxlength="240" placeholder="Scriva un messaggio" autocomplete="off"><button class="btn warm" type="submit">Invia</button></form>
      </div>
      <div class="card"><h2>Scheda della richiesta</h2>
        <p class="muted">Si aggiorna mentre la reception risponde.</p>
        <div class="live-step"><span class="small muted">Messaggio</span><b>${state.lastChat ? esc(state.lastChat.question) : "In attesa del primo messaggio"}</b></div>
        <div class="live-step"><span class="small muted">Risposta della reception</span><p>${state.lastChat ? esc(state.lastChat.reply) : "La risposta compare qui"}</p></div>
        <div class="live-step"><span class="small muted">Esito</span><b>${state.lastChat ? esc(state.lastChat.outcome) : "Nessuna richiesta ancora"}</b></div>
      </div></div>`;
    el.classList.add("on");
    const chat = document.getElementById("chat");
    if (chat) chat.scrollTop = chat.scrollHeight;
  }

  function replyFor(text) {
    const lower = text.toLowerCase();
    if (/farmac|dolor|diagnos|posso far|controindic|sintom/.test(lower)) {
      return { text: "Su questo la metto subito in contatto con il team medico. Loro possono risponderle in modo preciso.", handoff: true, topic: "Indicazione medica" };
    }
    if (/orari|sabato|domenica|sede|cagliari|sassari|dove/.test(lower)) {
      return { text: "A Cagliari siamo in Via Nuoro 10, dal lunedì al venerdì dalle 9 alle 18. A Sassari la sede è in Via Porcellana 9. Se scrive ora, prendo io la richiesta.", handoff: false, topic: "Orari e sedi" };
    }
    if (/prezz|cost|quanto/.test(lower)) {
      return { text: "L'importo lo conferma la clinica durante la consulenza. Posso fissarle una prima visita.", handoff: false, topic: "Consulenza" };
    }
    if (/prenot|appuntament|slot|visita/.test(lower)) {
      return { text: "Certo. Preferisce Cagliari o Sassari? Le propongo lunedì alle 9:30 a Cagliari, oppure martedì alle 10:00. Mi dica quale orario le va bene.", handoff: false, topic: "Prenotazione" };
    }
    const hit = treatments.find((tr) => lower.includes(tr.name.toLowerCase().split(" ")[0]) || lower.includes(tr.id));
    if (hit || /check|lipo|tatuagg|capell|leef|trap|ginec/.test(lower)) {
      const name = hit ? hit.name : "il percorso richiesto";
      return { text: "Per " + name + " posso fissarle una prima valutazione. In visita il medico le spiega il percorso.", handoff: false, topic: name };
    }
    return { text: "Ho preso nota. Mi dica se preferisce Cagliari o Sassari, così le propongo un orario.", handoff: false, topic: "Richiesta generica" };
  }

  function answer(text) {
    const reply = replyFor(text);
    state.chat.push({ who: "out", text });
    state.chat.push({ who: "in", text: reply.text });
    state.lastChat = { question: text, reply: reply.text, outcome: reply.handoff ? "Passata al team medico" : "Resta in reception · " + reply.topic };
    state.inbox.unshift({
      id: "th-" + Date.now(),
      channel: "Chat",
      name: "Nuova conversazione",
      site: "cagliari",
      topic: reply.topic,
      status: reply.handoff ? "handoff" : "assistant",
      messages: [text, reply.text],
    });
    if (reply.handoff) notify("Richiesta passata al team medico");
    else notify("Nuova richiesta in inbox");
    save();
    track(reply.handoff ? "handoff" : "assist-reply");
    render();
  }

  function renderAgenda() {
    const el = document.getElementById("agenda");
    el.innerHTML = `<div class="card"><h2>Agenda unica Cagliari + Sassari</h2>
      <p class="muted">Uno slot occupato non si può prendere due volte. Se è già preso, proponiamo un altro orario libero.</p>
      <div class="row">
        <label>Sede <select id="book-site"><option value="cagliari" ${state.bookSite === "cagliari" ? "selected" : ""}>Cagliari</option><option value="sassari" ${state.bookSite === "sassari" ? "selected" : ""}>Sassari</option></select></label>
        <label>Percorso <select id="book-treatment">${treatments.map((tr) => `<option value="${tr.id}" ${state.bookTreatment === tr.id ? "selected" : ""}>${tr.name}</option>`).join("")}</select></label>
      </div>
      <div class="cal" style="margin-top:12px">
        ${["cagliari", "sassari"].map((site) => `<div class="site"><h3>${sites[site].name}</h3><p class="small muted">${sites[site].address}</p>
          ${state.slots[site].map((slot) => `<button class="slot ${slot.taken ? "taken" : "free"}" data-slot="${slot.id}" data-site="${site}">${slot.when} · ${slot.taken ? "Occupato · " + slot.who : "Libero · " + slot.treatment}</button>`).join("")}
        </div>`).join("")}
      </div>
      <div style="margin-top:12px">${state.bookings.map((b) => `<div class="lead"><b>${b.when}</b><div class="small">${sites[b.site].name} · ${b.treatment}</div></div>`).join("") || `<p class="muted">Scelga uno slot libero per fissare la prima visita.</p>`}</div>
    </div>`;
    el.classList.add("on");
  }

  function bookSlot(site, id) {
    const slot = state.slots[site].find((s) => s.id === id);
    if (!slot) return;
    if (slot.taken) {
      const alt = state.slots[site].find((s) => !s.taken) || [...state.slots.cagliari, ...state.slots.sassari].find((s) => !s.taken);
      toast(alt ? "Slot occupato. Alternativa: " + alt.when : "Nessuno slot libero di esempio");
      track("slot-conflict");
      return;
    }
    const treatment = treatments.find((tr) => tr.id === state.bookTreatment);
    slot.taken = true;
    slot.who = "Confermato";
    slot.treatment = treatment ? treatment.name : slot.treatment;
    state.bookings.unshift({ site, when: slot.when, treatment: slot.treatment });
    state.reminders.unshift({ id: "r-" + Date.now(), who: "Prima visita", site, when: slot.when, kind: "Conferma", sent: true });
    notify("Visita fissata a " + sites[site].name);
    save();
    track("booking");
    toast("Slot bloccato in agenda");
    render();
  }

  function renderInbox() {
    const el = document.getElementById("inbox");
    const current = state.inbox.find((th) => th.id === state.selectedThread) || state.inbox[0];
    el.innerHTML = `<div class="grid g2">
      <div class="card"><h2>Inbox unica</h2><p class="muted">Sito, WhatsApp, Instagram e chat, Cagliari e Sassari.</p>
        ${state.inbox.map((th) => `<button class="thread ${current && th.id === current.id ? "on" : ""}" data-thread="${th.id}"><b>${th.name}</b><div class="small">${th.channel} · ${sites[th.site].name} · ${th.topic}</div><span class="pill ${th.status === "handoff" ? "warn" : th.status === "human" ? "ok" : ""}">${labelStatus(th.status)}</span></button>`).join("")}
      </div>
      <div class="card">${current ? `<h2>${current.name}</h2><p class="muted">${current.channel} · ${sites[current.site].name}</p>
        ${current.messages.map((m) => `<p>${m}</p>`).join("")}
        <div class="row">
          <button class="btn" data-take="${current.id}">Prendo io</button>
          <button class="btn ghost" data-release="${current.id}">Restituisci all'assistente</button>
        </div>
        <p class="small muted">Quando una persona prende la conversazione, le risposte automatiche si fermano.</p>` : ""}
        <img class="shot" src="assets/img/room.webp" alt="" style="margin-top:12px">
      </div></div>`;
    el.classList.add("on");
  }

  function labelStatus(status) {
    return { assistant: "Assistente", handoff: "Al team", human: "In carico" }[status] || status;
  }

  function renderReminders() {
    const el = document.getElementById("reminders");
    el.innerHTML = `<div class="card"><h2>Promemoria</h2>
      <p class="muted">Conferma, giorno prima, stesso giorno e messaggio successivo.</p>
      ${state.reminders.map((r) => `<article class="lead"><b>${r.who}</b><div class="small">${sites[r.site].name} · ${r.when} · ${r.kind}</div>
        <span class="pill ${r.sent ? "ok" : "warn"}">${r.sent ? "Inviato" : "Da inviare"}</span>
        ${r.sent ? "" : `<button class="btn" data-remind="${r.id}">Invia promemoria</button>`}</article>`).join("")}
    </div>`;
    el.classList.add("on");
  }

  function renderFollowup() {
    const el = document.getElementById("followup");
    el.innerHTML = `<div class="card"><h2>Follow-up dei percorsi</h2>
      <p class="muted">Controlli e mantenimenti di esempio. Nessun esito clinico viene mostrato.</p>
      ${state.followups.map((f) => `<article class="lead"><b>${f.who}</b><div class="small">${f.protocol} · ${f.phase} · ${f.due}</div>
        <span class="pill ${f.done ? "ok" : ""}">${f.done ? "Controllo fissato" : "Aperto"}</span>
        ${f.done ? "" : `<button class="btn" data-follow="${f.id}">Fissa controllo</button>`}</article>`).join("")}
    </div>`;
    el.classList.add("on");
  }

  function renderCallback() {
    const el = document.getElementById("callback");
    el.innerHTML = `<div class="card"><h2>Richiamata lead</h2>
      <p class="muted">Coda di esempio per moduli e campagne. Il timer mostra da quanto aspetta la richiesta.</p>
      ${state.leads.map((l) => `<article class="lead"><b>${l.name}</b><div class="small">${l.channel} · attesa ${l.wait} min</div>
        <span class="pill ${l.status === "open" ? "warn" : "ok"}">${l.status === "open" ? "Da richiamare" : "Contattato"}</span>
        ${l.status === "open" ? `<button class="btn" data-call="${l.id}">Segna richiamato</button>` : ""}</article>`).join("")}
    </div>`;
    el.classList.add("on");
  }

  function renderReactivate() {
    const el = document.getElementById("reactivate");
    const hour = new Date().getHours();
    const inWindow = hour >= 9 && hour < 20;
    el.innerHTML = `<div class="card"><h2>Riattivazione</h2>
      <p class="muted">Al massimo 2 messaggi, solo tra le 9 e le 20, STOP rispettato. Ora locale: ${hour}:00 · ${inWindow ? "finestra aperta" : "fuori finestra"}.</p>
      ${state.dormant.map((d) => `<article class="lead"><b>${d.who}</b><div class="small">${d.last} · messaggi ${d.messages}/2</div>
        ${d.stop ? `<span class="pill bad">STOP</span>` : `<button class="btn" data-nudge="${d.id}">Invia messaggio</button>`}</article>`).join("")}
    </div>`;
    el.classList.add("on");
  }

  document.body.addEventListener("click", (event) => {
    const goBtn = event.target.closest("[data-go]");
    if (goBtn) { go(goBtn.dataset.go); track(goBtn.dataset.go); }
    const promptBtn = event.target.closest("[data-prompt]");
    if (promptBtn) {
      const map = { orari: "Quali sono gli orari?", checkup: "Vorrei un check-up cutaneo", clinica: "Posso farlo se prendo questo farmaco?", prenota: "Vorrei prenotare una visita" };
      answer(map[promptBtn.dataset.prompt]);
    }
    const slotBtn = event.target.closest("[data-slot]");
    if (slotBtn) bookSlot(slotBtn.dataset.site, slotBtn.dataset.slot);
    const threadBtn = event.target.closest("[data-thread]");
    if (threadBtn) { state.selectedThread = threadBtn.dataset.thread; save(); track("inbox-open"); render(); }
    const take = event.target.closest("[data-take]");
    if (take) {
      const th = state.inbox.find((item) => item.id === take.dataset.take);
      if (th) { th.status = "human"; notify("Conversazione presa dal team"); save(); track("handoff-take"); render(); }
    }
    const release = event.target.closest("[data-release]");
    if (release) {
      const th = state.inbox.find((item) => item.id === release.dataset.release);
      if (th) { th.status = "assistant"; save(); track("handoff-release"); render(); }
    }
    const remind = event.target.closest("[data-remind]");
    if (remind) {
      const row = state.reminders.find((item) => item.id === remind.dataset.remind);
      if (row) { row.sent = true; save(); track("reminder-send"); toast("Promemoria inviato"); render(); }
    }
    const follow = event.target.closest("[data-follow]");
    if (follow) {
      const row = state.followups.find((item) => item.id === follow.dataset.follow);
      if (row) { row.done = true; save(); track("followup-book"); toast("Controllo fissato"); render(); }
    }
    const call = event.target.closest("[data-call]");
    if (call) {
      const row = state.leads.find((item) => item.id === call.dataset.call);
      if (row) { row.status = "done"; save(); track("lead-callback"); toast("Lead segnato come richiamato"); render(); }
    }
    const nudge = event.target.closest("[data-nudge]");
    if (nudge) {
      const row = state.dormant.find((item) => item.id === nudge.dataset.nudge);
      const hour = new Date().getHours();
      if (!row) return;
      if (row.stop) { toast("STOP rispettato"); return; }
      if (hour < 9 || hour >= 20) { toast("Fuori dalla finestra 9–20"); track("reactivate-blocked"); return; }
      if (row.messages >= 2) { toast("Limite di 2 messaggi"); return; }
      row.messages += 1;
      save();
      track("reactivate-send");
      toast("Messaggio di riattivazione inviato");
      render();
    }
    if (event.target.id === "noteBtn") {
      drawer.hidden = !drawer.hidden;
      drawer.innerHTML = `<div class="row" style="justify-content:space-between"><b>Avvisi</b><button class="btn ghost" id="closeDrawer">Chiudi</button></div>` +
        state.notifications.map((n) => `<p><b>${n.text}</b><br><span class="small muted">${n.at}</span></p>`).join("");
      state.notifications.forEach((n) => { n.read = true; });
      save();
      paintBadge();
      track("notifications");
    }
    if (event.target.id === "closeDrawer") drawer.hidden = true;
    const tab = event.target.closest(".tabs a");
    if (tab) track(tab.dataset.view);
  });

  document.body.addEventListener("change", (event) => {
    if (event.target.id === "book-site") { state.bookSite = event.target.value; save(); }
    if (event.target.id === "book-treatment") { state.bookTreatment = event.target.value; save(); }
  });

  document.body.addEventListener("submit", (event) => {
    if (event.target.id !== "chat-form") return;
    event.preventDefault();
    const input = document.getElementById("chat-input");
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    answer(text);
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    state = seed();
    save();
    render();
    toast("Demo ripristinata");
    track("reset");
  });

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("hashchange", render);
  render();
})();
