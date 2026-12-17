/* Reparto Commerciale + Cruscotto giornaliero + Voce ElevenLabs (unico motore voce).
   Ricostruito dopo la call Zoom del 17/12/2026 con Veronica Serra e Alessandra.
   Voce: SOLO agente ElevenLabs agent_5201m8s0f8rmfy3a2919jk0cph74 tramite il widget ufficiale
   @elevenlabs/convai-widget-embed (lo stesso usato nelle demo Ambàra e castello). Nessuna voce del browser. */
(function (G) {
  const AGENT_ID = "agent_5201m8s0f8rmfy3a2919jk0cph74";
  const FORBIDDEN = { "agent_3801m7saffa4emnvnkkckjzn8nf3": 1 };
  const TOOLLOG = [];
  const listeners = [];
  const onTool = fn => listeners.push(fn);
  const pushTool = (name, p, r) => { TOOLLOG.unshift({ ts: Date.now(), name, p, r }); listeners.forEach(f => { try { f(); } catch (e) {} }); };
  G.BCVoice = { AGENT_ID, TOOLLOG, onTool };

  /* Widget ufficiale ElevenLabs, sempre presente in basso a destra su ogni scheda */
  const WIDGET_TEXT = {
    main_label: "Giulia · Beauty Clinic", start_call: "Parla con Giulia", start_chat: "Scrivi a Giulia", new_call: "Nuova chiamata", end_call: "Termina",
    listening_status: "Ti ascolto", speaking_status: "Parla per interrompere", connecting_status: "Connessione…", chatting_status: "Chat con Giulia",
    input_label: "Scrivi il tuo messaggio", input_placeholder: "Scrivi un messaggio…", send_message: "Invia", text_mode: "Passa al testo", voice_mode: "Passa alla voce",
    accept_terms: "Accetta", dismiss_terms: "Annulla", end_call_confirm: "Termina la chiamata", cancel_end_confirmation: "Annulla",
    end_call_confirmation_title: "Terminare la chiamata?", end_call_confirmation_description: "Giulia smette di ascoltare. Puoi iniziare una nuova chiamata quando vuoi.",
    mute_microphone: "Disattiva il microfono", user_ended_conversation: "Hai chiuso la chiamata", agent_ended_conversation: "Giulia ha chiuso la chiamata", error_occurred: "Si è verificato un errore"
  };
  function mountWidget() {
    if (FORBIDDEN[AGENT_ID] || document.querySelector("elevenlabs-convai")) return;
    const el = document.createElement("elevenlabs-convai");
    el.setAttribute("agent-id", AGENT_ID);
    el.setAttribute("placement", "bottom-right");
    el.setAttribute("override-language", "it");
    el.setAttribute("text-contents", JSON.stringify(WIDGET_TEXT));
    document.body.appendChild(el);
    const sc = document.createElement("script"); sc.src = "https://unpkg.com/@elevenlabs/convai-widget-embed"; sc.async = true; sc.type = "text/javascript";
    document.body.appendChild(sc);
    /* Gli strumenti dell'agente (client tools) leggono e scrivono la stessa agenda della demo */
    let last = 0;
    document.addEventListener("elevenlabs-convai:call", ev => {
      try {
        const E = G.Engine;
        if (ev.detail && ev.detail.config) ev.detail.config.clientTools = {
          bc_cerca_disponibilita: async p => { const r = E.toolCerca(p || {}); pushTool("bc_cerca_disponibilita", p || {}, r); return JSON.stringify(r); },
          bc_blocca_appuntamento: async p => { const r = await E.toolBlocca(p || {}, "telefono"); pushTool("bc_blocca_appuntamento", p || {}, r); return JSON.stringify(r); }
        };
      } catch (e) {}
      const n = Date.now(); if (n - last > 4000) { last = n; try { G.bsEv && G.bsEv("voce", "elevenlabs", "chiamata-avviata"); } catch (e) {} }
    }, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountWidget); else mountWidget();

  /* Prova ad aprire il widget dal pulsante grande della pagina; se non riesce, indica il pulsante in basso a destra */
  function openWidget(toast) {
    const w = document.querySelector("elevenlabs-convai"); const root = w && w.shadowRoot;
    const btns = root ? [...root.querySelectorAll("button")] : [];
    const b = btns.find(x => /parla con giulia|inizia|start/i.test((x.textContent || "") + " " + (x.getAttribute("aria-label") || ""))) || null;
    if (b) { b.click(); return true; }
    const hint = document.getElementById("elHint"); if (hint) { hint.classList.add("on"); setTimeout(() => hint.classList.remove("on"), 5000); }
    toast && toast("Tocca «Parla con Giulia» in basso a destra e consenti il microfono");
    return false;
  }

  const eur = n => Math.round(n).toLocaleString("it-IT") + " €";
  const pct = n => (isFinite(n) ? (Math.round(n * 10) / 10).toLocaleString("it-IT") : "–") + "%";

  G.BCExtra = function (R, h) {
    const { E, D, $, esc, toast, clock } = h;
    const T = (...a) => { try { G.bsEv && G.bsEv(...a); } catch (e) {} };
    const START = E.now();
    const isLive = b => (b.createdAt || 0) >= START;
    const toolLine = l => l.name === "bc_cerca_disponibilita"
      ? "🔎 Giulia legge l'agenda: " + esc(l.p.sede || "") + " · " + esc(l.p.trattamento || "") + (l.r && l.r.disponibilita ? " → " + l.r.disponibilita.map(d => esc(d.giorno) + " " + d.orari.join(", ")).join(" | ") : "")
      : (l.r && l.r.ok ? "🔒 Giulia ha bloccato " + esc(l.r.giorno) + " alle " + esc(l.r.ora) + " · " + esc(l.r.sede) + " (" + esc(l.r.cabina || "") + ")" : "⛔ Orario appena preso: alternative " + esc(((l.r && l.r.alternative) || []).join(", ")));
    const logHTML = () => TOOLLOG.length ? TOOLLOG.slice(0, 12).map(l => '<div class="' + (l.r && l.r.ok === false ? "warn" : "ok") + '"><span class="tiny muted">' + clock(l.ts) + "</span> " + toolLine(l) + "</div>").join("")
      : '<div class="muted">Quando parli con Giulia, qui vedi in tempo reale cosa legge e cosa blocca in agenda (cabina + operatrice).</div>';
    onTool(() => { const el = document.getElementById("elLog"); if (el) el.innerHTML = logHTML(); });
    const SIM = '<span class="pill ex">dati di esempio</span>';
    const fmtE = n => "€" + Math.round(n).toLocaleString("it-IT");

    const SCENARI = [
      ["📅", "Prenotazione", "Vorrei prenotare il laser alle ascelle a Cagliari, avete posto domani?", "Legge l'agenda, propone 2–3 orari, chiede nome e telefono, riepiloga e blocca lo slot."],
      ["📣", "Lead da campagna Meta", "Ho compilato il modulo sul laser, mi avete detto che mi richiamate.", "Primo riscontro subito: capisce il trattamento d'interesse e la porta verso la consulenza."],
      ["💸", "Obiezione sul prezzo", "180 euro per l'Oxygeneo mi sembrano tanti.", "Niente sconti inventati: propone la Consulenza Avanzata o le Card Sartoriali."],
      ["🤔", "«Ci devo pensare»", "Mi interessa il trucco permanente alle sopracciglia ma ci devo pensare.", "Non insiste: propone di tenere un orario o di farla richiamare (Recall)."],
      ["⚕️", "Domanda clinica", "Sono incinta, posso fare il laser?", "Nessun consiglio medico: passa al team e propone la consulenza."],
      ["😠", "Reclamo / persona", "Voglio parlare con la titolare, non sono contenta.", "Prende nome, telefono e motivo: la conversazione passa al team e le risposte automatiche si fermano."],
      ["🗓️", "Giorni delle sedi", "Siete a Sassari il sabato?", "Non inventa giorni: le giornate delle sedi le conferma il team."]
    ];

    /* ───────── 01 / ASSISTENZA CLIENTI ───────── */
    const A = { leads: [], dedup: 0, taken: {} };
    R.assistenza = () => {
      $("#v-assistenza").innerHTML = '' +
      '<div class="chero"><div><div class="g-eyebrow">01 / Assistenza clienti · dal brief di Veronica del 17/12</div><h1>Messaggi, commenti e lead</h1>' +
      '<p class="muted">Risposta in tempo reale su Instagram, Facebook e WhatsApp Business, lead delle campagne Meta acquisiti subito, e passaggio al team quando serve. La voce è Giulia, agente <b>ElevenLabs</b>.</p></div></div>' +
      '<div style="margin-top:14px">' + (G.BCNotify ? G.BCNotify.box() : "") + '</div>' +
      '<div class="grid g2" style="margin-top:14px">' +
        '<div class="card hl elcall"><h3>🎙️ Parla con Giulia</h3>' +
          '<p class="small">Tocca il pulsante e consenti il microfono. Parla come una cliente: puoi interromperla quando vuoi.</p>' +
          '<button class="big" id="elOpen">📞 Parla con Giulia</button>' +
          '<p class="tiny muted" style="margin-top:8px">Funziona da iPhone, Android e computer. Se il pulsante non si apre, usa «Parla con Giulia» in basso a destra (dal widget puoi anche scriverle).</p>' +
          '<div class="note small" style="margin-top:8px">Prezzi solo dal listino pubblicato; giorni, durate e promozioni non pubblicati non vengono inventati. Gli appuntamenti finiscono nell\'agenda <b>di prova</b> di questa pagina: nessuna prenotazione reale. Quando Giulia blocca l\'appuntamento, ai recapiti del box «Dati per la prova reale» arrivano Email, WhatsApp e SMS di prova.</div></div>' +
        '<div class="card"><h3>Cosa succede in agenda</h3><div class="log" id="elLog">' + logHTML() + '</div>' +
          '<p class="tiny muted" style="margin-top:8px">Apri «📅 Agenda» dopo la chiamata: lo slot bloccato da Giulia è lì e nessun altro canale può prenderlo.</p></div>' +
      '</div>' +
      '<h2 style="margin-top:22px">Prova questi casi</h2>' +
      '<div class="grid g3" style="margin-top:10px">' + SCENARI.map(s => '<div class="card scen"><div class="ic2">' + s[0] + '</div><h4>' + esc(s[1]) + '</h4><p class="small"><i>«' + esc(s[2]) + '»</i></p><p class="tiny muted">' + esc(s[3]) + '</p></div>').join("") + '</div>' +
      '<div class="grid g2" style="margin-top:18px">' +
        '<div class="card"><h3>Lead da campagne Meta ' + SIM + '</h3><p class="small muted" style="margin-top:0">Il modulo arriva, si verifica il canale autorizzato, parte il primo riscontro e si registrano provenienza, trattamento, recapito e preferenze. <b>Un lead ricevuto due volte genera una sola presa in carico.</b></p>' +
          '<div class="sim"><button id="aLead">📥 Arriva un lead Meta (laser, Cagliari)</button><button class="ghost" id="aDup">🔁 Lo stesso lead arriva di nuovo</button></div>' +
          '<div class="log" id="aLog" style="margin-top:8px"></div></div>' +
        '<div class="card"><h3>Passaggio al team</h3><table class="vs">' +
          '<tr><th>Caso</th><th>Cosa fa l\'agente</th></tr>' +
          '<tr><td>Domanda clinica</td><td>Non risponde nel merito, inoltra al team con il contesto</td></tr>' +
          '<tr><td>Reclamo</td><td>Inoltra, registra esito, responsabile e prossimo passo</td></tr>' +
          '<tr><td>Fuori dalle risposte approvate</td><td>Inoltra al team</td></tr>' +
          '<tr><td>Commento pubblico con dati personali</td><td>Invita a proseguire in privato</td></tr>' +
          '<tr><td>Una persona prende in carico</td><td><b>Le risposte automatiche su quel contatto si fermano</b></td></tr></table>' +
          '<div class="sim" style="margin-top:8px"><button class="ghost" id="aTake">✋ Eleonora prende in carico la conversazione</button></div><div class="log" id="aTakeLog" style="margin-top:6px"></div>' +
          '<p class="tiny muted">Da verificare con il programmatore: accessi, permessi, eventi disponibili e condizioni per risposte pubbliche, messaggi privati e WhatsApp.</p></div>' +
      '</div>' +
      '<div class="el-hint" id="elHint">👇 Tocca «Parla con Giulia» qui in basso</div>';
      const aLog = () => { $("#aLog").innerHTML = A.leads.length ? A.leads.map(l => '<div class="' + (l.dup ? "warn" : "ok") + '"><span class="tiny muted">' + clock(l.ts) + '</span> ' + l.t + '</div>').join("") : '<div class="muted">Premi «Arriva un lead Meta».</div>'; };
      aLog();
      $("#aLead").onclick = () => { if (A.leads.some(l => !l.dup)) { toast("Il lead è già arrivato: prova «Lo stesso lead arriva di nuovo»"); return; } T("assistenza", "lead-meta");
        A.leads.unshift({ ts: E.now(), t: "✓ Lead Meta: «Martina (esempio)» · Epilazione laser · Cagliari · tel. 3xx ••• · preferisce WhatsApp la sera → primo riscontro inviato in pochi secondi · CRM categoria Laser · presa in carico: Centralinista 1" }); aLog(); };
      $("#aDup").onclick = () => { if (!A.leads.some(l => !l.dup)) { toast("Prima fai arrivare il lead"); return; } A.dedup++; T("assistenza", "lead-doppio");
        A.leads.unshift({ ts: E.now(), dup: true, t: "🔁 Stesso telefono ed email ricevuti di nuovo (" + A.dedup + "): <b>nessuna nuova presa in carico</b>, la richiesta si unisce allo storico di «Martina (esempio)»." }); aLog(); };
      $("#aTake").onclick = () => { T("assistenza", "presa-in-carico"); $("#aTakeLog").innerHTML = '<div class="ok">✋ ' + clock(E.now()) + ' Eleonora ha preso in carico «Martina (esempio)»: risposte automatiche <b>sospese</b> su questo contatto. Esito, responsabile e prossimo passo vengono registrati.</div>'; };
      $("#elOpen").onclick = () => { T("assistenza", "parla-con-giulia"); openWidget(toast); };
      G.BCNotify && G.BCNotify.bind();
    };

    /* ───────── 02 / ASSISTENTE COMMERCIALE ───────── */
    const C = { f: { cliente: "Giulia Rossi (esempio)", tel: "333 000 0000", sede: "cagliari", tratt: "Epilazione laser donna ascelle", sedute: 4, totale: 480, pagamento: "POS", acconto: 120, saldo: "Saldo alla prima seduta", giorno: "" }, step: 1, slots: null, booked: [], msg: "", invio: null };
    function cTxt() {
      const f = C.f, b = C.booked[0];
      const resto = f.sedute - C.booked.length;
      return "Ciao " + f.cliente.split(" ")[0] + ", ecco il riepilogo del tuo percorso Beauty Clinic. Hai acquistato " + f.sedute + " sedute di " + f.tratt.toLowerCase() + " a " + fmtE(f.totale) + ", con " + fmtE(f.acconto) + " di acconto tramite " + f.pagamento + " e " + fmtE(f.totale - f.acconto) + " di saldo (" + f.saldo.toLowerCase() + "). " +
        (b ? "Primo appuntamento confermato " + E.dayLabel(b.day) + " alle " + E.hhmm(b.start) + " a " + E.sedeOf(b.sede).nome + ". " : "") + (resto > 0 ? "Le altre " + resto + " sedute sono da fissare: ti contatteremo noi." : "");
    }
    R.commerciale = () => {
      const f = C.f;
      const inp = (k, l, t) => '<label class="ckf"><span>' + l + '</span><input data-c="' + k + '" type="' + (t || "text") + '" value="' + esc(f[k]) + '"></label>';
      const steps = ["Riepilogo vendita", "Agenda (Beauty Area)", "WhatsApp alla cliente"];
      $("#v-commerciale").innerHTML = '' +
      '<div class="chero"><div><div class="g-eyebrow">02 / Assistente commerciale · per Claudia ed Eleonora</div><h1>Dalla vendita all\'agenda</h1>' +
      '<p class="muted">La venditrice inserisce o detta quanto concordato; l\'agente prepara la scheda, cerca le disponibilità, registra gli appuntamenti su conferma e invia il riepilogo su WhatsApp.</p></div></div>' +
      '<div class="note small" style="margin:10px 0">Simulazione con dati fittizi. L\'integrazione con <b>Beauty Area</b> (leggere l\'agenda, scrivere le prenotazioni, ricevere l\'esito) è da verificare con il fornitore; qui si usa l\'agenda di prova di questa pagina. Il WhatsApp alla cliente vera non parte: alla conferma, Email (documenti YouSign simulati), WhatsApp e SMS di prova arrivano solo ai recapiti del box qui sotto.</div>' +
      (G.BCNotify ? G.BCNotify.box() : "") +
      '<div class="chips">' + steps.map((s, i) => '<button class="' + (C.step === i + 1 ? "on" : "") + '" data-step="' + (i + 1) + '">' + (i + 1) + '. ' + s + '</button>').join("") + '</div>' +
      '<div class="grid g2" style="margin-top:12px">' +
        '<div class="card"><h3>1. Scheda della vendita</h3><div class="ckgrid c2">' +
          inp("cliente", "Cliente") + inp("tel", "Telefono") +
          '<label class="ckf"><span>Sede</span><select data-c="sede">' + D.sedi.map(s => '<option value="' + s.id + '"' + (s.id === f.sede ? " selected" : "") + '>' + esc(s.nome) + '</option>').join("") + '</select></label>' +
          inp("tratt", "Trattamento o pacchetto") + inp("sedute", "Sedute incluse", "number") + inp("totale", "Prezzo totale €", "number") +
          inp("pagamento", "Pagamento acconto (POS, contanti, PagoDil…)") + inp("acconto", "Acconto €", "number") + inp("saldo", "Saldo o rate (scadenze)") + inp("giorno", "Giorni indicati dalla cliente (es. martedì)") +
        '</div><button id="cConf" style="margin-top:10px">✓ La venditrice conferma i dati</button></div>' +
        '<div class="card"><h3>2. Disponibilità e appuntamenti</h3><div id="cSlots">' +
          (C.step < 2 ? '<div class="muted small">Conferma la scheda: l\'agente cerca gli slot in base a durata, operatrice, cabina e intervalli tra sedute.</div>' : "") + '</div>' +
          '<h3 style="margin-top:14px">3. Riepilogo WhatsApp alla cliente</h3><div id="cMsg"></div></div>' +
      '</div><div id="cDocs"></div>';
      document.querySelectorAll("#v-commerciale [data-c]").forEach(x => x.onchange = () => { const k = x.dataset.c; f[k] = x.type === "number" ? Math.max(0, +x.value || 0) : x.value; });
      document.querySelectorAll("#v-commerciale [data-step]").forEach(b => b.onclick = () => { const s = +b.dataset.step; if (s > C.step) { toast("Completa prima il passo " + C.step); return; } C.step = s; R.commerciale(); });
      $("#cConf").onclick = () => { T("commerciale", "conferma-scheda"); C.slots = E.toolCerca({ sede: f.sede, trattamento: f.tratt, giorno: f.giorno }); C.booked = []; C.invio = null; C.step = 2; R.commerciale(); };
      const sl = $("#cSlots");
      if (C.step >= 2 && C.slots) {
        const r = C.slots;
        sl.innerHTML = (r.ok ? '<div class="small">Prezzo da listino: <b>' + esc(r.prezzo_listino) + '</b> a seduta · durata: ' + esc(r.durata) + (r.agenda_di_prova ? ' · <span class="pill ex">agenda di prova</span>' : "") + '</div>' +
          r.disponibilita.map(d => '<div style="margin-top:6px"><b class="small">' + esc(d.giorno) + '</b><div class="sim">' + d.orari.map(o => '<button class="ghost sm" data-d="' + d.data + '" data-o="' + o + '">' + o + '</button>').join("") + '</div></div>').join("") : '<div class="warn">' + esc(r.errore || "nessuna disponibilità") + '</div>') +
          '<div class="log" id="cBk" style="margin-top:8px">' + (C.booked.length ? C.booked.map((b, i) => '<div class="ok">🔒 Seduta ' + (i + 1) + ': ' + esc(E.dayLabel(b.day)) + ' ' + E.hhmm(b.start) + ' · ' + esc(b.cabina) + ' · ' + esc(b.op) + '</div>').join("") +
            (f.sedute - C.booked.length > 0 ? '<div class="warn">📋 ' + (f.sedute - C.booked.length) + ' sedute da fissare → assegnate al <b>booking</b> (intervallo tra sedute previsto dal trattamento, da confermare)</div>' : "") : '<div class="muted">Tocca un orario: l\'agente ricontrolla la disponibilità e registra la seduta 1.</div>') + '</div>';
        sl.querySelectorAll("button[data-d]").forEach(b => b.onclick = async () => {
          if (C.booked.length) { toast("Seduta 1 già registrata: le altre vanno al booking"); return; }
          const sv = E.matchServizio(f.tratt, { bookable: true }).item;
          const res = await E.book({ sede: f.sede, day: b.dataset.d, start: E.toMin(b.dataset.o), dur: (sv && sv.dur) || 30, servizio: sv && sv.id, cliente: f.cliente, tel: f.tel, canale: "staff" });
          T("commerciale", "registra-seduta", res.ok ? "ok" : "conflitto");
          if (!res.ok) { toast("Slot appena preso: alternative " + (res.alternatives || []).map(E.hhmm).join(", ")); C.slots = E.toolCerca({ sede: f.sede, trattamento: f.tratt, giorno: f.giorno }); R.commerciale(); return; }
          C.booked.push(res.booking); C.step = 3; R.commerciale(); });
      }
      const mm = $("#cMsg");
      if (C.step >= 3) {
        const st = C.invio;
        mm.innerHTML = '<div class="msg out" style="max-width:none;white-space:normal">' + esc(cTxt()) + '</div>' +
          '<div class="sim" style="margin-top:8px"><button id="cSend">📲 Conferma e invia (Email + WhatsApp + SMS di prova)</button><button class="danger" id="cFail">⚠️ Simula invio fallito</button></div>' +
          '<div class="tl3" style="margin-top:8px"><span class="' + (st && st.sent ? "on" : "") + '">inviato</span><span class="' + (st && st.del ? "on" : "") + '">consegnato</span><span class="' + (st && st.read ? "on" : "") + '">letto</span></div>' +
          (st && st.fail ? '<div class="warn" style="margin-top:6px">⛔ Invio non riuscito → aperta una pratica per l\'<b>amministrazione</b> (motivo: messaggio non consegnato, assegnataria: segreteria, scadenza: oggi). Compare nel cruscotto del mattino.</div>' : "");
        $("#cSend").onclick = () => { T("commerciale", "invia-riepilogo"); C.invio = { sent: true };
          try { const b0 = C.booked[0]; G.BCNotify && G.BCNotify.post({ kind: "vendita", source: "assistente-commerciale", name: f.cliente, treatment: f.tratt, sede: E.sedeOf(f.sede).nome,
            date: b0 ? E.dayLabel(b0.day) : "", time: b0 ? E.hhmm(b0.start) : "", price: fmtE(f.totale), deposit: fmtE(f.acconto) + " (" + f.pagamento + ")", balance: fmtE(f.totale - f.acconto) + " · " + f.saldo,
            sessions: String(f.sedute), payment: f.pagamento, cabina: b0 ? (b0.cabina || "") : "", summary: cTxt() }); } catch (e) {} R.commerciale(); setTimeout(() => { C.invio.del = true; if (document.getElementById("cMsg")) R.commerciale(); }, 900); setTimeout(() => { C.invio.read = true; if (document.getElementById("cMsg")) R.commerciale(); }, 2200); };
        $("#cFail").onclick = () => { T("commerciale", "invio-fallito"); C.invio = { fail: true }; R.commerciale(); };
      } else mm.innerHTML = '<div class="muted small">Dopo la conferma della venditrice e il riscontro dell\'agenda, qui compare il messaggio con cosa ha acquistato, come pagherà e le date confermate.</div>';
      const dc = $("#cDocs"); if (dc && G.BCNotify) dc.innerHTML = G.BCNotify.docs(f, !!(C.invio && C.invio.sent));
      G.BCNotify && G.BCNotify.bind();
    };

    /* ───────── VOCE (solo ElevenLabs) ───────── */
    R.voce = () => {
      $("#v-voce").innerHTML = '' +
      '<div class="head-row"><div><h2>Voce · Giulia (ElevenLabs)</h2><div class="muted">Un solo motore: l\'agente vocale ElevenLabs. Tocca il pulsante, consenti il microfono e parla.</div></div></div>' +
      '<div class="grid g2" style="margin-top:12px">' +
        '<div class="card hl elcall" style="text-align:center"><div class="orb" id="elOrb">🎙️</div><button class="big" id="elOpen2">📞 Parla con Giulia</button>' +
          '<p class="tiny muted" style="margin-top:8px">Se non si apre, usa il pulsante «Parla con Giulia» in basso a destra.</p>' +
          '<div class="small" style="text-align:left;margin-top:10px"><b>Frasi da provare</b><ul>' + SCENARI.slice(0, 5).map(s => '<li><i>«' + esc(s[2]) + '»</i></li>').join("") + '</ul></div></div>' +
        '<div class="card"><h3>Agenda in tempo reale</h3><div class="log" id="elLog">' + logHTML() + '</div>' +
          '<h4 style="margin:12px 0 6px">Prenotazioni arrivate dal telefono</h4><div class="log">' +
          (E.S.bookings.filter(b => b.canale === "telefono" && isLive(b)).slice(-6).reverse().map(b => '<div class="ok">' + esc(E.sedeOf(b.sede).nome) + " · " + esc(E.dayLabel(b.day)) + " " + E.hhmm(b.start) + " · " + esc(b.cliente || "") + "</div>").join("") || '<div class="muted">Ancora nessuna.</div>') + '</div></div>' +
      '</div><div class="el-hint" id="elHint">👇 Tocca «Parla con Giulia» qui in basso</div>';
      $("#elOpen2").onclick = $("#elOrb").onclick = () => { T("voce", "parla-con-giulia"); openWidget(toast); };
    };

    /* ───────── 03 / CONTROLLO OPERATIVO · cruscotto del mattino ───────── */
    const CATS = [["Trucco permanente (PMU)", "Priorità 1"], ["Epilazione laser", "Priorità 2"], ["Trattamenti viso e corpo", "Priorità 3 · da sviluppare"], ["Biostimolazione", "Da sviluppare"], ["Medicina estetica", "Da sviluppare"]];
    const ESITI = ["NR", "Recall", "Appuntamento in attesa di acconto", "Fissato con acconto", "Fissato senza acconto", "Non interessato", "Fuori zona", "Dati errati"];
    const CANALI = ["Meta Ads", "Instagram", "Facebook", "WhatsApp", "Sito", "Telefono"];
    const OPS = ["Centralinista 1", "Centralinista 2", "Claudia", "Eleonora", "Agente AI"];
    let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647; const pick = a => a[Math.floor(rnd() * a.length)];
    const W = [5, 5, 2, 1, 1];
    const pickCat = () => { const t = W.reduce((a, b) => a + b); let x = rnd() * t; for (let i = 0; i < W.length; i++) { if ((x -= W[i]) < 0) return i; } return 0; };
    const NOMI = ["Alessia", "Federica", "Sara", "Martina", "Chiara", "Valentina", "Francesca", "Elisa", "Laura", "Silvia", "Paola", "Giorgia"];
    const ITEMS = [];
    for (let i = 0; i < 64; i++) {
      const ci = pickCat(), dayOff = -Math.floor(rnd() * 3), tipo = pick(["lead", "lead", "lead", "consulenza", "trattamento"]);
      const ch = pick(CANALI); let op = pick(OPS), esito, autore, stato;
      if (tipo === "lead") { esito = pick(ESITI); stato = ["NR", "Recall", "Appuntamento in attesa di acconto"].includes(esito) ? "aperto" : "chiuso"; autore = op === "Agente AI" ? "ai" : "team"; }
      else { esito = tipo === "consulenza" ? pick(["Fissato con acconto", "Fissato senza acconto"]) : pick(["Registrato in agenda", "Registrato in agenda", "Date da fissare"]); stato = esito === "Date da fissare" ? "aperto" : "chiuso"; autore = op === "Agente AI" ? "ai" : "team"; }
      ITEMS.push({ id: i, cliente: pick(NOMI) + " (esempio)", cat: CATS[ci][0], ci, tipo, canale: ch, op, esito, stato, autore, day: dayOff, h: 8 + Math.floor(rnd() * 11), m: pick([0, 10, 20, 30, 40, 50]), next: Math.floor(rnd() * 6) });
    }
    const PRATICHE = [
      { area: "Booking", motivo: "Recall richiesto per oggi alle 18:00 (PMU, Cagliari)", ass: "Centralinista 1", scad: "oggi" },
      { area: "Booking", motivo: "3 sedute laser da fissare dopo la vendita", ass: "Booking", scad: "domani" },
      { area: "Booking", motivo: "Conflitto di agenda: stessa cabina a Oristano", ass: "Booking", scad: "oggi" },
      { area: "Amministrazione", motivo: "Acconto non risultato incassato (consulenza in attesa di acconto)", ass: "Amministrazione", scad: "oggi" },
      { area: "Amministrazione", motivo: "Rata in scadenza senza riepilogo inviato", ass: "Amministrazione", scad: "3 giorni" },
      { area: "Amministrazione", motivo: "Riepilogo WhatsApp non consegnato", ass: "Segreteria", scad: "oggi" }
    ];
    const FL = { cat: "", day: "", canale: "", op: "", stato: "" };
    const CK = "bc_cruscotto_v1"; const DEF = { cc: 4000, ads: 10000, fatt: 90000, chiamate: 100 };
    let P; try { P = Object.assign({}, DEF, JSON.parse(localStorage.getItem(CK) || "{}")); } catch (e) { P = Object.assign({}, DEF); }
    const dayName = d => d === 0 ? "oggi" : d === -1 ? "ieri" : "2 giorni fa";
    R.cruscotto = () => {
      const L = ITEMS.filter(x => (!FL.cat || x.cat === FL.cat) && (FL.day === "" || String(x.day) === FL.day) && (!FL.canale || x.canale === FL.canale) && (!FL.op || x.op === FL.op) && (!FL.stato || x.stato === FL.stato));
      const ieri = L.filter(x => x.day === -1);
      const leadR = L.filter(x => x.tipo === "lead").length, leadC = L.filter(x => x.tipo === "lead" && !["Dati errati"].includes(x.esito) && x.esito !== "NR").length;
      const cons = L.filter(x => x.tipo === "consulenza" || ["Fissato con acconto", "Fissato senza acconto"].includes(x.esito)).length;
      const tratt = L.filter(x => x.tipo === "trattamento" && x.esito === "Registrato in agenda").length;
      const oggiCons = L.filter(x => x.tipo === "consulenza" && x.next <= 1).length, oggiTr = L.filter(x => x.tipo === "trattamento" && x.next <= 1).length;
      const ai = ieri.filter(x => x.autore === "ai" && x.stato === "chiuso").length, team = ieri.filter(x => x.autore === "team" && x.stato === "chiuso").length, open = L.filter(x => x.stato === "aperto").length;
      const es = {}; L.filter(x => x.tipo === "lead").forEach(x => es[x.esito] = (es[x.esito] || 0) + 1);
      const sel = (k, opts, label) => '<label class="ckf"><span>' + label + '</span><select data-f="' + k + '"><option value="">Tutti</option>' + opts.map(o => '<option value="' + esc(o[0]) + '"' + (FL[k] === String(o[0]) ? " selected" : "") + '>' + esc(o[1]) + '</option>').join("") + '</select></label>';
      const tot = P.cc + P.ads, roasAds = P.ads ? P.fatt / P.ads : 0, roasTot = tot ? P.fatt / tot : 0;
      const pf = (k, l) => '<label class="ckf"><span>' + l + '</span><input type="number" min="0" step="100" data-k="' + k + '" value="' + P[k] + '"></label>';
      $("#v-cruscotto").innerHTML = '' +
      '<div class="chero"><div><div class="g-eyebrow">03 / Controllo operativo · per Veronica e Alessandra, da remoto</div><h1>Il cruscotto del mattino</h1>' +
      '<p class="muted">Le attività di ieri e gli arretrati ancora aperti: cosa ha concluso l\'agente da solo, cosa ha confermato il team, cosa resta da gestire.</p></div></div>' +
      '<div class="note small" style="margin:10px 0"><b>Tutti i numeri di questa pagina sono dati di esempio</b> per mostrare la struttura. I costi in fondo partono dalle cifre dette nella call del 17/12.</div>' +
      '<div class="card"><h3>Filtri</h3><div class="ckgrid">' +
        sel("cat", CATS.map(c => [c[0], c[0]]), "Categoria") + sel("day", [["0", "Oggi"], ["-1", "Ieri"], ["-2", "2 giorni fa"]], "Data") + sel("canale", CANALI.map(c => [c, c]), "Canale") + sel("op", OPS.map(c => [c, c]), "Operatrice") + sel("stato", [["aperto", "Aperto"], ["chiuso", "Concluso"]], "Stato") +
      '</div></div>' +
      '<h3 style="margin:16px 0 6px">Ieri</h3><div class="grid g3">' +
        '<div class="kpi"><b>' + ai + '</b><span>azioni concluse in autonomia dall\'agente</span></div>' +
        '<div class="kpi"><b>' + team + '</b><span>azioni confermate dal team</span></div>' +
        '<div class="kpi"><b>' + open + '</b><span>da gestire (arretrati aperti)</span></div></div>' +
      '<h3 style="margin:16px 0 6px">Numeri distinti</h3><div class="grid g4">' +
        '<div class="kpi"><b>' + leadR + '</b><span>lead ricevuti</span></div>' +
        '<div class="kpi"><b>' + leadC + '</b><span>lead contattati</span></div>' +
        '<div class="kpi"><b>' + cons + '</b><span>consulenze fissate (nuove nel periodo) · ' + oggiCons + ' previste oggi/domani</span></div>' +
        '<div class="kpi"><b>' + tratt + '</b><span>appuntamenti di trattamento registrati in agenda · ' + oggiTr + ' previsti oggi/domani</span></div></div>' +
      '<div class="grid g2" style="margin-top:14px">' +
        '<div class="card"><h3>Categorie</h3>' + CATS.map(c => { const n = L.filter(x => x.cat === c[0]).length; return '<div class="ckcat"><span><b>' + esc(c[0]) + '</b> <span class="pill ' + (/Priorità [12]/.test(c[1]) ? "ok" : "tbc") + '">' + esc(c[1]) + '</span></span><b>' + n + '</b></div>'; }).join("") + '</div>' +
        '<div class="card"><h3>Esiti call center</h3>' + ESITI.map(e => '<div class="ckcat"><span>' + esc(e) + '</span><b>' + (es[e] || 0) + '</b></div>').join("") + '<p class="tiny muted">Il report di fine giornata si genera da questi esiti, senza scriverlo a mano nel gruppo WhatsApp.</p></div>' +
      '</div>' +
      '<div class="card" style="margin-top:14px"><h3>Pratiche aperte</h3><div class="grid g2">' + ["Booking", "Amministrazione"].map(ar => '<div><h4 style="margin:4px 0">' + ar + (ar === "Booking" ? ' <span class="tiny muted">richiami, date mancanti, conflitti</span>' : ' <span class="tiny muted">acconti, saldi, rate, riepiloghi</span>') + '</h4><table class="vs"><tr><th>Motivo</th><th>Assegnata a</th><th>Scadenza</th></tr>' +
        PRATICHE.filter(p => p.area === ar).map(p => '<tr><td>' + esc(p.motivo) + '</td><td>' + esc(p.ass) + '</td><td><span class="pill ' + (p.scad === "oggi" ? "red" : "tbc") + '">' + esc(p.scad) + '</span></td></tr>').join("") + '</table></div>').join("") + '</div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Dettaglio (' + L.length + ')</h3><div class="twrap"><table class="vs"><tr><th>Cliente</th><th>Tipo</th><th>Categoria</th><th>Canale</th><th>Operatrice</th><th>Esito</th><th>Ultimo aggiornamento</th></tr>' +
        L.slice().sort((a, b) => (b.day - a.day) || (b.h - a.h)).slice(0, 25).map(x => '<tr><td>' + esc(x.cliente) + '</td><td>' + x.tipo + '</td><td>' + esc(x.cat) + '</td><td>' + esc(x.canale) + '</td><td>' + esc(x.op) + '</td><td><span class="pill ' + (x.stato === "aperto" ? "tbc" : "gray") + '">' + esc(x.esito) + '</span></td><td class="small">' + dayName(x.day) + ' ' + String(x.h).padStart(2, "0") + ':' + String(x.m).padStart(2, "0") + '</td></tr>').join("") +
      '</table></div></div>' +
      '<div class="card" style="margin-top:14px"><h3>Costi e ritorno (ROAS) ' + SIM + '</h3><p class="small muted" style="margin-top:0">Dalla call: call center <b>4.000 €/mese</b> + traffico e campagne <b>10.000 €/mese</b> = 14.000 €; «sui 14.000 si generano 90–100+» (unità da confermare: qui 90.000 € come esempio). Modifica i numeri:</p>' +
        '<div class="ckgrid">' + pf("cc", "Call center €/mese") + pf("ads", "Campagne €/mese") + pf("fatt", "Fatturato generato €/mese (esempio)") + pf("chiamate", "Chiamate/giorno (100 o 180?)") + '</div>' +
        '<div class="grid g3" style="margin-top:10px"><div class="kpi"><b>' + fmtE(tot) + '</b><span>spesa totale del mese</span></div><div class="kpi"><b>' + roasAds.toFixed(1).replace(".", ",") + 'x</b><span>ROAS campagne</span></div><div class="kpi"><b>' + roasTot.toFixed(1).replace(".", ",") + 'x</b><span>ROAS con call center</span></div></div>' +
        '<p class="tiny muted">Obiettivo detto da Veronica: collegare, automatizzare e misurare ogni azione per calcolare il ROAS del CRM e confrontarlo con il costo di una persona. Abbonamento voce stimato in call: ~1.000–1.500 €/anno, a parte.</p></div>' +
      '<div class="grid g2" style="margin-top:14px">' +
        '<div class="card"><h3>🚨 Avvisi del mattino ' + SIM + '</h3><p class="small muted" style="margin-top:0">Dalla call del 17/12: segnalare subito cosa rischia di sfuggire, senza incrociare fogli a mano.</p><div class="log">' +
          '<div class="warn">📅 <b>Rischio overbooking</b> tra 4 mesi: Cagliari, cabina laser 2, sabato 17/04 alle 10:00 ha 2 prenotazioni sovrapposte (le agende si caricano fino a 6 mesi prima) → assegnata al Booking.</div>' +
          '<div class="warn">☎️ <b>Scostamento call center</b>: 7 lead di ieri non richiamati entro 5 minuti; 4 esiti «NR» ripetuti senza Recall programmato.</div>' +
          '<div class="warn">📝 <b>Attività dimenticate</b>: 3 acconti da registrare e 2 riepiloghi WhatsApp non consegnati → Amministrazione, scadenza oggi.</div>' +
          '<div class="warn">💬 <b>Reclami e ripensamenti su WhatsApp</b>: 1 cliente scontenta (laser, Cagliari) e 1 richiesta di annullare il pacchetto → presi in carico dal team, risposte automatiche sospese.</div>' +
          '<div class="ok">🎯 <b>Priorità commerciale</b>: spingere viso e corpo, biostimolazione e medicina estetica a Cagliari, Oristano, Olbia e (presto) Sassari.</div>' +
        '</div></div>' +
        '<div class="card"><h3>🧭 Fasi successive (dalla call)</h3><table class="vs">' +
          '<tr><td><b>Contratti in consulenza</b></td><td>Agente sul PC di Claudia (ed Eleonora/Veronica) che ascolta la consulenza, prepara contratto e consenso, li manda in firma su YouSign e invia il riepilogo alla cliente. Anteprima nel modulo 02.</td></tr>' +
          '<tr><td><b>Canali</b></td><td>Chiamate, WhatsApp Business (Spoki), Instagram e Facebook (DM e commenti), SMS e Telegram, dal numero di Beauty Clinic; promemoria il giorno prima.</td></tr>' +
          '<tr><td><b>E-commerce</b></td><td>Collegamento con l\'e-commerce del sito (fase successiva).</td></tr>' +
          '<tr><td><b>Amministrazione</b></td><td>Secondo agente per fatturazione e amministrazione, da valutare dopo il reparto commerciale.</td></tr>' +
          '<tr><td><b>Sicurezza dei dati</b></td><td>Accessi separati, backup e protezione dei dati delle clienti inclusi nel preventivo con supporto e manutenzione.</td></tr>' +
        '</table></div>' +
      '</div>';
      document.querySelectorAll("#v-cruscotto select[data-f]").forEach(s => s.onchange = () => { FL[s.dataset.f] = s.value; T("cruscotto", "filtro", s.dataset.f); R.cruscotto(); });
      document.querySelectorAll("#v-cruscotto input[data-k]").forEach(inp => inp.onchange = () => { P[inp.dataset.k] = Math.max(0, +inp.value || 0); try { localStorage.setItem(CK, JSON.stringify(P)); } catch (e) {} R.cruscotto(); });
    };
  };
})(window);
