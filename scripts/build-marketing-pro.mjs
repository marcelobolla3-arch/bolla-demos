/**
 * Writes the static marketing-pro demo pages.
 * GitHub Pages serves the generated HTML; this script is not required at runtime.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function metrics(base, title) {
  return `<!-- GoatCounter (BOLLA STUDIO): page ${base}/?p=<tag>; events under ${base}/...; ?internal=1 -> localStorage skipgc=t, nothing counted or loaded (?internal=0 resets) -->
<script>
(function(){
 var BASE='${base}';
 var m=(location.search+location.hash).match(/[?&#]internal=([01])/);
 var mo=(location.search+location.hash).match(/[?&#]interno=([01])/);
 var bollaOff=false;
 function bollaCookie(on){try{var secure="";try{if(location.protocol==="https:")secure="; Secure";}catch(e){}document.cookie=on?"bolla_internal=1; Path=/; Max-Age=34560000; SameSite=Lax"+secure:"bolla_internal=; Path=/; Max-Age=0; SameSite=Lax";}catch(e){}}
 function bollaStore(on){try{if(on)localStorage.setItem("skipgc","t");else localStorage.removeItem("skipgc");}catch(e){}bollaCookie(on);}
 try{var qh=location.search+location.hash;var ia=m?qh.lastIndexOf("internal="):-1;var io=mo?qh.lastIndexOf("interno="):-1;if(ia>=0||io>=0){var bollaOn=(io>ia?mo[1]:m[1])==="1";bollaOff=!bollaOn;bollaStore(bollaOn);}}catch(e){}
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

const copy = {
  de: {
    htmlLang: "de-CH",
    brand: "Atelier Nordlicht",
    place: "Zürich · Beispielagentur",
    title: "Marketing Demo · WhatsApp, Publishing und Reports · BOLLA STUDIO",
    h1: "In 20 Sekunden sehen, wie die Agentur nachts antwortet und publiziert.",
    intro: "Fiktive Agentur, echter Ablauf: WhatsApp-Anfrage um 22:30, Posts für Instagram, LinkedIn und Facebook, danach der Wochenreport. Alles Simulation, nichts wird gesendet.",
    ctaChat: "WhatsApp testen",
    ctaPub: "Publishing testen",
    ctaRep: "Report ansehen",
    q1t: "1. WhatsApp öffnen",
    q1: "Fertige Anfrage antippen oder selbst schreiben. Antwort, Qualifikation und Lead-Notiz sofort.",
    q2t: "2. Posts erzeugen",
    q2: "Kunde wählen, drei Kanäle prüfen, mit einem Klick freigeben. Der Wochenkalender füllt sich live.",
    q3t: "3. Report umschalten",
    q3: "Gleicher Snapshot per WhatsApp oder E-Mail. Kennzahlen der Beispielkunden.",
    assist: "24/7 WhatsApp-Assistent",
    assistLead: "Tippen Sie eine typische Anfrage oder schreiben Sie selbst. Geschriebenes Beispiel, kein Live-Modell.",
    send: "Senden",
    placeholder: "Nachricht schreiben",
    leadTitle: "Lead und Zusammenfassung",
    leadEmpty: "Noch keine Anfrage. Tippen Sie eine Frage oder schreiben Sie eine Nachricht.",
    intent: "Absicht",
    score: "Qualifikation",
    next: "Nächster Schritt",
    capture: "Erfasst",
    publish: "Automatisches Social Publishing",
    publishLead: "Kunde wählen, Posts erzeugen, Vorschau prüfen und freigeben. Nichts geht live.",
    client: "Kunde / Kampagne",
    generate: "Posts erzeugen",
    schedule: "Freigeben und planen",
    previewEmpty: "Noch keine Posts. Wählen Sie einen Kunden und erzeugen Sie die Vorschau.",
    needGenerate: "Bitte zuerst die Posts erzeugen.",
    calendar: "Wochenkalender",
    report: "Kundenreport und Onboarding-Snapshot",
    reportLead: "Wöchentlicher Report, wie ihn der Kunde per WhatsApp oder E-Mail erhält.",
    wa: "WhatsApp",
    email: "E-Mail",
    reach: "Reichweite",
    leads: "Leads",
    cpl: "Kosten / Lead",
    roas: "ROAS",
    foot: "Atelier Nordlicht ist eine fiktive Beispielagentur. Live-Demo von Bolla Studio, 1:1 anpassbar.",
    hello: "Grüezi, hier ist der Beispiel-Assistent von Atelier Nordlicht. Es ist 22:30, ich bin erreichbar.",
    days: ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"],
    channels: { ig: "Instagram", li: "LinkedIn", fb: "Facebook" },
    schedOk: "Demo-Plan: {channel} für {client} am {day}. Nichts publiziert, nichts gesendet.",
  },
  it: {
    htmlLang: "it",
    brand: "Studio Lumen",
    place: "Milano · agenzia di esempio",
    title: "Demo agenzia marketing · WhatsApp, publishing e report · BOLLA STUDIO",
    h1: "In 20 secondi vedi come l’agenzia risponde di notte e pubblica.",
    intro: "Agenzia fittizia, flusso reale: richiesta WhatsApp alle 22:30, post per Instagram, LinkedIn e Facebook, poi il report settimanale. Tutto simulato, non si invia nulla.",
    ctaChat: "Prova WhatsApp",
    ctaPub: "Prova il publishing",
    ctaRep: "Vedi il report",
    q1t: "1. Apri WhatsApp",
    q1: "Tocca una richiesta pronta o scrivi tu. Risposta, qualifica e nota lead subito.",
    q2t: "2. Genera i post",
    q2: "Scegli il cliente, controlla tre canali, approva con un clic. Il calendario si aggiorna live.",
    q3t: "3. Cambia report",
    q3: "Stesso snapshot via WhatsApp o email. Numeri dei clienti di esempio.",
    assist: "Assistente WhatsApp 24/7",
    assistLead: "Tocca una richiesta tipica o scrivi tu. Esempio scritto, non un modello live.",
    send: "Invia",
    placeholder: "Scrivi un messaggio",
    leadTitle: "Lead e riepilogo",
    leadEmpty: "Nessuna richiesta. Tocca una domanda o scrivi un messaggio.",
    intent: "Intento",
    score: "Qualifica",
    next: "Prossimo passo",
    capture: "Salvato",
    publish: "Publishing social automatico",
    publishLead: "Scegli il cliente, genera i post, controlla l’anteprima e approva. Nulla va online.",
    client: "Cliente / campagna",
    generate: "Genera i post",
    schedule: "Approva e pianifica",
    previewEmpty: "Nessun post. Scegli un cliente e genera l’anteprima.",
    needGenerate: "Prima genera i post.",
    calendar: "Calendario settimanale",
    report: "Report cliente e snapshot di onboarding",
    reportLead: "Report settimanale, come lo riceve il cliente su WhatsApp o email.",
    wa: "WhatsApp",
    email: "Email",
    reach: "Copertura",
    leads: "Lead",
    cpl: "Costo / lead",
    roas: "ROAS",
    foot: "Studio Lumen è un’agenzia fittizia di esempio. Demo live di Bolla Studio, adattabile 1:1.",
    hello: "Buongiorno, sono l’assistente di esempio di Studio Lumen. Sono le 22:30 e sono attivo.",
    days: ["Lun", "Mar", "Mer", "Gio", "Ven", "Sab", "Dom"],
    channels: { ig: "Instagram", li: "LinkedIn", fb: "Facebook" },
    schedOk: "Piano demo: {channel} per {client} · {day}. Nulla è pubblicato.",
  },
  es: {
    htmlLang: "es",
    brand: "Agencia Brújula",
    place: "Madrid · agencia de ejemplo",
    title: "Demo agencia de marketing · WhatsApp, publishing e informes · BOLLA STUDIO",
    h1: "En 20 segundos ves cómo la agencia responde de noche y publica.",
    intro: "Agencia ficticia, flujo real: consulta por WhatsApp a las 22:30, posts para Instagram, LinkedIn y Facebook, y luego el informe semanal. Todo simulado, no se envía nada.",
    ctaChat: "Probar WhatsApp",
    ctaPub: "Probar publishing",
    ctaRep: "Ver el informe",
    q1t: "1. Abre WhatsApp",
    q1: "Pulsa una consulta lista o escribe tú. Respuesta, cualificación y nota del lead al momento.",
    q2t: "2. Genera los posts",
    q2: "Elige cliente, revisa tres canales y aprueba con un clic. El calendario se actualiza en vivo.",
    q3t: "3. Cambia el informe",
    q3: "El mismo snapshot por WhatsApp o email. Cifras de los clientes de ejemplo.",
    assist: "Asistente WhatsApp 24/7",
    assistLead: "Pulsa una consulta típica o escribe tú. Ejemplo escrito, no un modelo en vivo.",
    send: "Enviar",
    placeholder: "Escribe un mensaje",
    leadTitle: "Lead y resumen",
    leadEmpty: "Aún no hay consulta. Pulsa una pregunta o escribe un mensaje.",
    intent: "Intención",
    score: "Cualificación",
    next: "Siguiente paso",
    capture: "Capturado",
    publish: "Publicación automática en redes",
    publishLead: "Elige cliente, genera posts, revisa la vista previa y aprueba. Nada sale en vivo.",
    client: "Cliente / campaña",
    generate: "Generar posts",
    schedule: "Aprobar y programar",
    previewEmpty: "Aún no hay posts. Elige un cliente y genera la vista previa.",
    needGenerate: "Primero genera los posts.",
    calendar: "Calendario semanal",
    report: "Informe de cliente y snapshot de onboarding",
    reportLead: "Informe semanal, tal como lo recibe el cliente por WhatsApp o email.",
    wa: "WhatsApp",
    email: "Email",
    reach: "Alcance",
    leads: "Leads",
    cpl: "Coste / lead",
    roas: "ROAS",
    foot: "Agencia Brújula es una agencia ficticia de ejemplo. Demo en vivo de Bolla Studio, adaptable 1:1.",
    hello: "Hola, soy el asistente de ejemplo de Agencia Brújula. Son las 22:30 y estoy disponible.",
    days: ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"],
    channels: { ig: "Instagram", li: "LinkedIn", fb: "Facebook" },
    schedOk: "Plan demo: {channel} para {client} · {day}. Nada publicado ni enviado.",
  },
};

function clientsFor(lang) {
  if (lang === "de") {
    return [
      {
        id: "dental",
        name: "Zahnzentrum Seeblick",
        sector: "Zahnmedizin · Meta Ads",
        posts: {
          ig: "Neues Lächeln, klarer Plan.\nDiese Woche: unverbindliche Erstberatung am Zürichsee.\n#Zahnmedizin #Zürich",
          li: "Wie eine Praxis Anfragen nach 18:00 nicht mehr verliert: WhatsApp-Empfang, Voranschlag und Terminwunsch in einem Ablauf.",
          fb: "Offene Termine diese Woche für Kontrolle und Hygiene. Schreiben Sie uns, wir antworten auch abends.",
        },
        kpis: { reach: "48 200", leads: 36, cpl: 42, roas: "3.4x" },
        reportWa: "Wochenreport Seeblick\nReichweite 48 200 · 36 Leads · CPL CHF 42 · ROAS 3.4x\nTop: Reel Bleaching. Nächste Woche: zwei neue Creatives.",
        reportEmail: "Betreff: Wochenreport Seeblick\n\nGuten Tag\nReichweite 48 200, 36 Leads, CPL CHF 42, ROAS 3.4x.\nEmpfehlung: Budget auf das Bleaching-Reel halten und die Abend-Anfragen weiter über WhatsApp führen.",
      },
      {
        id: "auto",
        name: "Helvetia Motors",
        sector: "Garage · Social + Leads",
        posts: {
          ig: "Macan S, bereit für die Probefahrt.\nSamstag zwei Slots frei.\n#Occasion #Zürich",
          li: "Occasionsverkauf mit klarer Rate: Anzahlung, Laufzeit und Eintausch in 30 Sekunden sichtbar.",
          fb: "Diese Woche: Probefahrt Macan und X3. Schreiben Sie uns den Wunschtermin.",
        },
        kpis: { reach: "61 400", leads: 22, cpl: 58, roas: "4.1x" },
        reportWa: "Wochenreport Helvetia Motors\nReichweite 61 400 · 22 Leads · CPL CHF 58 · ROAS 4.1x\nTop: Reel Macan. 7 Probefahrten angefragt.",
        reportEmail: "Betreff: Wochenreport Helvetia Motors\n\nReichweite 61 400, 22 Leads, 7 Probefahrten.\nNächste Woche: Stock-Posts für GLC und Model Y.",
      },
      {
        id: "hotel",
        name: "Hotel Seeburg",
        sector: "Hotellerie · Always-on",
        posts: {
          ig: "Winterlicht über dem See.\nZwei Nächte, Spa inklusive.\n#Zürichsee",
          li: "Wie ein Hotel Weekend-Anfragen ohne Nachtportier bestätigt: Angebot, Verfügbarkeit, Anzahlung.",
          fb: "Wochenende am See: Spa-Paket und Late Check-out. Anfrage per WhatsApp.",
        },
        kpis: { reach: "39 800", leads: 41, cpl: 27, roas: "5.0x" },
        reportWa: "Wochenreport Seeburg\nReichweite 39 800 · 41 Leads · CPL CHF 27 · ROAS 5.0x\nTop: Spa-Reel. 12 Direktbuchungen aus Social.",
        reportEmail: "Betreff: Wochenreport Hotel Seeburg\n\n41 Anfragen, 12 Direktbuchungen.\nEmpfehlung: Weekend-Paket bis Sonntag verlängern.",
      },
    ];
  }
  if (lang === "it") {
    return [
      {
        id: "dental",
        name: "Studio Dentistico Aurelia",
        sector: "Odontoiatria · Meta Ads",
        posts: {
          ig: "Sorriso nuovo, piano chiaro.\nQuesta settimana: prima visita orientativa.\n#dentista #Milano",
          li: "Come uno studio non perde più le richieste dopo le 18:00: WhatsApp, preventivo e agenda nello stesso flusso.",
          fb: "Posti liberi questa settimana per igiene e controllo. Scriveteci, rispondiamo anche la sera.",
        },
        kpis: { reach: "52 100", leads: 33, cpl: 28, roas: "3.6x" },
        reportWa: "Report settimanale Aurelia\nCopertura 52 100 · 33 lead · CPL 28 € · ROAS 3.6x\nTop: reel sbiancamento. Prossima settimana: due creative nuove.",
        reportEmail: "Oggetto: report settimanale Aurelia\n\nCopertura 52 100, 33 lead, CPL 28 €, ROAS 3.6x.\nConsiglio: tenere il budget sul reel e le richieste serali su WhatsApp.",
      },
      {
        id: "auto",
        name: "Autocentro Bellavista",
        sector: "Concessionaria · social + lead",
        posts: {
          ig: "Macan S, pronta per la prova.\nSabato due slot liberi.\n#usato #Milano",
          li: "Vendita usato con rata chiara: anticipo, durata e permuta visibili in 30 secondi.",
          fb: "Questa settimana: prova Macan e X3. Scriveteci l’orario che preferite.",
        },
        kpis: { reach: "58 900", leads: 19, cpl: 41, roas: "3.9x" },
        reportWa: "Report settimanale Bellavista\nCopertura 58 900 · 19 lead · CPL 41 € · ROAS 3.9x\nTop: reel Macan. 6 prove richieste.",
        reportEmail: "Oggetto: report settimanale Bellavista\n\n19 lead e 6 prove su strada.\nProssima settimana: post stock per GLC e Model Y.",
      },
      {
        id: "hotel",
        name: "Hotel Bellagio",
        sector: "Hospitality · always-on",
        posts: {
          ig: "Luce d’inverno sul lago.\nDue notti, spa inclusa.\n#Como",
          li: "Come un hotel conferma il weekend senza portiere di notte: offerta, disponibilità, acconto.",
          fb: "Weekend sul lago: pacchetto spa e late check-out. Richiesta via WhatsApp.",
        },
        kpis: { reach: "44 300", leads: 38, cpl: 19, roas: "4.8x" },
        reportWa: "Report settimanale Bellagio\nCopertura 44 300 · 38 lead · CPL 19 € · ROAS 4.8x\nTop: reel spa. 11 prenotazioni dirette dai social.",
        reportEmail: "Oggetto: report settimanale Hotel Bellagio\n\n38 richieste, 11 prenotazioni dirette.\nConsiglio: allungare il pacchetto weekend fino a domenica.",
      },
    ];
  }
  return [
    {
      id: "dental",
      name: "Clínica Dental Miramar",
      sector: "Clínica dental · Meta Ads",
      posts: {
        ig: "Sonrisa nueva, plan claro.\nEsta semana: primera visita orientativa.\n#clinica #Valencia",
        li: "Cómo una clínica deja de perder consultas después de las 18:00: WhatsApp, presupuesto y agenda en el mismo flujo.",
          fb: "Huecos esta semana para higiene y revisión. Escríbeme, respondemos también por la noche.",
      },
      kpis: { reach: "49 600", leads: 31, cpl: 24, roas: "3.5x" },
      reportWa: "Informe semanal Miramar\nAlcance 49 600 · 31 leads · CPL 24 € · ROAS 3.5x\nTop: reel de blanqueamiento. La próxima semana: dos creatividades nuevas.",
      reportEmail: "Asunto: informe semanal Miramar\n\nAlcance 49 600, 31 leads, CPL 24 €, ROAS 3.5x.\nRecomendación: mantener el presupuesto en el reel y las consultas nocturnas por WhatsApp.",
    },
    {
      id: "auto",
      name: "Automoción Mirador",
      sector: "Concesionario · redes + leads",
      posts: {
        ig: "Macan S, listo para la prueba.\nEl sábado quedan dos huecos.\n#ocasion #Madrid",
        li: "Venta de ocasión con cuota clara: entrada, plazo y tasación visibles en 30 segundos.",
          fb: "Esta semana: prueba del Macan y del X3. Dime el horario que te va mejor.",
      },
      kpis: { reach: "57 200", leads: 21, cpl: 37, roas: "4.0x" },
      reportWa: "Informe semanal Mirador\nAlcance 57 200 · 21 leads · CPL 37 € · ROAS 4.0x\nTop: reel Macan. 6 pruebas pedidas.",
      reportEmail: "Asunto: informe semanal Mirador\n\n21 leads y 6 pruebas.\nLa próxima semana: posts de stock para GLC y Model Y.",
    },
    {
      id: "hotel",
      name: "Hotel Mirador Mar",
      sector: "Hotel · always-on",
      posts: {
        ig: "Luz de invierno sobre el mar.\nDos noches, spa incluido.\n#Valencia",
        li: "Cómo un hotel confirma el fin de semana sin recepción de noche: oferta, disponibilidad y señal.",
        fb: "Fin de semana frente al mar: pack spa y late check-out. Consulta por WhatsApp.",
      },
      kpis: { reach: "42 700", leads: 35, cpl: 18, roas: "4.7x" },
      reportWa: "Informe semanal Mirador Mar\nAlcance 42 700 · 35 leads · CPL 18 € · ROAS 4.7x\nTop: reel spa. 10 reservas directas desde redes.",
      reportEmail: "Asunto: informe semanal Hotel Mirador Mar\n\n35 consultas, 10 reservas directas.\nRecomendación: alargar el pack de fin de semana hasta el domingo.",
    },
  ];
}

const prompts = {
  de: [
    {
      id: "quote-night",
      q: "Guten Abend, es ist 22:30. Was kostet Meta Ads und Social Media für meine Praxis?",
      a: "Guten Abend. Für eine Praxis liegt das Beispielpaket Meta Ads + Social bei CHF 1 890 / Monat plus Media-Budget. Ich halte fest: Neukunde, Interesse Meta Ads, Abend-Anfrage. Soll ich die Offerte als Zusammenfassung bereitlegen?",
      lead: "Lead: Neukunde · Meta Ads + Social · 22:30 · Offerte offen",
      intent: "Preis / Neukunde",
      score: "Hoch · Budgetfrage",
      next: "Offerte vorbereiten",
      capture: "Kanal WhatsApp · Zeit 22:30 · Thema Meta Ads",
    },
    {
      id: "kpi",
      q: "Können Sie mir das KPI-Update vom Monat schicken?",
      a: "Gerne. Beispiel Seeblick: Reichweite 48 200, 36 Leads, CPL CHF 42, ROAS 3.4x. Der volle Report geht in der Demo als WhatsApp- oder E-Mail-Snapshot. Nichts wird wirklich gesendet.",
      lead: "Lead: Bestandskunde · KPI-Update Monat · Report angefragt",
      intent: "Reporting",
      score: "Bestand · Service",
      next: "Wochenreport zeigen",
      capture: "Kunde Bestand · Wunsch KPI-Monat",
    },
    {
      id: "urgent",
      q: "Bitte die Kampagne heute noch pausieren, das Budget ist falsch.",
      a: "Verstanden, ich markiere das als dringend. In der Demo pausiere ich die Beispielkampagne und notiere: Budgetkorrektur, heute. Im Betrieb geht der Alarm sofort an Ihr Team.",
      lead: "Lead: dringend · Kampagne pausieren · Budgetkorrektur",
      intent: "Kampagnenwechsel",
      score: "Dringend",
      next: "Team alarmieren",
      capture: "Priorität hoch · Pause + Budget",
    },
  ],
  it: [
    {
      id: "quote-night",
      q: "Buonasera, sono le 22:30. Quanto costa Meta Ads e social per il mio studio?",
      a: "Buonasera. Per uno studio il pacchetto di esempio Meta Ads + social è 1 490 € / mese più budget media. Segno: nuovo cliente, interesse Meta Ads, richiesta serale. Preparo il riepilogo del preventivo?",
      lead: "Lead: nuovo cliente · Meta Ads + social · 22:30 · preventivo aperto",
      intent: "Prezzo / nuovo cliente",
      score: "Alto · domanda budget",
      next: "Preparare preventivo",
      capture: "Canale WhatsApp · ora 22:30 · tema Meta Ads",
    },
    {
      id: "kpi",
      q: "Mi mandate l’aggiornamento KPI del mese?",
      a: "Certo. Esempio Aurelia: copertura 52 100, 33 lead, CPL 28 €, ROAS 3.6x. In demo il report completo è uno snapshot WhatsApp o email. Non si invia nulla.",
      lead: "Lead: cliente attivo · aggiornamento KPI mese · report richiesto",
      intent: "Reporting",
      score: "Cliente · servizio",
      next: "Mostrare report",
      capture: "Cliente attivo · richiesta KPI mese",
    },
    {
      id: "urgent",
      q: "Mettete in pausa la campagna oggi, il budget è sbagliato.",
      a: "Ricevuto, segno come urgente. In demo metto in pausa la campagna di esempio e annoto: correzione budget, oggi. In produzione l’alert arriva subito al team.",
      lead: "Lead: urgente · pausa campagna · correzione budget",
      intent: "Cambio campagna",
      score: "Urgente",
      next: "Allertare il team",
      capture: "Priorità alta · pausa + budget",
    },
  ],
  es: [
    {
      id: "quote-night",
      q: "Buenas noches, son las 22:30. ¿Cuánto cuesta Meta Ads y redes para mi clínica?",
      a: "Buenas noches. Para una clínica el pack de ejemplo Meta Ads + redes es 1 290 € / mes más presupuesto de medios. Anoto: cliente nuevo, interés Meta Ads, consulta nocturna. ¿Dejo listo el resumen del presupuesto?",
      lead: "Lead: cliente nuevo · Meta Ads + redes · 22:30 · presupuesto abierto",
      intent: "Precio / cliente nuevo",
      score: "Alto · pregunta de presupuesto",
      next: "Preparar presupuesto",
      capture: "Canal WhatsApp · hora 22:30 · tema Meta Ads",
    },
    {
      id: "kpi",
      q: "¿Me pasas el update de KPI del mes?",
      a: "Claro. Ejemplo Miramar: alcance 49 600, 31 leads, CPL 24 €, ROAS 3.5x. En la demo el informe completo es un snapshot por WhatsApp o email. No se envía nada.",
      lead: "Lead: cliente actual · update KPI mes · informe pedido",
      intent: "Reporting",
      score: "Cliente · servicio",
      next: "Mostrar informe",
      capture: "Cliente actual · pide KPI del mes",
    },
    {
      id: "urgent",
      q: "Pausa la campaña hoy, el presupuesto está mal.",
      a: "Entendido, lo marco como urgente. En la demo pauso la campaña de ejemplo y anoto: corrección de presupuesto, hoy. En producción el aviso llega al momento a tu equipo.",
      lead: "Lead: urgente · pausar campaña · corrección de presupuesto",
      intent: "Cambio de campaña",
      score: "Urgente",
      next: "Avisar al equipo",
      capture: "Prioridad alta · pausa + presupuesto",
    },
  ],
};

const replies = {
  de: {
    quote: {
      id: "typed-quote",
      a: "Danke. Für Meta Ads und Social liegt die Beispielspanne bei CHF 1 890 / Monat plus Media. Ich habe die Anfrage als Neukunde mit Preisinteresse erfasst.",
      lead: "Lead: freie Nachricht · Preis / Meta Ads · Offerte offen",
      intent: "Preis / Neukunde",
      score: "Hoch · Budgetfrage",
      next: "Offerte vorbereiten",
      capture: "Freitext erfasst · Thema Offerte",
    },
    kpi: {
      id: "typed-kpi",
      a: "Hier das Beispiel-KPI: Reichweite, Leads, CPL und ROAS stehen im Report unten. Ich habe die Anfrage als Bestandskunde notiert.",
      lead: "Lead: freie Nachricht · KPI / Report",
      intent: "Reporting",
      score: "Bestand · Service",
      next: "Wochenreport zeigen",
      capture: "Freitext erfasst · Thema KPI",
    },
    urgent: {
      id: "typed-urgent",
      a: "Als dringend markiert. Kampagnenpause und Budgetkorrektur sind in der Zusammenfassung. Im Betrieb ginge der Alarm sofort raus.",
      lead: "Lead: freie Nachricht · dringende Kampagnenänderung",
      intent: "Kampagnenwechsel",
      score: "Dringend",
      next: "Team alarmieren",
      capture: "Freitext erfasst · Priorität hoch",
    },
    fallback: {
      id: "typed-fallback",
      a: "Danke, ich habe die Nachricht erfasst. In der Demo qualifiziere ich grob und lege eine Zusammenfassung bereit. Tippen Sie eine der drei typischen Anfragen für den vollen Ablauf.",
      lead: "Lead: freie Nachricht · noch unklar · Rückfrage offen",
      intent: "Allgemein",
      score: "Mittel · klären",
      next: "Thema nachfragen",
      capture: "Freitext erfasst · Thema offen",
    },
  },
  it: {
    quote: {
      id: "typed-quote",
      a: "Grazie. Per Meta Ads e social la fascia di esempio è 1 490 € / mese più media. Ho salvato la richiesta come nuovo cliente con interesse di prezzo.",
      lead: "Lead: messaggio libero · prezzo / Meta Ads · preventivo aperto",
      intent: "Prezzo / nuovo cliente",
      score: "Alto · domanda budget",
      next: "Preparare preventivo",
      capture: "Testo libero salvato · tema preventivo",
    },
    kpi: {
      id: "typed-kpi",
      a: "Ecco il KPI di esempio: copertura, lead, CPL e ROAS sono nel report sotto. Ho segnato la richiesta come cliente attivo.",
      lead: "Lead: messaggio libero · KPI / report",
      intent: "Reporting",
      score: "Cliente · servizio",
      next: "Mostrare report",
      capture: "Testo libero salvato · tema KPI",
    },
    urgent: {
      id: "typed-urgent",
      a: "Segnato come urgente. Pausa campagna e correzione budget sono nel riepilogo. In produzione l’alert partirebbe subito.",
      lead: "Lead: messaggio libero · cambio campagna urgente",
      intent: "Cambio campagna",
      score: "Urgente",
      next: "Allertare il team",
      capture: "Testo libero salvato · priorità alta",
    },
    fallback: {
      id: "typed-fallback",
      a: "Grazie, ho salvato il messaggio. In demo qualifico in modo semplice e lascio un riepilogo. Tocca una delle tre richieste tipiche per il flusso completo.",
      lead: "Lead: messaggio libero · ancora aperto · da chiarire",
      intent: "Generale",
      score: "Medio · da chiarire",
      next: "Chiedere il tema",
      capture: "Testo libero salvato · tema aperto",
    },
  },
  es: {
    quote: {
      id: "typed-quote",
      a: "Gracias. Para Meta Ads y redes el rango de ejemplo es 1 290 € / mes más medios. He capturado la consulta como cliente nuevo con interés de precio.",
      lead: "Lead: mensaje libre · precio / Meta Ads · presupuesto abierto",
      intent: "Precio / cliente nuevo",
      score: "Alto · pregunta de presupuesto",
      next: "Preparar presupuesto",
      capture: "Texto libre capturado · tema presupuesto",
    },
    kpi: {
      id: "typed-kpi",
      a: "Aquí el KPI de ejemplo: alcance, leads, CPL y ROAS están en el informe de abajo. He anotado la consulta como cliente actual.",
      lead: "Lead: mensaje libre · KPI / informe",
      intent: "Reporting",
      score: "Cliente · servicio",
      next: "Mostrar informe",
      capture: "Texto libre capturado · tema KPI",
    },
    urgent: {
      id: "typed-urgent",
      a: "Marcado como urgente. Pausa de campaña y corrección de presupuesto quedan en el resumen. En producción el aviso saldría al momento.",
      lead: "Lead: mensaje libre · cambio de campaña urgente",
      intent: "Cambio de campaña",
      score: "Urgente",
      next: "Avisar al equipo",
      capture: "Texto libre capturado · prioridad alta",
    },
    fallback: {
      id: "typed-fallback",
      a: "Gracias, he capturado el mensaje. En la demo cualifico de forma simple y dejo un resumen. Pulsa una de las tres consultas típicas para ver el flujo completo.",
      lead: "Lead: mensaje libre · aún abierto · por aclarar",
      intent: "General",
      score: "Medio · por aclarar",
      next: "Preguntar el tema",
      capture: "Texto libre capturado · tema abierto",
    },
  },
};

const seed = {
  de: [["IG Reel"], ["LI Post"], [], ["FB Post"], ["IG Story"], [], []],
  it: [["IG Reel"], ["LI Post"], [], ["FB Post"], ["IG Story"], [], []],
  es: [["IG Reel"], ["LI Post"], [], ["FB Post"], ["IG Story"], [], []],
};

function page(lang) {
  const c = copy[lang];
  const pack = {
    currency: lang === "de" ? "CHF" : "EUR",
    locale: lang === "de" ? "de-CH" : lang === "it" ? "it-IT" : "es-ES",
    clients: clientsFor(lang),
    days: c.days,
    seed: seed[lang],
    t: c,
    prompts: prompts[lang],
    replies: replies[lang],
  };
  const langs = ["de", "it", "es"].map((l) => `<a href="../${l}/" data-keep-query ${l === lang ? 'aria-current="page"' : ""}>${l.toUpperCase()}</a>`).join("");
  return `<!doctype html>
<html lang="${c.htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${c.title}</title>
<link rel="stylesheet" href="../assets/app.css">
${metrics(`/bolla-demo-marketing-pro/${lang}`, `marketing-pro demo ${lang}`)}
</head>
<body>
<div class="banner">${banner[lang]}</div>
<div class="wrap">
  <nav class="nav"><div class="brand"><b>${c.brand}</b><span>${c.place}</span></div><div class="langs">${langs}</div></nav>
  <section class="hero">
    <img src="../assets/hero.webp" alt="" onerror="this.remove()">
    <div class="copy">
      <div class="kicker">Bolla Studio · ${lang === "de" ? "Live-Demo" : lang === "it" ? "Demo live" : "Demo en vivo"}</div>
      <h1>${c.h1}</h1>
      <p>${c.intro}</p>
      <div class="cta-row"><a class="btn btn-coral" href="#assist">${c.ctaChat}</a><a class="btn btn-ghost" href="#publish">${c.ctaPub}</a><a class="btn btn-ghost" href="#report">${c.ctaRep}</a></div>
    </div>
  </section>
  <div class="quick"><div><b>${c.q1t}</b>${c.q1}</div><div><b>${c.q2t}</b>${c.q2}</div><div><b>${c.q3t}</b>${c.q3}</div></div>
  <section class="section" id="assist">
    <h2>${c.assist}</h2><p class="lead">${c.assistLead}</p>
    <div class="assist">
      <div class="phone">
        <div class="phone-bar"><b>${c.brand}</b><span>22:30 · WhatsApp</span></div>
        <div class="chat" id="chat"></div>
        <div class="chips" id="chips"></div>
        <div class="composer"><input id="chat-input" type="text" maxlength="240" placeholder="${c.placeholder}" autocomplete="off"><button class="btn btn-coral" id="chat-send" type="button">${c.send}</button></div>
      </div>
      <div class="panel">
        <h3>${c.leadTitle}</h3>
        <div class="leadcard" id="lead">${c.leadEmpty}</div>
        <div class="qual">
          <div><span>${c.intent}</span><b id="q-intent">—</b></div>
          <div><span>${c.score}</span><b id="q-score">—</b></div>
          <div><span>${c.next}</span><b id="q-next">—</b></div>
          <div><span>${c.capture}</span><b id="q-capture">—</b></div>
        </div>
      </div>
    </div>
  </section>
  <section class="section" id="publish">
    <h2>${c.publish}</h2><p class="lead">${c.publishLead}</p>
    <div class="publish">
      <div class="panel">
        <label>${c.client}</label>
        <select id="client"></select>
        <div class="chan-tabs">
          <button class="on" data-channel="ig" type="button">Instagram</button>
          <button data-channel="li" type="button">LinkedIn</button>
          <button data-channel="fb" type="button">Facebook</button>
        </div>
        <div class="cta-row">
          <button class="btn btn-indigo" id="generate" type="button">${c.generate}</button>
          <button class="btn btn-line" id="schedule" type="button">${c.schedule}</button>
        </div>
        <div class="okbox" id="schedOk"></div>
        <h3 style="margin-top:18px">${c.calendar}</h3>
        <div class="cal" id="calendar"></div>
      </div>
      <div class="panel">
        <div class="preview">
          <div class="ph"></div>
          <div class="body"><div class="net" id="post-net">Instagram</div><p id="post-copy">${c.previewEmpty}</p></div>
        </div>
        <p class="note" style="margin-top:12px">${lang === "de" ? "Vorschau der drei Kanäle. Freigabe nur in der Demo." : lang === "it" ? "Anteprima dei tre canali. Approvazione solo in demo." : "Vista previa de los tres canales. Aprobación solo en la demo."}</p>
      </div>
    </div>
  </section>
  <section class="section" id="report">
    <h2>${c.report}</h2><p class="lead">${c.reportLead}</p>
    <div class="report">
      <div class="panel">
        <div class="report-tabs">
          <button class="on" data-report="wa" type="button">${c.wa}</button>
          <button data-report="email" type="button">${c.email}</button>
        </div>
        <label>${c.client}</label>
        <select id="report-client"></select>
        <p class="note" id="r-client"></p>
        <div class="kpis">
          <div><span>${c.reach}</span><b id="r-reach"></b></div>
          <div><span>${c.leads}</span><b id="r-leads"></b></div>
          <div><span>${c.cpl}</span><b id="r-cpl"></b></div>
          <div><span>${c.roas}</span><b id="r-roas"></b></div>
        </div>
      </div>
      <div class="panel"><div class="leadcard" id="r-body"></div></div>
    </div>
  </section>
  <footer>${c.foot}<br><a href="https://bollastudio.com">bollastudio.com</a> · <a href="https://linkedin.com/in/marcelo-bolla-ai">linkedin.com/in/marcelo-bolla-ai</a></footer>
</div>
<script type="application/json" id="pack">${JSON.stringify(pack)}</script>
<script src="../assets/app.js"></script>
${keepQuery()}
</body></html>`;
}

function selectorPage() {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Marketing Pro · Demo Bolla Studio</title>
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
${metrics("/bolla-demo-marketing-pro", "marketing-pro selector")}
</head>
<body>
<div class="banner">Demo interactiva de Bolla Studio — adaptamos esta solución a tu agencia. Demo interattiva di Bolla Studio. Interaktive Demo von Bolla Studio. <a href="https://bollastudio.com">bollastudio.com</a> · <a href="https://linkedin.com/in/marcelo-bolla-ai">LinkedIn</a></div>
<main>
  <div class="kicker">Marketing agency</div>
  <h1>Elige el idioma del prospecto</h1>
  <p>Enlaces directos para cold email. Cada demo responde por WhatsApp, genera posts y muestra el informe semanal en 20 segundos.</p>
  <div class="grid">
    <a class="card" href="it/" data-keep-query><b>Italiano</b><span>Studio Lumen · EUR</span></a>
    <a class="card" href="es/" data-keep-query><b>Español</b><span>Agencia Brújula · EUR</span></a>
    <a class="card" href="de/" data-keep-query><b>Deutsch (CH)</b><span>Atelier Nordlicht · CHF</span></a>
  </div>
</main>
${keepQuery()}
</body></html>`;
}

write("marketing-pro/index.html", selectorPage());
for (const lang of ["de", "it", "es"]) write(`marketing-pro/${lang}/index.html`, page(lang));
console.log("wrote marketing-pro");
