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
      : '<div class="muted">Quando parli con Giulia, qui vedi in tempo reale cosa legge e cosa blocca nell\'agenda unica (cabina + operatrice).</div>';
    onTool(() => { const el = document.getElementById("elLog"); if (el) el.innerHTML = logHTML(); });

    const SCENARI = [
      ["📅", "Prenotazione", "Vorrei prenotare il laser alle ascelle a Cagliari, avete posto domani?", "Legge l'agenda vera, propone 2–3 orari, chiede nome e telefono, riepiloga e blocca lo slot."],
      ["💸", "Obiezione sul prezzo", "Ho visto la pubblicità, ma 180 euro per l'Oxygeneo mi sembrano tanti.", "Risponde con garbo, niente sconti inventati: propone la Consulenza Avanzata o le Card Sartoriali."],
      ["🤔", "«Ci devo pensare»", "Mi interessa il needling ma ci devo pensare.", "Non insiste: propone di tenere un orario senza impegno o di farti richiamare quando preferisci."],
      ["⚕️", "Domanda delicata", "Sono incinta, posso fare il laser?", "Nessun consiglio medico: propone la Consulenza Avanzata e passa allo staff."],
      ["🔁", "Gestione cliente", "Devo spostare il mio appuntamento di martedì a Olbia.", "Chiede nome, giorno e telefono; lo staff gestisce la modifica e la cliente riceve conferma."],
      ["📣", "Lead da campagna", "Ho lasciato i miei dati sulla vostra pagina del laser.", "Ringrazia, capisce cosa le interessa e la porta subito verso un orario o la consulenza."],
      ["🗓️", "Giorni e orari", "Siete aperti il sabato a Sassari?", "Non inventa giorni: dice che i giorni di quella sede li conferma lo staff."]
    ];

    /* ───────── REPARTO COMMERCIALE ───────── */
    R.commerciale = () => {
      $("#v-commerciale").innerHTML = '' +
      '<div class="chero"><div><div class="g-eyebrow">Fase 1 · come concordato nella call del 17 dicembre</div><h1>Reparto Commerciale</h1>' +
      '<p class="muted">Prenotazioni, autoprenotazione, dubbi, obiezioni e gestione della cliente: un passo alla volta. Giulia è un agente vocale <b>ElevenLabs</b> collegato alla stessa agenda unica delle 5 sedi.</p></div></div>' +
      '<div class="grid g2" style="margin-top:14px">' +
        '<div class="card hl elcall"><h3>🎙️ Parla con Giulia</h3>' +
          '<p class="small">Tocca il pulsante e consenti il microfono. Parla normalmente, come una cliente al telefono: puoi interromperla quando vuoi.</p>' +
          '<button class="big" id="elOpen">📞 Parla con Giulia</button>' +
          '<p class="tiny muted" style="margin-top:8px">Funziona da iPhone, Android e computer (Safari, Chrome). Se il pulsante non si apre, usa «Parla con Giulia» in basso a destra. Dal widget puoi anche scriverle.</p>' +
          '<div class="note small" style="margin-top:8px">Voce e risposte: agente ElevenLabs dedicato a questa demo. Prezzi solo dal listino pubblicato; giorni, durate e promozioni non pubblicati non vengono inventati. Gli appuntamenti finiscono nell\'agenda <b>di prova</b> di questa pagina: nessuna prenotazione reale.</div></div>' +
        '<div class="card"><h3>Cosa succede nell\'agenda</h3><div class="log" id="elLog">' + logHTML() + '</div>' +
          '<p class="tiny muted" style="margin-top:8px">Apri «📅 Agenda» dopo la chiamata: lo slot bloccato da Giulia è lì, e nessun altro canale può prenderlo (niente overbooking).</p></div>' +
      '</div>' +
      '<h2 style="margin-top:24px">Prova questi scenari</h2><p class="muted" style="margin:0">Dì la frase (o qualcosa di simile) a Giulia. Sono i casi del reparto commerciale di cui abbiamo parlato.</p>' +
      '<div class="grid g3" style="margin-top:10px">' + SCENARI.map(s => '<div class="card scen"><div class="ic2">' + s[0] + '</div><h4>' + esc(s[1]) + '</h4><p class="small"><i>«' + esc(s[2]) + '»</i></p><p class="tiny muted">' + esc(s[3]) + '</p></div>').join("") + '</div>' +
      '<h2 style="margin-top:24px">Le 5 attività della fase 1</h2>' +
      '<table class="vs"><tr><th>Attività</th><th>Cosa fa il sistema</th><th>In questa demo</th></tr>' +
        '<tr><td><b>Prenotazioni</b></td><td>Risponde, propone orari liberi veri e blocca cabina + operatrice nell\'agenda unica.</td><td><span class="pill ok">da provare a voce</span></td></tr>' +
        '<tr><td><b>Autoprenotazione</b></td><td>La cliente sceglie da sola giorno e ora (voce, chat, sito); lo slot si blocca subito.</td><td><span class="pill ok">voce + scritta</span></td></tr>' +
        '<tr><td><b>Dubbi e domande</b></td><td>Trattamenti, prezzi del listino, sedi; ciò che non è pubblicato lo conferma lo staff.</td><td><span class="pill ok">da provare</span></td></tr>' +
        '<tr><td><b>Obiezioni</b></td><td>Prezzo, «ci penso», paura, distanza: risposte gentili, mai sconti o promesse inventate.</td><td><span class="pill ok">da provare</span></td></tr>' +
        '<tr><td><b>Gestione cliente</b></td><td>Spostare, cancellare, richiamare, conferma il giorno prima, storico unico per cliente.</td><td><span class="pill tbc">parziale · si completa con i vostri dati</span></td></tr>' +
      '</table>' +
      '<div class="grid g2" style="margin-top:18px">' +
        '<div class="card"><h3>Come diventa la vostra Giulia</h3><ul class="small">' +
          '<li>Si allena con i <b>dati reali</b> di Beauty Clinic (trattamenti, giorni, cabine, operatrici, obiezioni frequenti).</li>' +
          '<li>Servono circa <b>due settimane di prove</b> con una persona che conosce bene il centro.</li>' +
          '<li>La fluidità si regola: tempi di risposta, voce, modo di parlare. La voce si può cambiare se il volume di chiamate lo rende conveniente.</li></ul></div>' +
        '<div class="card"><h3>Fasi successive (dalla call, non incluse in questa demo)</h3><ul class="small">' +
          '<li>Canali scritti: SMS, WhatsApp, Facebook e Instagram (commenti e messaggi), Telegram.</li>' +
          '<li>Contatto in pochi secondi per ogni nuovo lead, da un numero di Beauty Clinic; conferme il giorno prima.</li>' +
          '<li>Contratti in consulenza: ascolta, prepara il contratto, lo fa firmare e invia il riepilogo d\'acquisto.</li>' +
          '<li>Collegamento al futuro e-commerce; poi un agente separato per amministrazione e fatturazione.</li>' +
          '<li>Sicurezza dei dati delle clienti fin dal primo giorno.</li></ul></div>' +
      '</div>' +
      '<div class="el-hint" id="elHint">👇 Tocca «Parla con Giulia» qui in basso</div>';
      $("#elOpen").onclick = () => { T("commerciale", "parla-con-giulia"); openWidget(toast); };
    };

    /* ───────── DEMO VOCE (solo ElevenLabs) ───────── */
    R.voce = () => {
      $("#v-voce").innerHTML = '' +
      '<div class="head-row"><div><h2>Demo voce · Giulia (ElevenLabs)</h2><div class="muted">Un solo motore: l\'agente vocale ElevenLabs. Tocca il pulsante, consenti il microfono e parla.</div></div></div>' +
      '<div class="grid g2" style="margin-top:12px">' +
        '<div class="card hl elcall" style="text-align:center"><div class="orb" id="elOrb">🎙️</div>' +
          '<button class="big" id="elOpen2">📞 Parla con Giulia</button>' +
          '<p class="tiny muted" style="margin-top:8px">Se non si apre, usa il pulsante «Parla con Giulia» in basso a destra.</p>' +
          '<div class="small" style="text-align:left;margin-top:10px"><b>Frasi da provare</b><ul>' + SCENARI.slice(0, 5).map(s => '<li><i>«' + esc(s[2]) + '»</i></li>').join("") + '</ul></div></div>' +
        '<div class="card"><h3>Agenda in tempo reale</h3><div class="log" id="elLog">' + logHTML() + '</div>' +
          '<h4 style="margin:12px 0 6px">Prenotazioni arrivate dal telefono</h4><div class="log" id="elNew">' +
          (E.S.bookings.filter(b => b.canale === "telefono" && isLive(b)).slice(-6).reverse().map(b => '<div class="ok">' + esc(E.sedeOf(b.sede).nome) + " · " + esc(E.dayLabel(b.day)) + " " + E.hhmm(b.start) + " · " + esc(b.cliente || "") + "</div>").join("") || '<div class="muted">Ancora nessuna.</div>') +
          '</div></div>' +
      '</div>' +
      '<div class="el-hint" id="elHint">👇 Tocca «Parla con Giulia» qui in basso</div>';
      $("#elOpen2").onclick = $("#elOrb").onclick = () => { T("voce", "parla-con-giulia"); openWidget(toast); };
    };

    /* ───────── CRUSCOTTO GIORNALIERO ───────── */
    const CK = "bc_cruscotto_v1";
    const DEF = { cc: 4000, ads: 10000, fatt: 90000, lead: 900, chiamate: 100 };
    let P; try { P = Object.assign({}, DEF, JSON.parse(localStorage.getItem(CK) || "{}")); } catch (e) { P = Object.assign({}, DEF); }
    const saveP = () => { try { localStorage.setItem(CK, JSON.stringify(P)); } catch (e) {} };

    function occupancy(sede, day) {
      const s = E.sedeOf(sede); const cap = s.cabine.length * 600;
      const mins = E.S.bookings.filter(b => b.sede === sede && b.day === day && b.stato !== "cancellato").reduce((a, b) => a + (b.dur || 0), 0);
      return Math.min(100, 100 * mins / cap);
    }
    R.cruscotto = () => {
      const tot = P.cc + P.ads;
      const roasAds = P.ads ? P.fatt / P.ads : 0, roasTot = tot ? P.fatt / tot : 0;
      const bk = E.S.bookings.filter(b => b.stato !== "cancellato");
      const pren = Math.max(1, Math.round(P.lead * 0.32));
      const costoPren = tot / pren;
      const byCh = {}; bk.forEach(b => byCh[b.canale || "altro"] = (byCh[b.canale || "altro"] || 0) + 1);
      const live = bk.filter(isLive).length;
      const leads = E.S.leads, called = leads.filter(l => l.calledAt), in5 = called.filter(l => l.calledAt - l.ts <= 5 * 60000).length;
      const late = leads.filter(l => l.stato === "da_chiamare" && E.now() - l.ts > 5 * 60000).length;
      const cat = {}; bk.forEach(b => { const sv = E.servOf(b.servizio); const c = sv ? sv.cat : "Altro"; cat[c] = (cat[c] || 0) + 1; });
      const catMax = Math.max(1, ...Object.values(cat));
      const occRows = D.sedi.map(s => { const ds = E.days(s.id).slice(0, 5); return { s, cells: ds.map(d => ({ d, o: occupancy(s.id, d) })) }; });
      const hot = []; occRows.forEach(r => r.cells.forEach(c => { if (c.o >= 80) hot.push(r.s.nome + " · " + E.dayLabel(c.d) + " (" + Math.round(c.o) + "%)"); }));
      const field = (k, label) => '<label class="ckf"><span>' + label + '</span><input type="number" min="0" step="100" data-k="' + k + '" value="' + P[k] + '"></label>';
      $("#v-cruscotto").innerHTML = '' +
      '<div class="head-row"><div><h2>📊 Cruscotto di controllo giornaliero</h2><div class="muted">Tutto in una pagina, senza incrociare dati a mano: costi, ritorno (ROAS), conversioni, call center e allerta overbooking.</div></div></div>' +
      '<div class="note" style="margin:10px 0"><b>Dati di simulazione.</b> I costi partono dalle cifre dette nella call del 17/12 (call center <b>4.000 €/mese</b>, traffico e campagne <b>10.000 €/mese</b>, totale 14.000 €). Fatturato, lead e tasso di conversione sono <b>esempi</b> da sostituire con i vostri dati reali: cambia i numeri qui sotto e il cruscotto si ricalcola.</div>' +
      '<div class="card"><h3>Parametri del mese <span class="pill ex">modificabili</span></h3><div class="ckgrid">' +
        field("cc", "Call center €/mese") + field("ads", "Traffico e campagne €/mese") + field("fatt", "Fatturato generato €/mese (esempio)") + field("lead", "Lead del mese (esempio)") + field("chiamate", "Chiamate al giorno (da confermare: 100 o 180?)") +
      '</div><p class="tiny muted">In call: «sui 14.000 si generano 90–100+», con conversioni anche nei mesi successivi. L\'unità va confermata: qui è usata come 90.000 € solo come esempio.</p></div>' +
      '<div class="grid g4" style="margin-top:12px">' +
        '<div class="kpi"><b>' + eur(tot) + '</b><span>spesa totale del mese (call center + campagne)</span></div>' +
        '<div class="kpi"><b>' + roasAds.toFixed(1).replace(".", ",") + 'x</b><span>ROAS campagne (fatturato ÷ spesa campagne)</span></div>' +
        '<div class="kpi"><b>' + roasTot.toFixed(1).replace(".", ",") + 'x</b><span>ROAS totale con call center (fatturato ÷ 14.000 €)</span></div>' +
        '<div class="kpi"><b>' + eur(costoPren) + '</b><span>costo per prenotazione (esempio, conversione 32%)</span></div>' +
      '</div>' +
      '<div class="grid g2" style="margin-top:14px">' +
        '<div class="card"><h3>Call center: persona vs assistente</h3><table class="vs">' +
          '<tr><th></th><th>Oggi</th><th>Con l\'assistente</th></tr>' +
          '<tr><td>Costo</td><td>' + eur(P.cc) + '/mese</td><td>Abbonamento voce stimato in call: ~1.000–1.500 €/anno (a parte); il resto nel preventivo</td></tr>' +
          '<tr><td>Chiamate/giorno</td><td>' + P.chiamate + ' (da confermare)</td><td>tutte, anche in contemporanea, 24/7</td></tr>' +
          '<tr><td>Nuovo lead</td><td>da richiamare entro 5 minuti</td><td>contatto in pochi secondi</td></tr>' +
          '<tr><td>Misura</td><td>dati da incrociare a mano</td><td>ogni chiamata contata e collegata alla prenotazione</td></tr></table>' +
          '<p class="tiny muted">Obiettivo detto da Veronica: collegare, automatizzare e misurare ogni azione per calcolare il ROAS del CRM e confrontarlo con il costo di una persona.</p></div>' +
        '<div class="card"><h3>Oggi nell\'agenda demo <span class="pill ex">dati di esempio</span></h3><div class="grid g2">' +
          '<div class="kpi"><b>' + bk.length + '</b><span>appuntamenti in agenda</span></div>' +
          '<div class="kpi"><b>' + live + '</b><span>prenotati in questa sessione (voce/chat)</span></div>' +
          '<div class="kpi"><b>' + E.S.stats.conflitti + '</b><span>doppie prenotazioni evitate</span></div>' +
          '<div class="kpi"><b>' + (called.length ? Math.round(100 * in5 / called.length) : 0) + '%</b><span>lead richiamati entro 5 minuti</span></div></div>' +
          '<h4 style="margin:10px 0 4px">Prenotazioni per canale</h4><div class="small">' + Object.entries(byCh).sort((a, b) => b[1] - a[1]).map(([k, n]) => '<span class="pill gray" style="margin:2px">' + esc((D.canali[k] && D.canali[k].nome) || k) + ': ' + n + '</span>').join("") + '</div></div>' +
      '</div>' +
      '<div class="grid g2" style="margin-top:14px">' +
        '<div class="card"><h3>🚨 Allerte</h3><div class="log">' +
          (late ? '<div class="warn">⏱️ ' + late + ' lead non richiamati entro 5 minuti (scostamento call center)</div>' : '<div class="ok">⏱️ Nessun lead in ritardo oltre 5 minuti</div>') +
          (hot.length ? hot.slice(0, 5).map(x => '<div class="warn">📈 Allerta anticipata overbooking: ' + esc(x) + '</div>').join("") : '<div class="ok">📈 Nessuna giornata sopra l\'80% nei prossimi giorni</div>') +
          '<div class="warn">💬 <span class="pill ex">esempio</span> Messaggio WhatsApp con un reclamo / ripensamento: da gestire oggi</div>' +
          '<div class="warn">📝 <span class="pill ex">esempio</span> Compito dimenticato: 2 conferme del giorno dopo non ancora inviate</div>' +
          '<div class="ok">📉 <span class="pill ex">esempio</span> Conversione vendite di ieri sotto la media: controllare le obiezioni più frequenti</div>' +
        '</div><p class="tiny muted">Gli appuntamenti si caricano fino a 6 mesi prima: l\'allerta overbooking guarda in avanti, non solo oggi.</p></div>' +
        '<div class="card"><h3>Dove servono più appuntamenti</h3><p class="small muted" style="margin-top:0">In call: la richiesta da far crescere è su <b>viso e corpo</b>. Distribuzione degli appuntamenti demo per categoria:</p>' +
          Object.entries(cat).sort((a, b) => b[1] - a[1]).map(([c, n]) => '<div class="ckbar"><span>' + esc(c) + '</span><i style="width:' + Math.round(100 * n / catMax) + '%"></i><b>' + n + '</b></div>').join("") + '</div>' +
      '</div>' +
      '<div class="card" style="margin-top:14px"><h3>Occupazione cabine per sede (prossimi giorni di agenda)</h3><div class="twrap"><table class="vs occ-t"><tr><th>Sede</th>' +
        (occRows[0] ? occRows[0].cells.map((c, i) => '<th>G' + (i + 1) + '</th>').join("") : "") + '</tr>' +
        occRows.map(r => '<tr><td><b>' + esc(r.s.nome) + '</b><div class="tiny muted">' + r.s.cabine.length + ' cabine (esempio)</div></td>' + r.cells.map(c => '<td class="' + (c.o >= 80 ? "occ-hi" : c.o >= 55 ? "occ-mid" : "occ-lo") + '" title="' + esc(E.dayLabel(c.d)) + '">' + Math.round(c.o) + '%<div class="tiny">' + esc(E.dayLabel(c.d).split(" ").slice(0, 2).join(" ")) + '</div></td>').join("") + '</tr>').join("") +
      '</table></div><p class="tiny muted">Giorni e cabine sono quelli dell\'agenda di prova (da sostituire con i vostri giorni reali per sede). Sopra l\'80% scatta l\'allerta.</p></div>';
      document.querySelectorAll("#v-cruscotto input[data-k]").forEach(inp => inp.onchange = () => { const v = Math.max(0, +inp.value || 0); P[inp.dataset.k] = v; saveP(); T("cruscotto", "parametro", inp.dataset.k); R.cruscotto(); });
    };
  };
})(window);
