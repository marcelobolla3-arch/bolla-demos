/* Centro di controllo Beauty Clinic – demo locale BOLLA STUDIO */
(function () {
  const E = Engine, D = DEMO, $ = s => document.querySelector(s);
  const T = (...a) => { try { window.bsEv && window.bsEv(...a); } catch (e) {} }; /* contatori d'uso: mai testo digitato */
  const micCat = e => { const m = String(e && (e.message || e.name || e) || ""); return /not-allowed|denied|permission|notallowed/i.test(m) ? "negato" : /audio-capture|notfound|no.?mic/i.test(m) ? "assente" : /no-speech/i.test(m) ? "nessun-audio" : /network/i.test(m) ? "rete" : "altro"; };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const chB = k => { const c = D.canali[k] || { short: k, col: "#888", nome: k }; return `<span class="ch" style="background:${c.col}" title="${esc(c.nome)}">${c.short}</span>`; };
  const ago = ts => { const s = Math.max(0, (E.now() - ts) / 1000); if (s < 60) return "ora"; if (s < 3600) return Math.floor(s / 60) + " min fa"; if (s < 86400) return Math.floor(s / 3600) + " h fa"; return Math.floor(s / 86400) + " g fa"; };
  const clock = ts => { const d = new Date(ts); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  const giorniPill = s => s.giorni.verificati.length ? `<span class="pill ok">martedì verificato</span> <span class="pill tbc">altri giorni da indicare</span>` : `<span class="pill tbc">giorni da indicare</span> <span class="pill ex">agenda di prova ESEMPIO</span>`;
  const sedePill = s => s.verificata ? `<span class="pill ok">✓ sede confermata</span>${s.indirizzoOk ? "" : ` <span class="pill tbc">indirizzo da indicare</span>`}` : `<span class="pill tbc">da confermare</span>`;
  const stPill = st => ({ bloccato: `<span class="pill tbc">bloccato · da confermare</span>`, confermato: `<span class="pill ok">confermato</span>`, arrivata: `<span class="pill ex">in sede</span>`, completato: `<span class="pill gray">completato</span>`, cancellato: `<span class="pill red">cancellato</span>`, "non presentata": `<span class="pill red">non presentata</span>` }[st] || st);
  const toast = t => { const el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast._t); toast._t = setTimeout(() => el.classList.remove("on"), 3200); };
  const modal = html => { $("#modalCard").innerHTML = html; $("#modal").hidden = false; };
  $("#modal").addEventListener("click", e => { if (e.target.id === "modal" || e.target.dataset.close != null) $("#modal").hidden = true; });

  E.load();
  let view = "panoramica";
  const R = {};
  function go(v) {
    if (!R[v]) v = "panoramica"; view = v;
    document.querySelectorAll(".view").forEach(s => s.classList.toggle("on", s.id === "v-" + v));
    document.querySelectorAll("#tabs a").forEach(a => a.classList.toggle("on", a.dataset.view === v));
    R[v](); window.scrollTo(0, 0);
  }
  document.querySelectorAll("#tabs a").forEach(a => a.href = "#" + a.dataset.view);
  window.addEventListener("hashchange", () => go(location.hash.slice(1).split("?")[0]));
  $("#resetBtn").onclick = () => { const okr = confirm("Ripristinare i dati di esempio?"); T("reset", okr ? "confermato" : "annullato"); if (okr) { E.reset(); chatState = null; toast("Dati di esempio ripristinati"); go(view); } };
  let pend = 0;
  E.on(ev => { badges(); if (view === "programma" || view === "guida") return; if (["chat", "voce"].includes(view)) { (view === "chat" ? chatSide : voiceSide)(); return; } clearTimeout(pend); pend = setTimeout(() => R[view] && R[view](), 80); });
  function badges() {
    const u = E.S.convs.filter(c => c.stato !== "chiusa" && c.msgs.length && c.msgs[c.msgs.length - 1].who === "in").length;
    $("#bInbox").textContent = u || ""; const l = E.S.leads.filter(x => x.stato === "da_chiamare").length; $("#bLead").textContent = l || "";
  }
  setInterval(() => { if (view === "richiamate") leadTimers(); }, 1000);

  /* ───────── PANORAMICA ───────── */
  R.panoramica = () => {
    const today = E.todayId(), bk = E.S.bookings.filter(b => b.stato !== "cancellato");
    const nuovi = bk.filter(b => !b.seed).length, oggi = bk.filter(b => b.day === today).length;
    const called = E.S.leads.filter(l => l.calledAt), in5 = called.filter(l => l.calledAt - l.ts <= 5 * 60e3).length;
    $("#v-panoramica").innerHTML = `
    <div class="hero"><img src="img/rose.jpg" alt=""><div class="in">
      <span class="pill" style="background:var(--mint);color:#173b2d">Demo per Beauty Clinic – Estetica Sartoriale</span>
      <h1>Tutte le richieste, tutte le sedi, <em>un'unica agenda.</em></h1>
      <p>Instagram, WhatsApp, Facebook, telefono, Telegram, sito (e TikTok, se lo usate: da verificare) arrivano in un solo posto. L'assistente risponde in pochi secondi e chiude la prenotazione su un orario davvero libero. Il pezzo che fa la differenza è il <b>nuovo software di prenotazione che stiamo costruendo adesso</b>: un'unica agenda in cui un posto si può dare una sola volta, quindi l'overbooking non può succedere. Tu gestisci tutto da una chat WhatsApp o Telegram.</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button onclick="location.hash='chat'">💬 Prova la demo scritta</button><button class="ghost" onclick="location.hash='voce'">🎙️ Prova la demo voce</button><button class="ghost" onclick="location.hash='agenda'">📅 Agenda anti-overbooking</button><button class="ghost" onclick="location.hash='guida'">📖 Guida: come usare la demo</button></div>
    </div></div>
    <div class="grid g5" style="margin-top:14px">
      <div class="kpi"><b>${E.S.convs.length}</b><span>conversazioni da ${new Set(E.S.convs.map(c => c.canale)).size} canali</span></div>
      <div class="kpi"><b>${oggi}</b><span>appuntamenti oggi, 5 sedi</span></div>
      <div class="kpi"><b>${nuovi}</b><span>prenotazioni chiuse dall'assistente in questa demo</span></div>
      <div class="kpi"><b>${E.S.stats.conflitti}</b><span>doppie prenotazioni evitate</span></div>
      <div class="kpi"><b>${called.length ? Math.round(100 * in5 / called.length) : 0}%</b><span>lead richiamati entro 5 minuti</span></div>
    </div>
    <div id="connWrap"><h2 style="margin-top:26px">Come si collega alla tua attività</h2><p class="muted" style="margin:0">Tre pezzi, un solo sistema. Questa è una demo interna: nessun messaggio o chiamata reale parte verso qualcuno.</p>
    <div class="grid g3 conn" style="margin-top:10px">
      <div class="card"><div class="ic2">📞</div><h3>I numeri di telefono che l'azienda ha già</h3><p class="small">Si può collegare ai numeri di telefono che l'azienda ha già attivi: la chiamata arriva all'assistente vocale, che risponde, dice i prezzi del listino pubblicato e propone orari liberi. Se serve una persona, passa la chiamata allo staff.</p></div>
      <div class="card"><div class="ic2">🌐</div><h3>Il sito beautyclinicstore.com</h3><p class="small">Si può collegare anche al sito: la chat del sito e le richieste dei moduli (landing, campagne) entrano nello stesso posto di WhatsApp, Instagram, Facebook e Telegram, con la stessa assistente e la stessa agenda.</p></div>
      <div class="card hl"><div class="ic2">🗓️</div><h3>Nuovo software di prenotazione</h3><p class="small"><b>La mossa giusta è un software di prenotazione nuovo, ed è quello che stiamo costruendo adesso.</b> Una sola agenda per tutte le sedi, con un blocco per ogni posto (cabina + operatrice): se due persone chiedono lo stesso orario, una vince e l'altra riceve alternative. Così l'overbooking non può succedere.</p><span class="pill tbc">in costruzione · non ancora installato in clinica</span></div>
    </div>
    <div class="flowline"><span>📞 Telefono</span><span>💬 WhatsApp · IG · FB · Telegram · TikTok (da verificare)</span><span>🌐 Sito</span><b>→</b><span class="mid">🤖 Assistente (scritto + voce)</span><b>→</b><span class="mid new">🗓️ Nuovo software di prenotazione<br><small>agenda unica · in costruzione</small></span><b>→</b><span>🔔 Follow-up alla cliente</span><span>📲 Avvisi a Veronica</span></div></div>
    <h2 style="margin-top:26px">Come funziona</h2><p class="muted" style="margin:0">I tre reparti di cui mi hai parlato, collegati allo stesso sistema.</p>
    <div class="flow">
      <div class="step"><div class="n">1</div><h4>Marketing e landing</h4><p>Le campagne Meta Ads, Google Ads e i video portano i contatti. Ogni lead entra nel sistema con fonte e costo, e riceve subito un primo messaggio.</p></div>
      <div class="step"><div class="n">2</div><h4>Call center in 5 minuti</h4><p>Il lead va in coda con un timer: il call center lo richiama entro 5 minuti. Se nessuno risponde, può chiamare l'assistente vocale.</p></div>
      <div class="step"><div class="n">3</div><h4>Assistente che prenota</h4><p>Risponde su tutti i canali e in tutte le sedi, dà i prezzi del listino e blocca lo slot nell'agenda unica, senza doppie prenotazioni.</p></div>
      <div class="step"><div class="n">4</div><h4>Follow-up senza disturbare</h4><p>Conferma, promemoria con le indicazioni per venire, messaggio del giorno stesso, e al massimo 2 messaggi ai lead che non rispondono.</p></div>
      <div class="step"><div class="n">5</div><h4>Tu, da una chat</h4><p>Nuovi lead, prenotazioni, conflitti, clienti arrivate e cose da fare ti arrivano in una sola chat WhatsApp e in una Telegram.</p></div>
    </div>
    <div class="grid g2" style="margin-top:18px">
      <div class="card"><h3>Oggi → con il sistema</h3>
        <table class="vs"><tr><th>Oggi, a mano</th><th>Con il sistema</th></tr>
        <tr><td>Conferme scritte a mano da persone diverse, da più numeri WhatsApp.</td><td>Un solo assistente e un solo storico per cliente, su tutti i canali.</td></tr>
        <tr><td>L'appuntamento si annota a parte ("segno una nota").</td><td>Agenda unica per 5 sedi nel nuovo software (in costruzione): lo slot si blocca appena la cliente sceglie.</td></tr>
        <tr><td>Una domanda come "a che ora riesci?" può restare senza seguito.</td><td>L'assistente riprende la conversazione e propone orari liberi veri.</td></tr>
        <tr><td>Orari, prezzi e riepiloghi riscritti ogni volta: possono non coincidere.</td><td>Riepilogo generato dal listino e dall'agenda: lo stesso dato ovunque.</td></tr>
        <tr><td>Risposte spesso rapide, ma a volte dopo oltre un'ora.</td><td>Risposta in pochi secondi, 24/7; i lead richiamati entro 5 minuti.</td></tr>
        <tr><td>Conferma e promemoria il giorno prima, scritti a mano.</td><td>Conferma subito, promemoria con "come venire" e avviso del giorno stesso, automatici.</td></tr>
        <tr><td>Overbooking quando due persone prenotano lo stesso posto.</td><td>Con il nuovo software non può succedere: due richieste sullo stesso posto, una vince e l'altra riceve alternative.</td></tr>
        </table></div>
      <div class="card"><h3>Le sedi e i giorni</h3><p class="small muted" style="margin-top:0">5 sedi confermate: Cagliari, Olbia, Sassari, Oristano e Milano. I giorni <b>non sono inventati</b>: dove non li conosciamo c'è scritto «da indicare». Cabine e operatrici sono esempi. La fascia 9–19 è la scheda Google di <b>Cagliari</b> (da confermare), non un fatto per tutte le sedi.</p>
        <div class="grid g2">${D.sedi.map(s => `<div class="sede-card"><h4>${s.nome}</h4>${sedePill(s)}<div class="small" style="margin-top:4px">${esc(s.indirizzo)}</div><div class="small" style="margin-top:6px"><b>Giorni:</b> ${giorniPill(s)}</div><div class="tiny muted">${s.giorni.verificati.length ? esc(s.giorni.etichetta) + " (via Lazio 48, presso Villa Tina)" : "lun–ven sono mostrati solo come prova ESEMPIO: non sono i loro giorni"}</div><div class="tiny muted">${esc(s.fonte)} · ${s.cabine.length} cabine (esempio)</div></div>`).join("")}</div>
        <div class="note" style="margin-top:12px">🎙️ La voce della demo è la voce italiana del browser, scelta e regolata per suonare il più naturale possibile. Non è qualità ElevenLabs e non cloniamo nessuna voce.<br>🍕 La stessa architettura (canali → assistente → agenda → follow-up → chat di controllo) si può usare anche per il ristorante di Cagliari.</div>
      </div>
    </div>`;
  };

  /* ───────── CATALOGO TOCCABILE (tutte le voci del listino) ───────── */
  const catLabel = c => c === "Primo passo" ? "Primo passo · Consulenza Avanzata" : c;
  const priceTxt = x => x.p != null ? (x.p % 1 ? x.p.toFixed(2).replace(".", ",") : x.p) + " €" : "staff";
  function catalogHTML(id) {
    return `<div class="catalog" id="${id}"><div class="cat-top"><span class="small muted">Tocca una voce: la cliente la chiede all'assistente. Sono tutte le ${D.listino.length} voci del listino pubblicato.</span><span><button class="ghost sm" data-all="1">Apri tutto</button> <button class="ghost sm" data-all="0">Chiudi</button></span></div>
      ${D.CATS.map(c => { const it = D.listino.filter(x => x.cat === c); return `<details><summary><b>${esc(catLabel(c))}</b> <span class="tiny muted">${it.length} voci</span></summary><div class="citems">${it.map(x => `<button class="cit ${x.noBook ? "nb" : ""}" data-i="${x.id}" title="${x.noBook ? "non è un trattamento prenotabile" : "chiedi il prezzo e le informazioni"}"><span>${esc(x.n.replace(/ \(.*\)/, ""))}</span><b>${priceTxt(x)}</b></button>`).join("")}</div></details>`; }).join("")}</div>`;
  }
  function bindCatalog(id, onPick) {
    const el = $("#" + id); if (!el) return;
    el.onclick = e => { const a = e.target.closest("[data-all]"); if (a) { el.querySelectorAll("details").forEach(d => d.open = a.dataset.all === "1"); return; }
      const b = e.target.closest(".cit"); if (b) onPick(E.servOf(b.dataset.i)); };
  }
  function dayNote(a, log) {
    if (!a.sede || !a.day || a.step !== "pick") return;
    const k = E.dayKind(a.sede, a.day), n = E.sedeOf(a.sede).nome;
    log(k === "verificato" ? `✓ ${n}: ${E.dayLabel(a.day)} è un giorno verificato (${E.giorniLabel(a.sede)}).` : `🧪 ${n}: giorni da indicare. ${E.dayLabel(a.day)} è un giorno di prova ESEMPIO per poter provare la prenotazione.`, k === "verificato" ? "ok" : "warn");
  }

  /* ───────── DEMO SCRITTA ───────── */
  const CH_CHAT = ["whatsapp", "instagram", "facebook", "telegram", "tiktok", "web"];
  const HEAD = { whatsapp: "online · risponde 24/7", instagram: "Instagram · Messaggi", facebook: "Messenger · di solito risponde subito", telegram: "bot · online", tiktok: "TikTok · messaggi (canale da verificare)", web: "Chat del sito beautyclinicstore.com" };
  let chatState = null;
  function newChat(canale, engine) {
    if (chatState && chatState.ai) chatState.ai.close();
    const c = E.addConv({ id: "live" + Date.now(), canale, sede: null, cliente: "Tu (prova live)", tag: "Conversazione di prova", live: true });
    chatState = { canale, engine: engine || (chatState && chatState.engine) || "locale", conv: c.id, log: [], agent: null, ai: null };
    chatState.agent = LocalAgent.create(canale, { convId: c.id, onHandoff: why => { E.takeover(c.id, null); c.stato = "umano"; c.owner = "In attesa di una persona"; E.notify({ kind: "umano", title: "Serve una persona", text: `Cliente su ${D.canali[canale].nome}: ${why}. Rispondi dall'Inbox.`, actions: ["Apri chat"] }); E.emit({ type: "conv" }); clog("✋ Richiesta di una persona: la conversazione passa allo staff e Veronica riceve l'avviso.", "warn"); }, onFlag: why => { E.notify({ kind: "umano", title: "Domanda da valutare", text: why + ` (${D.canali[canale].nome}).` }); clog("⚕️ Domanda medica: nessun consiglio, proposta Consulenza Avanzata, avviso allo staff.", "warn"); } });
    if (chatState.engine === "ai") startAI();
    return chatState;
  }
  function clog(t, cls) { if (!chatState) return; chatState.log.unshift({ t, cls, ts: E.now() }); chatSide(); }
  function startAI() {
    clog("Connessione all'assistente AI (nuovo agente ElevenLabs " + AI.AGENT_ID + ")…");
    chatState.ai = AI.textSession({ canale: chatState.canale,
      onConnect: () => { T("chat", "ai", "connesso"); clog("✓ Assistente AI connesso", "ok"); },
      onAgent: t => { typing(false); pushMsg("out", t); },
      onTool: (n, p, r) => clog(n === "bc_cerca_disponibilita" ? `🔎 L'AI legge l'agenda: ${esc(p.sede)} · ${esc(p.trattamento)} → ${r.disponibilita ? r.disponibilita.map(d => d.giorno + " " + d.orari.join(", ")).join(" | ") : "-"}` : (r.ok ? `🔒 L'AI ha bloccato ${r.giorno} ${r.ora} (${r.cabina})` : `⛔ Slot già preso: alternative ${(r.alternative || []).join(", ")}`), r.ok === false ? "warn" : "ok"),
      onError: m => { T("chat", "ai", "errore"); typing(false); clog("⚠️ " + m, "warn"); pushMsg("sys", "Assistente AI non disponibile: passo al motore locale."); chatState.engine = "locale"; chatState.ai = null; renderChatEngine(); } });
  }
  function pushMsg(who, text, label) {
    const c = E.conv(chatState.conv); if (!c) return;
    E.addMsg(c.id, who === "in" ? "in" : who === "auto" ? "bot" : who === "sys" ? "sys" : "bot", (who === "auto" ? "📩 " : "") + text);
    const body = $("#pBody"); if (!body) return;
    const el = document.createElement("div"); el.className = "msg " + who;
    el.innerHTML = (who === "auto" ? `<span class="lbl">📲 Follow-up automatico${label ? " · " + esc(label) : ""}</span>` : "") + esc(text) + (who !== "sys" ? `<span class="tm">${clock(E.now())}${who === "in" ? " ✓✓" : ""}</span>` : "");
    body.appendChild(el); body.scrollTop = body.scrollHeight;
  }
  function typing(on) { const b = $("#pBody"); if (!b) return; const t = b.querySelector(".typing"); if (on && !t) { const el = document.createElement("div"); el.className = "msg out typing"; el.textContent = "Giulia sta scrivendo…"; b.appendChild(el); b.scrollTop = b.scrollHeight; } if (!on && t) t.remove(); }
  async function userSays(text) {
    if (!text.trim()) return; pushMsg("in", text);
    const st = chatState; const c = E.conv(st.conv);
    if (c && c.stato === "umano") { clog("La conversazione è con lo staff: l'assistente non risponde finché non viene restituita."); return; }
    typing(true);
    if (st.engine === "ai" && st.ai) { st.ai.send(text); return; }
    const before = E.S.bookings.length;
    const out = await st.agent.reply(text);
    await new Promise(r => setTimeout(r, 450 + Math.random() * 400));
    typing(false);
    for (const o of out) { if (typeof o === "string") pushMsg("out", o); else { await new Promise(r => setTimeout(r, 700)); pushMsg("auto", o.text, "conferma"); } }
    const a = st.agent.st;
    if (c) { if (a.sede) c.sede = a.sede; if (a.nome) c.cliente = a.nome + " (prova live)"; if (a.svc) c.tag = E.svcName(a.svc); }
    dayNote(a, clog);
    if (a.step === "pick" && a.offered.length) clog(`🔎 Letta l'agenda unica di ${E.sedeOf(a.sede).nome}: proposti ${a.offered.map(o => E.hhmm(o.start)).join(", ")} (${E.dayLabel(a.day)}). Gli orari occupati da altri canali non vengono proposti.`);
    if (E.S.bookings.length > before && a.booking) {
      const b = a.booking; c.stato = "chiusa"; c.tag = "Prenotata · " + E.svcName(E.servOf(b.servizio));
      clog(`🔒 Slot bloccato: ${E.sedeOf(b.sede).nome}, ${E.dayLabel(b.day)} ${E.hhmm(b.start)}, ${b.cabina}, ${b.op}. Codice ${b.id.toUpperCase()}.`, "ok");
      clog(`🔔 Follow-up programmati: ${b.followups.map(f => f.titolo.toLowerCase()).join(" · ")}.`, "ok");
      clog("📲 Veronica riceve l'avviso nella chat WhatsApp/Telegram di controllo.", "ok");
    }
    if (out.some(o => typeof o === "string" && /appena stato preso/.test(o))) clog("⛔ Doppia prenotazione evitata: l'orario era appena stato preso da un altro canale. Proposte alternative.", "warn");
    E.emit({ type: "conv" });
  }
  function renderChatEngine() { document.querySelectorAll("#engSeg button").forEach(b => b.classList.toggle("on", b.dataset.e === chatState.engine)); }
  R.chat = () => {
    if (!chatState || !E.conv(chatState.conv)) newChat("whatsapp");
    const st = chatState, ch = st.canale;
    $("#v-chat").innerHTML = `
    <div class="head-row"><div><h2>Demo scritta</h2><div class="muted">Scrivi come una cliente. Cambia canale: l'assistente e l'agenda sono gli stessi.</div></div>
      <div class="seg" id="engSeg"><button data-e="locale">Motore locale (offline)</button><button data-e="ai">Assistente AI · ElevenLabs</button></div></div>
    <div class="chips" id="chChips">${CH_CHAT.map(k => `<button data-ch="${k}" class="${k === ch ? "on" : ""}">${chB(k)} ${D.canali[k].nome}</button>`).join("")}</div>
    <div class="chat-layout">
      <div class="phone th-${ch}"><div class="p-head"><img src="img/logo.jpg" alt=""><div class="t"><b>Beauty Clinic – Estetica Sartoriale</b><span>${HEAD[ch]}</span></div></div>
        <div class="p-body" id="pBody"></div>
        <div class="p-quick" id="pQuick">${["Che trattamenti fate?", "Quanto costa l'Oxygeneo?", "Needling", "Laser gambe donna", "Vorrei prenotare un massaggio svedese a Olbia", "Avete posto domani a Cagliari per una ceretta gambe?", "Siete aperti il sabato?", "Vorrei parlare con una persona"].map(q => `<button>${q}</button>`).join("")}</div>
        <form class="p-input" id="pForm"><input id="pIn" placeholder="Scrivi un messaggio…" autocomplete="off"><button aria-label="Invia">➤</button></form></div>
      <div class="grid" style="gap:14px">
        <div class="card"><h3>📋 Catalogo: tocca un trattamento</h3>${catalogHTML("catChat")}</div>
        <div class="card fu"><h3>📲 Follow-up WhatsApp alla cliente</h3><p class="small muted" style="margin-top:0">Sono i messaggi automatici che l'assistente manda <b>a lei</b>, nominando il trattamento di cui ha parlato. Quelli per lo staff stanno in «WhatsApp &amp; Telegram».</p><div id="cFu"></div></div>
        <div class="card"><h3>Cosa succede nel sistema</h3><div class="log" id="cLog"></div></div>
        <div class="card"><h3>Prova gli scenari</h3><div class="sim">
          <button class="danger" id="simSteal">⚡ Un'altra cliente prende da Instagram il primo orario proposto</button>
          <button class="ghost" id="simNudge">⏩ È passato 1 giorno e la cliente non ha risposto (follow-up gentile)</button>
          <button class="ghost" id="simDay">⏩ Vai al giorno dell'appuntamento (promemoria + "sono qui")</button>
          <button class="ghost" id="simNew">↺ Nuova conversazione su questo canale</button></div>
          <p class="small muted">Il motore locale usa le stesse regole dell'assistente AI: solo prezzi del listino, niente durate o promozioni inventate, niente consigli medici. L'assistente AI è un <b>nuovo</b> agente ElevenLabs creato per questa demo (non è Giulia) e scrive nella stessa agenda.</p></div>
      </div></div>`;
    const c = E.conv(st.conv), body = $("#pBody");
    body.innerHTML = c.msgs.length ? c.msgs.map(m => `<div class="msg ${m.who === "in" ? "in" : m.who === "sys" ? "sys" : /^📩/.test(m.text) ? "auto" : "out"}">${/^📩/.test(m.text) ? '<span class="lbl">Messaggio automatico</span>' : ""}${esc(m.text.replace(/^📩 /, ""))}<span class="tm">${clock(m.ts)}</span></div>`).join("") : `<div class="msg sys">Oggi</div><div class="msg out">Ciao! Sono Giulia di Beauty Clinic – Estetica Sartoriale. Dimmi pure, come posso aiutarti?<span class="tm">${clock(E.now())}</span></div>`;
    body.scrollTop = body.scrollHeight;
    $("#pForm").onsubmit = e => { e.preventDefault(); const v = $("#pIn").value; $("#pIn").value = ""; userSays(v); };
    { const q = new URLSearchParams(location.hash.split("?")[1] || "").get("q"); if (q) { $("#pIn").value = q; $("#pIn").focus(); toast("Frase pronta: premi invio per mandarla"); history.replaceState(null, "", "#chat"); } }
    $("#pQuick").onclick = e => { if (e.target.tagName === "BUTTON") userSays(e.target.textContent); };
    $("#chChips").onclick = e => { const b = e.target.closest("button"); if (!b) return; newChat(b.dataset.ch); R.chat(); };
    $("#engSeg").onclick = e => { const b = e.target.closest("button"); if (!b) return; newChat(st.canale, b.dataset.e); R.chat(); };
    $("#simNew").onclick = () => { newChat(st.canale); R.chat(); };
    $("#simSteal").onclick = async () => {
      const a = chatState.agent.st; if (!a.offered.length) { toast("Prima chiedi un appuntamento: l'assistente deve proporti degli orari"); return; }
      const o = a.offered[0]; let n = 0;
      while (E.findFree(a.sede, o.day, o.start, a.svc.dur) && n < 6) { n++; await E.book({ sede: a.sede, day: o.day, start: o.start, dur: a.svc.dur, servizio: a.svc.id, cliente: "Chiara P. (esempio)", canale: "instagram" }); }
      clog(`⚡ Da Instagram un'altra cliente ha appena preso ${E.dayLabel(o.day)} alle ${E.hhmm(o.start)} a ${E.sedeOf(a.sede).nome}. Ora scegli quell'orario: il sistema non lo darà due volte.`, "warn");
    };
    $("#simNudge").onclick = () => { const t = chatState.agent.nudge(); if (t) { pushMsg("out", t); clog("🔔 Follow-up lead tiepido: un solo messaggio, senza insistere. Al secondo senza risposta l'assistente si ferma.", "ok"); } else clog(chatState.agent.st.booking ? "Ha già prenotato: nessun follow-up commerciale." : "Stop: già inviati 2 messaggi senza risposta (o la cliente ha scritto STOP). L'assistente non scrive più.", "warn"); };
    $("#simDay").onclick = () => { const b = chatState.agent.st.booking; if (!b) { toast("Prima completa una prenotazione"); return; }
      b.followups.filter(f => f.k !== "conferma" && f.k !== "dopo").forEach(f => pushMsg("auto", f.testo, f.titolo)); clog("⏩ Messaggi automatici del giorno prima e del giorno stesso inviati. Scrivi \"sono qui\" per simulare l'arrivo.", "ok"); };
    bindCatalog("catChat", x => userSays(E.queryFor(x)));
    $("#cFu").onclick = async e => { const b = e.target.closest("button"); if (!b || !fuList) return;
      if (b.dataset.all) { for (const f of fuList) { pushMsg("auto", f.testo, f.titulo); await new Promise(r => setTimeout(r, 450)); } clog("⏩ Sequenza di follow-up inviata alla cliente su WhatsApp, un messaggio per volta e sempre col nome del trattamento.", "ok"); return; }
      const f = fuList[+b.dataset.n]; if (f) { pushMsg("auto", f.testo, f.titulo); clog(`📲 Follow-up inviato alla cliente: ${f.titolo}.`, "ok"); } };
    renderChatEngine(); chatSide();
  };
  let fuList = null;
  function previewFU(x, sedeId) {
    const sede = sedeId || (D.sedi.find(z => E.days(z.id).length) || {}).id, ds = E.days(sede), day = ds[Math.min(2, ds.length - 1)];
    return E.followupsFor({ servizio: x.id, sede, day, start: 10 * 60, cliente: "Chiara (esempio)" });
  }
  function fuPanel() {
    const el = $("#cFu"); if (!el || !chatState) return; const a = chatState.agent, x = a.st.svc, bk = a.st.booking;
    let list = [], head = "";
    if (bk) { list = bk.followups; head = `<div class="fu-head ok">Prenotato: <b>${esc(E.svcName(E.servOf(bk.servizio)))}</b> · ${E.sedeOf(bk.sede).nome}, ${E.dayLabel(bk.day)} ${E.hhmm(bk.start)}. Questi messaggi sono già programmati.</div>`; }
    else if (x && !x.noBook) { list = previewFU(x, a.st.sede).concat(a.followups().map(f => ({ ...f, titolo: f.titolo }))); head = `<div class="fu-head">Hai chiesto di <b>${esc(E.svcName(x))}</b>. Anteprima <span class="pill ex">ESEMPIO</span> di cosa riceve se prenota, e dei messaggi se non risponde.</div>`; }
    else if (x) { list = a.followups(); head = `<div class="fu-head">Hai chiesto di <b>${esc(E.svcName(x))}</b> (non è un trattamento prenotabile): se non risponde, un solo messaggio gentile.</div>`; }
    fuList = list;
    el.innerHTML = list.length ? head + `<div class="fu-list">${list.map((f, i) => `<div class="fu-it"><div class="fu-t"><b>${esc(f.titolo)}</b>${f.at ? ` <span class="tiny muted">${E.fuStato(f) === "inviato" ? "inviato" : "programmato"}</span>` : ""}</div><div class="fu-b">${esc(f.testo)}</div><button class="ghost sm" data-n="${i}">Invia in questa chat WhatsApp</button></div>`).join("")}</div><button class="sm" data-all="1" style="margin-top:8px">▶ Invia tutta la sequenza</button>`
      : `<div class="muted small">Scrivi nella chat un trattamento (per esempio «Oxygeneo» o tocca una voce del catalogo) e qui compaiono i follow-up pensati per quel trattamento.</div>`;
  }
  function chatSide() {
    fuPanel();
    const el = $("#cLog"); if (!el || !chatState) return;
    el.innerHTML = chatState.log.length ? chatState.log.map(l => `<div class="${l.cls || ""}"><span class="tiny muted">${clock(l.ts)}</span> ${l.t}</div>`).join("") : `<div class="muted">Scrivi un messaggio: qui vedi in tempo reale cosa legge e scrive l'assistente nell'agenda, quali follow-up programma e cosa arriva a Veronica.</div>`;
  }

  /* ───────── DEMO VOCE ───────── */
  let V = { engine: "browser", live: false, conv: null, t: [], log: [] };
  function vAdd(k, t) { V.t.push({ k, t }); voiceSide(); }
  function vLog(t, cls) { V.log.unshift({ t, cls, ts: E.now() }); voiceSide(); }
  async function browserTurn(text) {
    vAdd("u", text);
    const out = await V.agent.reply(text);
    for (const o of out) { const s = typeof o === "string" ? o : o.text; vAdd(typeof o === "string" ? "a" : "s", typeof o === "string" ? s : "📩 Conferma inviata su WhatsApp: " + s);
      const a = V.agent.st; if (a.booking && typeof o !== "string") vLog(`🔒 Slot bloccato dalla voce: ${E.sedeOf(a.booking.sede).nome} ${E.dayLabel(a.booking.day)} ${E.hhmm(a.booking.start)} (${a.booking.cabina})`, "ok");
      if (typeof o === "string" && AI.browserVoice.canSpeak && V.live) { $("#orb") && $("#orb").classList.add("speak"); await AI.browserVoice.speak(s); $("#orb") && $("#orb").classList.remove("speak"); } }
    const a = V.agent.st; dayNote(a, vLog);
    if (a.step === "pick") vLog(`🔎 Agenda letta: ${a.offered.map(o => E.hhmm(o.start)).join(", ")} a ${E.sedeOf(a.sede).nome}`);
  }
  async function browserLoop() {
    while (V.live) {
      $("#vStatus").textContent = "Ti ascolto… parla pure";
      let heard = ""; try { heard = await AI.browserVoice.listen(); } catch (e) { T("voce", "browser", "errore-microfono", micCat(e)); $("#vStatus").textContent = "Microfono non disponibile (" + e + "): usa il campo di testo"; V.live = false; break; }
      if (!V.live) break; if (!heard) continue; T("voce", "browser", "ha-parlato", window.bsEvCat ? window.bsEvCat(heard) : "");
      $("#vStatus").textContent = "Giulia risponde…"; await browserTurn(heard);
    }
    voiceUI();
  }
  async function vStart() {
    V.t = []; V.log = []; T("voce", "avvia-chiamata", V.engine === "el" ? "elevenlabs" : "browser");
    if (V.engine === "browser") {
      V.agent = LocalAgent.create("telefono"); V.live = true; voiceUI();
      vAdd("a", "Ciao, sono Giulia di Beauty Clinic – Estetica Sartoriale. Dimmi pure, come posso aiutarti?");
      if (AI.browserVoice.canSpeak) await AI.browserVoice.speak("Ciao, sono Giulia di Beauty Clinic, Estetica Sartoriale. Dimmi pure, come posso aiutarti?");
      if (AI.browserVoice.canListen) browserLoop(); else { T("voce", "browser", "riconoscimento-non-supportato"); $("#vStatus").textContent = "Questo browser non ha il riconoscimento vocale: scrivi nel campo qui sotto, Giulia risponde a voce."; }
      return;
    }
    V.live = true; voiceUI(); $("#vStatus").textContent = "Connessione all'agente ElevenLabs…";
    try {
      V.conv = await AI.voiceSession({
        onStatus: (s, why) => { T("voce", "elevenlabs", s === "connesso" ? "connesso" : "chiusa"); $("#vStatus").textContent = s === "connesso" ? "In chiamata · parla pure" : "Chiamata chiusa" + (why ? " · " + why : ""); if (s !== "connesso") { V.live = false; voiceUI(); } },
        onMode: m => { const o = $("#orb"); if (o) o.classList.toggle("speak", m === "speaking"); },
        onMessage: (role, msg) => { if (role === "user") T("voce", "elevenlabs", "ha-parlato"); vAdd(role === "user" ? "u" : "a", msg); },
        onTool: (n, p, r) => vLog(n === "bc_cerca_disponibilita" ? `🔎 Agenda letta: ${esc(p.sede)} · ${esc(p.trattamento)}` : (r.ok ? `🔒 Slot bloccato: ${r.giorno} ${r.ora} (${r.cabina})` : "⛔ Slot già preso: alternative " + (r.alternative || []).join(", ")), r.ok === false ? "warn" : "ok"),
        onError: m => { T("voce", "elevenlabs", "errore"); vLog("⚠️ " + m, "warn"); }
      });
    } catch (e) { T("voce", "elevenlabs", /denied|permission|notallowed/i.test(String(e && (e.message || e.name || e))) ? "microfono-negato" : /not available|3000/i.test(String(e && (e.message || e.reason || e))) ? "agente-non-raggiungibile" : "connessione-fallita"); V.live = false; vLog("⚠️ " + (/not available|3000/i.test(String(e && (e.message || e.reason || e))) ? "Agente ElevenLabs non raggiungibile in questo momento. Usa la voce del browser (scheda «Voce del browser»)." : "Connessione non riuscita: " + (e && e.message || e)), "warn"); voiceUI(); $("#vStatus").textContent = "Non connesso"; }
  }
  function vStop() { T("voce", "fine-chiamata", V.engine === "el" ? "elevenlabs" : "browser"); V.live = false; AI.browserVoice.stop(); if (V.conv) { try { V.conv.endSession(); } catch (e) {} V.conv = null; } voiceUI(); $("#vStatus").textContent = "Chiamata terminata"; }
  function voiceUI() { const o = $("#orb"); if (!o) return; o.classList.toggle("live", V.live); o.textContent = V.live ? "■" : "🎙️"; $("#vBtn").textContent = V.live ? "Termina chiamata" : "Avvia chiamata"; document.querySelectorAll("#vEng button").forEach(b => b.classList.toggle("on", b.dataset.e === V.engine)); }
  function voiceSide() {
    const t = $("#vT"); if (t) { t.innerHTML = V.t.map(x => `<div class="${x.k}">${esc(x.t)}</div>`).join("") || `<div class="s">La trascrizione della chiamata appare qui.</div>`; t.scrollTop = t.scrollHeight; }
    const l = $("#vLog"); if (l) l.innerHTML = V.log.map(x => `<div class="${x.cls || ""}">${x.t}</div>`).join("") || `<div class="muted">Quando Giulia legge l'agenda o blocca un orario lo vedi qui, e l'appuntamento compare subito in Agenda e in Prenotazioni.</div>`;
    const n = $("#vNew"); if (n) { const mine = E.S.bookings.filter(b => b.canale === "telefono" && !b.seed).slice(-4).reverse(); n.innerHTML = mine.length ? mine.map(b => `<div class="ok">${E.dayLabel(b.day)} ${E.hhmm(b.start)} · ${E.sedeOf(b.sede).nome} · ${esc(b.cliente)} · ${esc(E.svcName(E.servOf(b.servizio)))}</div>`).join("") : `<div class="muted">Nessuna prenotazione telefonica ancora.</div>`; }
  }
  R.voce = () => {
    $("#v-voce").innerHTML = `
    <div class="head-row"><div><h2>Demo voce</h2><div class="muted">La stessa assistente al telefono: risponde, dà i prezzi del listino e prenota nella stessa agenda.</div></div>
      <div class="seg" id="vEng"><button data-e="browser">Voce del browser (funziona ora)</button><button data-e="el">Agente ElevenLabs (nuovo)</button></div></div>
    <div class="voice">
      <div class="card" style="text-align:center">
        <div class="pill">📞 Chiamata a Beauty Clinic · Assistente vocale</div>
        <button class="orb" id="orb" aria-label="Avvia chiamata">🎙️</button>
        <div id="vStatus" class="muted" style="min-height:22px">Premi per chiamare. Il browser ti chiederà il permesso del microfono.</div>
        <div style="margin:10px 0"><button id="vBtn">Avvia chiamata</button></div>
        <form id="vForm" style="display:flex;gap:6px;margin-top:8px"><input id="vIn" style="flex:1" placeholder="Senza microfono? Scrivi cosa diresti…"><button class="ghost">Di'</button></form>
        <div class="p-quick" id="vQuick" style="background:none;padding:8px 0;flex-wrap:wrap;justify-content:center">${["Che trattamenti fate?", "Quanto costa l'Oxygeneo?", "Vorrei prenotare un massaggio svedese a Olbia", "Quanto costa la dermopigmentazione delle sopracciglia?", "Il primo", "Anna Rossi", "3471234567", "Sì"].map(q => `<button>${q}</button>`).join("")}</div>
        <div class="note" style="text-align:left;margin-top:10px">Voce italiana del browser (la migliore disponibile sul tuo dispositivo), con pause naturali tra le frasi. Non è qualità ElevenLabs; nessuna voce clonata.</div>
      </div>
      <div class="grid" style="gap:14px">
        <div class="card"><h3>Trascrizione</h3><div class="vt" id="vT"></div></div>
        <div class="card"><h3>📋 Catalogo: di' un trattamento</h3>${catalogHTML("catVoce")}</div>
        <div class="card"><h3>Agenda in tempo reale</h3><div class="log" id="vLog"></div><h4 style="margin:12px 0 6px">Prenotazioni arrivate dal telefono</h4><div class="log" id="vNew"></div></div>
      </div></div>`;
    $("#vBtn").onclick = $("#orb").onclick = () => V.live ? vStop() : vStart();
    $("#vEng").onclick = e => { const b = e.target.closest("button"); if (!b) return; if (V.live) vStop(); V.engine = b.dataset.e; voiceUI(); $("#vStatus").textContent = V.engine === "el" ? "Agente ElevenLabs agent_5201m8s0f8rmfy3a2919jk0cph74 (nuovo, non è Giulia)." : "Voce del browser + assistente locale."; };
    const say = async t => { if (!t.trim()) return; if (V.engine === "el" && V.conv) { V.conv.sendUserMessage(t); vAdd("u", t); return; } if (!V.agent) { V.engine = "browser"; V.agent = LocalAgent.create("telefono"); } await browserTurn(t); };
    $("#vForm").onsubmit = e => { e.preventDefault(); const t = $("#vIn").value; $("#vIn").value = ""; say(t); };
    $("#vQuick").onclick = e => { if (e.target.tagName === "BUTTON") say(e.target.textContent); };
    bindCatalog("catVoce", x => say(E.queryFor(x)));
    voiceUI(); voiceSide();
  };

  /* ───────── INBOX ───────── */
  let ib = { sel: null, ch: "", sede: "", st: "" };
  R.inbox = () => {
    const list = E.S.convs.filter(c => (!ib.ch || c.canale === ib.ch) && (!ib.sede || c.sede === ib.sede) && (!ib.st || c.stato === ib.st)).sort((a, b) => b.ts - a.ts);
    if (!ib.sel || !E.conv(ib.sel)) ib.sel = list[0] && list[0].id;
    const counts = {}; E.S.convs.forEach(c => counts[c.canale] = (counts[c.canale] || 0) + 1);
    const c = E.conv(ib.sel);
    $("#v-inbox").innerHTML = `
    <div class="head-row"><div><h2>Inbox unificata</h2><div class="muted">Tutti i canali e tutte le sedi in un solo posto. L'assistente risponde; lo staff può prendere in carico in un clic.</div></div></div>
    <div class="chstats">${Object.keys(D.canali).filter(k => k !== "staff").map(k => `<div>${chB(k)} ${D.canali[k].nome} <b>${counts[k] || 0}</b></div>`).join("")}</div>
    <div class="inbox">
      <div class="ilist"><div class="filters">
        <select id="fCh"><option value="">Tutti i canali</option>${Object.keys(D.canali).filter(k => k !== "staff").map(k => `<option value="${k}" ${ib.ch === k ? "selected" : ""}>${D.canali[k].nome}</option>`).join("")}</select>
        <select id="fSe"><option value="">Tutte le sedi</option>${D.sedi.map(s => `<option value="${s.id}" ${ib.sede === s.id ? "selected" : ""}>${s.nome}</option>`).join("")}</select>
        <select id="fSt"><option value="">Tutti gli stati</option>${[["assistente", "Gestite dall'assistente"], ["umano", "Con una persona"], ["callback", "Da richiamare"], ["chiusa", "Prenotate / chiuse"]].map(([v, l]) => `<option value="${v}" ${ib.st === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
        <div class="items">${list.map(x => { const lm = x.msgs[x.msgs.length - 1]; return `<div class="item ${x.id === ib.sel ? "on" : ""}" data-id="${x.id}">${chB(x.canale)}<div class="mid"><div class="nm">${esc(x.cliente)}<span>${ago(x.ts)}</span></div><div class="lm">${lm ? esc(lm.text) : "—"}</div><div class="tags">${x.sede ? `<span class="pill gray">${E.sedeOf(x.sede).nome}</span>` : ""}<span class="pill ${x.stato === "umano" ? "red" : x.stato === "callback" ? "tbc" : x.stato === "chiusa" ? "ok" : ""}">${{ assistente: "🤖 assistente", umano: "✋ " + esc(x.owner || "staff"), callback: "⏱️ da richiamare", chiusa: "✓ chiusa" }[x.stato] || x.stato}</span>${x.tag ? `<span class="pill gray">${esc(x.tag)}</span>` : ""}</div></div></div>`; }).join("") || `<div class="item muted">Nessuna conversazione</div>`}</div></div>
      <div class="idet">${c ? `<div class="ih">${chB(c.canale)}<div style="flex:1;min-width:160px"><b>${esc(c.cliente)}</b><div class="tiny muted">${D.canali[c.canale].nome}${c.sede ? " · " + E.sedeOf(c.sede).nome : ""} · gestita da: ${esc(c.owner || "Assistente")}</div></div>
          ${c.stato === "umano" ? `<button class="ghost sm" id="giveBack">↩ Restituisci all'assistente</button>` : `<button class="warn sm" id="take">✋ Prendo io</button>`}
          <button class="ghost sm" id="toCal">📅 Agenda</button></div>
        <div class="ib" id="ibBody">${c.msgs.map(m => `<div class="msg ${m.who === "in" ? "out" : m.who === "sys" ? "sys" : m.who === "staff" ? "staff in" : "in"}" style="${m.who === "in" ? "align-self:flex-start;background:#fff" : m.who === "sys" ? "" : "align-self:flex-end;background:" + (m.who === "staff" ? "#eef0ff" : "#dff3ea")}">${m.who === "bot" ? '<span class="tiny" style="color:var(--mint3);font-weight:600;display:block">Assistente</span>' : m.who === "staff" ? '<span class="tiny" style="color:#4b4fa8;font-weight:600;display:block">Staff</span>' : ""}${esc(m.text)}<span class="tm">${clock(m.ts)}</span></div>`).join("")}</div>
        <form class="ir" id="ibForm"><select id="ibQr" title="Risposte rapide dal listino pubblicato" style="max-width:150px"><option value="">Risposta rapida…</option><option value="sedi">Sedi e giorni</option>${D.CATS.filter(c => !/Shop/.test(c)).map(c => `<optgroup label="${esc(c)}">${D.listino.filter(x => x.cat === c).map(x => `<option value="${x.id}">${esc(x.n.replace(/ \(.*\)/, ""))}</option>`).join("")}</optgroup>`).join("")}</select><input id="ibIn" placeholder="${c.stato === "umano" ? "Rispondi come staff…" : "Scrivi per prendere in carico e rispondere come staff…"}"><button>Invia</button></form>` : `<div class="ib muted">Seleziona una conversazione</div>`}</div>
    </div>`;
    $("#fCh").onchange = e => { ib.ch = e.target.value; ib.sel = null; R.inbox(); }; $("#fSe").onchange = e => { ib.sede = e.target.value; ib.sel = null; R.inbox(); }; $("#fSt").onchange = e => { ib.st = e.target.value; ib.sel = null; R.inbox(); };
    document.querySelectorAll(".item[data-id]").forEach(el => el.onclick = () => { ib.sel = el.dataset.id; R.inbox(); });
    const bb = $("#ibBody"); if (bb) bb.scrollTop = bb.scrollHeight;
    if (!c) return;
    const take = $("#take"); if (take) take.onclick = () => { E.takeover(c.id, "Staff " + (c.sede ? E.sedeOf(c.sede).nome : "")); toast("Conversazione presa in carico: l'assistente è in pausa"); };
    const gb = $("#giveBack"); if (gb) gb.onclick = () => { E.takeover(c.id, null); toast("Restituita all'assistente"); };
    $("#toCal").onclick = () => { if (c.sede) ag.sede = c.sede; location.hash = "agenda"; };
    $("#ibQr").onchange = e => { const v = e.target.value; if (!v) return; const x = E.servOf(v);
      $("#ibIn").value = v === "sedi" ? "Le nostre sedi sono Cagliari, Olbia, Sassari, Oristano e Milano. Giorni e orari te li confermiamo noi in base alla sede che preferisci." : x.p == null ? `${E.svcName(x)}: il prezzo te lo confermiamo noi. Se vuoi, ti fissiamo una Consulenza Avanzata anche in videoconsulenza con una foto.` : `${E.svcName(x)}: ${priceTxt(x)}${x.gruppo === "laser" || x.gruppo === "cera" ? " a seduta" : ""}, prezzo del listino pubblicato sul sito.${x.desc ? " " + x.desc : ""} Vuoi che ti cerchi un orario?`; $("#ibIn").focus(); };
    $("#ibForm").onsubmit = e => { e.preventDefault(); const v = $("#ibIn").value.trim(); if (!v) return; if (c.stato !== "umano") E.takeover(c.id, "Staff " + (c.sede ? E.sedeOf(c.sede).nome : "")); E.addMsg(c.id, "staff", v); };
  };

  /* ───────── AGENDA ───────── */
  let ag = { sede: "cagliari", day: null, dbl: null, flash: null };
  const H0 = D.ORARI.open * 60, H1 = D.ORARI.close * 60, PX = 34 / 30;
  R.agenda = () => {
    const ds = E.days(ag.sede); if (!ag.day || !ds.includes(ag.day)) ag.day = ds[0];
    const s = E.sedeOf(ag.sede), bk = E.S.bookings.filter(b => b.sede === s.id && b.day === ag.day && b.stato !== "cancellato");
    const cap = (H1 - H0) * s.cabine.length;
    const occ = D.sedi.map(x => { if (!E.dayKind(x.id, ag.day)) return { x, p: 0, off: true }; const used = E.S.bookings.filter(b => b.sede === x.id && b.day === ag.day && b.stato !== "cancellato").reduce((a, b) => a + b.dur, 0); return { x, p: Math.min(100, Math.round(100 * used / ((H1 - H0) * x.cabine.length))) }; });
    const rows = []; for (let t = H0; t < H1; t += 30) rows.push(t);
    $("#v-agenda").innerHTML = `
    <div class="head-row"><div><h2>Agenda unica · 5 sedi</h2><div class="muted">Ogni canale scrive qui. Un posto (cabina + operatrice) si può dare una volta sola.</div></div>
      <button class="danger" id="simDbl">⚠ Simula doppia prenotazione (WhatsApp + Instagram nello stesso istante)</button></div>
    <div class="note" style="margin-bottom:10px">🗓️ <b>Nuovo software di prenotazione, in costruzione</b>: questa agenda è la versione che stiamo sviluppando, non è ancora installata in clinica. I giorni mostrati rispettano quelli noti di ogni sede; dove non sono noti l'agenda di prova è marcata <b>ESEMPIO</b>.</div>
    <div class="occ">${occ.map(o => `<div data-s="${o.x.id}" class="${o.x.id === s.id ? "on" : ""}"><b>${o.x.nome}</b> ${o.x.verificata ? "✓" : '<span class="pill tbc" style="font-size:10px">da conf.</span>'}<div class="tiny muted">${o.off ? "giorno non attivo per questa sede" : "occupazione " + o.p + "%"}</div><div class="bar"><i style="width:${o.p}%"></i></div></div>`).join("")}</div>
    <div class="cal-top"><div class="days">${ds.map(d => { const dd = E.dayDate(d); return `<button data-d="${d}" class="${d === ag.day ? "on" : ""}" title="${E.dayKind(s.id, d) === "esempio" ? "giorno di prova ESEMPIO" : "giorno verificato"}">${E.dayLabel(d).split(" ")[0].slice(0, 3)}<br><b>${dd.getDate()}</b>${E.dayKind(s.id, d) === "esempio" ? '<br><i class="ex">es.</i>' : '<br><i class="vv">✓</i>'}</button>`; }).join("")}</div>
      <div class="small muted">${esc(s.indirizzo)} · ${sedePill(s)}</div></div>
    <div class="small" style="margin:-4px 0 10px"><b>Giorni di ${s.nome}:</b> ${giorniPill(s)} <span class="tiny muted">${s.giorni.verificati.length ? esc(s.giorni.etichetta) + ". Gli orari 9–19 sono un esempio." : "Lun–ven sono giorni di prova ESEMPIO. Gli orari 9–19 sono un esempio (la scheda Google indica lun–ven 9–19 solo per Cagliari, da confermare)."}</span></div>
    ${ag.dbl ? `<div class="double"><b>Due richieste nello stesso istante per ${esc(ag.dbl.label)}</b><div class="res">
      <div class="${ag.dbl.a.ok ? "win" : "lose"}">${chB("whatsapp")} <b>${esc(ag.dbl.na)}</b> da WhatsApp<br>${ag.dbl.a.ok ? "✅ Prenotata: " + ag.dbl.a.booking.cabina + " · " + ag.dbl.a.booking.op : "⛔ Rifiutata: posto già preso. Alternative proposte: " + (ag.dbl.a.alternatives.map(E.hhmm).join(", ") || "altro giorno")}</div>
      <div class="${ag.dbl.b.ok ? "win" : "lose"}">${chB("instagram")} <b>${esc(ag.dbl.nb)}</b> da Instagram<br>${ag.dbl.b.ok ? "✅ Prenotata: " + ag.dbl.b.booking.cabina + " · " + ag.dbl.b.booking.op : "⛔ Rifiutata: posto già preso. L'assistente le propone subito: " + (ag.dbl.b.alternatives.map(E.hhmm).join(", ") || "altro giorno")}</div></div>
      <div class="small muted" style="margin-top:8px">Nessun overbooking: il sistema blocca il posto in una sola transazione. Veronica riceve l'avviso "Doppia prenotazione evitata". <a href="#" id="dblX">Chiudi</a></div></div>` : ""}
    <div class="cal" style="grid-template-columns:60px repeat(${s.cabine.length},minmax(170px,1fr))">
      <div class="hcol"><div class="hd"></div>${rows.map(t => `<div class="hr">${E.hhmm(t)}</div>`).join("")}</div>
      ${s.cabine.map(cab => `<div class="col" data-cab="${cab}"><div class="hd">${cab}<div class="tiny muted">${s.operatrici[s.cabine.indexOf(cab)]} (esempio)</div></div>${rows.map(t => `<div class="slot" data-t="${t}"></div>`).join("")}
        ${bk.filter(b => b.cabina === cab).map(b => { const sv = E.servOf(b.servizio); return `<div class="bk ${b.stato} ${!b.seed ? "new" : ""} ${ag.flash === b.id ? "flash" : ""}" data-b="${b.id}" style="top:${44 + (b.start - H0) * PX}px;height:${Math.max(22, b.dur * PX - 3)}px">${chB(b.canale)} <b>${E.hhmm(b.start)}</b> ${esc(b.cliente.replace(" (esempio)", ""))}<br><span class="tiny">${esc(E.svcName(sv))}${b.op !== s.operatrici[s.cabine.indexOf(cab)] ? " · " + esc(b.op) : ""}</span></div>`; }).join("")}</div>`).join("")}
    </div>
    <div class="legend"><span><i style="background:#e8f6ef;border-left:3px solid var(--mint2)"></i>Confermato</span><span><i style="background:#fff4e0"></i>Bloccato, da confermare</span><span><i style="background:#e7ecff"></i>Cliente in sede</span><span><i style="background:#f0f2f1"></i>Completato</span><span>Clic su uno spazio vuoto per prenotare a mano · le durate di blocco sono di esempio (solo massaggio svedese 60' e massaggio zona 20' sono pubblicate)</span></div>`;
    document.querySelectorAll(".occ>div").forEach(el => el.onclick = () => { ag.sede = el.dataset.s; ag.dbl = null; if (!E.dayKind(ag.sede, ag.day)) ag.day = null; R.agenda(); });
    document.querySelectorAll(".days button").forEach(el => el.onclick = () => { ag.day = el.dataset.d; ag.dbl = null; R.agenda(); });
    const dx = $("#dblX"); if (dx) dx.onclick = e => { e.preventDefault(); ag.dbl = null; R.agenda(); };
    document.querySelectorAll(".col .slot").forEach(el => el.onclick = () => manualBook(s, el.parentElement.dataset.cab, +el.dataset.t));
    document.querySelectorAll(".bk").forEach(el => el.onclick = e => { e.stopPropagation(); bookingModal(el.dataset.b); });
    if (/hl=dbl/.test(location.hash)) { const b = $("#simDbl"); b.classList.add("pulse"); setTimeout(() => b.scrollIntoView({ block: "center", behavior: "smooth" }), 50); history.replaceState(null, "", "#agenda"); }
    $("#simDbl").onclick = async () => {
      // primo posto libero: entrambe chiedono la STESSA cabina e operatrice
      let slot = null; for (const t of E.availableSlots(s.id, ag.day, 60)) { const f = E.findFree(s.id, ag.day, t, 60); if (f) { slot = f; break; } }
      if (!slot) { const nd = E.days(s.id).find(d => d > ag.day && E.availableSlots(s.id, d, 60).length); if (nd) { ag.day = nd; R.agenda(); $("#simDbl").click(); return; } toast("Giorno pieno: scegli un altro giorno"); return; }
      const sv = D.listino.find(x => /Oxygeneo/.test(x.n));
      const req = { sede: s.id, day: ag.day, start: slot.start, dur: 60, servizio: sv.id, cabina: slot.cabina, op: slot.op };
      const [a, b] = await Promise.all([E.book({ ...req, canale: "whatsapp", cliente: "Valeria B. (esempio)" }), E.book({ ...req, canale: "instagram", cliente: "Irene N. (esempio)" })]);
      ag.dbl = { a, b, na: "Valeria B.", nb: "Irene N.", label: `${s.nome}, ${E.dayLabel(ag.day)} alle ${E.hhmm(slot.start)}, ${slot.cabina}` }; ag.flash = (a.ok ? a : b).booking.id; R.agenda();
      const el = document.querySelector(`.bk[data-b="${ag.flash}"]`); if (el) el.scrollIntoView({ block: "center", behavior: "smooth" });
    };
  };
  function manualBook(s, cab, t) {
    modal(`<h3>Nuovo appuntamento · ${s.nome}</h3><div class="small muted">${E.dayLabel(ag.day)} · ${cab} · ${E.hhmm(t)}</div>
      <label>Trattamento</label><select id="mSv">${D.listino.filter(x => !x.noBook).map(x => `<option value="${x.id}">${esc(x.cat)} – ${esc(x.n)}${x.p != null ? " · " + x.p + " €" : ""}</option>`).join("")}</select>
      <label>Cliente</label><input id="mCl" value="Cliente in sede (esempio)"><label>Canale</label><select id="mCh">${Object.keys(D.canali).map(k => `<option value="${k}" ${k === "staff" ? "selected" : ""}>${D.canali[k].nome}</option>`).join("")}</select>
      <div style="display:flex;gap:8px;margin-top:14px;justify-content:flex-end"><button class="ghost" data-close>Annulla</button><button id="mOk">Blocca</button></div><div id="mRes" class="small" style="margin-top:8px"></div>`);
    $("#mOk").onclick = async () => {
      const sv = E.servOf($("#mSv").value), i = s.cabine.indexOf(cab);
      if (ag.day === E.todayId() && t < E.nowMin()) { $("#mRes").innerHTML = '<span class="pill red">⛔ Non disponibile</span> Quell\'orario è già passato oggi.'; return; }
      const r = await E.book({ sede: s.id, day: ag.day, start: t, dur: sv.dur, servizio: sv.id, cabina: cab, op: s.operatrici[i], cliente: $("#mCl").value, canale: $("#mCh").value, stato: "confermato" });
      if (r.ok) { $("#modal").hidden = true; toast("Appuntamento bloccato"); }
      else $("#mRes").innerHTML = `<span class="pill red">⛔ Non disponibile</span> ${r.reason === "fuori_orario" ? "Fuori orario." : r.reason === "giorno_non_attivo" ? "Giorno non attivo per questa sede." : "Si sovrappone a " + esc(r.conflict.cliente) + " (" + E.hhmm(r.conflict.start) + ", " + r.conflict.cabina + " / " + r.conflict.op + ")."} Alternative: ${r.alternatives.map(E.hhmm).join(", ") || "nessuna"}`;
    };
  }
  function bookingModal(id) {
    const b = E.S.bookings.find(x => x.id === id); if (!b) return; const sv = E.servOf(b.servizio);
    modal(`<h3>${esc(b.cliente)}</h3><div class="small">${esc(E.svcName(sv))}${sv.p != null ? " · " + sv.p + " € (listino)" : ""}</div>
      <div class="small muted">${E.sedeOf(b.sede).nome} · ${E.dayLabel(b.day)} · ${E.hhmm(b.start)}–${E.hhmm(b.start + b.dur)} · ${b.cabina} · ${b.op}</div>
      <div style="margin:8px 0">${chB(b.canale)} ${D.canali[b.canale].nome} · ${stPill(b.stato)} · codice ${b.id.toUpperCase()}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px">${b.stato === "bloccato" ? `<button data-a="confermato">✓ Conferma</button>` : ""}<button class="ghost" data-a="arrivata">🚪 Arrivata</button><button class="ghost" data-a="completato">✓ Completato</button><button class="danger" data-a="cancellato">Cancella</button><button class="ghost" data-close>Chiudi</button></div>
      <h4 style="margin:14px 0 6px">Sposta (stesso controllo anti-overbooking)</h4>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center"><select id="mvDay">${E.days(b.sede).map(d => `<option value="${d}" ${d === b.day ? "selected" : ""}>${E.dayLabel(d)}</option>`).join("")}</select><select id="mvT">${Array.from({ length: (H1 - H0) / 30 }, (_, i) => H0 + i * 30).filter(t => t + b.dur <= H1).map(t => `<option value="${t}" ${t === b.start ? "selected" : ""}>${E.hhmm(t)}</option>`).join("")}</select><button class="sm" id="mvGo">Sposta</button></div><div id="mvRes" class="small" style="margin-top:6px"></div>
      <h4 style="margin:14px 0 6px">Follow-up alla cliente (WhatsApp)</h4><div class="small muted" style="max-height:150px;overflow:auto">${(b.followups || []).map(f => `<div style="margin-bottom:6px"><b>${esc(f.titolo)}</b> · ${E.fuStato(f)}<br>${esc(f.testo)}</div>`).join("")}</div>`);
    $("#mvGo").onclick = async () => { const r = await E.move(b.id, $("#mvDay").value, +$("#mvT").value);
      if (r.ok) { $("#modal").hidden = true; toast("Appuntamento spostato: la cliente riceve la nuova conferma"); } else $("#mvRes").innerHTML = `<span class="pill red">⛔ Non disponibile</span> ${r.reason === "passato" ? "Quell'orario è già passato oggi." : r.reason === "occupato" ? "Posto già occupato." : r.reason === "giorno_non_attivo" ? "Giorno non attivo per questa sede." : "Fuori orario."} Alternative: ${(r.alternatives || []).map(E.hhmm).join(", ") || "nessuna"}`; };
    document.querySelectorAll("#modalCard [data-a]").forEach(x => x.onclick = () => { E.setStato(b.id, x.dataset.a); $("#modal").hidden = true; toast("Stato aggiornato: " + x.dataset.a); });
  }

  /* ───────── PRENOTAZIONI ───────── */
  let pr = { sede: "", st: "", src: "nuove", q: "" };
  R.prenotazioni = () => {
    let list = E.S.bookings.filter(b => (!pr.sede || b.sede === pr.sede) && (!pr.st || b.stato === pr.st) && (!pr.q || E.norm(b.cliente + " " + b.id + " " + E.svcName(E.servOf(b.servizio))).includes(E.norm(pr.q))));
    const nuove = list.filter(b => !b.seed);
    if (pr.src === "nuove" && !nuove.length) pr.src = "tutte";
    if (pr.src === "nuove") list = nuove;
    list = list.slice().sort((a, b) => pr.src === "nuove" ? b.createdAt - a.createdAt : (a.day + E.hhmm(a.start)).localeCompare(b.day + E.hhmm(b.start))).slice(0, 150);
    const byCh = {}; E.S.bookings.filter(b => b.stato !== "cancellato").forEach(b => byCh[b.canale] = (byCh[b.canale] || 0) + 1);
    $("#v-prenotazioni").innerHTML = `
    <div class="head-row"><div><h2>Prenotazioni</h2><div class="muted">Ogni prenotazione con canale d'origine, sede, cabina e stato. Un solo elenco per tutte le sedi.</div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><input id="pQ" placeholder="Cerca cliente, codice, trattamento…" value="${esc(pr.q)}" style="min-width:210px"><button class="ghost sm" id="pCsv">⬇ CSV</button><select id="pSrc"><option value="nuove" ${pr.src === "nuove" ? "selected" : ""}>Create in questa demo</option><option value="tutte" ${pr.src === "tutte" ? "selected" : ""}>Tutte (anche esempio)</option></select>
      <select id="pSe"><option value="">Tutte le sedi</option>${D.sedi.map(s => `<option value="${s.id}" ${pr.sede === s.id ? "selected" : ""}>${s.nome}</option>`).join("")}</select>
      <select id="pSt"><option value="">Tutti gli stati</option>${["bloccato", "confermato", "arrivata", "completato", "non presentata", "cancellato"].map(s => `<option ${pr.st === s ? "selected" : ""}>${s}</option>`).join("")}</select></div></div>
    <div class="chstats">${Object.keys(byCh).map(k => `<div>${chB(k)} ${D.canali[k].nome} <b>${byCh[k]}</b></div>`).join("")}</div>
    <div class="twrap"><table class="t"><tr><th>Codice</th><th>Cliente</th><th>Trattamento</th><th>Sede</th><th>Quando</th><th>Cabina / operatrice</th><th>Canale</th><th>Stato</th><th></th></tr>
    ${list.map(b => { const sv = E.servOf(b.servizio); return `<tr><td class="tiny">${b.id.toUpperCase()}</td><td>${esc(b.cliente)}</td><td>${esc(E.svcName(sv))}<div class="tiny muted">${sv.p != null ? sv.p + " € listino" : "prezzo: lo conferma lo staff"}</div></td><td>${E.sedeOf(b.sede).nome}</td><td>${E.dayLabel(b.day)}<div class="tiny muted">${E.hhmm(b.start)}–${E.hhmm(b.start + b.dur)}</div></td><td class="small">${b.cabina}<div class="tiny muted">${b.op}</div></td><td>${chB(b.canale)}</td><td>${stPill(b.stato)}</td><td style="white-space:nowrap">${b.stato === "bloccato" ? `<button class="sm" data-c="${b.id}">Conferma</button>` : ""} <button class="ghost sm" data-o="${b.id}">Apri</button></td></tr>`; }).join("")}</table></div>`;
    $("#pQ").onchange = e => { pr.q = e.target.value; R.prenotazioni(); };
    $("#pCsv").onclick = () => { const rows = [["codice", "cliente", "trattamento", "sede", "giorno", "inizio", "fine", "cabina", "operatrice", "canale", "stato"]].concat(list.map(b => [b.id.toUpperCase(), b.cliente, E.svcName(E.servOf(b.servizio)), E.sedeOf(b.sede).nome, b.day, E.hhmm(b.start), E.hhmm(b.start + b.dur), b.cabina, b.op, b.canale, b.stato]));
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([rows.map(r => r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(",")).join("\n")], { type: "text/csv" })); a.download = "prenotazioni-demo.csv"; a.click(); };
    $("#pSrc").onchange = e => { pr.src = e.target.value; R.prenotazioni(); }; $("#pSe").onchange = e => { pr.sede = e.target.value; R.prenotazioni(); }; $("#pSt").onchange = e => { pr.st = e.target.value; R.prenotazioni(); };
    document.querySelectorAll("[data-c]").forEach(x => x.onclick = () => E.setStato(x.dataset.c, "confermato"));
    document.querySelectorAll("[data-o]").forEach(x => x.onclick = () => bookingModal(x.dataset.o));
  };

  /* ───────── FOLLOW-UP ───────── */
  let fu = { sv: null, sede: null };
  R.followup = () => {
    if (!fu.sv) fu.sv = (chatState && chatState.agent.st.svc && !chatState.agent.st.svc.noBook ? chatState.agent.st.svc : D.listino.find(x => /^Oxygeneo/.test(x.n))).id;
    const fsv = E.servOf(fu.sv), fse = fu.sede || (D.sedi.find(z => E.days(z.id).length) || {}).id;
    let bk = E.S.bookings.filter(b => !b.seed && b.stato !== "cancellato").slice(-3).reverse();
    if (!bk.length) bk = E.S.bookings.filter(b => b.seed && b.day !== E.todayId() && b.stato !== "cancellato").slice(0, 2).map(b => ({ ...b, cliente: b.cliente, followups: E.followupsFor({ ...b }) }));
    bk.forEach(b => { if (!b.followups) b.followups = E.followupsFor(b); });
    const tiepidi = E.S.convs.filter(c => /tiepido|Prezzo/.test(c.tag || "") || (c.live && c.stato !== "chiusa"));
    const fmt = ts => { const d = new Date(ts); return E.dayLabel(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`) + " · " + clock(ts); };
    $("#v-followup").innerHTML = `
    <div class="head-row"><div><h2>Follow-up automatici</h2><div class="muted">Avvisano la cliente che ha un appuntamento e come venire, e tengono vivo il lead senza disturbarlo.</div></div>
    <div class="card fu" style="margin-bottom:14px"><h3>📲 Prova il follow-up WhatsApp alla cliente, per un trattamento</h3>
      <p class="small muted" style="margin-top:0">Scegli un trattamento: vedi i messaggi automatici che LEI riceve su WhatsApp (nominano proprio quel trattamento). Sono <span class="pill ex">ESEMPIO</span>: testi e tempi li decidete voi. I messaggi per lo staff sono un'altra cosa (scheda «WhatsApp &amp; Telegram»).</p>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px"><select id="fuSv">${D.CATS.filter(c => D.listino.some(x => x.cat === c && !x.noBook)).map(c => `<optgroup label="${esc(c)}">${D.listino.filter(x => x.cat === c && !x.noBook).map(x => `<option value="${x.id}" ${x.id === fu.sv ? "selected" : ""}>${esc(x.n)}</option>`).join("")}</optgroup>`).join("")}</select>
      <select id="fuSe">${D.sedi.filter(z => E.days(z.id).length).map(z => `<option value="${z.id}" ${z.id === fse ? "selected" : ""}>${z.nome}</option>`).join("")}</select></div>
      <div class="grid g2" style="grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)">
        <div class="phone th-whatsapp" style="height:520px;max-height:520px;min-height:0"><div class="p-head"><img src="img/logo.jpg" alt=""><div class="t"><b>Beauty Clinic – Estetica Sartoriale</b><span>WhatsApp · messaggi automatici alla cliente</span></div></div>
          <div class="p-body">${(() => { const b = { servizio: fsv.id, sede: fse, day: E.days(fse)[Math.min(2, E.days(fse).length - 1)], start: 600, cliente: "Chiara (esempio)" }; const fl = E.followupsFor(b); const a = LocalAgent.create("whatsapp"); a.st.svc = fsv; return `<div class="msg sys">Se prenota ${esc(E.svcName(fsv))} · ${E.sedeOf(fse).nome}, ${E.dayLabel(b.day)} ${E.hhmm(b.start)}</div>` + fl.map(f => `<div class="msg auto"><span class="lbl">📲 ${esc(f.titolo)}</span>${esc(f.testo)}<span class="tm">${fmt(f.at)}</span></div>`).join("") + `<div class="msg sys">Se non risponde dopo aver chiesto di ${esc(E.svcName(fsv))}</div>` + a.followups().map(f => `<div class="msg auto"><span class="lbl">📲 ${esc(f.titolo)}</span>${esc(f.testo)}</div>`).join(""); })()}</div></div>
        <div class="small muted"><p style="margin-top:0">Ogni testo cita il trattamento scelto (<b>${esc(E.svcName(fsv))}</b>), la sede e l'orario. Sul laser compare l'avviso che il centro già usa: non raderti prima. Nulla viene inventato: niente durate, sedute o promozioni che il centro non ha pubblicato.</p><p>Alla cliente arrivano solo 2 messaggi se non risponde, e «STOP» li ferma per sempre.</p><p>Nella scheda <b>💬 Demo scritta</b> trovi lo stesso pannello dentro la conversazione WhatsApp: parli di un trattamento e i follow-up si mandano nella chat.</p></div>
      </div></div></div>
    <div class="grid g2" style="grid-template-columns:minmax(0,.8fr) minmax(0,1.2fr)">
      <div class="card"><h3>Regole</h3><p class="tiny muted" style="margin-top:0">Testi e tempi sono esempi: li decidete voi.</p>
        <div class="rule"><span class="ic">✅</span><div><b>Conferma subito</b><div class="small muted">Appena l'assistente blocca lo slot: trattamento, sede, indirizzo, giorno e ora. "OK" conferma, "SPOSTA" apre gli orari liberi.</div></div></div>
        <div class="rule"><span class="ic">🗓️</span><div><b>Il giorno prima: promemoria + come venire</b><div class="small muted">Con le indicazioni del trattamento. Per il laser, l'avviso che il centro usa già: non raderti prima.</div></div></div>
        <div class="rule"><span class="ic">📍</span><div><b>Il giorno stesso</b><div class="small muted">"Quando arrivi scrivi sono qui": l'estetista e Veronica vedono che la cliente è arrivata e la cabina da preparare.</div></div></div>
        <div class="rule"><span class="ic">💬</span><div><b>Dopo il trattamento</b><div class="small muted">Come ti sei trovata? Proposta della prossima seduta, che decide lo staff.</div></div></div>
        <div class="rule"><span class="ic">🌱</span><div><b>Lead tiepidi, senza insistere</b><div class="small muted">Al massimo 2 messaggi se non risponde (dopo 1 giorno e dopo una settimana), solo tra le 9 e le 20. Se risponde, l'assistente riprende la conversazione. "STOP" li ferma per sempre.</div></div></div>
        <div class="rule"><span class="ic">🎁</span><div><b>Promozioni</b><div class="small muted">Solo quelle che inserite voi (per esempio una campagna o le Card Sartoriali). L'assistente non le inventa.</div></div></div>
      </div>
      <div class="grid" style="gap:14px">
        ${bk.map(b => `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${esc(b.cliente)} · ${esc(E.svcName(E.servOf(b.servizio)))}</b><span class="small muted">${E.sedeOf(b.sede).nome} · ${E.dayLabel(b.day)} ${E.hhmm(b.start)} ${chB(b.canale)}</span></div>
          <div class="tl" style="margin-top:10px">${b.followups.map(f => `<div class="f"><div class="when">${f.titolo}<br>${fmt(f.at)}<br>${E.fuStato(f) === "inviato" ? '<span class="pill ok">inviato</span>' : '<span class="pill gray">programmato</span>'}</div><div class="bub">${esc(f.testo)}</div></div>`).join("")}</div></div>`).join("")}
        <div class="card"><h3>Lead da non far raffreddare</h3>${tiepidi.map(c => `<div class="rule">${chB(c.canale)}<div style="flex:1"><b>${esc(c.cliente)}</b> <span class="tiny muted">${ago(c.ts)}</span><div class="small muted">${esc(c.msgs[c.msgs.length - 1] ? c.msgs[c.msgs.length - 1].text : "")}</div></div><span class="pill gray">${esc(c.tag || "")}</span></div>`).join("") || '<div class="muted">Nessuno</div>'}</div>
      </div></div>`;
    $("#fuSv").onchange = e => { fu.sv = e.target.value; R.followup(); }; $("#fuSe").onchange = e => { fu.sede = e.target.value; R.followup(); };
  };

  /* ───────── RICHIAMATE 5' ───────── */
  R.richiamate = () => {
    const L = E.S.leads.slice().sort((a, b) => (a.stato === "da_chiamare" ? 0 : 1) - (b.stato === "da_chiamare" ? 0 : 1) || a.ts - b.ts);
    const called = L.filter(l => l.calledAt), avg = called.length ? Math.round(called.reduce((a, l) => a + (l.calledAt - l.ts), 0) / called.length / 1000) : 0;
    $("#v-richiamate").innerHTML = `
    <div class="head-row"><div><h2>Richiamate entro 5 minuti</h2><div class="muted">Ogni contatto della landing o delle Ads costa (da 8 a 40 € secondo quanto ci hai detto): se si raffredda è denaro perso. Qui il call center vede chi chiamare adesso.</div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button id="nl1">＋ Lead da Meta Ads</button><button class="ghost" id="nl2">＋ Lead da Google Ads</button><button class="ghost" id="nl3">＋ Lead da TikTok (da verificare)</button></div></div>
    <div class="grid g4" style="margin-bottom:14px"><div class="kpi"><b>${L.length}</b><span>lead oggi (esempio)</span></div><div class="kpi"><b>${L.filter(l => l.stato === "da_chiamare").length}</b><span>da chiamare adesso</span></div>
      <div class="kpi"><b>${called.length ? Math.floor(avg / 60) + "'" + String(avg % 60).padStart(2, "0") : "–"}</b><span>tempo medio di richiamata</span></div><div class="kpi"><b>${called.filter(l => l.calledAt - l.ts <= 300e3).length}/${called.length}</b><span>richiamati entro 5 minuti</span></div></div>
    <div id="leadList">${L.map(l => `<div class="lead" data-l="${l.id}"><div><b>${esc(l.nome)}</b> <span class="pill gray">${E.sedeOf(l.sede).nome}</span><div class="small muted">${esc(l.fonte)} · ${esc(l.interesse)} · arrivato alle ${clock(l.ts)}</div><div class="tiny muted">L'assistente le ha già scritto su WhatsApp entro pochi secondi.</div></div>
      <div>${l.stato === "da_chiamare" ? `<div class="timer" data-ts="${l.ts}">–</div><div class="prog"><i data-p="${l.ts}"></i></div>` : `<span class="pill ok">✓ richiamata in ${Math.round((l.calledAt - l.ts) / 60e3 * 10) / 10} min</span><div class="tiny muted">da ${esc(l.by)}</div>`}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap">${l.stato === "da_chiamare" ? `<button class="sm" data-call="${l.id}">📞 Chiamo io</button><button class="ghost sm" data-ai="${l.id}">🤖 Chiama l'assistente</button>` : ""}</div></div>`).join("")}</div>
    <p class="small muted">Regola di esempio: se dopo 3 minuti nessuno del call center ha preso il lead, il sistema avvisa Veronica e può far partire la chiamata dell'assistente vocale. In questa demo i pulsanti simulano la chiamata: nessuna telefonata reale.</p>`;
    const mk = (fonte, interesse, sede) => E.addLead({ nome: D.NOMI[Math.floor(Math.random() * D.NOMI.length)] + " (esempio)", fonte, interesse, sede });
    $("#nl1").onclick = () => mk("Meta Ads · landing laser", "Laser total body", "cagliari"); $("#nl2").onclick = () => mk("Google Ads · landing viso", "Oxygeneo", "olbia"); $("#nl3").onclick = () => mk("TikTok · modulo (da verificare)", "Dermopigmentazione", "milano");
    document.querySelectorAll("[data-call]").forEach(b => b.onclick = () => { E.leadCalled(b.dataset.call, "Call center"); toast("Segnata come richiamata dal call center"); });
    document.querySelectorAll("[data-ai]").forEach(b => b.onclick = () => { E.leadCalled(b.dataset.ai, "Assistente vocale"); toast("Simulazione: l'assistente vocale chiama il lead (nessuna chiamata reale)"); });
    leadTimers();
  };
  function leadTimers() {
    document.querySelectorAll(".timer[data-ts]").forEach(el => { const s = Math.floor((E.now() - +el.dataset.ts) / 1000), left = 300 - s;
      el.textContent = left >= 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")} rimasti` : `in ritardo di ${Math.floor(-left / 60)}:${String(-left % 60).padStart(2, "0")}`;
      el.className = "timer " + (left > 120 ? "ok" : left >= 0 ? "mid" : "late"); });
    document.querySelectorAll(".prog i[data-p]").forEach(el => { const s = (E.now() - +el.dataset.p) / 1000; el.style.width = Math.min(100, s / 3) + "%"; el.style.background = s < 180 ? "var(--mint2)" : s <= 300 ? "var(--warn)" : "var(--red)"; });
  }

  /* ───────── CONTROLLO WhatsApp + Telegram ───────── */
  const ctlMe = { wa: [], tg: [] };
  function cmd(text) {
    const t = E.norm(text), today = E.todayId(), ds = E.days();
    const sede = E.matchSede(text), day = E.parseGiorno(text) || (/\boggi\b/.test(t) ? today : null);
    if (/aiuto|help|comandi/.test(t)) return "Comandi: «oggi», «domani», «oggi Olbia», «lead», «conflitti», «conferma B123», «chi c'è in sede». Oppure rispondi ai pulsanti delle notifiche.";
    if (/lead|richiam/.test(t)) { const L = E.S.leads.filter(l => l.stato === "da_chiamare"); return L.length ? "Lead da richiamare:\n" + L.map(l => `• ${l.nome} – ${l.interesse}, ${E.sedeOf(l.sede).nome} (da ${Math.floor((E.now() - l.ts) / 60e3)} min)`).join("\n") : "Nessun lead in attesa 👌"; }
    if (/conflit|overbook|doppi/.test(t)) return `Doppie prenotazioni evitate finora: ${E.S.stats.conflitti}. Nessun appuntamento sovrapposto in agenda.`;
    const mc = text.match(/conferma\s+(b\d+)/i); if (mc) { const b = E.S.bookings.find(x => x.id === mc[1].toLowerCase()); if (!b) return "Codice non trovato."; E.setStato(b.id, "confermato"); return `✅ Confermato ${b.id.toUpperCase()}: ${b.cliente}, ${E.dayLabel(b.day)} ${E.hhmm(b.start)}. La cliente riceve la conferma.`; }
    if (/in sede|arrivat|chi c e/.test(t)) { const a = E.S.bookings.filter(b => b.stato === "arrivata"); return a.length ? a.map(b => `🚪 ${b.cliente} – ${E.sedeOf(b.sede).nome}, ${b.cabina}`).join("\n") : "Nessuna cliente in sede in questo momento."; }
    if (day || sede || /agenda|appuntament/.test(t)) {
      const d = day || today, list = E.S.bookings.filter(b => b.day === d && b.stato !== "cancellato" && (!sede || b.sede === sede.id));
      const per = D.sedi.filter(s => !sede || s.id === sede.id).map(s => { const x = list.filter(b => b.sede === s.id); return `• ${s.nome}: ${x.length} appuntamenti${x.filter(b => b.stato === "bloccato").length ? ", " + x.filter(b => b.stato === "bloccato").length + " da confermare" : ""}`; }).join("\n");
      const first = list.filter(b => b.day !== today || b.start > E.nowMin()).sort((a, b) => a.start - b.start).slice(0, 3).map(b => `   ${E.hhmm(b.start)} ${b.cliente} (${E.sedeOf(b.sede).nome})`).join("\n");
      return `📅 ${E.cap(E.dayLabel(d))}${sede ? " · " + sede.nome : ""}\n${per}${first ? "\nProssimi:\n" + first : ""}`;
    }
    return "Non ho capito 🙂 Scrivi «aiuto» per vedere i comandi.";
  }
  function ctlAction(nid, a) {
    const n = E.S.notifs.find(x => x.id === nid); if (!n) return "";
    if (a === "Conferma" && n.ref) { E.setStato(n.ref, "confermato"); return "✅ Confermato. La cliente riceve la conferma su WhatsApp."; }
    if (a === "Sposta") return "Ok: l'assistente scrive alla cliente e le propone gli orari liberi.";
    if (a === "Chiama") return "📞 Il call center la richiama adesso.";
    if (a === "Chiamo io" && n.ref) { E.leadCalled(n.ref, "Veronica"); return "Segnato: la chiami tu. Il timer si ferma."; }
    if (a === "Fai chiamare l'assistente") { if (n.ref) E.leadCalled(n.ref, "Assistente vocale"); return "🤖 L'assistente vocale la sta chiamando (simulazione)."; }
    if (a === "Cabina pronta") return "✨ Avviso inviato alla cliente: la cabina è pronta, ti aspettiamo.";
    if (a === "Apri chat") { location.hash = "inbox"; return ""; }
    return "Ok";
  }
  R.controllo = () => {
    const N = E.S.notifs.slice(-20);
    const feed = k => { const items = N.map(n => ({ ts: n.ts, html: `<div class="nmsg k-${n.kind}"><b>${{ lead: "🟠", prenotazione: "🟢", conflitto: "🔴", arrivo: "🔵", umano: "✋", ritardo: "⏰", info: "ℹ️" }[n.kind] || "•"} ${esc(n.title)}</b>${esc(n.text)}${n.actions ? `<div class="acts">${n.actions.map(a => `<button data-n="${n.id}" data-a="${esc(a)}" data-k="${k}">${esc(a)}</button>`).join("")}</div>` : ""}<span class="tm" style="display:block;text-align:right;font-size:10.5px;color:#7d8a85">${clock(n.ts)}</span></div>` }))
      .concat(ctlMe[k].map(m => ({ ts: m.ts, html: `<div class="nmsg ${m.me ? "me" : ""}" style="white-space:pre-wrap">${esc(m.t)}<span class="tm" style="display:block;text-align:right;font-size:10.5px;color:#7d8a85">${clock(m.ts)}</span></div>` }))).sort((a, b) => a.ts - b.ts);
      return items.map(i => i.html).join(""); };
    $("#v-controllo").innerHTML = `
    <div class="head-row"><div><h2>Tutto da una chat</h2><div class="muted">Veronica non apre cento chat: riceve tutto in UNA conversazione WhatsApp e in UNA Telegram, e risponde con un messaggio o un pulsante.</div></div></div>
    <div class="ctl">
      <div><div class="phone"><div class="p-head"><img src="img/logo.jpg" alt=""><div class="t"><b>BC · Centrale (WhatsApp)</b><span>notifiche e comandi · numero di esempio</span></div></div>
        <div class="p-body" id="waC">${feed("wa")}</div><form class="p-input" data-k="wa"><input placeholder="Scrivi «oggi», «lead», «aiuto»…"><button>➤</button></form></div></div>
      <div><div class="phone th-tg-ctl"><div class="p-head"><img src="img/logo.jpg" alt=""><div class="t"><b>BC Centrale bot (Telegram)</b><span>bot · esempio</span></div></div>
        <div class="p-body" id="tgC">${feed("tg")}</div><form class="p-input" data-k="tg"><input placeholder="/oggi, /lead, /aiuto…"><button style="background:#229ed9">➤</button></form></div></div>
      <div class="side card"><h3>Cosa le arriva</h3>
        <div class="rule"><span class="ic">🟠</span><div><b>Nuovo lead</b><div class="small muted">Da landing, Ads, Instagram, TikTok (da verificare): con il timer dei 5 minuti e i pulsanti "Chiamo io" / "Fai chiamare l'assistente".</div></div></div>
        <div class="rule"><span class="ic">🟢</span><div><b>Nuova prenotazione</b><div class="small muted">Chi, cosa, dove, quando e da quale canale. "Conferma" o "Sposta" in un tocco.</div></div></div>
        <div class="rule"><span class="ic">🔴</span><div><b>Doppia prenotazione evitata</b><div class="small muted">Quando due canali chiedono lo stesso posto: chi l'ha avuto e cosa è stato proposto all'altra.</div></div></div>
        <div class="rule"><span class="ic">🔵</span><div><b>Cliente arrivata</b><div class="small muted">Quando la cliente scrive "sono qui": quale cabina preparare.</div></div></div>
        <div class="rule"><span class="ic">✋</span><div><b>Serve una persona</b><div class="small muted">Domande mediche, reclami o richiesta di parlare con la titolare.</div></div></div>
        <div class="rule"><span class="ic">⏰</span><div><b>Cose da fare</b><div class="small muted">Lead non richiamati, appuntamenti da confermare, riepilogo della giornata per sede.</div></div></div>
        <p class="tiny muted">In produzione: WhatsApp Business API e bot Telegram ufficiale. In questa demo i messaggi restano nella pagina.</p></div>
    </div>`;
    ["waC", "tgC"].forEach(id => { const el = $("#" + id); el.scrollTop = el.scrollHeight; });
    document.querySelectorAll("#v-controllo form").forEach(f => f.onsubmit = e => { e.preventDefault(); const i = f.querySelector("input"), v = i.value.replace(/^\//, ""); if (!v.trim()) return; const k = f.dataset.k; ctlMe[k].push({ me: true, t: i.value, ts: E.now() }); ctlMe[k].push({ t: cmd(v), ts: E.now() + 1 }); R.controllo(); });
    document.querySelectorAll("#v-controllo .acts button").forEach(b => b.onclick = () => { const r = ctlAction(b.dataset.n, b.dataset.a); if (!r) return; ctlMe[b.dataset.k].push({ me: true, t: b.dataset.a, ts: E.now() }); ctlMe[b.dataset.k].push({ t: r, ts: E.now() + 1 }); R.controllo(); });
  };

  /* ───────── LISTINO ───────── */
  R.guida = () => Guida.render($("#v-guida"), { app: true });
  R.programma = () => BCProg.render($("#v-programma"), { esc, chB, toast, modal, clock });
  R.listino = () => {
    const cats = [...new Set(D.listino.map(x => x.cat))];
    $("#v-listino").innerHTML = `
    <div class="head-row"><div><h2>Listino che usa l'assistente</h2><div class="muted">Tutto dal listino pubblicato nello shop di beautyclinicstore.com. Prezzi a seduta o a zona; lo staff conferma sempre il prezzo finale.</div></div><input id="lq" placeholder="Cerca un trattamento…" style="min-width:240px"></div>
    <div class="note" style="margin-bottom:14px">Non pubblicato, quindi l'assistente non lo inventa e dice che lo conferma lo staff: durata delle sedute (tranne massaggio svedese 60' e massaggio zona 20'), numero di sedute, tipo di laser, promozioni attuali, controindicazioni, prezzo della Consulenza Avanzata e listino delle sedi fuori Cagliari. Le immagini del sito risalgono al 2021: i prezzi vanno ricontrollati con voi.</div>
    <div class="card"><div class="cols" id="lcols">${cats.map(c => `<div class="lcat"><h4>${esc(c)}</h4>${D.listino.filter(x => x.cat === c).map(x => `<div class="lrow" data-k="${esc(E.norm(x.cat + " " + x.n + " " + x.k))}"><span>${esc(x.n)}${x.durOk ? ` <span class="pill ok">${x.dur}'</span>` : ""}</span><b>${x.p != null ? (x.p % 1 ? x.p.toFixed(2).replace(".", ",") : x.p) + " €" : "staff"}</b></div>`).join("")}</div>`).join("")}</div></div>
    <p class="small muted">In più: Consulenza Avanzata come primo passo (anche videoconsulenza con una foto, luce naturale e senza filtri) · Telefono appuntamenti 388 736 1832 · Amministrazione 345 710 1370 · Beauty Clinic Estetica Sartoriale SCS, P.IVA 04006370920.</p>`;
    $("#lq").oninput = e => { const q = E.norm(e.target.value); document.querySelectorAll(".lrow").forEach(r => r.style.display = !q || r.dataset.k.includes(q) ? "" : "none"); };
  };

  badges(); go(location.hash.slice(1).split("?")[0] || "panoramica");
  window.__BC = { E, go, userSays: t => userSays(t), newChat: (c, e) => { newChat(c, e); R.chat(); }, chatState: () => chatState, V, vSay: t => { if (!V.agent) V.agent = LocalAgent.create("telefono"); return browserTurn(t); }, ctl: (k, t) => { ctlMe[k].push({ me: true, t, ts: E.now() }); ctlMe[k].push({ t: cmd(t), ts: E.now() + 1 }); R.controllo(); } };
})();
