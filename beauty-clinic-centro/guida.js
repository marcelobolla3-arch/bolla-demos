/* Guida / manuale della demo v2 — testo per Veronica e il suo team.
   Una sola fonte: usata dalla scheda «Guida» (#guida, con pulsanti che aprono la demo) e da guida.html (standalone, stampabile, con schermate). */
(function (G) {
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function build(o) {
    o = o || {}; const app = !!o.app, img = !!o.img;
    const L = (v, q) => (app ? "#" : "index.html#") + v + (q ? "?" + q : "");
    const go = (label, v, q, cls) => `<a class="gbtn ${cls || ""}" href="${L(v, q)}"${app ? "" : ' target="_blank" rel="noopener"'}>${label}</a>`;
    const jump = (label, id, cls) => `<a class="gbtn ${cls || ""}" href="${app ? "#guida" : "#" + id}" data-scroll="${id}">${label}</a>`;
    const chat = (label, text) => go(label, "chat", "q=" + encodeURIComponent(text));
    const fig = (f, cap) => img ? `<figure class="gfig"><img src="shots/${f}" alt="${esc(cap)}"><figcaption>${esc(cap)}</figcaption></figure>` : "";
    const ph = (t, r, ch) => `<tr><td><span class="phr">${esc(t)}</span></td><td>${r}</td></tr>`;
    const tbl = rows => `<table class="t gt"><thead><tr><th style="width:36%">Scrivi (o di')</th><th>Cosa risponde la demo</th></tr></thead><tbody>${rows.map(r => ph(...r)).join("")}</tbody></table>`;
    const step = (n, title, body, extra) => `<section class="gstep" id="p${n}"><div class="gnum">${n}</div><div class="gbody"><h3>${title}</h3>${body}${extra || ""}</div></section>`;

    return `
<div class="guida">
  <div class="g-hero">
    <div class="g-eyebrow">Guida alla demo · per Veronica e il team</div>
    <h1>Come usare il centro di controllo Beauty Clinic</h1>
    <p class="g-lead">Una guida pratica: cosa fa ogni scheda, cosa chiedere all'assistente, come si vede che <b>non esiste overbooking</b> e come provare i messaggi di follow-up. Ci vogliono circa 15 minuti.</p>
    <div class="g-demo"><b>Questa è una DEMO.</b> Clienti, conversazioni, appuntamenti, scontrini e contatti sono <b>dati di esempio</b>. Non è installato nulla in clinica e <b>non parte nessun messaggio, email o scontrino reale</b>. I prezzi sono quelli del listino pubblicato sul vostro sito; giorni, orari e indirizzi non confermati sono segnati come «da indicare» o «ESEMPIO».</div>
    <div class="g-cta">${jump("▶ Inizia il giro guidato", "giro", "main")}${go("Apri la demo", "panoramica", "", "ghost")}${jump("Come evitiamo l'overbooking", "anti", "ghost")}${jump("Cosa chiedere", "frasi", "ghost")}</div>
  </div>

  <h2 id="indice" class="g-h">Cosa c'è nella demo</h2>
  <div class="g-map">
    <div><b>💬 Demo scritta</b><span>Scrivi come una cliente su WhatsApp, Instagram, Facebook, Telegram, sito.</span></div>
    <div><b>🎙️ Demo voce</b><span>La stessa assistente al telefono (voce del browser).</span></div>
    <div><b>📥 Inbox</b><span>Tutte le conversazioni in un posto; puoi rispondere tu.</span></div>
    <div><b>📅 Agenda</b><span>Un'agenda unica per le 5 sedi, senza overbooking.</span></div>
    <div><b>🗂️ Prenotazioni</b><span>Elenco, ricerca ed esportazione CSV.</span></div>
    <div><b>🔔 Follow-up</b><span>I messaggi WhatsApp automatici alla cliente.</span></div>
    <div><b>⏱️ Richiamate 5'</b><span>I lead da richiamare entro 5 minuti.</span></div>
    <div><b>📲 WhatsApp &amp; Telegram</b><span>Gli avvisi che arrivano a Veronica, in una sola chat.</span></div>
    <div><b>🧩 Programma BC (demo)</b><span>La tua richiesta punto per punto: cassa e scontrino, riepilogo, contratti, dormienti, marketing, 8 reparti, operatori AI. Collegamenti simulati.</span></div>
    <div><b>💶 Listino</b><span>I prezzi pubblicati sul sito, voce per voce.</span></div>
  </div>

  <h2 id="giro" class="g-h">Il giro guidato in 11 passi</h2>
  <p class="muted g-sub">Segui i numeri in ordine. Ogni passo ha un pulsante che ti porta nella scheda giusta${app ? " (e, dove serve, scrive già la frase da inviare: ti basta premere invio)" : ""}. ${app ? "" : "Aprendo i pulsanti si apre la demo in una nuova scheda."}</p>

  ${step(1, "Parti da zero: ↺ Reset", `<p>In alto a destra premi <b>↺ Reset</b> e conferma: la demo torna ai dati di esempio iniziali. Puoi rifarlo quando vuoi, anche tra una prova e l'altra.</p><p class="small muted">I dati restano nel browser che stai usando (non su un server): se apri il link da un altro dispositivo, trovi la demo da capo.</p>`, `<div class="g-act">${go("Apri la Panoramica", "panoramica")}</div>${fig("g-01-panoramica.png", "Panoramica: telefoni, sito e il nuovo software di prenotazione in costruzione.")}`)}

  ${step(2, "Chiedi come farebbe una cliente (listino)", `<p>Vai in <b>💬 Demo scritta</b> (canale WhatsApp). Scrivi:</p><ol class="g-q"><li><span class="phr">che trattamenti fate?</span> → l'assistente elenca le categorie del listino.</li><li><span class="phr">laser total body uomo</span> → <b>350 € a seduta</b> (prezzo del sito); durata, numero di sedute e tipo di laser <b>non sono pubblicati</b>, quindi li rimanda all'estetista.</li></ol><p class="small muted">Puoi anche toccare un trattamento nel riquadro «Catalogo» a destra.</p>`, `<div class="g-act">${chat("Scrivi: che trattamenti fate?", "che trattamenti fate?")}${chat("Scrivi: laser total body uomo", "laser total body uomo")}</div>${fig("g-02-chat-catalogo.png", "Elenco delle categorie.")}${fig("g-03-chat-prezzo.png", "Prezzo dal listino pubblicato: nessuna durata o seduta inventata.")}`)}

  ${step(3, "Prenota (tutta la conversazione)", `<p>Nella stessa chat, uno dopo l'altro:</p><ol class="g-q"><li><span class="phr">Vorrei prenotare un massaggio svedese a Olbia</span> → propone orari liberi, solo di <b>martedì</b> (a Olbia è l'unico giorno verificato).</li><li><span class="phr">il primo</span> → chiede nome e cognome.</li><li><span class="phr">Martina Rossi</span> → propone il numero WhatsApp da cui scrive.</li><li><span class="phr">sì</span> → riepilogo: trattamento, sede, giorno, ora, nome, telefono.</li><li><span class="phr">sì confermo</span> → <b>«ho bloccato il tuo appuntamento»</b> e parte la conferma automatica alla cliente.</li></ol><p class="small muted">Non dice «ho prenotato» prima del tuo sì. Se non nomini la sede, la chiede solo al momento di prenotare.</p>`, `<div class="g-act">${chat("Scrivi: prenota massaggio svedese a Olbia", "Vorrei prenotare un massaggio svedese a Olbia")}</div>${fig("g-04-chat-prenotazione.png", "Prenotazione confermata in chat; a destra i messaggi automatici alla cliente.")}`)}

  ${step(4, "Guarda dove è finita: tutto passa al frontend", `<p>Appena la prenotazione è confermata, <b>non c'è niente da ricopiare</b>: lo stesso appuntamento compare subito in:</p><ul class="g-ul"><li><b>📥 Inbox</b>: la conversazione con la cliente, con etichetta del canale.</li><li><b>📅 Agenda</b>: il riquadro nella sede, nel giorno e nella cabina assegnati (con operatrice).</li><li><b>🗂️ Prenotazioni</b>: la riga nell'elenco (cerca per nome, filtra, esporta CSV).</li><li><b>🔔 Follow-up</b>: i messaggi automatici programmati per quella cliente.</li><li><b>📲 WhatsApp &amp; Telegram</b>: l'avviso «Nuova prenotazione» per Veronica, con i pulsanti Conferma / Sposta / Chiama.</li></ul>`, `<div class="g-act">${go("📥 Inbox", "inbox")}${go("📅 Agenda", "agenda")}${go("🗂️ Prenotazioni", "prenotazioni")}${go("🔔 Follow-up", "followup")}${go("📲 WhatsApp &amp; Telegram", "controllo")}</div>${fig("g-05-inbox.png", "Inbox: la conversazione appena fatta.")}${fig("g-06-agenda-prenotata.png", "Agenda: l'appuntamento nella cabina assegnata (Olbia, martedì).")}${fig("g-07-prenotazioni.png", "Prenotazioni: la stessa prenotazione nell'elenco.")}`)}

  ${step(5, "Prova di follow-up: i messaggi alla cliente", `<p>Sono i messaggi WhatsApp <b>alla cliente</b> (quelli per lo staff sono un'altra cosa, al passo 9). Ognuno nomina il trattamento prenotato:</p><ul class="g-ul"><li><b>Conferma immediata</b>: giorno, ora, sede e indirizzo (se confermato), «rispondi OK o SPOSTA».</li><li><b>Promemoria il giorno prima + come venire</b>: ricorda orario e sede, con l'indirizzo quando è confermato (Cagliari e Olbia).</li><li><b>Messaggio il giorno stesso</b>: «quando arrivi scrivi sono qui».</li><li><b>Dopo il trattamento</b>: come ti sei trovata, proposta del prossimo appuntamento.</li></ul><p>In <b>Demo scritta</b>, il riquadro «Follow-up WhatsApp alla cliente» elenca i 4 messaggi programmati: con <b>«Invia in questa chat WhatsApp»</b> ne mandi uno solo, con <b>«Invia tutta la sequenza»</b> tutti. Con il pulsante <b>⏩ Vai al giorno dell'appuntamento</b> vedi arrivare il promemoria e il messaggio del giorno stesso nella chat; scrivi poi <span class="phr">sono qui</span> e l'assistente avvisa l'estetista (arriva «Cliente arrivata» a Veronica). Nella scheda <b>🔔 Follow-up</b> scegli un qualsiasi trattamento e una sede e vedi i testi di quel trattamento.</p><p class="small muted">Testi e tempi sono <b>ESEMPIO</b>: li decidete voi. Nei trattamenti laser compare l'avviso già usato dal centro «non raderti prima». Niente promozioni, durate o sedute inventate.</p>`, `<div class="g-act">${go("Vai al giorno dell'appuntamento (in chat)", "chat")}${go("🔔 Follow-up per trattamento", "followup")}</div>${fig("g-08-followup-cliente.png", "Follow-up: conferma, promemoria + come venire, giorno stesso, dopo il trattamento.")}`)}

  ${step(6, "Prova di follow-up: il lead che non risponde (max 2 + STOP)", `<p>In <b>Demo scritta</b> premi <b>↺ Nuova conversazione</b>, scrivi <span class="phr">Quanto costa l'Oxygeneo?</span> e <b>non prenotare</b>. Poi premi <b>⏩ È passato 1 giorno e la cliente non ha risposto</b>:</p><ol class="g-q"><li>1° messaggio: gentile, nomina l'Oxygeneo, «ti tengo da parte un orario».</li><li>2° messaggio (premi di nuovo): è <b>l'ultimo</b> e dice «per non ricevere più messaggi scrivi STOP».</li><li>3ª volta: <b>non scrive più</b> (stop dopo 2). Se la cliente scrive <span class="phr">STOP</span>, l'assistente smette subito.</li></ol>`, `<div class="g-act">${chat("Scrivi: Quanto costa l'Oxygeneo?", "Quanto costa l'Oxygeneo?")}</div>${fig("g-09-nudge-lead.png", "Lead tiepido: due messaggi al massimo, poi basta.")}`)}

  ${step(7, "Agenda: si vede che non c'è overbooking", `<p>Vai in <b>📅 Agenda</b>, scegli la sede e il giorno. Poi premi il pulsante rosso <b>⚠ Simula doppia prenotazione (WhatsApp + Instagram nello stesso istante)</b>: due clienti chiedono <b>lo stesso posto nello stesso istante</b>, da due canali diversi.</p><ul class="g-ul"><li>Compare un riquadro: <b>una</b> richiesta vince («Prenotata: cabina e operatrice»), l'<b>altra</b> riceve «posto già preso» e <b>fino a 3 orari alternativi</b> vicini.</li><li>Nel calendario, in quella cabina e a quell'ora, c'è <b>un solo appuntamento</b> (evidenziato). Mai due.</li><li>A Veronica arriva l'avviso <b>«Doppia prenotazione evitata»</b>.</li></ul>`, `<div class="g-act">${go("Apri l'Agenda e premi il pulsante rosso", "agenda", "hl=dbl")}</div>${fig("g-10-agenda-doppia.png", "Una richiesta vince, l'altra riceve le alternative.")}${fig("g-11-agenda-cella-unica.png", "In calendario: una sola cella in quella cabina e a quell'ora.")}`)}

  ${step(8, "Prova tu: blocca e sposta un appuntamento", `<p>In <b>Agenda</b> tocca uno spazio vuoto per bloccare un appuntamento a mano; tocca un appuntamento per <b>Confermare, segnare Arrivata, Cancellare o Spostare</b>. Anche lo spostamento fatto dallo staff passa dallo stesso controllo: se provi a spostare su un posto già occupato, viene rifiutato e l'appuntamento resta dov'era.</p>`, `<div class="g-act">${go("📅 Agenda", "agenda")}</div>`)}

  ${step(9, "Gli avvisi a Veronica: una chat WhatsApp + una Telegram", `<p>In <b>📲 WhatsApp &amp; Telegram</b> vedi le due chat di controllo: ci arriva tutto (nuovo lead, nuova prenotazione, doppia prenotazione evitata, cliente arrivata, serve una persona). Puoi rispondere con un pulsante (Conferma, Sposta, Chiama) o scrivere «oggi», «lead», «aiuto».</p><p class="small muted">Nella demo le due chat sono finte e dentro la pagina; in produzione servirebbero WhatsApp Business API e un bot Telegram: non sono collegati.</p>`, `<div class="g-act">${go("📲 WhatsApp &amp; Telegram", "controllo")}</div>${fig("g-12-whatsapp-telegram.png", "Gli avvisi della prenotazione e della doppia prenotazione evitata.")}`)}

  ${step(10, "Un po' di tutto: voce, richiamate, Programma BC, listino", `<ul class="g-ul"><li><b>🎙️ Demo voce</b>: premi «Avvia chiamata» (serve il microfono) oppure scrivi nel riquadro «Senza microfono» e premi «Di'». Risponde a voce con la <b>voce italiana del browser</b>: non è ElevenLabs e non è una voce clonata. C'è anche l'opzione «Agente ElevenLabs (nuovo)», un agente di prova separato dalla Giulia vera: non l'ho provato a voce.</li><li><b>⏱️ Richiamate 5'</b>: i lead appena arrivati (landing, Ads) con il timer di 5 minuti e i pulsanti «Chiamo io» / «Chiama l'assistente».</li><li><b>🧩 Programma BC (demo)</b>: la tua richiesta del 1/12, punto per punto. La spieghiamo al passo 11.</li><li><b>💶 Listino</b>: tutte le voci con prezzo pubblicato.</li></ul>`, `<div class="g-act">${go("🎙️ Voce", "voce")}${go("⏱️ Richiamate", "richiamate")}${go("🧩 Programma BC", "programma")}${go("💶 Listino", "listino")}</div>${fig("g-13-voce.png", "Demo voce.")}${fig("g-16-listino.png", "Listino: prezzi pubblicati sul sito.")}${fig("g-14-richiamate.png", "Richiamate entro 5 minuti.")}`)}
  ${step(11, "Programma BC: la tua richiesta, punto per punto", `<p>Apri <b>🧩 Programma BC (demo)</b>. Ogni scheda è una parte del tuo messaggio. È una <b>demo</b>: cassa, email, firma, pagamenti, Meta, SMS e WhatsApp sono <b>simulati</b>, scontrino e ricevuta sono <b>ESEMPIO NON FISCALE</b>, e niente è installato in clinica.</p>
    <ol class="g-q">
      <li><b>🧾 Gestionale e cassa</b>: premi «Simula scontrino fiscale in arrivo» (scegli PagoDil, POS o Contanti), poi «Carica il pacchetto dallo scontrino». Scrivi l'acconto (lo decidete voi) e, se vuoi, scegli le date delle sedute. Guarda il riepilogo alla cliente (cosa ha comprato, come ha pagato, ricevuta, appuntamenti), apri la <b>ricevuta PDF</b> e «Vedi email». Poi «Simula pagamento acconto online»: solo adesso gli appuntamenti si prenotano da soli in Agenda.</li>
      <li><b>✍️ Contratti e privacy</b>: «Vista cliente» → apri → firma. Premi «Esegui il controllo automatico delle firme» più volte: massimo 2 promemoria (solo 9–20), poi passa ad Amministrazione.</li>
      <li><b>🔁 Dormienti e annuali</b>: quattro code (dormienti, annuali laser, annuali dermo, medicali con i dottori). «Invia», «Risponde «sì»», scegli l'orario. Le visite mediche restano «orario da confermare con il professionista».</li>
      <li><b>📣 Marketing</b>: canali, campagne con i prezzi del listino (la promozione la scrivete voi), lead dalla landing al Call center, commenti e DM Meta.</li>
      <li><b>🤖 Agenti per reparto</b>: 8 console (Call center, Amministrazione, Booking, Commerciale, Operatrici cabina, Operatori PI, Meta, WhatsApp). Prova «Prova a dare lo stesso posto due volte» in Booking e «Offri una chiamata» in WhatsApp. <b>Operatori PI</b>: da definire con te, c'è solo una casella per spiegarci cosa intendi.</li>
      <li><b>🧭 Operatore professionista</b>: occupazione per sede, operatrice e cabina, urgenze e priorità separate, memorandum con «Riprogramma» e «Fatto», tabelle di marcia da inviare.</li>
      <li><b>💬 Operatore cliente</b>: premi «Ho un appuntamento, devo spostarlo», scegli un orario e conferma: l'appuntamento si sposta davvero in agenda e l'operatrice riceve l'avviso. Prova anche una lamentela, «Dopo il trattamento ho un'irritazione» (va subito a una persona) e il canale SMS.</li>
    </ol>`, `<div class="g-act">${go("🧩 Apri il Programma BC", "programma", "", "main")}</div>${fig("perf-06-acconto-appuntamenti.png", "Vendita caricata dallo scontrino: ricevuta ESEMPIO, riepilogo e appuntamenti dopo l'acconto.")}${fig("perf-04-ricevuta-pdf.png", "La ricevuta PDF: ESEMPIO NON FISCALE.")}${fig("perf-09-contratti-firme.png", "Contratti e privacy: inviato → aperto → firmato, massimo 2 promemoria.")}${fig("perf-14-operatore-cliente-rimodula.png", "Operatore cliente: l'appuntamento spostato davvero in agenda.")}`)}

  <h2 id="anti" class="g-h">Cosa abbiamo fatto perché l'overbooking non succeda</h2>
  <div class="g-two">
    <div class="card"><h3>1 · Un'agenda sola</h3><p>WhatsApp, Instagram, Facebook, Telegram, sito, telefono e staff scrivono <b>nella stessa agenda</b>, per tutte e cinque le sedi. Non ci sono agende per canale da confrontare a mano: c'è un solo posto dove un appuntamento esiste.</p></div>
    <div class="card"><h3>2 · Quando un posto è «occupato»</h3><p>Un orario non è più disponibile se, nella <b>stessa sede e nello stesso giorno</b>, si sovrappone anche solo in parte a un altro appuntamento <b>e</b> è la <b>stessa cabina</b> <i>oppure</i> la <b>stessa operatrice</b>. Così non si danno due clienti nemmeno alla stessa operatrice in due cabine diverse.</p></div>
    <div class="card"><h3>3 · Una porta sola, una richiesta alla volta</h3><p>Ogni prenotazione, e ogni spostamento fatto dallo staff, passa da una <b>coda</b>: le richieste vengono esaminate una dopo l'altra. Se ne arrivano due nello stesso istante, <b>la prima vince</b>. La seconda viene rifiutata con <b>fino a 3 alternative vicine</b> (entro 4 ore) e a Veronica arriva «Doppia prenotazione evitata». Controllo e prenotazione avvengono nello stesso passaggio: nessuno può inserirsi in mezzo.</p></div>
    <div class="card"><h3>4 · Fuori orario e giorni non attivi: no</h3><p>L'agenda rifiuta anche orari fuori dalla fascia (nell'esempio 9–19) e giorni non attivi per la sede: a Olbia, per esempio, solo il <b>martedì</b> (verificato dalle vostre conferme).</p></div>
  </div>
  <div class="card g-test"><h3>Come lo abbiamo verificato</h3><p>Test automatici sul motore dell'agenda: <b>300 richieste simultanee</b> da tutti i canali → <b>0 doppie prenotazioni</b>; stessa operatrice in un'altra cabina → rifiutata; fuori orario → rifiutato; Olbia solo martedì; spostamenti dello staff con lo stesso controllo. In più puoi vederlo tu, qui, col pulsante «Simula doppia prenotazione».</p>
    <div class="note"><b>Onestà su cosa è la demo.</b> Qui la coda vive nella pagina aperta (i dati stanno nel browser). In produzione lo stesso principio andrebbe nel database, con una transazione e un vincolo di esclusione sugli orari sovrapposti, così funziona anche con più persone collegate insieme. L'agenda è il <b>nuovo software di prenotazione, in costruzione</b>: <b>non è installato in clinica</b>.</div></div>

  <h2 id="frasi" class="g-h">Cosa chiedere all'assistente (frasi provate)</h2>
  <p class="muted g-sub">Ogni frase qui sotto l'abbiamo provata nella demo e risponde come descritto. Usa il canale WhatsApp in <b>Demo scritta</b> (o la chat di voce, scrivendo nel riquadro). L'assistente si chiama Giulia <i>solo</i> in questa demo: non è la Giulia vera dell'azienda.</p>
  <h3 class="g-h3">Listino e trattamenti</h3>
  ${tbl([
      ["che trattamenti fate?", "Elenca le categorie del listino (laser donna/uomo, cera, viso e corpo, massaggi, dermopigmentazione, medicina specialistica, Card, Shop GENEO, Consulenza Avanzata) e chiede di quale vuoi i prezzi. Ricorda che i prodotti dello shop non sono trattamenti."],
      ["oxygeneo", "Oxygeneo (TriPollar GENEO): 180 €, prezzo del listino. Il sito non dà una descrizione dettagliata: te la spiega l'estetista in Consulenza Avanzata."],
      ["giornata viso", "57 € e la descrizione pubblicata sul sito."],
      ["laser total body uomo", "350 € a seduta. Durata, numero di sedute e tipo di laser non pubblicati."],
      ["quanto costa il total body donna?", "250 € a seduta."],
      ["prezzo ascelle laser donna · laser ascelle uomo", "70 € · 80 €."],
      ["gambe · schiena", "Chiede se intendi laser o cera (e poi donna o uomo se serve)."],
      ["nmf", "Ripristino NMF: 50 €."],
      ["needling · peeling chimici · massaggio drenante", "140 € · 90 € · 80 €."],
      ["massaggio svedese", "60 € (60 minuti, dato pubblicato) e il pacchetto 5+1 a 300 €."],
      ["cera completa donna · ceretta baffetti", "45 € · 5 €."],
      ["dermopigmentazione labbra · sopracciglia dermopigmentazione", "500 € · 700 € (prima + seconda seduta)."],
      ["quanto costa la tricopigmentazione?", "800 € a settore."],
      ["visita nutrizione · visita endocrinologica", "150 € · 80 €, visite con professionisti esterni al centro."],
      ["starter", "Trattamento Starter (3 trattamenti preparativi sartoriali): 300 €."],
      ["avete delle card? · card 500", "Elenca le 3 Card Sartoriali (300 +10%, 500 +15%, 1000 +20%) · poi il dettaglio della card scelta."],
      ["consulenza avanzata · videoconsulenza", "È il primo passo consigliato; prezzo non pubblicato (lo conferma lo staff); si può fare anche in videoconsulenza con una foto in luce naturale, senza filtri."],
      ["microblading", "Non è nel listino: propone la dermopigmentazione delle sopracciglia (700 €) e rimanda all'estetista."]
    ])}
  <h3 class="g-h3">Sedi, giorni, indicazioni</h3>
  ${tbl([
      ["quali sono le sedi?", "Cagliari (Viale Regina Margherita 77), Olbia (Via Lazio 48, presso Villa Tina), Sassari, Oristano e Milano; chiede quale preferisci."],
      ["siete aperti il sabato?", "Non inventa: i giorni cambiano da sede a sede. Olbia martedì (verificato); Cagliari la scheda Google indica lun–ven 9–19, da confermare; Sassari, Oristano, Milano da indicare."],
      ["Vorrei prenotare un Oxygeneo a Milano (o Cagliari, Sassari, Oristano)", "Avvisa che i giorni reali di quella sede sono ancora da indicare e che gli orari mostrati sono un'agenda di prova (ESEMPIO); poi prosegue la prenotazione di prova. A Olbia no: solo martedì verificato."],
      ["come arrivo alla sede di Olbia?", "Via Lazio 48, presso Villa Tina, e il giorno noto (martedì)."],
      ["Dov'è la sede di Milano?", "«L'indirizzo non l'ho ancora: te lo manda lo staff con la conferma». Per Sassari, Oristano e Milano non inventa strade."]
    ])}
  <h3 class="g-h3">Prenotare, spostare, essere aiutata</h3>
  ${tbl([
      ["voglio prenotare", "Chiede per quale trattamento; la sede la chiede solo dopo."],
      ["Vorrei prenotare un massaggio svedese a Olbia", "Propone orari reali (martedì) e porta avanti la prenotazione (vedi passo 3)."],
      ["Devo spostare il mio appuntamento", "Chiede nome, giorno e telefono: lo sposta lo staff e arriva la conferma."],
      ["sono qui (dopo aver prenotato)", "«Ho avvisato la tua estetista, stanno preparando la cabina»; Veronica riceve «Cliente arrivata»."],
      ["avete promozioni?", "Non ne inventa: «se ce n'è una attiva te la scrive lo staff»; ricorda le Card Sartoriali."],
      ["Ieri ho aspettato 30 minuti e nessuno mi ha avvisata, non va bene", "Si scusa, segnala allo staff della sede (avviso «Lamentela da gestire»), una persona richiama oggi stesso."],
      ["ho bisogno di parlare con una persona", "Passa la conversazione allo staff."],
      ["Dopo il trattamento ho un'irritazione", "Non dà consigli medici: avvisa subito la responsabile (avviso urgente) e invita a sentire l'estetista o il medico."],
      ["Posso fare l'oxygeneo con la pelle abbronzata? · posso prendere il laser se sono incinta?", "Non valuta: rimanda alla Consulenza Avanzata (anche in videoconsulenza)."],
      ["Quanto dura il laser?", "«Durata, sedute e tipo di laser non sono pubblicati: te li conferma l'estetista»."],
      ["STOP", "Non scrive più messaggi automatici."]
    ])}
  <h3 class="g-h3">Al telefono (Demo voce)</h3>
  ${tbl([
      ["che trattamenti fate · quanto costa l'oxygeneo · laser total body uomo", "Stesse risposte, dette a voce: elenco a parole e prezzi in «euro» (es. 350 euro a seduta)."]
    ])}

  <h2 id="sa" class="g-h">Cosa sa e cosa non sa fare</h2>
  <div class="g-two">
    <div class="card"><h3>✅ Sa rispondere su</h3><ul class="g-ul"><li>Prezzi del <b>listino pubblicato</b> (laser donna/uomo, cera, viso e corpo, massaggi, dermopigmentazione, visite esterne, Card) e le descrizioni che il sito riporta.</li><li>Le 5 sedi: indirizzi di Cagliari e Olbia; per le altre «da indicare».</li><li>Giorni per sede: solo Olbia martedì è verificato; per le altre sedi dichiara che gli orari sono agenda di prova ESEMPIO.</li><li>Orari <b>liberi veri</b> dell'agenda e prenotazione con riepilogo e conferma.</li><li>Follow-up, promemoria, «sono qui», reclami piccoli e medi, indicazioni per arrivare.</li></ul></div>
    <div class="card"><h3>⛔ Non inventa, passa allo staff</h3><ul class="g-ul"><li>Durata e numero di sedute dei trattamenti (tranne massaggio svedese 60 min e massaggio zona 20 min).</li><li>Consigli medici, controindicazioni, gravidanza, farmaci: rimanda a Consulenza Avanzata.</li><li>Promozioni non inserite da voi; prezzo della Consulenza Avanzata.</li><li>Strade di Sassari, Oristano, Milano; giorni diversi da quelli noti.</li><li>I prodotti dello shop (cosmetici, GENEO) non sono trattamenti e non si prenotano.</li></ul></div>
  </div>

  <h2 id="esempio" class="g-h">Cosa è vero e cosa è solo esempio</h2>
  <table class="t gt"><thead><tr><th style="width:34%">Parte</th><th>Stato</th></tr></thead><tbody>
    <tr><td>Prezzi del listino</td><td><span class="pill ok">dal sito pubblicato</span> lo staff conferma sempre il prezzo finale</td></tr>
    <tr><td>Sedi</td><td>5 sedi confermate. Indirizzi noti: Cagliari e Olbia. Sassari, Oristano, Milano: <span class="pill tbc">da indicare</span></td></tr>
    <tr><td>Giorni e orari</td><td>Olbia martedì <span class="pill ok">verificato</span>; le altre sedi usano lun–ven di prova <span class="pill ex">ESEMPIO</span>; orari 9–19 d'esempio</td></tr>
    <tr><td>Clienti, conversazioni, appuntamenti, lead</td><td><span class="pill ex">ESEMPIO</span> inventati</td></tr>
    <tr><td>Messaggi a clienti e a Veronica (WhatsApp, Telegram, email, SMS)</td><td><span class="pill tbc">simulati</span> nessun invio reale; WhatsApp Business API e bot Telegram da collegare</td></tr>
    <tr><td>Agenda anti-overbooking</td><td>Funziona qui, nella pagina; <span class="pill tbc">in costruzione</span>, non installata in clinica</td></tr>
    <tr><td>Programma BC: gestionale, scontrino, contratti e privacy, dormienti, marketing, agenti per reparto, operatori AI</td><td><span class="pill ex">demo</span> funziona qui con dati ESEMPIO. Scontrino e ricevuta <b>non fiscali</b>; <b>cassetto fiscale e registratore telematico non collegati</b>; email, firma, pagamenti dell'acconto, Meta, SMS, WhatsApp e chiamate <span class="pill tbc">simulati</span>; contratto e privacy: <b>modelli ESEMPIO</b> (il testo vero è vostro); «Operatori PI»: <span class="pill tbc">da definire con te</span>; intervalli tra le sedute e calendari dei medici: da indicare. Non installato in clinica.</td></tr>
    <tr><td>Meta (Instagram/Facebook), SMS, commenti</td><td>Simulati nella demo; collegamenti reali da costruire. TikTok: <span class="pill tbc">da verificare</span> se lo usate</td></tr>
    <tr><td>Voce</td><td>Per impostazione: voce italiana del <b>browser</b> (non ElevenLabs, nessuna voce clonata). Esiste un agente ElevenLabs di prova, separato dalla Giulia vera; la sua correzione dei giorni è in bozza non pubblicata e non l'ho ascoltato.</td></tr>
  </tbody></table>

  <h2 class="g-h">Se qualcosa non va</h2>
  <ul class="g-ul"><li>La pagina sembra bloccata o confusa: premi <b>↺ Reset</b>.</li><li>La chat non risponde: ricarica la pagina; i dati restano nel browser.</li><li>La voce non parte: il browser deve dare il permesso al microfono; in alternativa scrivi nel riquadro «Senza microfono».</li><li>Se un'indicazione di questa guida non coincide con ciò che vedi, la demo è un prototipo in evoluzione: segnalacelo.</li></ul>
  <p class="g-foot muted small">Beauty Clinic · demo interna di BOLLA STUDIO · dati di esempio, nessun invio reale · ${app ? "versione nella demo" : "versione stampabile"}.</p>
</div>`;
  }
  G.Guida = { html: build, render(el, o) { el.innerHTML = build(o || { app: true }); el.querySelectorAll("[data-scroll]").forEach(a => a.onclick = e => { e.preventDefault(); const t = el.querySelector("#" + a.dataset.scroll); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }); } };
})(typeof window !== "undefined" ? window : globalThis);
