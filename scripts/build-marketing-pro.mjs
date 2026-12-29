/**
 * Writes the static marketing-pro agency dashboard.
 * GitHub Pages serves the generated HTML; this script is not required at runtime.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function metrics(base, title) {
  return `<!-- GoatCounter (BOLLA STUDIO): page ${base}/?p=<tag>; events under ${base}/...; ?internal=1 or ?owner=1 -> localStorage skipgc=t, nothing counted or loaded (?internal=0 resets) -->
<script>
(function(){
 var BASE='${base}';
 var m=(location.search+location.hash).match(/[?&#]internal=([01])/);
 var mo=(location.search+location.hash).match(/[?&#]interno=([01])/);
 var mw=(location.search+location.hash).match(/[?&#]owner=([01])/);
 var bollaOff=false;
 function bollaCookie(on){try{var secure="";try{if(location.protocol==="https:")secure="; Secure";}catch(e){}document.cookie=on?"bolla_internal=1; Path=/; Max-Age=34560000; SameSite=Lax"+secure:"bolla_internal=; Path=/; Max-Age=0; SameSite=Lax";}catch(e){}}
 function bollaStore(on){try{if(on)localStorage.setItem("skipgc","t");else localStorage.removeItem("skipgc");}catch(e){}bollaCookie(on);}
 try{var qh=location.search+location.hash;var ia=m?qh.lastIndexOf("internal="):-1;var io=mo?qh.lastIndexOf("interno="):-1;var iw=mw?qh.lastIndexOf("owner="):-1;if(ia>=0||io>=0||iw>=0){var pick=m;var at=ia;if(io>at){pick=mo;at=io;}if(iw>at){pick=mw;at=iw;}var bollaOn=pick[1]==="1";bollaOff=!bollaOn;bollaStore(bollaOn);}}catch(e){}
 var internal=false;try{internal=localStorage.getItem("skipgc")==="t";}catch(e){}
 try{if(!internal&&/(?:^|; )bolla_internal=1(?:;|$)/.test(document.cookie||"")){internal=true;try{localStorage.setItem("skipgc","t");}catch(e){}}else if(internal)bollaCookie(true);}catch(e){}
 var bollaAudit="";try{var bollaPm=location.search.match(/[?&]p=([^&#]*)/)||location.search.match(/[?&]link_id=([^&#]*)/);if(bollaPm)bollaAudit=decodeURIComponent(bollaPm[1]).toLowerCase().replace(/[^a-z0-9-]/g,"").slice(0,60);}catch(e){}if(bollaAudit.indexOf("bmaudit-")===0){internal=true;if(!bollaOff)bollaStore(true);}
 var sm=location.search.match(/[?&]p=([^&#]*)/);
 var tag=sm?decodeURIComponent(sm[1]).toLowerCase().replace(/[^a-z0-9-]/g,"").slice(0,60):"";
 var q=[]; window.bsTrack=function(sub,title){ if(internal) return;
   var ep=BASE+sub+(tag?'?p='+tag:'');if(window.goatcounter&&window.goatcounter.count) window.goatcounter.count({path:ep,title:title||sub,event:true}); else q.push([ep,title||sub]); };
 if(internal) return;
 window.goatcounter={no_onload:true};
 var s=document.createElement("script"); s.async=true; s.src="https://gc.zgo.at/count.js";
 s.setAttribute("data-goatcounter","https://bollastudio.goatcounter.com/count");
 s.onload=function(){ try{ window.goatcounter.count({path:BASE+'/'+(tag?'?p='+tag:''),title:'${title}'});
   q.forEach(function(e){window.goatcounter.count({path:e[0],title:e[1],event:true});}); q=[]; }catch(e){} };
 document.head.appendChild(s);
})();
</script>`;
}

function keepQuery() {
  return `<script>
document.querySelectorAll("[data-keep-query]").forEach(function(a){
  try{var u=new URL(a.getAttribute("href"),location.href);a.href=u.pathname+location.search+location.hash;}catch(e){}
});
</script>`;
}

function write(rel, html) {
  const path = join(root, rel);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, html);
}

const banner = {
  de: 'Live-Demo von <a href="https://bollastudio.com">Bolla Studio</a> — fiktive Beispielagentur, 1:1 an Ihre Agentur anpassbar. <a href="https://linkedin.com/in/marcelo-bolla-ai">LinkedIn</a>.',
  it: 'Demo live di <a href="https://bollastudio.com">Bolla Studio</a> — agenzia di esempio fittizia, adattabile 1:1 alla tua agenzia. <a href="https://linkedin.com/in/marcelo-bolla-ai">LinkedIn</a>.',
  es: 'Demo en vivo de <a href="https://bollastudio.com">Bolla Studio</a> — agencia ficticia de ejemplo, adaptable 1:1 a tu agencia. <a href="https://linkedin.com/in/marcelo-bolla-ai">LinkedIn</a>.',
};

function clients(lang) {
  const names = {
    de: [
      ["seeblick", "Zahnzentrum Seeblick", "Zahnmedizin", "dental.webp", "ZS", "Dr. Lea Brunner", "Ruhig, präzise, ohne Fachjargon."],
      ["seeburg", "Hotel Seeburg", "Hospitality", "hotel.webp", "HS", "Mara Keller", "Warm, knapp, mit Blick auf den See."],
      ["liora", "Maison Liora", "Mode", "fashion.webp", "ML", "Nina Vogt", "Leise, stofflich, ohne Superlative."],
      ["halden", "Atelier Halden", "Architektur", "atelier.webp", "AH", "Jonas Halden", "Klar, handwerklich, mit Mass."],
      ["morgen", "Cafe Morgenrot", "Gastronomie", "cafe.webp", "CM", "Sofia Meier", "Nahbar, saisonal, ohne Werbesprache."],
    ],
    it: [
      ["seeblick", "Studio Dentale Aurelia", "Odontoiatria", "dental.webp", "SA", "Dott.ssa Elena Riva", "Calmo, preciso, senza gergo."],
      ["seeblick2", "Hotel Lario", "Hospitality", "hotel.webp", "HL", "Marta Conti", "Caldo, breve, con vista lago."],
      ["liora", "Maison Liora", "Moda", "fashion.webp", "ML", "Nina Ferri", "Silenzioso, materico, senza superlativi."],
      ["halden", "Studio Halden", "Architettura", "atelier.webp", "SH", "Luca Halden", "Chiaro, artigianale, misurato."],
      ["morgen", "Caffe Mattino", "Ristorazione", "cafe.webp", "CM", "Sofia Greco", "Vicino, di stagione, senza tono pubblicitario."],
    ],
    es: [
      ["seeblick", "Clinica Dental Miramar", "Odontologia", "dental.webp", "CM", "Dra. Elena Rios", "Serena, precisa, sin jerga."],
      ["seeburg", "Hotel Mirador Mar", "Hospitalidad", "hotel.webp", "HM", "Marta Soler", "Calida, breve, con vista al mar."],
      ["liora", "Maison Liora", "Moda", "fashion.webp", "ML", "Nina Vidal", "Serena, material, sin superlativos."],
      ["halden", "Estudio Halden", "Arquitectura", "atelier.webp", "EH", "Lucas Halden", "Clara, artesanal, con medida."],
      ["morgen", "Cafe Amanecer", "Hosteleria", "cafe.webp", "CA", "Sofia Marin", "Cercana, de temporada, sin tono publicitario."],
    ],
  };
  const captions = {
    de: [
      { ig: "Das Licht am Empfang bleibt ruhig. Termine diese Woche noch frei.", li: "Ein Praxisraum, der Vertrauen schafft, bevor das Gespräch beginnt.", fb: "Neue Öffnungszeiten am Samstagvormittag, mit kurzer Wartezeit." },
      { ig: "Der See liegt still. Zwei Zimmer mit Terrasse sind diese Woche frei.", li: "Gastfreundschaft beginnt vor der Anreise, mit einer klaren Antwort.", fb: "Frühstück auf der Terrasse, solange das Licht noch weich ist." },
      { ig: "Wolle, Leder, ruhiges Licht. Die neue Kollektion liegt bereit.", li: "Weniger Stücke, bessere Stoffe. So spricht Maison Liora.", fb: "Die Handschuhe sind wieder da, in drei ruhigen Farben." },
      { ig: "Holz, Licht und ein Modell, das man anfassen kann.", li: "Ein Haus beginnt mit dem Massstab, nicht mit dem Rendering.", fb: "Offenes Atelier am Donnerstag, mit dem neuen Holzmodell." },
      { ig: "Der erste Kaffee, bevor die Strasse laut wird.", li: "Saisonale Karte, kurze Wege, ein ruhiger Tresen.", fb: "Das Croissant kommt um sieben aus dem Ofen." },
    ],
    it: [
      { ig: "La luce in reception resta calma. Posti liberi questa settimana.", li: "Uno spazio che crea fiducia prima ancora della conversazione.", fb: "Nuovi orari del sabato mattina, con attesa breve." },
      { ig: "Il lago è fermo. Due camere con terrazza sono libere questa settimana.", li: "L'ospitalità comincia prima dell'arrivo, con una risposta chiara.", fb: "Colazione in terrazza, finché la luce è ancora morbida." },
      { ig: "Lana, pelle, luce calma. La nuova collezione è pronta.", li: "Meno capi, tessuti migliori. Così parla Maison Liora.", fb: "I guanti sono tornati, in tre colori quieti." },
      { ig: "Legno, luce e un modello che si può toccare.", li: "Una casa comincia dalla scala, non dal rendering.", fb: "Studio aperto giovedì, con il nuovo modello in legno." },
      { ig: "Il primo caffè, prima che la strada diventi rumorosa.", li: "Menu di stagione, percorsi brevi, un banco quieto.", fb: "Il cornetto esce dal forno alle sette." },
    ],
    es: [
      { ig: "La luz de recepción sigue en calma. Hay huecos esta semana.", li: "Un espacio que genera confianza antes de la conversación.", fb: "Nuevo horario del sábado por la mañana, con espera breve." },
      { ig: "El mar está quieto. Quedan dos habitaciones con terraza esta semana.", li: "La hospitalidad empieza antes de llegar, con una respuesta clara.", fb: "Desayuno en la terraza, mientras la luz sigue suave." },
      { ig: "Lana, piel, luz serena. La nueva colección está lista.", li: "Menos piezas, mejores tejidos. Así habla Maison Liora.", fb: "Los guantes han vuelto, en tres colores quietos." },
      { ig: "Madera, luz y una maqueta que se puede tocar.", li: "Una casa empieza por la escala, no por el render.", fb: "Estudio abierto el jueves, con la nueva maqueta de madera." },
      { ig: "El primer café, antes de que la calle se vuelva ruidosa.", li: "Carta de temporada, recorridos cortos, una barra serena.", fb: "El cruasán sale del horno a las siete." },
    ],
  };
  const briefs = {
    de: [
      "Brief Seeblick: ruhige Praxisräume, Tageslicht, keine Vorher-nachher-Bilder.",
      "Brief Seeburg: See, Leinen, Terrasse. Kurze Captions, keine Rabattaktion.",
      "Brief Liora: Stoffe nah, wenig Text, keine Models mit Schrift im Bild.",
      "Brief Halden: Modelle, Holz, Massstab. Keine glatten Renderings.",
      "Brief Morgenrot: Tresen, Morgenlicht, saisonale Karte.",
    ],
    it: [
      "Brief Aurelia: spazi quieti, luce naturale, niente prima e dopo.",
      "Brief Lario: lago, lino, terrazza. Caption brevi, niente sconti.",
      "Brief Liora: tessuti da vicino, poco testo, niente scritte in foto.",
      "Brief Halden: modelli, legno, scala. Niente rendering lucidi.",
      "Brief Mattino: banco, luce del mattino, menu di stagione.",
    ],
    es: [
      "Brief Miramar: espacios serenos, luz natural, sin antes y después.",
      "Brief Mirador: mar, lino, terraza. Textos cortos, sin descuentos.",
      "Brief Liora: tejidos de cerca, poco texto, sin letras en la foto.",
      "Brief Halden: maquetas, madera, escala. Sin renders brillantes.",
      "Brief Amanecer: barra, luz de mañana, carta de temporada.",
    ],
  };
  const deliverables = {
    de: ["8 Posts, 1 Video, 1 Report", "12 Posts, 2 Videos, 1 Report", "10 Posts, 3 Videos, 1 Lookbook", "6 Posts, 1 Film, 1 Report", "16 Posts, 2 Reels, 1 Report"],
    it: ["8 post, 1 video, 1 report", "12 post, 2 video, 1 report", "10 post, 3 video, 1 lookbook", "6 post, 1 film, 1 report", "16 post, 2 reel, 1 report"],
    es: ["8 posts, 1 vídeo, 1 informe", "12 posts, 2 vídeos, 1 informe", "10 posts, 3 vídeos, 1 lookbook", "6 posts, 1 película, 1 informe", "16 posts, 2 reels, 1 informe"],
  };
  const colors = [
    ["#d9c7b4", "#8d6a52", "#f7f1e8"],
    ["#1f4d45", "#c4a574", "#f4efe6"],
    ["#3d342c", "#cfc3b4", "#f7f3ee"],
    ["#6d5a45", "#d7c4a8", "#f3eee6"],
    ["#8d3b2f", "#e7d3b0", "#faf6f0"],
  ];
  return names[lang].map((row, i) => ({
    id: row[0],
    name: row[1],
    sector: row[2],
    image: row[3],
    mark: row[4],
    contact: row[5],
    tone: row[6],
    colors: colors[i],
    fonts: "Palatino / Segoe UI",
    channels: ["Instagram", "Facebook", "LinkedIn", "TikTok"],
    kpis: { reach: 18000 + i * 2400, leads: 42 + i * 7, cpl: 28 + i * 3, roas: (3.1 + i * 0.2).toFixed(1) },
    series: [42, 48, 51, 47, 62, 58, 71].map((n) => n + i * 3),
    notes: briefs[lang][i],
    history: lang === "de" ? ["Kickoff im März", "Brand Kit freigegeben", "Erster Monatsreport"] : lang === "it" ? ["Kickoff a marzo", "Brand kit approvato", "Primo report mensile"] : ["Kickoff en marzo", "Brand kit aprobado", "Primer informe mensual"],
    brief: briefs[lang][i],
    onboarding: [
      { label: lang === "de" ? "Zugang zu den Kanälen" : lang === "it" ? "Accesso ai canali" : "Acceso a los canales", done: true },
      { label: lang === "de" ? "Brand Kit und Tonalität" : lang === "it" ? "Brand kit e tono di voce" : "Brand kit y tono de voz", done: i < 3 },
      { label: lang === "de" ? "Creative Brief unterschrieben" : lang === "it" ? "Brief creativo firmato" : "Brief creativo firmado", done: i < 2 },
      { label: lang === "de" ? "Erster Redaktionsplan" : lang === "it" ? "Primo piano editoriale" : "Primer plan editorial", done: false },
    ],
    hoursUsed: 18 + i * 4,
    hoursTotal: 40,
    deliverables: deliverables[lang][i],
    captions: captions[lang][i],
    videoTitle: lang === "de" ? "Kurzes Raumvideo, 12 Sekunden" : lang === "it" ? "Video breve dello spazio, 12 secondi" : "Video breve del espacio, 12 segundos",
    reportLine: lang === "de" ? "Beispieldaten: Reichweite steigt, wenn der Freigabezyklus unter zwei Tagen bleibt." : lang === "it" ? "Dati di esempio: la copertura sale quando il ciclo di approvazione resta sotto i due giorni." : "Datos de ejemplo: el alcance sube cuando el ciclo de aprobacion queda por debajo de dos dias.",
    posts: captions[lang][i],
    reportWa: captions[lang][i].ig,
    reportEmail: captions[lang][i].li,
  }));
}

const copy = {
  de: {
    htmlLang: "de-CH",
    locale: "de-CH",
    agency: "Atelier Nordlicht",
    place: "Zürich · Beispielagentur",
    title: "Marketing Demo · Agentur-Dashboard · BOLLA STUDIO",
    ogDescription: "Agentur-Dashboard von BOLLA STUDIO: Kunden, Brand Kit, Redaktionskalender, Freigaben und Kampagnenreport. Fiktive Beispieldaten.",
    ogAlt: "Agentur-Dashboard von BOLLA STUDIO mit Kunden, Leads und Freigaben",
    ogLocale: "de_CH",
    weekdays: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
    nav: { home: "Übersicht", clients: "Kunden", pipeline: "Pipeline", assist: "WhatsApp", calendar: "Kalender", approvals: "Freigaben", studio: "Studio", report: "Reports", onboarding: "Onboarding", hours: "Stunden", tasks: "Aufgaben" },
    t: {
      kicker: "Beispielagentur · alle Module verbunden",
      heroTitle: "Die Agentur an einem Ort: Kunden, Leads, Freigaben.",
      heroLead: "Fiktive Daten, echter Ablauf. WhatsApp qualifiziert nachts, der Lead landet in der Pipeline, der Post geht in die Freigabe.",
      openAssist: "WhatsApp öffnen",
      openCalendar: "Kalender öffnen",
      kpiClients: "Aktive Kunden",
      kpiLeads: "Offene Leads",
      kpiApprovals: "Freigaben offen",
      kpiTasks: "Offene Aufgaben",
      today: "Heute",
      demoNoteTitle: "Demo",
      demoNote: "Alles bleibt im Browser. Kennzahlen sind Beispieldaten, nichts wird gesendet.",
      clientsTitle: "Kunden der Agentur",
      clientsLead: "Jede Marke hat Brand Kit, Tonalität, Kanäle und Verlauf.",
      channels: "Kanäle",
      tone: "Tonalität",
      fonts: "Schriften",
      brandKit: "Brand Kit",
      kpis: "Kennzahlen",
      reach: "Reichweite",
      leads: "Leads",
      demoData: "Beispieldaten, keine echten Kampagnen.",
      notes: "Notizen",
      history: "Verlauf",
      clientPosts: "Posts",
      pipelineTitle: "Lead-Pipeline",
      pipelineLead: "Neue Anfragen kommen aus dem WhatsApp-Assistenten und sind mit dem CRM verknüpft.",
      bizTitle: "Neugeschäft der Agentur",
      bizLead: "Eigene Prospects, versendete Angebote und Follow-ups.",
      prospect: "Prospect",
      stage: "Stand",
      next: "Nächster Schritt",
      empty: "Noch leer",
      unassigned: "Noch ohne Kunde",
      stages: { new: "Neu", qualified: "Qualifiziert", proposal: "Angebot", won: "Gewonnen", lost: "Verloren" },
      status: { draft: "Entwurf", review: "In Freigabe", changes: "Änderung", approved: "Freigegeben", scheduled: "Geplant", published: "Publiziert" },
      assistTitle: "WhatsApp 24/7",
      assistLead: "Tippen Sie eine Anfrage. Der Assistent qualifiziert und legt den Lead in die Pipeline.",
      placeholder: "Nachricht schreiben",
      send: "Senden",
      leadEmpty: "Noch kein Lead aus diesem Gespräch.",
      playNight: "Nachtanfrage abspielen",
      leadArrived: "Neuer Lead:",
      hello: "Guten Abend. Ich suche eine Agentur für unsere Praxis.",
      calendarTitle: "Redaktionskalender",
      calendarLead: "Posts pro Kunde, mit Status von Entwurf bis publiziert.",
      monthView: "Monat",
      weekView: "Woche",
      followUp: "Follow-up setzen",
      bizStages: { qualified: "Prospect", proposal: "Angebot gesendet", followup: "Follow-up", won: "Gewonnen", lost: "Verloren" },
      generate: "Post erzeugen",
      schedule: "Zur Freigabe senden",
      generated: "Entwurf erzeugt",
      needGenerate: "Zuerst einen Entwurf erzeugen",
      sentApproval: "Post wartet auf Freigabe",
      approvalsTitle: "Kundenfreigabe",
      approvalsLead: "Der Kunde gibt frei oder verlangt eine neue Version mit Kommentar.",
      approve: "Freigeben",
      requestChanges: "Änderung verlangen",
      clientRole: "Kunde",
      approvedNote: "Freigegeben, Version bleibt.",
      changeNote: "Bitte das Bild ruhiger halten und die Caption kürzen.",
      studioTitle: "KI-Studio",
      studioLead: "Creatives und Videos pro Kunde. Die Modegalerie liegt auf BOLLA Studio.",
      makeCreative: "Creative erzeugen",
      makeVideo: "Video erzeugen",
      modaLink: "Modegalerie öffnen",
      creative: "Creative",
      video: "Video",
      reportTitle: "Kampagnenreport",
      reportLead: "Reichweite, Leads, CPL und ROAS.",
      exportPdf: "Als PDF drucken",
      hoursTitle: "Stunden und Lieferungen",
      hoursLead: "Retainer-Nutzung pro Kunde, ohne Preise.",
      client: "Kunde",
      used: "Stunden",
      deliverables: "Lieferungen",
      tasksTitle: "Aufgaben und Erinnerungen",
      notifications: "Mitteilungen",
      close: "Schliessen",
      resetDone: "Demo zurückgesetzt",
    },
    prompts: [
      { id: "quote", match: "praxis", q: "Wir sind eine Zahnarztpraxis und brauchen Instagram.", a: "Danke. Ich notiere: Praxis, Instagram, Start im nächsten Monat. Ich lege den Lead als qualifiziert an.", leadName: "Praxis am Park", need: "Instagram und lokale Reichweite", score: "Qualifiziert", clientId: "seeblick" },
      { id: "kpi", match: "hotel", q: "Unser Hotel will mehr Direktbuchungen.", a: "Verstanden. Ich frage nach Saison und Kanälen und lege den Lead in die Pipeline.", leadName: "Seehotel Anfrage", need: "Direktbuchungen, Social und Report", score: "Qualifiziert", clientId: "seeburg" },
      { id: "urgent", match: "heute", q: "Können wir heute noch sprechen?", a: "Heute Abend ist das Team offline. Ich halte die Anfrage fest und schlage morgen 09:30 vor.", leadName: "Dringende Anfrage", need: "Gespräch morgen früh", score: "Neu", clientId: "" },
    ],
    fallback: { id: "fallback", q: "", a: "Danke, ich habe die Anfrage notiert und als neuen Lead angelegt.", leadName: "Neue Anfrage", need: "Noch zu klären", score: "Neu", clientId: "" },
    replies: { quote: { a: "ok" }, kpi: { a: "ok" }, urgent: { a: "ok" } },
  },
  it: {
    htmlLang: "it",
    locale: "it-IT",
    agency: "Studio Lumen",
    place: "Milano · agenzia di esempio",
    title: "Demo marketing · dashboard agenzia · BOLLA STUDIO",
    ogDescription: "Dashboard per agenzie di BOLLA STUDIO: clienti, brand kit, calendario editoriale, approvazioni e report campagne. Dati fittizi.",
    ogAlt: "Dashboard agenzia di BOLLA STUDIO con clienti, lead e approvazioni",
    ogLocale: "it_IT",
    weekdays: ["Lu", "Ma", "Me", "Gi", "Ve", "Sa", "Do"],
    nav: { home: "Panoramica", clients: "Clienti", pipeline: "Pipeline", assist: "WhatsApp", calendar: "Calendario", approvals: "Approvazioni", studio: "Studio", report: "Report", onboarding: "Onboarding", hours: "Ore", tasks: "Attivita" },
    t: {
      kicker: "Agenzia di esempio · moduli collegati",
      heroTitle: "L'agenzia in un solo posto: clienti, lead, approvazioni.",
      heroLead: "Dati fittizi, flusso reale. WhatsApp qualifica di notte, il lead entra in pipeline, il post va in approvazione.",
      openAssist: "Apri WhatsApp",
      openCalendar: "Apri calendario",
      kpiClients: "Clienti attivi",
      kpiLeads: "Lead aperti",
      kpiApprovals: "Approvazioni aperte",
      kpiTasks: "Attivita aperte",
      today: "Oggi",
      demoNoteTitle: "Demo",
      demoNote: "Tutto resta nel browser. I numeri sono dati di esempio, nulla viene inviato.",
      clientsTitle: "Clienti dell'agenzia",
      clientsLead: "Ogni marca ha brand kit, tono di voce, canali e storico.",
      channels: "Canali",
      tone: "Tono di voce",
      fonts: "Font",
      brandKit: "Brand kit",
      kpis: "Indicatori",
      reach: "Copertura",
      leads: "Lead",
      demoData: "Dati di esempio, non campagne reali.",
      notes: "Note",
      history: "Storico",
      clientPosts: "Post",
      pipelineTitle: "Pipeline lead",
      pipelineLead: "Le richieste arrivano dall'assistente WhatsApp e restano collegate al CRM.",
      bizTitle: "Nuovo business dell'agenzia",
      bizLead: "Prospect propri, proposte inviate e follow-up.",
      prospect: "Prospect",
      stage: "Stato",
      next: "Prossimo passo",
      empty: "Ancora vuoto",
      unassigned: "Senza cliente",
      stages: { new: "Nuovo", qualified: "Qualificato", proposal: "Proposta", won: "Vinto", lost: "Perso" },
      status: { draft: "Bozza", review: "In approvazione", changes: "Modifiche", approved: "Approvato", scheduled: "Programmato", published: "Pubblicato" },
      assistTitle: "WhatsApp 24/7",
      assistLead: "Tocca una richiesta. L'assistente qualifica e mette il lead in pipeline.",
      placeholder: "Scrivi un messaggio",
      send: "Invia",
      leadEmpty: "Nessun lead da questa chat.",
      playNight: "Riproduci richiesta notturna",
      leadArrived: "Nuovo lead:",
      hello: "Buonasera. Cerchiamo un'agenzia per il nostro studio.",
      calendarTitle: "Calendario editoriale",
      calendarLead: "Post per cliente, dallo stato bozza a pubblicato.",
      monthView: "Mese",
      weekView: "Settimana",
      followUp: "Imposta follow-up",
      bizStages: { qualified: "Prospect", proposal: "Proposta inviata", followup: "Follow-up", won: "Vinto", lost: "Perso" },
      generate: "Genera post",
      schedule: "Invia in approvazione",
      generated: "Bozza creata",
      needGenerate: "Prima genera una bozza",
      sentApproval: "Post in attesa di approvazione",
      approvalsTitle: "Approvazione cliente",
      approvalsLead: "Il cliente approva o chiede una nuova versione con commento.",
      approve: "Approva",
      requestChanges: "Chiedi modifiche",
      clientRole: "Cliente",
      approvedNote: "Approvato, la versione resta.",
      changeNote: "Tenete l'immagine piu calma e accorciate la caption.",
      studioTitle: "Studio IA",
      studioLead: "Creative e video per cliente. La galleria moda e su BOLLA Studio.",
      makeCreative: "Genera creative",
      makeVideo: "Genera video",
      modaLink: "Apri galleria moda",
      creative: "Creative",
      video: "Video",
      reportTitle: "Report campagna",
      reportLead: "Copertura, lead, CPL e ROAS.",
      exportPdf: "Stampa PDF",
      hoursTitle: "Ore e consegne",
      hoursLead: "Uso del retainer per cliente, senza prezzi.",
      client: "Cliente",
      used: "Ore",
      deliverables: "Consegne",
      tasksTitle: "Attivita e promemoria",
      notifications: "Notifiche",
      close: "Chiudi",
      resetDone: "Demo ripristinata",
    },
    prompts: [
      { id: "quote", match: "studio", q: "Siamo uno studio dentistico e ci serve Instagram.", a: "Grazie. Annoto: studio, Instagram, partenza il mese prossimo. Metto il lead come qualificato.", leadName: "Studio del Parco", need: "Instagram e copertura locale", score: "Qualificato", clientId: "seeblick" },
      { id: "kpi", match: "hotel", q: "Il nostro hotel vuole piu prenotazioni dirette.", a: "Ricevuto. Chiedo stagione e canali e metto il lead in pipeline.", leadName: "Richiesta hotel", need: "Prenotazioni dirette, social e report", score: "Qualificato", clientId: "seeblick2" },
      { id: "urgent", match: "oggi", q: "Possiamo sentirci oggi?", a: "Stasera il team e offline. Tengo la richiesta e propongo domani alle 09:30.", leadName: "Richiesta urgente", need: "Call domani mattina", score: "Nuovo", clientId: "" },
    ],
    fallback: { id: "fallback", q: "", a: "Grazie, ho annotato la richiesta e creato un nuovo lead.", leadName: "Nuova richiesta", need: "Da chiarire", score: "Nuovo", clientId: "" },
    replies: { quote: { a: "ok" }, kpi: { a: "ok" }, urgent: { a: "ok" } },
  },
  es: {
    htmlLang: "es",
    locale: "es-ES",
    agency: "Agencia Brújula",
    place: "Madrid · agencia de ejemplo",
    title: "Demo marketing · panel de agencia · BOLLA STUDIO",
    ogDescription: "Panel de agencia de BOLLA STUDIO: clientes, brand kit, calendario editorial, aprobaciones e informe de campañas. Datos ficticios.",
    ogAlt: "Panel de agencia de BOLLA STUDIO con clientes, leads y aprobaciones",
    ogLocale: "es_ES",
    weekdays: ["Lu", "Ma", "Mi", "Ju", "Vi", "Sa", "Do"],
    nav: { home: "Resumen", clients: "Clientes", pipeline: "Pipeline", assist: "WhatsApp", calendar: "Calendario", approvals: "Aprobaciones", studio: "Estudio", report: "Informes", onboarding: "Onboarding", hours: "Horas", tasks: "Tareas" },
    t: {
      kicker: "Agencia de ejemplo · modulos conectados",
      heroTitle: "La agencia en un solo sitio: clientes, leads, aprobaciones.",
      heroLead: "Datos ficticios, flujo real. WhatsApp cualifica de noche, el lead entra en el pipeline y el post pasa a aprobacion.",
      openAssist: "Abrir WhatsApp",
      openCalendar: "Abrir calendario",
      kpiClients: "Clientes activos",
      kpiLeads: "Leads abiertos",
      kpiApprovals: "Aprobaciones abiertas",
      kpiTasks: "Tareas abiertas",
      today: "Hoy",
      demoNoteTitle: "Demo",
      demoNote: "Todo queda en el navegador. Las cifras son datos de ejemplo y no se envia nada.",
      clientsTitle: "Clientes de la agencia",
      clientsLead: "Cada marca tiene brand kit, tono de voz, canales e historial.",
      channels: "Canales",
      tone: "Tono de voz",
      fonts: "Tipografias",
      brandKit: "Brand kit",
      kpis: "Indicadores",
      reach: "Alcance",
      leads: "Leads",
      demoData: "Datos de ejemplo, no campanas reales.",
      notes: "Notas",
      history: "Historial",
      clientPosts: "Posts",
      pipelineTitle: "Pipeline de leads",
      pipelineLead: "Las consultas llegan del asistente de WhatsApp y quedan ligadas al CRM.",
      bizTitle: "Nuevo negocio de la agencia",
      bizLead: "Prospectos propios, propuestas enviadas y seguimientos.",
      prospect: "Prospecto",
      stage: "Estado",
      next: "Siguiente paso",
      empty: "Todavia vacio",
      unassigned: "Sin cliente",
      stages: { new: "Nuevo", qualified: "Cualificado", proposal: "Propuesta", won: "Ganado", lost: "Perdido" },
      status: { draft: "Borrador", review: "En revisión", changes: "Cambios", approved: "Aprobado", scheduled: "Programado", published: "Publicado" },
      assistTitle: "WhatsApp 24/7",
      assistLead: "Toca una consulta. El asistente cualifica y mete el lead en el pipeline.",
      placeholder: "Escribe un mensaje",
      send: "Enviar",
      leadEmpty: "Todavia no hay lead de este chat.",
      playNight: "Reproducir consulta nocturna",
      leadArrived: "Nuevo lead:",
      hello: "Buenas noches. Buscamos una agencia para nuestra clinica.",
      calendarTitle: "Calendario editorial",
      calendarLead: "Posts por cliente, del borrador a publicado.",
      monthView: "Mes",
      weekView: "Semana",
      followUp: "Marcar seguimiento",
      bizStages: { qualified: "Prospecto", proposal: "Propuesta enviada", followup: "Seguimiento", won: "Ganado", lost: "Perdido" },
      generate: "Generar post",
      schedule: "Enviar a aprobacion",
      generated: "Borrador creado",
      needGenerate: "Primero genera un borrador",
      sentApproval: "Post pendiente de aprobacion",
      approvalsTitle: "Aprobacion del cliente",
      approvalsLead: "El cliente aprueba o pide una nueva version con comentario.",
      approve: "Aprobar",
      requestChanges: "Pedir cambios",
      clientRole: "Cliente",
      approvedNote: "Aprobado, la version se mantiene.",
      changeNote: "Dejad la imagen mas serena y acortad el texto.",
      studioTitle: "Estudio IA",
      studioLead: "Creatividades y videos por cliente. La galeria de moda esta en BOLLA Studio.",
      makeCreative: "Generar creatividad",
      makeVideo: "Generar video",
      modaLink: "Abrir galeria de moda",
      creative: "Creatividad",
      video: "Video",
      reportTitle: "Informe de campana",
      reportLead: "Alcance, leads, CPL y ROAS.",
      exportPdf: "Imprimir PDF",
      hoursTitle: "Horas y entregables",
      hoursLead: "Uso del retainer por cliente, sin precios.",
      client: "Cliente",
      used: "Horas",
      deliverables: "Entregables",
      tasksTitle: "Tareas y recordatorios",
      notifications: "Notificaciones",
      close: "Cerrar",
      resetDone: "Demo reiniciada",
    },
    prompts: [
      { id: "quote", match: "clinica", q: "Somos una clinica dental y necesitamos Instagram.", a: "Gracias. Anoto: clinica, Instagram, inicio el mes que viene. Dejo el lead como cualificado.", leadName: "Clinica del Parque", need: "Instagram y alcance local", score: "Cualificado", clientId: "seeblick" },
      { id: "kpi", match: "hotel", q: "Nuestro hotel quiere mas reservas directas.", a: "Entendido. Pregunto temporada y canales y meto el lead en el pipeline.", leadName: "Consulta hotel", need: "Reservas directas, redes e informe", score: "Cualificado", clientId: "seeburg" },
      { id: "urgent", match: "hoy", q: "Podemos hablar hoy?", a: "Esta noche el equipo esta fuera. Guardo la consulta y propongo manana a las 09:30.", leadName: "Consulta urgente", need: "Llamada manana temprano", score: "Nuevo", clientId: "" },
    ],
    fallback: { id: "fallback", q: "", a: "Gracias, he anotado la consulta y creado un lead nuevo.", leadName: "Nueva consulta", need: "Por aclarar", score: "Nuevo", clientId: "" },
    replies: { quote: { a: "ok" }, kpi: { a: "ok" }, urgent: { a: "ok" } },
  },
};

function seed(lang) {
  const list = clients(lang);
  const c = copy[lang];
  const posts = list.flatMap((client, i) => ([
    { id: client.id + "-ig", clientId: client.id, channel: "IG", day: 3 + i, date: String(3 + i), status: i === 0 ? "review" : i === 1 ? "scheduled" : "published", version: 2, caption: client.captions.ig, comments: [{ who: c.t.clientRole, text: c.t.changeNote }] },
    { id: client.id + "-li", clientId: client.id, channel: "LI", day: 10 + i, date: String(10 + i), status: "approved", version: 1, caption: client.captions.li, comments: [] },
  ]));
  return {
    clients: list,
    leads: [
      { id: "lead-seed-1", name: c.prompts[0].leadName, need: c.prompts[0].need, score: c.prompts[0].score, stage: "qualified", clientId: list[0].id },
      { id: "lead-seed-2", name: c.prompts[1].leadName, need: c.prompts[1].need, score: c.prompts[1].score, stage: "proposal", clientId: list[1].id },
    ],
    prospects: [
      { id: "biz-1", name: lang === "de" ? "Praxis Nordhang" : lang === "it" ? "Studio Nord" : "Clinica Norte", stage: "proposal", note: lang === "de" ? "Angebot Social und Report" : lang === "it" ? "Proposta social e report" : "Propuesta redes e informe", next: lang === "de" ? "Follow-up Donnerstag" : lang === "it" ? "Follow-up giovedi" : "Seguimiento el jueves" },
      { id: "biz-2", name: lang === "de" ? "Hotel am Hang" : lang === "it" ? "Hotel Collina" : "Hotel Ladera", stage: "qualified", note: lang === "de" ? "Erstgespräch erledigt" : lang === "it" ? "Primo colloquio fatto" : "Primera llamada hecha", next: lang === "de" ? "Angebot senden" : lang === "it" ? "Inviare proposta" : "Enviar propuesta" },
      { id: "biz-3", name: lang === "de" ? "Atelier am Platz" : lang === "it" ? "Studio Piazza" : "Estudio Plaza", stage: "followup", note: lang === "de" ? "Angebot gelesen, Antwort offen" : lang === "it" ? "Proposta letta, risposta aperta" : "Propuesta leida, respuesta pendiente", next: lang === "de" ? "Anruf Freitag" : lang === "it" ? "Chiamata venerdi" : "Llamada el viernes" },
    ],
    posts,
    chat: [],
    lastLead: null,
    creatives: list.slice(0, 3).map((client, i) => ({ id: "cr-" + client.id, clientId: client.id, kind: i === 1 ? c.t.video : c.t.creative, title: i === 1 ? client.videoTitle : client.captions.ig, video: i === 1 })),
    calendarView: "month",
    tasks: [
      { id: "t1", title: lang === "de" ? "Freigabe Hotel Seeburg" : lang === "it" ? "Approvazione Hotel Lario" : "Aprobacion Hotel Mirador", when: lang === "de" ? "Heute 16:00" : lang === "it" ? "Oggi 16:00" : "Hoy 16:00", kind: lang === "de" ? "Freigabe" : lang === "it" ? "Approvazione" : "Aprobacion", done: false },
      { id: "t2", title: lang === "de" ? "Kundentermin Maison Liora" : lang === "it" ? "Riunione Maison Liora" : "Reunion Maison Liora", when: lang === "de" ? "Morgen 10:00" : lang === "it" ? "Domani 10:00" : "Manana 10:00", kind: lang === "de" ? "Termin" : lang === "it" ? "Riunione" : "Reunion", done: false },
      { id: "t3", title: lang === "de" ? "Rechnungslauf prüfen" : lang === "it" ? "Controllare fatture" : "Revisar facturas", when: lang === "de" ? "Freitag" : lang === "it" ? "Venerdi" : "Viernes", kind: lang === "de" ? "Rechnung" : lang === "it" ? "Fattura" : "Factura", done: false },
    ],
    notifications: [
      { id: "n1", text: lang === "de" ? "Freigabe offen: Hotel" : lang === "it" ? "Approvazione aperta: hotel" : "Aprobacion abierta: hotel", view: "approvals", read: false, at: "22:10" },
    ],
    calendarClient: list[0].id,
    reportClient: list[0].id,
  };
}

const OG_IMAGE = "https://demo.bollastudio.com/marketing-pro/og.jpg";

function shareTags({ title, description, url, alt, locale }) {
  return `<meta name="description" content="${description}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="BOLLA STUDIO">
<meta property="og:locale" content="${locale}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${OG_IMAGE}">
<meta property="og:image:secure_url" content="${OG_IMAGE}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${OG_IMAGE}">
<meta name="twitter:image:alt" content="${alt}">`;
}

function page(lang) {
  const c = copy[lang];
  const pack = {
    lang,
    locale: c.locale,
    agency: c.agency,
    weekdays: c.weekdays,
    t: c.t,
    prompts: c.prompts,
    fallback: c.fallback,
    replies: c.replies,
    clients: clients(lang),
    seed: seed(lang),
  };
  const tabs = Object.entries(c.nav).map(([id, label]) => `<a href="#${id}" data-view="${id}">${label}</a>`).join("");
  return `<!doctype html>
<html lang="${c.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${c.title}</title>
${shareTags({
  title: c.title,
  description: c.ogDescription,
  url: `https://demo.bollastudio.com/marketing-pro/${lang}/`,
  alt: c.ogAlt,
  locale: c.ogLocale,
})}
<link rel="stylesheet" href="../assets/app.css">
${metrics(`/bolla-demo-marketing-pro/${lang}`, `marketing-pro demo ${lang}`)}
</head>
<body>
<div class="banner">${banner[lang]}</div>
<header class="app-top">
  <div class="top-row">
    <a class="brand" href="#home"><span class="mark">B</span><span><b>${c.agency}</b><span>${c.place}</span></span></a>
    <div class="langs">
      <a href="../de/" data-keep-query ${lang === "de" ? 'aria-current="page"' : ""}>DE</a>
      <a href="../it/" data-keep-query ${lang === "it" ? 'aria-current="page"' : ""}>IT</a>
      <a href="../es/" data-keep-query ${lang === "es" ? 'aria-current="page"' : ""}>ES</a>
      <button class="icon-btn" id="noteBtn" type="button" aria-label="${c.t.notifications}">${c.t.notifications}<span class="badge" id="noteCount"></span></button>
      <button class="icon-btn" id="resetBtn" type="button">↺</button>
    </div>
  </div>
  <nav class="tabs">${tabs}</nav>
</header>
<main id="app">
  <section class="view" id="home"></section>
  <section class="view" id="clients"></section>
  <section class="view" id="client"></section>
  <section class="view" id="pipeline"></section>
  <section class="view" id="assist"><input id="chat-input" hidden></section>
  <section class="view" id="calendar"><div id="publish"></div><button id="generate" hidden type="button"></button><button id="schedule" hidden type="button"></button></section>
  <section class="view" id="approvals"></section>
  <section class="view" id="studio"></section>
  <section class="view" id="report"><select id="report-client" hidden></select></section>
  <section class="view" id="onboarding"></section>
  <section class="view" id="hours"></section>
  <section class="view" id="tasks"></section>
</main>
<aside class="drawer" id="drawer" hidden></aside>
<div class="toast" id="toast" hidden></div>
<footer>BOLLA STUDIO · <a href="https://bollastudio.com">bollastudio.com</a> · <a href="https://linkedin.com/in/marcelo-bolla-ai">LinkedIn</a></footer>
<script type="application/json" id="pack">${JSON.stringify(pack).replace(/</g, "\\u003c")}</script>
<script src="../assets/app.js"></script>
${keepQuery()}
<script src="/bolla-analytics.js" defer></script></body>
</html>
`;
}

write("marketing-pro/de/index.html", page("de"));
write("marketing-pro/it/index.html", page("it"));
write("marketing-pro/es/index.html", page("es"));

write("marketing-pro/index.html", `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Marketing Pro · Demo Bolla Studio</title>
${shareTags({
  title: "Marketing Pro · Demo Bolla Studio",
  description: "Demo de agencia de BOLLA STUDIO en alemán, italiano y español.",
  url: "https://demo.bollastudio.com/marketing-pro/",
  alt: "Agentur-Dashboard von BOLLA STUDIO mit Kunden, Leads und Freigaben",
  locale: "es_ES",
})}
<style>
body{margin:0;min-height:100vh;font-family:"Avenir Next","Segoe UI",system-ui,sans-serif;background:#0d1a24;color:#f4efe6}
.banner{background:#081018;color:#d7e0e8;font-size:13px;padding:10px 16px;text-align:center}
.banner a{color:#f0d7a8}
main{width:min(880px,calc(100% - 32px));margin:0 auto;padding:36px 0 60px}
.kicker{letter-spacing:.14em;text-transform:uppercase;font-size:12px;color:#d4b483}
h1{font-family:Palatino,Georgia,serif;font-size:clamp(2rem,4vw,3.2rem);line-height:1.1}
p{color:#c9d3dc;max-width:60ch}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:24px}
a.card{display:flex;flex-direction:column;justify-content:center;min-height:140px;padding:18px;border-radius:18px;background:#163044;color:#fff;text-decoration:none;border:1px solid #2a4a60}
a.card b{font-size:1.3rem}
a.card span{color:#d4b483;margin-top:6px}
@media(max-width:720px){.grid{grid-template-columns:1fr}}
</style>
${metrics("/bolla-demo-marketing-pro", "marketing-pro demo")}
</head>
<body>
<div class="banner">Live demo by <a href="https://bollastudio.com">Bolla Studio</a>. <a href="https://linkedin.com/in/marcelo-bolla-ai">LinkedIn</a>.</div>
<main>
  <div class="kicker">BOLLA STUDIO</div>
  <h1>Marketing Pro</h1>
  <p>Choose the language of the agency demo. Campaign links keep their query string.</p>
  <div class="grid">
    <a class="card" href="de/" data-keep-query><b>Deutsch</b><span>Schweiz · Atelier Nordlicht</span></a>
    <a class="card" href="it/" data-keep-query><b>Italiano</b><span>Studio Lumen</span></a>
    <a class="card" href="es/" data-keep-query><b>Español</b><span>Agencia Brújula</span></a>
  </div>
</main>
${keepQuery()}
<script src="/bolla-analytics.js" defer></script></body>
</html>
`);
