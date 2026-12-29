/**
 * Writes the static charter-pro, auto-pro and dental-pro demo pages.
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
  de: 'Interaktive Demo von <a href="https://bollastudio.com">Bolla Studio</a> — wir passen diese Lösung an Ihr Unternehmen an. Fiktive Beispieldaten.',
  it: 'Demo interattiva di <a href="https://bollastudio.com">Bolla Studio</a> — adattiamo questa soluzione alla tua azienda. Dati di esempio fittizi.',
  es: 'Demo interactiva de Bolla Studio — adaptamos esta solución a tu empresa. <a href="https://bollastudio.com">bollastudio.com</a>. Datos ficticios de ejemplo.',
};

const charterBoats = [
  { id: "axopar37", name: "Axopar 37 XC Cross Cabin", type: "day", pax: 10, lengthM: 11.5, lengthFt: 37.7, cabins: 1, engines: "2x Mercury Verado 300 hp", cruise: "32 kn", fuelLh: 78, skipper: "optional", skipperFee: 280, half: 690, full: 980, week: 5400, fuel: 180, img: "../assets/bow.webp" },
  { id: "pardo43", name: "Pardo 43", type: "day", pax: 12, lengthM: 13.15, lengthFt: 43.1, cabins: 2, engines: "2x Volvo IPS 600 / 435 hp", cruise: "28 kn", fuelLh: 95, skipper: "optional", skipperFee: 320, half: 1100, full: 1650, week: 8900, fuel: 260, img: "../assets/aerial.webp" },
  { id: "oceanis461", name: "Beneteau Oceanis 46.1", type: "sail", pax: 10, lengthM: 14.6, lengthFt: 47.9, cabins: 4, engines: "Yanmar 80 hp sail-drive", cruise: "8 kn", fuelLh: 7, skipper: "optional", skipperFee: 260, half: 720, full: 1100, week: 6200, fuel: 90, img: "../assets/sail.webp" },
  { id: "lagoon46", name: "Lagoon 46", type: "cat", pax: 12, lengthM: 13.99, lengthFt: 45.9, cabins: 4, engines: "2x Yanmar 57 hp", cruise: "8 kn", fuelLh: 12, skipper: "included", skipperFee: 0, half: 1600, full: 2400, week: 14500, fuel: 220, img: "../assets/hero.webp" },
  { id: "riva52", name: "Riva Rivale 52", type: "motor", pax: 12, lengthM: 15.9, lengthFt: 52.2, cabins: 2, engines: "2x MAN V8 1000 hp", cruise: "32 kn", fuelLh: 175, skipper: "required", skipperFee: 380, half: 2100, full: 3200, week: 18900, fuel: 420, img: "../assets/riva.webp" },
  { id: "azimut55", name: "Azimut 55 Flybridge", type: "motor", pax: 12, lengthM: 16.78, lengthFt: 55.1, cabins: 3, engines: "2x Volvo D11 725 hp", cruise: "25 kn", fuelLh: 155, skipper: "required", skipperFee: 400, half: 2300, full: 3500, week: 21000, fuel: 480, img: "../assets/azimut.webp" },
  { id: "princess50", name: "Princess V50", type: "motor", pax: 12, lengthM: 15.49, lengthFt: 50.8, cabins: 2, engines: "2x Volvo IPS 600 / 435 hp", cruise: "26 kn", fuelLh: 120, skipper: "required", skipperFee: 360, half: 1900, full: 2900, week: 17200, fuel: 390, img: "../assets/riva.webp" },
  { id: "isla40", name: "Fountaine Pajot Isla 40", type: "cat", pax: 10, lengthM: 11.93, lengthFt: 39.1, cabins: 4, engines: "2x Volvo 40 hp", cruise: "7.5 kn", fuelLh: 9, skipper: "optional", skipperFee: 300, half: 1300, full: 1950, week: 11800, fuel: 160, img: "../assets/hero.webp" },
];

function chfBoats() {
  return charterBoats.map((b) => ({
    ...b,
    half: Math.round(b.half * 0.97),
    full: Math.round(b.full * 0.97),
    week: Math.round(b.week * 0.97),
    fuel: Math.round(b.fuel * 0.97),
    skipperFee: Math.round(b.skipperFee * 0.97),
    fullChf: Math.round(b.full * 0.97),
    img: b.img,
  }));
}
function eurBoats() {
  return charterBoats.map((b) => ({ ...b, fullChf: b.full }));
}

const charterCopy = {
  de: {
    htmlLang: "de-CH",
    brand: "See & Meer Yachtcharter",
    place: "Zürichsee · Lago Maggiore · Lugano",
    title: "Yachtcharter Demo · Preisrechner und 24/7 Assistent · BOLLA STUDIO",
    h1: "In 30 Sekunden ein Charter-Angebot. Auch wenn niemand abnimmt.",
    intro: "Fiktive Flotte, echter Ablauf: Boot wählen, Saison und Gäste setzen, Extras addieren. Der Preisrechner zeigt Charter, Skipper, Fuel/APA und 30% Anzahlung. Der Assistent antwortet sofort.",
    ctaCalc: "Preisrechner öffnen",
    ctaChat: "Assistent testen",
    q1t: "1. Boot wählen", q1: "Acht Beispielyachten mit Filter nach Typ, Länge und Skipper.",
    q2t: "2. Angebot sehen", q2: "Halbtag, Tag, Mehrtages oder Woche, mit Fuel und Anzahlung.",
    q3t: "3. Chat testen", q3: "Eine fertige Frage antippen. Kein Login, kein langes Formular.",
    fleet: "Beispielflotte",
    fleetLead: "Illustrative Boote und Preise. Für Ihren Betrieb setzen wir Ihre echte Flotte ein.",
    all: "Alle",
    calc: "Preisrechner",
    boat: "Boot", type: "Charter", season: "Saison", guestsLabel: "Gäste",
    extrasTitle: "Extras",
    live: "Live-Angebot",
    base: "Charterbasis", skipper: "Skipper", extrasLine: "Extras", fuel: "Fuel / APA geschätzt",
    total: "Total", deposit: "Anzahlung 30%",
    make: "WhatsApp / E-Mail Angebot erzeugen",
    simNote: "Simulation: es wird nichts gesendet und nichts gebucht.",
    assist: "24/7 Charter-Assistent",
    assistLead: "Tippen Sie eine typische Anfrage. Die Antwort ist ein geschriebenes Beispiel, kein Live-Modell.",
    close: "Schliessen", copy: "Text kopieren",
    foot: "See & Meer Yachtcharter ist ein fiktiver Beispielbetrieb. Demo von Bolla Studio.",
  },
  it: {
    htmlLang: "it",
    brand: "Mare Nostrum Charter",
    place: "Costa Smeralda · Liguria",
    title: "Demo charter yacht · Preventivatore e assistente 24/7 · BOLLA STUDIO",
    h1: "Un preventivo charter in 30 secondi. Anche quando nessuno risponde.",
    intro: "Flotta fittizia, flusso reale: scegli la barca, stagione e ospiti, aggiungi extra. Il preventivatore mostra charter, skipper, fuel/APA e acconto 30%. L’assistente risponde subito.",
    ctaCalc: "Apri il preventivatore",
    ctaChat: "Prova l’assistente",
    q1t: "1. Scegli la barca", q1: "Otto yacht di esempio, filtro per tipo, lunghezza e skipper.",
    q2t: "2. Vedi il preventivo", q2: "Mezza giornata, giornata, più giorni o settimana, con fuel e acconto.",
    q3t: "3. Prova la chat", q3: "Tocca una domanda pronta. Nessun login, nessun modulo lungo.",
    fleet: "Flotta di esempio",
    fleetLead: "Barche e prezzi illustrativi. Per la tua azienda inseriamo la flotta reale.",
    all: "Tutte",
    calc: "Preventivatore",
    boat: "Barca", type: "Charter", season: "Stagione", guestsLabel: "Ospiti",
    extrasTitle: "Extra",
    live: "Preventivo live",
    base: "Base charter", skipper: "Skipper", extrasLine: "Extra", fuel: "Fuel / APA stimato",
    total: "Totale", deposit: "Acconto 30%",
    make: "Genera riepilogo WhatsApp / email",
    simNote: "Simulazione: non viene inviato nulla e non si prenota nulla.",
    assist: "Assistente charter 24/7",
    assistLead: "Tocca una richiesta tipica. La risposta è un esempio scritto, non un modello live.",
    close: "Chiudi", copy: "Copia testo",
    foot: "Mare Nostrum Charter è un’attività di esempio fittizia. Demo di Bolla Studio.",
  },
  es: {
    htmlLang: "es",
    brand: "Mare Nostrum Charter",
    place: "Formentera · Mallorca · Costa Brava",
    title: "Demo charter de barcos · Presupuestador y asistente 24/7 · BOLLA STUDIO",
    h1: "Un presupuesto de charter en 30 segundos. Aunque nadie coja el teléfono.",
    intro: "Flota ficticia, flujo real: elige barco, temporada y huéspedes, suma extras. El presupuestador muestra charter, patrón, fuel/APA y señal del 30%. El asistente responde al momento.",
    ctaCalc: "Abrir presupuestador",
    ctaChat: "Probar el asistente",
    q1t: "1. Elige barco", q1: "Ocho yates de ejemplo, filtro por tipo, eslora y patrón.",
    q2t: "2. Ve el presupuesto", q2: "Media jornada, día, varios días o semana, con fuel y señal.",
    q3t: "3. Prueba el chat", q3: "Pulsa una pregunta lista. Sin login y sin formularios largos.",
    fleet: "Flota de ejemplo",
    fleetLead: "Barcos y precios ilustrativos. Para tu empresa ponemos la flota real.",
    all: "Todas",
    calc: "Presupuestador",
    boat: "Barco", type: "Charter", season: "Temporada", guestsLabel: "Huéspedes",
    extrasTitle: "Extras",
    live: "Presupuesto en vivo",
    base: "Base charter", skipper: "Patrón", extrasLine: "Extras", fuel: "Fuel / APA estimado",
    total: "Total", deposit: "Señal 30%",
    make: "Generar resumen WhatsApp / email",
    simNote: "Simulación: no se envía nada y no se reserva nada.",
    assist: "Asistente charter 24/7",
    assistLead: "Pulsa una consulta típica. La respuesta es un ejemplo escrito, no un modelo en vivo.",
    close: "Cerrar", copy: "Copiar texto",
    foot: "Mare Nostrum Charter es un negocio ficticio de ejemplo. Demo de Bolla Studio.",
  },
};

const charterT = {
  de: {
    types: { day: "Day Cruiser", cat: "Katamaran", motor: "Motoryacht", sail: "Segelyacht" },
    typesDur: { half: "Halbtag", full: "Ganztag", multi: "3 Tage", week: "Woche" },
    seasons: { low: "Nebensaison", mid: "Zwischensaison", high: "Hochsaison" },
    skipperMap: { included: "Skipper inkl.", optional: "Skipper optional", required: "Skipper Pflicht" },
    extras: { skipper: "Skipper", hostess: "Hostess / Chef", seabob: "Seabob", efoil: "eFoil / Jetski", paddle: "Paddleboard", catering: "Catering", aperitivo: "Sunset-Aperitivo", transfer: "VIP Hafentransfer", mooring: "Nachtliegeplatz" },
    guests: "Gäste", cabins: "Kabinen", from: "ab", fullDay: "Tag", quoteThis: "Dieses Boot kalkulieren",
    customKinds: { day: "Day Cruiser", cat: "Katamaran", motor: "Motoryacht", sail: "Segelyacht", event: "Private / Corporate Event" },
    customOut: "Individuelle Anfrage: {kind} · {event} · {guests} Gäste. Richtwert {total} / Tag. Simulation, nichts gesendet.",
    included: "inklusive", overCap: "Dieses Boot nimmt maximal {n} Gäste. Bitte Anzahl reduzieren oder ein grösseres Boot wählen.",
    hello: "Guten Tag, ich bin der Beispiel-Assistent von See & Meer. Tippen Sie eine Frage.",
    simQuote: "Simuliertes Angebot", charterType: "Charter", season: "Saison", guestsLabel: "Gäste",
    base: "Basis", extrasLabel: "Extras", fuel: "Fuel/APA", total: "Total", deposit: "Anzahlung 30%",
    simNote: "Demo-Simulation. Keine echte Buchung.",
  },
  it: {
    types: { day: "Day Cruiser", cat: "Catamarano", motor: "Motoryacht", sail: "Barca a vela" },
    typesDur: { half: "Mezza giornata", full: "Giornata intera", multi: "3 giorni", week: "Settimana" },
    seasons: { low: "Bassa", mid: "Media", high: "Alta" },
    skipperMap: { included: "Skipper incluso", optional: "Skipper opzionale", required: "Skipper obbligatorio" },
    extras: { skipper: "Skipper", hostess: "Hostess / chef", seabob: "Seabob", efoil: "eFoil / moto d'acqua", paddle: "Paddleboard", catering: "Catering", aperitivo: "Aperitivo al tramonto", transfer: "Transfer VIP in porto", mooring: "Ormeggio notturno" },
    guests: "ospiti", cabins: "cabine", from: "da", fullDay: "giorno", quoteThis: "Preventiva questa barca",
    customKinds: { day: "Day Cruiser", cat: "Catamarano", motor: "Motoryacht", sail: "Barca a vela", event: "Evento privato / corporate" },
    customOut: "Richiesta su misura: {kind} · {event} · {guests} ospiti. Stima {total} / giorno. Simulazione, nulla inviato.",
    included: "incluso", overCap: "Questa barca porta al massimo {n} ospiti. Riduci il numero o scegli un’altra barca.",
    hello: "Buongiorno, sono l’assistente di esempio di Mare Nostrum. Tocca una domanda.",
    simQuote: "Preventivo simulato", charterType: "Charter", season: "Stagione", guestsLabel: "Ospiti",
    base: "Base", extrasLabel: "Extra", fuel: "Fuel/APA", total: "Totale", deposit: "Acconto 30%",
    simNote: "Simulazione demo. Nessuna prenotazione reale.",
  },
  es: {
    types: { day: "Day Cruiser", cat: "Catamarán", motor: "Yate a motor", sail: "Velero" },
    typesDur: { half: "Media jornada", full: "Día completo", multi: "3 días", week: "Semana" },
    seasons: { low: "Baja", mid: "Media", high: "Alta" },
    skipperMap: { included: "Patrón incluido", optional: "Patrón opcional", required: "Patrón obligatorio" },
    extras: { skipper: "Patrón", hostess: "Azafata / chef", seabob: "Seabob", efoil: "eFoil / moto de agua", paddle: "Paddleboard", catering: "Catering", aperitivo: "Aperitivo al atardecer", transfer: "Transfer VIP al puerto", mooring: "Amarre nocturno" },
    guests: "huéspedes", cabins: "camarotes", from: "desde", fullDay: "día", quoteThis: "Presupuestar este barco",
    customKinds: { day: "Day Cruiser", cat: "Catamarán", motor: "Yate a motor", sail: "Velero", event: "Evento privado / corporate" },
    customOut: "Consulta a medida: {kind} · {event} · {guests} huéspedes. Estimación {total} / día. Simulación, nada enviado.",
    included: "incluido", overCap: "Este barco admite como máximo {n} huéspedes. Reduce el número o elige otro barco.",
    hello: "Hola, soy el asistente de ejemplo de Mare Nostrum. Pulsa una pregunta.",
    simQuote: "Presupuesto simulado", charterType: "Charter", season: "Temporada", guestsLabel: "Huéspedes",
    base: "Base", extrasLabel: "Extras", fuel: "Fuel/APA", total: "Total", deposit: "Señal 30%",
    simNote: "Simulación demo. Ninguna reserva real.",
  },
};

const charterPrompts = {
  de: [
    { id: "avail-8", q: "Habt ihr diesen Samstag Platz für 8 Gäste?", a: "Ja. Für 8 Gäste passen Axopar 37, Pardo 43, Oceanis 46.1 und beide Katamarane. Diesen Samstag ist in der Demo noch ein Lagoon 46 und ein Pardo 43 frei. Soll ich ein Angebot mit Skipper rechnen?", lead: "Lead: 8 Gäste · Samstag · Interesse Lagoon 46 / Pardo 43 · Angebot offen" },
    { id: "fuel-lake", q: "Was kosten Skipper und Fuel bis zum Lago Maggiore?", a: "Auf dem Pardo 43 ist der Skipper optional: CHF 310 pro Tag. Fuel/APA für einen Ganztag liegt in der Demo bei etwa CHF 250. Für eine Route Richtung Lago Maggiore plane ich denselben Tagessatz plus Transfer, falls gewünscht.", lead: "Lead: Route Lago Maggiore · Frage Skipper + Fuel · bereit für Angebot" },
    { id: "cancel", q: "Was gilt bei Absage oder schlechtem Wetter?", a: "Beispielregel: bis 14 Tage vorher volle Rückerstattung der Anzahlung, danach 50%. Bei Sturm oder Hafen-Sperre verschieben wir ohne Gebühr oder erstatten. Die echte Police kommt aus Ihren AGB.", lead: "Lead: Frage Storno/Wetter · noch keine Buchung" },
    { id: "handoff", q: "Schick mir das Angebot für den Lagoon 46.", a: "Gerne. Ich übernehme Boot, Gästezahl und Extras aus dem Preisrechner und lege eine Zusammenfassung bereit. In der Demo wird nichts gesendet. Im Betrieb geht der Lead an WhatsApp oder E-Mail Ihres Teams.", lead: "Lead: Lagoon 46 · Angebot angefordert · bereit zur Übergabe" },
    { id: "event", q: "Wir brauchen ein Boot für ein Firmenevent mit Hostess und Aperitivo.", a: "Für 12 bis 20 Gäste empfehle ich in der Demo den Lagoon 46 oder die Azimut 55. Hostess/Chef und Sunset-Aperitivo lassen sich im Rechner dazunehmen. Für ein anderes Boot nutzen Sie die individuelle Anfrage.", lead: "Lead: Corporate Event · Hostess + Aperitivo" },
  ],
  it: [
    { id: "avail-8", q: "Avete posto sabato per 8 ospiti?", a: "Sì. Per 8 ospiti vanno bene Axopar 37, Pardo 43, Oceanis 46.1 e i due catamarani. In demo sabato risultano liberi un Lagoon 46 e un Pardo 43. Calcolo un preventivo con skipper?", lead: "Lead: 8 ospiti · sabato · interesse Lagoon 46 / Pardo 43 · preventivo aperto" },
    { id: "fuel-smeralda", q: "Quanto costano skipper e fuel fino a Porto Cervo?", a: "Sul Pardo 43 lo skipper è opzionale: 320 € al giorno. Fuel/APA per una giornata intera è circa 260 €. Per una tratta verso la Costa Smeralda uso la stessa base e aggiungo transfer se serve.", lead: "Lead: rotta Costa Smeralda · domanda skipper + fuel" },
    { id: "cancel", q: "Cosa succede in caso di disdetta o maltempo?", a: "Regola di esempio: fino a 14 giorni prima rimborso intero dell’acconto, poi 50%. Con mare chiuso o allerta si sposta senza penale o si rimborsa. La policy vera arriva dalle vostre condizioni.", lead: "Lead: domanda disdetta/meteo · nessuna prenotazione" },
    { id: "handoff", q: "Mandami il preventivo del Lagoon 46.", a: "Certo. Prendo barca, ospiti ed extra dal preventivatore e preparo il riepilogo. In demo non si invia nulla. In produzione il lead arriva su WhatsApp o email del vostro team.", lead: "Lead: Lagoon 46 · preventivo richiesto · pronto al passaggio" },
    { id: "event", q: "Ci serve una barca per un evento aziendale con hostess e aperitivo.", a: "Per 12-20 ospiti in demo consiglio Lagoon 46 o Azimut 55. Hostess/chef e aperitivo si aggiungono nel calcolatore. Per un’altra barca usate la richiesta su misura.", lead: "Lead: evento corporate · hostess + aperitivo" },
  ],
  es: [
    { id: "avail-8", q: "¿Tenéis sitio este sábado para 8 personas?", a: "Sí. Para 8 huéspedes encajan Axopar 37, Pardo 43, Oceanis 46.1 y los dos catamaranes. En la demo este sábado quedan libres un Lagoon 46 y un Pardo 43. ¿Calculo presupuesto con patrón?", lead: "Lead: 8 huéspedes · sábado · interés Lagoon 46 / Pardo 43 · presupuesto abierto" },
    { id: "fuel-formentera", q: "¿Cuánto cuestan patrón y fuel hasta Formentera?", a: "En el Pardo 43 el patrón es opcional: 320 € al día. Fuel/APA de una jornada completa ronda 260 €. Para una ruta a Formentera uso la misma base y sumo transfer si hace falta.", lead: "Lead: ruta Formentera · pregunta patrón + fuel" },
    { id: "cancel", q: "¿Qué pasa si cancelo o hay mal tiempo?", a: "Regla de ejemplo: hasta 14 días antes se devuelve la señal completa, después el 50%. Si cierran puerto o hay temporal, se cambia fecha sin cargo o se reembolsa. La política real sale de vuestras condiciones.", lead: "Lead: pregunta cancelación/tiempo · sin reserva" },
    { id: "handoff", q: "Envíame el presupuesto del Lagoon 46.", a: "Claro. Tomo barco, huéspedes y extras del presupuestador y dejo el resumen listo. En la demo no se envía nada. En producción el lead llega por WhatsApp o email de tu equipo.", lead: "Lead: Lagoon 46 · presupuesto pedido · listo para entregar" },
    { id: "event", q: "Necesitamos un barco para un evento de empresa con azafata y aperitivo.", a: "Para 12-20 huéspedes en la demo recomiendo Lagoon 46 o Azimut 55. Azafata/chef y aperitivo se suman en el presupuestador. Para otro barco usad la consulta a medida.", lead: "Lead: evento corporate · azafata + aperitivo" },
  ],
};

function charterPage(lang) {
  const c = charterCopy[lang];
  const pack = {
    brand: c.brand,
    currency: lang === "de" ? "CHF" : "EUR",
    locale: lang === "de" ? "de-CH" : lang === "it" ? "it-IT" : "es-ES",
    boats: lang === "de" ? chfBoats() : eurBoats(),
    fuelPrice: lang === "de" ? 1.92 : 1.78,
    extras: [
      { id: "skipper", price: 0 },
      { id: "hostess", price: lang === "de" ? 260 : 270, perDay: true },
      { id: "seabob", price: lang === "de" ? 175 : 180, perDay: true },
      { id: "efoil", price: lang === "de" ? 220 : 230, perDay: true },
      { id: "paddle", price: lang === "de" ? 38 : 40, perDay: true },
      { id: "catering", price: lang === "de" ? 85 : 89, perGuest: true },
      { id: "aperitivo", price: lang === "de" ? 42 : 45, perGuest: true },
      { id: "transfer", price: lang === "de" ? 120 : 130, perDay: false },
      { id: "mooring", price: lang === "de" ? 95 : 110, perDay: true },
    ],
    t: { ...charterT[lang], ...c },
    prompts: charterPrompts[lang],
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
${metrics(`/bolla-demo-charter-pro/${lang}`, `charter-pro demo ${lang}`)}
</head>
<body>
<div class="banner">${banner[lang]}</div>
<div class="wrap">
  <nav class="nav"><div class="brand"><b>${c.brand}</b><span>${c.place}</span></div><div class="langs">${langs}</div></nav>
  <section class="hero">
    <img src="../assets/hero.webp" alt="" onerror="this.remove()">
    <div class="copy">
      <div class="kicker">Bolla Studio · ${lang === "de" ? "Beispiel-Demo" : lang === "it" ? "Demo di esempio" : "Demo de ejemplo"}</div>
      <h1>${c.h1}</h1>
      <p>${c.intro}</p>
      <div class="cta-row"><a class="btn btn-gold" href="#calculator">${c.ctaCalc}</a><a class="btn btn-ghost" href="#assist">${c.ctaChat}</a></div>
    </div>
  </section>
  <div class="quick"><div><b>${c.q1t}</b>${c.q1}</div><div><b>${c.q2t}</b>${c.q2}</div><div><b>${c.q3t}</b>${c.q3}</div></div>
  <section class="section" id="fleet-sec">
    <h2>${c.fleet}</h2><p class="lead">${c.fleetLead}</p>
    <div class="filters">
      <button class="on" data-filter="all" type="button">${c.all}</button>
      <button data-filter="day" type="button">Day Cruiser</button>
      <button data-filter="cat" type="button">${charterT[lang].types.cat}</button>
      <button data-filter="motor" type="button">${charterT[lang].types.motor}</button>
      <button data-filter="sail" type="button">${charterT[lang].types.sail}</button>
    </div>
    <div class="fleet" id="fleet"></div>
  </section>
  <section class="section" id="calculator">
    <h2>${c.calc}</h2>
    <div class="calc">
      <div class="panel">
        <div class="grid2">
          <div><label>${c.boat}</label><select id="boat"></select></div>
          <div><label>${c.type}</label><select id="ctype"><option value="half">${charterT[lang].typesDur.half}</option><option value="full" selected>${charterT[lang].typesDur.full}</option><option value="multi">${charterT[lang].typesDur.multi}</option><option value="week">${charterT[lang].typesDur.week}</option></select></div>
          <div><label>${c.season}</label><select id="season"><option value="low">${charterT[lang].seasons.low}</option><option value="mid" selected>${charterT[lang].seasons.mid}</option><option value="high">${charterT[lang].seasons.high}</option></select></div>
          <div><label>${c.guestsLabel}</label><input id="guests" type="number" min="1" max="16" value="6"></div>
        </div>
        <label>${c.extrasTitle}</label>
        <div class="extras" id="extras"></div>
        <div class="warn" id="warn"></div>
      </div>
      <div class="panel">
        <h3>${c.live}</h3>
        <p class="note" id="q-boat"></p>
        <div class="quote-line"><span>${c.base}</span><b id="q-base"></b></div>
        <div class="quote-line"><span>${c.skipper}</span><b id="q-skipper"></b></div>
        <div class="quote-line"><span>${c.extrasLine}</span><b id="q-extras"></b></div>
        <div class="quote-line"><span>${c.fuel}</span><b id="q-fuel"></b></div>
        <div class="quote-line"><span>${c.deposit}</span><b id="q-deposit"></b></div>
        <div class="total"><span>${c.total}</span><b id="q-total"></b></div>
        <p class="note">${c.simNote}</p>
        <button class="btn btn-gold" id="make-quote" type="button" style="width:100%;margin-top:12px">${c.make}</button>
      </div>
    </div>
    <div class="panel" style="margin-top:16px">
      <h3>${lang === "de" ? "Anderes Boot oder Event anfragen" : lang === "it" ? "Preventivo per un’altra barca o evento" : "Presupuesto de otro barco o evento"}</h3>
      <div class="grid2">
        <div><label>${lang === "de" ? "Typ" : lang === "it" ? "Tipo" : "Tipo"}</label><select id="customKind"><option value="day">Day Cruiser</option><option value="cat">${charterT[lang].types.cat}</option><option value="motor">${charterT[lang].types.motor}</option><option value="sail">${charterT[lang].types.sail}</option><option value="event">${charterT[lang].customKinds.event}</option></select></div>
        <div><label>${c.guestsLabel}</label><input id="customGuests" type="number" min="2" max="40" value="12"></div>
        <div><label>${lang === "de" ? "Anlass" : lang === "it" ? "Occasione" : "Ocasión"}</label><select id="customEvent"><option>${lang === "de" ? "Privat" : lang === "it" ? "Privato" : "Privado"}</option><option>Corporate</option><option>${lang === "de" ? "Hochzeit" : lang === "it" ? "Matrimonio" : "Boda"}</option></select></div>
      </div>
      <button class="btn btn-navy" id="custom-quote" type="button" style="margin-top:12px">${lang === "de" ? "Richtofferte rechnen" : lang === "it" ? "Calcola stima" : "Calcular estimación"}</button>
      <p class="note" id="customOut"></p>
    </div>
  </section>
  <section class="section" id="assist">
    <h2>${c.assist}</h2><p class="lead">${c.assistLead}</p>
    <div class="assist">
      <div class="panel"><div class="chat" id="chat"></div><div class="chips" id="chips"></div></div>
      <div class="panel"><h3>Lead</h3><div class="leadcard" id="lead">${lang === "de" ? "Noch keine Anfrage. Tippen Sie eine Frage." : lang === "it" ? "Nessuna richiesta. Tocca una domanda." : "Aún no hay consulta. Pulsa una pregunta."}</div></div>
    </div>
  </section>
  <footer>${c.foot}<br><a href="https://bollastudio.com">bollastudio.com</a></footer>
</div>
<div class="modal" id="modal"><div class="box"><pre id="modal-text"></pre><div class="cta-row"><button class="btn btn-navy" id="copy-quote" type="button">${c.copy}</button><button class="btn btn-line" id="close-modal" type="button">${c.close}</button></div></div></div>
<script type="application/json" id="pack">${JSON.stringify(pack)}</script>
<script src="../assets/app.js"></script>
${keepQuery()}
<script src="/bolla-analytics.js" defer></script></body></html>`;
}

function selectorPage({ slug, title, kicker, h1, lead, cards, base, metricTitle }) {
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${title}</title>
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
${metrics(base, metricTitle)}
</head>
<body>
<div class="banner">Demo interactiva de Bolla Studio — adaptamos esta solución a tu empresa. Demo interattiva di Bolla Studio. Interaktive Demo von Bolla Studio. <a href="https://bollastudio.com">bollastudio.com</a></div>
<main>
  <div class="kicker">${kicker}</div>
  <h1>${h1}</h1>
  <p>${lead}</p>
  <div class="grid">
    ${cards.map((c) => `<a class="card" href="${c.href}" data-keep-query><b>${c.name}</b><span>${c.sub}</span></a>`).join("")}
  </div>
</main>
${keepQuery()}
<script src="/bolla-analytics.js" defer></script></body></html>`;
}

write("charter-pro/index.html", selectorPage({
  slug: "charter-pro",
  title: "Charter Pro · Demo Bolla Studio",
  kicker: "Yachting / Boat charter",
  h1: "Elige el idioma del prospecto",
  lead: "Enlaces directos para cold email: italiano, español o alemán de Suiza. Cada demo calcula un presupuesto y responde en 30 segundos.",
  cards: [
    { href: "it/", name: "Italiano", sub: "Mare Nostrum Charter · EUR" },
    { href: "es/", name: "Español", sub: "Mare Nostrum Charter · EUR" },
    { href: "de/", name: "Deutsch (CH)", sub: "See & Meer Yachtcharter · CHF" },
  ],
  base: "/bolla-demo-charter-pro",
  metricTitle: "charter-pro selector",
}));
for (const lang of ["de", "it", "es"]) write(`charter-pro/${lang}/index.html`, charterPage(lang));

const carsEur = [
  { id: "macan", name: "Porsche Macan S 2.9", stock: "used", cat: "suv", fuel: "petrol", year: 2023, km: 18400, engine: "2.9 V6 biturbo", power: "380 PS", gear: "PDK 7", price: 78900, img: "../assets/porsche.webp" },
  { id: "x3", name: "BMW X3 xDrive30e", stock: "used", cat: "suv", fuel: "hybrid", year: 2022, km: 31200, engine: "2.0 + eDrive 12 kWh", power: "292 PS", gear: "8-Steptronic", price: 54900, img: "../assets/bmw.webp" },
  { id: "glc", name: "Mercedes-Benz GLC 300 d 4MATIC", stock: "new", cat: "suv", fuel: "diesel", year: 2025, km: 850, engine: "2.0 OM654 MHEV", power: "269 PS", gear: "9G-TRONIC", price: 71800, img: "../assets/mercedes.webp" },
  { id: "q5", name: "Audi Q5 40 TDI quattro S line", stock: "used", cat: "suv", fuel: "diesel", year: 2022, km: 27600, engine: "2.0 TDI", power: "204 PS", gear: "S tronic 7", price: 58900, img: "../assets/audi.webp" },
  { id: "golf", name: "Volkswagen Golf GTI 2.0 TSI", stock: "used", cat: "sport", fuel: "petrol", year: 2021, km: 34800, engine: "2.0 TSI EA888", power: "245 PS", gear: "DSG 7", price: 32900, img: "../assets/hyundai.webp" },
  { id: "tesla", name: "Tesla Model Y Long Range AWD", stock: "used", cat: "suv", fuel: "ev", year: 2023, km: 19800, engine: "Dual Motor AWD", power: "378 kW", gear: "1-Gang", price: 46900, img: "../assets/tesla.webp" },
  { id: "bmw330", name: "BMW 330e xDrive", stock: "new", cat: "sedan", fuel: "hybrid", year: 2025, km: 1200, engine: "2.0 + eDrive 19.5 kWh", power: "292 PS", gear: "8-Steptronic", price: 58900, img: "../assets/bmw-blue.webp" },
  { id: "p911", name: "Porsche 911 Carrera 992", stock: "used", cat: "sport", fuel: "petrol", year: 2021, km: 16200, engine: "3.0 biturbo", power: "385 PS", gear: "PDK 8", price: 119000, img: "../assets/porsche.webp" },
];
function carsFor(lang) {
  return carsEur.map((c) => ({ ...c, price: lang === "de" ? Math.round(c.price * 0.97) : c.price }));
}

const autoCopy = {
  de: {
    htmlLang: "de-CH", brand: "Helvetia Motors", place: "Zürich · Lugano · Beispiel-Garage",
    title: "Garage Demo · Finanzierung, Eintausch und Assistent · BOLLA STUDIO",
    h1: "Rate, Eintausch und Probefahrt in 30 Sekunden.",
    intro: "Fiktiver Bestand, echter Verkaufsfluss: Fahrzeug wählen, Anzahlung und Laufzeit setzen, Occasionswert abziehen. Danach Probefahrt oder Werkstatt-Slot simulieren.",
    ctaCalc: "Finanzierung rechnen", ctaChat: "Assistent testen",
    q1t: "1. Fahrzeug wählen", q1: "Acht Beispielwagen mit Filter nach SUV, Limousine, Sport und Hybrid/EV.",
    q2t: "2. Rate sehen", q2: "Anzahlung, 24–72 Monate, Zins, Garantie, Servicepaket und Eintausch.",
    q3t: "3. Termin testen", q3: "Probefahrt oder MFK/Service-Slot antippen. Nichts wird wirklich gebucht.",
    stock: "Beispielbestand", stockLead: "Illustrative Fahrzeuge und Preise. Fotos sind Stimmungsbilder.",
    all: "Alle", calc: "Angebot, Finanzierung, Eintausch",
    car: "Fahrzeug", price: "Preis", down: "Anzahlung", term: "Laufzeit", rate: "Zins",
    warranty: "Garantieverlängerung", maintain: "Servicepaket", trade: "Eintausch / Occasionswert",
    brandT: "Marke", year: "Jahr", km: "Kilometer",
    live: "Live-Rate", month: "Monatsrate", financed: "Finanzierter Betrag", total: "Total inkl. Anzahlung",
    book: "Probefahrt oder Werkstatt", bookCta: "Termin simulieren",
    assist: "24/7 Verkaufs- und Werkstatt-Assistent",
    assistLead: "Tippen Sie eine typische Anfrage. Geschriebenes Beispiel, kein Live-Modell.",
    foot: "Helvetia Motors ist ein fiktiver Beispielbetrieb. Demo von Bolla Studio.",
  },
  it: {
    htmlLang: "it", brand: "Autocentro Bellavista", place: "Milano · Verona · salone di esempio",
    title: "Demo concessionaria · Finanziamento, permuta e assistente · BOLLA STUDIO",
    h1: "Rata, permuta e prova su strada in 30 secondi.",
    intro: "Stock fittizio, flusso reale: scegli l’auto, imposta anticipo e durata, scala la permuta. Poi simula prova su strada o tagliando.",
    ctaCalc: "Calcola la rata", ctaChat: "Prova l’assistente",
    q1t: "1. Scegli l’auto", q1: "Otto vetture di esempio, filtro SUV, berlina, sport e ibrida/EV.",
    q2t: "2. Vedi la rata", q2: "Anticipo, 24–72 mesi, tasso, garanzia, tagliandi e permuta.",
    q3t: "3. Prova l’agenda", q3: "Scegli prova su strada o slot officina. Non si prenota nulla.",
    stock: "Stock di esempio", stockLead: "Vetture e prezzi illustrativi. Le foto sono immagini di atmosfera.",
    all: "Tutte", calc: "Preventivo, finanziamento, permuta",
    car: "Vettura", price: "Prezzo", down: "Anticipo", term: "Durata", rate: "Tasso",
    warranty: "Garanzia estesa", maintain: "Pacchetto manutenzione", trade: "Permuta / valutazione usato",
    brandT: "Marca", year: "Anno", km: "Chilometri",
    live: "Rata live", month: "Rata mensile", financed: "Importo finanziato", total: "Totale con anticipo",
    book: "Prova su strada o officina", bookCta: "Simula appuntamento",
    assist: "Assistente vendite e officina 24/7",
    assistLead: "Tocca una richiesta tipica. Esempio scritto, non un modello live.",
    foot: "Autocentro Bellavista è un’attività fittizia di esempio. Demo di Bolla Studio.",
  },
  es: {
    htmlLang: "es", brand: "Automoción Mirador", place: "Madrid · Valencia · concesionario de ejemplo",
    title: "Demo concesionario · Financiación, tasación y asistente · BOLLA STUDIO",
    h1: "Cuota, tasación y prueba en 30 segundos.",
    intro: "Stock ficticio, flujo real: elige coche, ajusta entrada y plazo, resta tu usado. Luego simula prueba o cita de taller.",
    ctaCalc: "Calcular la cuota", ctaChat: "Probar el asistente",
    q1t: "1. Elige coche", q1: "Ocho vehículos de ejemplo, filtro SUV, berlina, deportivo e híbrido/EV.",
    q2t: "2. Ve la cuota", q2: "Entrada, 24–72 meses, interés, garantía, mantenimiento y tasación.",
    q3t: "3. Prueba la agenda", q3: "Elige prueba o hueco de taller. No se reserva nada.",
    stock: "Stock de ejemplo", stockLead: "Vehículos y precios ilustrativos. Las fotos son de ambiente.",
    all: "Todos", calc: "Presupuesto, financiación, tasación",
    car: "Vehículo", price: "Precio", down: "Entrada", term: "Plazo", rate: "Interés",
    warranty: "Garantía extendida", maintain: "Pack de mantenimiento", trade: "Tasación orientativa de tu usado",
    brandT: "Marca", year: "Año", km: "Kilómetros",
    live: "Cuota en vivo", month: "Cuota mensual", financed: "Importe financiado", total: "Total con entrada",
    book: "Prueba o taller", bookCta: "Simular cita",
    assist: "Asistente de ventas y taller 24/7",
    assistLead: "Pulsa una consulta típica. Ejemplo escrito, no un modelo en vivo.",
    foot: "Automoción Mirador es un negocio ficticio de ejemplo. Demo de Bolla Studio.",
  },
};

const autoT = {
  de: {
    cats: { suv: "SUV", sedan: "Limousine", sport: "Sport" },
    fuels: { petrol: "Benzin", diesel: "Diesel", hybrid: "Hybrid", ev: "Elektro" },
    quoteThis: "Dieses Auto rechnen",
    stockKind: { new: "Neu / Demo", used: "Occasion" },
    hello: "Grüezi, ich bin der Beispiel-Assistent von Helvetia Motors.",
    pickSlot: "Bitte Tag und Uhrzeit wählen.",
    bookOk: "Demo-Termin: {car} · {day} · {slot}. Netto {net}, Rate ca. {month}. Nichts gebucht, nichts gesendet.",
  },
  it: {
    cats: { suv: "SUV", sedan: "Berlina", sport: "Sport" },
    fuels: { petrol: "Benzina", diesel: "Diesel", hybrid: "Ibrida", ev: "Elettrica" },
    quoteThis: "Preventiva questa auto",
    stockKind: { new: "Nuovo / demo", used: "Usato" },
    hello: "Buongiorno, sono l’assistente di esempio di Autocentro Bellavista.",
    pickSlot: "Scegli giorno e orario.",
    bookOk: "Appuntamento demo: {car} · {day} · {slot}. Netto {net}, rata circa {month}. Nulla è prenotato.",
  },
  es: {
    cats: { suv: "SUV", sedan: "Berlina", sport: "Deportivo" },
    fuels: { petrol: "Gasolina", diesel: "Diésel", hybrid: "Híbrido", ev: "Eléctrico" },
    quoteThis: "Presupuestar este coche",
    stockKind: { new: "Nuevo / demo", used: "Usado" },
    hello: "Hola, soy el asistente de ejemplo de Automoción Mirador.",
    pickSlot: "Elige día y hora.",
    bookOk: "Cita demo: {car} · {day} · {slot}. Neto {net}, cuota aprox. {month}. Nada reservado ni enviado.",
  },
};

const autoPrompts = {
  de: [
    { id: "testdrive", q: "Kann ich das Macan dieses Wochenende Probe fahren?", a: "Ja. In der Demo sind Samstag 10:00 und 15:30 sowie Sonntag 11:00 frei. Ich halte den Slot 20 Minuten. Die echte Agenda kommt aus Ihrem Kalender.", lead: "Lead: Probefahrt Macan S · Wochenende · Slot offen" },
    { id: "trade", q: "Was bekomme ich für meinen VW von 2018 mit 80 000 km?", a: "Orientierung in der Demo: etwa CHF 9 000 bis 11 000, je nach Zustand. Der genaue Wert kommt nach Besichtigung. Der Rechner oben zieht den Eintausch schon von der Finanzierung ab.", lead: "Lead: Eintausch VW 2018 · 80 000 km · Bewertung offen" },
    { id: "finance", q: "Was kostet der X3 im Monat bei 20% Anzahlung?", a: "Mit 48 Monaten und 4.9% liegt die Beispielrate des X3 xDrive30e bei rund CHF 980. Garantie und Servicepaket kann ich dazunehmen. Der Rechner zeigt die Zahl live.", lead: "Lead: Finanzierung X3 · 20% Anzahlung · 48 Monate" },
    { id: "mfk", q: "Ich brauche einen MFK- und Service-Termin.", a: "Für MFK plus Service habe ich in der Demo Dienstag 08:30 und Donnerstag 14:00. Sagen Sie mir Modell und Kontrollschild, dann liegt die Anfrage beim Werkstatt-Team.", lead: "Lead: MFK + Service · Werkstatt-Slot angefragt" },
    { id: "upsell", q: "Kann ich Garantie 24 Monate, Winterräder und Lieferung dazunehmen?", a: "Ja. In der Demo kostet die 24-Monats-Garantie CHF 1 190, Winterräder CHF 1 480 und die Lieferung CHF 350. Der Rechner addiert das zum Nettopreis und zur Rate. Die echte Offerte macht Ihr Verkauf.", lead: "Lead: Upsell Garantie 24 · Winterräder · Lieferung" },
  ],
  it: [
    { id: "testdrive", q: "Posso provare la Macan questo weekend?", a: "Sì. In demo sono liberi sabato 10:00 e 15:30 e domenica 11:00. Tengo lo slot 20 minuti. L’agenda vera arriva dal vostro calendario.", lead: "Lead: prova Macan S · weekend · slot aperto" },
    { id: "trade", q: "Quanto vale la mia VW del 2018 con 80 000 km?", a: "Stima demo: circa 9 000–11 000 €, secondo lo stato. Il valore vero arriva dopo il controllo. Il calcolatore scala già la permuta dal finanziato.", lead: "Lead: permuta VW 2018 · 80 000 km" },
    { id: "finance", q: "Quanto viene al mese la X3 con il 20% di anticipo?", a: "Con 48 mesi e 4,9% la rata di esempio della X3 xDrive30e è circa 980 €. Posso aggiungere garanzia e tagliandi. Il calcolatore mostra il numero live.", lead: "Lead: finanziamento X3 · anticipo 20% · 48 mesi" },
    { id: "mfk", q: "Devo prenotare il tagliando.", a: "Per il tagliando in demo ho martedì 08:30 e giovedì 14:00. Mi dica modello e targa, e la richiesta arriva all’officina.", lead: "Lead: tagliando · slot officina richiesto" },
    { id: "upsell", q: "Posso aggiungere garanzia 24 mesi, gomme invernali e consegna?", a: "Sì. In demo la garanzia 24 mesi costa 1 240 €, le ruote invernali 1 290 € e la consegna 290 €. Il calcolatore li somma al netto e alla rata. L’offerta vera la fa il venditore.", lead: "Lead: extra garanzia 24 · invernali · consegna" },
  ],
  es: [
    { id: "testdrive", q: "¿Puedo probar el Macan este fin de semana?", a: "Sí. En la demo quedan sábado 10:00 y 15:30 y domingo 11:00. Guardo el hueco 20 minutos. La agenda real sale de vuestro calendario.", lead: "Lead: prueba Macan S · fin de semana · hueco abierto" },
    { id: "trade", q: "¿Cuánto me dais por mi VW de 2018 con 80 000 km?", a: "Tasación demo: unos 9 000–11 000 €, según estado. El valor real llega tras ver el coche. El calculador ya resta el usado de la financiación.", lead: "Lead: tasación VW 2018 · 80 000 km" },
    { id: "finance", q: "¿Cuánto sale al mes el X3 con 20% de entrada?", a: "A 48 meses y 4,9% la cuota de ejemplo del X3 xDrive30e ronda 980 €. Puedo sumar garantía y mantenimiento. El calculador lo muestra en vivo.", lead: "Lead: financiación X3 · entrada 20% · 48 meses" },
    { id: "mfk", q: "Necesito cita para la ITV y el taller.", a: "Para ITV más revisión tengo en la demo martes 08:30 y jueves 14:00. Dime modelo y matrícula y la solicitud llega al taller.", lead: "Lead: ITV + taller · cita pedida" },
    { id: "upsell", q: "¿Puedo sumar garantía 24 meses, ruedas de invierno y entrega?", a: "Sí. En la demo la garantía 24 meses cuesta 1 240 €, las ruedas de invierno 1 290 € y la entrega 290 €. El calculador lo suma al neto y a la cuota. La oferta real la hace ventas.", lead: "Lead: extras garantía 24 · invierno · entrega" },
  ],
};

function autoPage(lang) {
  const c = autoCopy[lang];
  const pack = {
    currency: lang === "de" ? "CHF" : "EUR",
    locale: lang === "de" ? "de-CH" : lang === "it" ? "it-IT" : "es-ES",
    cars: carsFor(lang),
    defaultRate: 4.9,
    upsellIds: ["maintain", "winter", "papers", "delivery", "insurance"],
    upsells: {
      warranty: { "12": lang === "de" ? 690 : 720, "24": lang === "de" ? 1190 : 1240, "36": lang === "de" ? 1590 : 1650 },
      maintain: lang === "de" ? 890 : 920,
      winter: lang === "de" ? 1480 : 1290,
      papers: lang === "de" ? 280 : 190,
      delivery: lang === "de" ? 350 : 290,
      insurance: lang === "de" ? 980 : 860,
    },
    tradeBrands: [
      { id: "vw", name: "Volkswagen" }, { id: "bmw", name: "BMW" }, { id: "mercedes", name: "Mercedes" },
      { id: "audi", name: "Audi" }, { id: "porsche", name: "Porsche" }, { id: "tesla", name: "Tesla" }, { id: "toyota", name: "Toyota" }, { id: "other", name: lang === "de" ? "Andere" : lang === "it" ? "Altra" : "Otra" },
    ],
    days: lang === "de" ? ["Samstag", "Sonntag", "Dienstag"] : lang === "it" ? ["Sabato", "Domenica", "Martedì"] : ["Sábado", "Domingo", "Martes"],
    slots: ["10:00", "11:00", "15:30", "17:00"],
    t: { ...autoT[lang], ...c },
    prompts: autoPrompts[lang],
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
${metrics(`/bolla-demo-auto-pro/${lang}`, `auto-pro demo ${lang}`)}
</head>
<body>
<div class="banner">${banner[lang]}</div>
<div class="wrap">
  <nav class="nav"><div class="brand"><b>${c.brand}</b><span>${c.place}</span></div><div class="langs">${langs}</div></nav>
  <section class="hero">
    <img src="../assets/hero.webp" alt="" onerror="this.remove()">
    <div class="copy">
      <div class="kicker">Bolla Studio · ${lang === "de" ? "Beispiel-Demo" : lang === "it" ? "Demo di esempio" : "Demo de ejemplo"}</div>
      <h1>${c.h1}</h1>
      <p>${c.intro}</p>
      <div class="cta-row"><a class="btn btn-gold" href="#calculator">${c.ctaCalc}</a><a class="btn btn-ghost" href="#assist">${c.ctaChat}</a></div>
    </div>
  </section>
  <div class="quick"><div><b>${c.q1t}</b>${c.q1}</div><div><b>${c.q2t}</b>${c.q2}</div><div><b>${c.q3t}</b>${c.q3}</div></div>
  <section class="section">
    <h2>${c.stock}</h2><p class="lead">${c.stockLead}</p>
    <div class="filters">
      <button class="on" data-filter="all" type="button">${c.all}</button>
      <button data-filter="new" type="button">${autoT[lang].stockKind.new}</button>
      <button data-filter="used" type="button">${autoT[lang].stockKind.used}</button>
      <button data-filter="suv" type="button">SUV</button>
      <button data-filter="sedan" type="button">${autoT[lang].cats.sedan}</button>
      <button data-filter="sport" type="button">${autoT[lang].cats.sport}</button>
      <button data-filter="hybrid" type="button">Hybrid / EV</button>
    </div>
    <div class="stock" id="stock"></div>
  </section>
  <section class="section" id="calculator">
    <h2>${c.calc}</h2>
    <div class="calc">
      <div class="panel">
        <div class="mode-tabs">
          <button class="on" data-mode="stock" type="button">${lang === "de" ? "Bestand" : lang === "it" ? "Stock" : "Stock"}</button>
          <button data-mode="custom" type="button">${lang === "de" ? "Wunschfahrzeug anfragen" : lang === "it" ? "Preventivo altro usato" : "Presupuestar otro usado"}</button>
        </div>
        <div id="stockMode">
          <div class="grid2">
            <div><label>${c.car}</label><select id="car"></select></div>
            <div><label>${c.price}</label><input id="price" type="number" min="1000" step="100"></div>
          </div>
        </div>
        <div id="customMode" style="display:none">
          <div class="grid2">
            <div><label>${c.brandT}</label><select id="customBrand"></select></div>
            <div><label>${lang === "de" ? "Modell" : lang === "it" ? "Modello" : "Modelo"}</label><input id="customModel" type="text" value="X5 xDrive40d"></div>
            <div><label>${c.year}</label><input id="customYear" type="number" value="2022" min="2012" max="2026"></div>
            <div><label>${c.km}</label><input id="customKm" type="number" value="45000" min="0" step="1000"></div>
            <div><label>${lang === "de" ? "Budget" : "Budget"}</label><input id="customBudget" type="number" value="62000" min="3000" step="500"></div>
            <div><label>${lang === "de" ? "Richtpreis" : lang === "it" ? "Prezzo stimato" : "Precio estimado"}</label><div class="price" id="customPrice"></div></div>
          </div>
        </div>
        <div class="grid2">
          <div><label>${c.down} <span id="downLabel">20%</span></label><input id="down" type="range" min="0" max="60" value="20"></div>
          <div><label>${c.term}</label><select id="term"><option>24</option><option>36</option><option selected>48</option><option>60</option><option>72</option></select></div>
          <div><label>${c.rate} <span id="rateLabel">4.9%</span></label><input id="rate" type="range" min="1.9" max="9.9" step="0.1" value="4.9"></div>
          <div><label>${lang === "de" ? "Garantieverlängerung" : lang === "it" ? "Garanzia estesa" : "Garantía extendida"}</label><select id="warranty"><option value="0">${lang === "de" ? "Keine" : lang === "it" ? "Nessuna" : "Ninguna"}</option><option value="12">12</option><option value="24">24</option><option value="36">36</option></select></div>
        </div>
        <label class="check"><input id="maintain" type="checkbox"> ${c.maintain}</label>
        <label class="check"><input id="winter" type="checkbox"> ${lang === "de" ? "Winterräder" : lang === "it" ? "Ruote invernali" : "Ruedas de invierno"}</label>
        <label class="check"><input id="papers" type="checkbox"> ${lang === "de" ? "MFK / Zulassung" : lang === "it" ? "Revisione / immatricolazione" : "ITV / matriculación"}</label>
        <label class="check"><input id="delivery" type="checkbox"> ${lang === "de" ? "Lieferung nach Hause" : lang === "it" ? "Consegna a domicilio" : "Entrega a domicilio"}</label>
        <label class="check"><input id="insurance" type="checkbox"> ${lang === "de" ? "Versicherungsschätzung" : lang === "it" ? "Stima assicurazione" : "Estimación de seguro"}</label>
        <label class="check"><input id="trade" type="checkbox"> ${lang === "de" ? "Inzahlungnahme / Eintausch" : lang === "it" ? "Permuta usato" : "Tasación de tu usado"}</label>
        <div id="tradeBox" style="display:none">
          <div class="grid2">
            <div><label>${c.brandT}</label><select id="tradeBrand"></select></div>
            <div><label>${lang === "de" ? "Modell" : lang === "it" ? "Modello" : "Modelo"}</label><input id="tradeModel" type="text" value="Golf"></div>
            <div><label>${c.year}</label><input id="tradeYear" type="number" value="2018" min="2008" max="2025"></div>
            <div><label>${c.km}</label><input id="tradeKm" type="number" value="80000" min="0" step="1000"></div>
            <div><label>${lang === "de" ? "Zustand" : lang === "it" ? "Stato" : "Estado"}</label><select id="tradeCond"><option value="excellent">${lang === "de" ? "Sehr gut" : lang === "it" ? "Ottimo" : "Excelente"}</option><option value="good" selected>${lang === "de" ? "Gut" : lang === "it" ? "Buono" : "Bueno"}</option><option value="fair">${lang === "de" ? "Gebraucht" : lang === "it" ? "Discreto" : "Normal"}</option><option value="poor">${lang === "de" ? "Stark gebraucht" : lang === "it" ? "Da rivedere" : "Mejorable"}</option></select></div>
            <div><label>${lang === "de" ? "Richtwert" : lang === "it" ? "Valore stimato" : "Valor estimado"}</label><div class="price" id="tradeValue">—</div></div>
          </div>
        </div>
        <h3 style="margin-top:18px">${c.book}</h3>
        <div class="slots" id="days"></div>
        <div class="slots" id="slots"></div>
        <button class="btn btn-gold" id="book" type="button" style="width:100%;margin-top:12px">${c.bookCta}</button>
        <div class="okbox" id="bookOk"></div>
      </div>
      <div class="panel">
        <h3>${c.live}</h3>
        <p class="note" id="q-name"></p>
        <div class="quote-line"><span>${c.price}</span><b id="q-price"></b></div>
        <div class="quote-line"><span>${lang === "de" ? "Zusatzleistungen" : lang === "it" ? "Servizi extra" : "Servicios extra"}</span><b id="q-ups"></b></div>
        <div class="quote-line"><span>${c.trade}</span><b id="q-trade"></b></div>
        <div class="quote-line"><span>${lang === "de" ? "Netto" : lang === "it" ? "Netto" : "Neto"}</span><b id="q-net"></b></div>
        <div class="quote-line"><span>${c.down}</span><b id="q-down"></b></div>
        <div class="quote-line"><span>${c.financed}</span><b id="q-fin"></b></div>
        <div class="quote-line"><span>${c.total}</span><b id="q-total"></b></div>
        <div class="total"><span>${c.month}</span><b id="q-month"></b></div>
        <p class="note">${lang === "de" ? "Beispielrechnung, keine Offerte." : lang === "it" ? "Calcolo di esempio, non un’offerta." : "Cálculo de ejemplo, no es una oferta."}</p>
      </div>
    </div>
  </section>
  <section class="section" id="assist">
    <h2>${c.assist}</h2><p class="lead">${c.assistLead}</p>
    <div class="assist">
      <div class="panel"><div class="chat" id="chat"></div><div class="chips" id="chips"></div></div>
      <div class="panel"><h3>Lead</h3><div class="leadcard" id="lead">${lang === "de" ? "Noch keine Anfrage." : lang === "it" ? "Nessuna richiesta." : "Aún no hay consulta."}</div></div>
    </div>
  </section>
  <footer>${c.foot}<br><a href="https://bollastudio.com">bollastudio.com</a></footer>
</div>
<script type="application/json" id="pack">${JSON.stringify(pack)}</script>
<script src="../assets/app.js"></script>
${keepQuery()}
<script src="/bolla-analytics.js" defer></script></body></html>`;
}

write("auto-pro/index.html", selectorPage({
  slug: "auto-pro",
  title: "Auto Pro · Demo Bolla Studio",
  kicker: "Car dealership",
  h1: "Elige el idioma del prospecto",
  lead: "Enlaces directos para cold email. Cada demo calcula una cuota, tasa un usado y simula una cita en 30 segundos.",
  cards: [
    { href: "it/", name: "Italiano", sub: "Autocentro Bellavista · EUR" },
    { href: "es/", name: "Español", sub: "Automoción Mirador · EUR" },
    { href: "de/", name: "Deutsch (CH)", sub: "Helvetia Motors · CHF" },
  ],
  base: "/bolla-demo-auto-pro",
  metricTitle: "auto-pro selector",
}));
for (const lang of ["de", "it", "es"]) write(`auto-pro/${lang}/index.html`, autoPage(lang));

const dentalTreat = {
  de: [
    { id: "implant", name: "Implantat + Krone", material: "Titanimplantat + Zirkonkrone", min: 2800, max: 4200, visits: 3, perTooth: false },
    { id: "align", name: "Unsichtbare Schienen", material: "transparente Aligner, 2 Kiefer", min: 3900, max: 5900, visits: 8, perTooth: false },
    { id: "veneer", name: "Veneers", material: "Lithiumdisilikat-Keramik", min: 780, max: 1200, visits: 2, perTooth: true },
    { id: "white", name: "Laser-Bleaching", material: "Praxis-Bleaching mit LED", min: 420, max: 690, visits: 1, perTooth: false },
    { id: "hygiene", name: "Dentalhygiene + Kontrolle", material: "Ultraschall, Airflow, Befund", min: 160, max: 240, visits: 1, perTooth: false },
    { id: "urgent", name: "Schmerz-Triage", material: "Notfalluntersuchung, keine Diagnose in der Demo", min: 120, max: 220, visits: 1, perTooth: false },
  ],
  it: [
    { id: "implant", name: "Impianto + corona", material: "impianto in titanio + corona in zirconia", min: 1800, max: 2800, visits: 3, perTooth: false },
    { id: "align", name: "Allineatori invisibili", material: "mascherine trasparenti, 2 arcate", min: 3200, max: 4900, visits: 8, perTooth: false },
    { id: "veneer", name: "Faccette", material: "ceramica in disilicato di litio", min: 450, max: 750, visits: 2, perTooth: true },
    { id: "white", name: "Sbiancamento laser", material: "sbiancamento professionale LED", min: 290, max: 450, visits: 1, perTooth: false },
    { id: "hygiene", name: "Igiene + controllo", material: "ultrasuoni, airflow, controllo", min: 90, max: 140, visits: 1, perTooth: false },
    { id: "urgent", name: "Triage dolore urgente", material: "visita urgente, nessuna diagnosi in demo", min: 80, max: 150, visits: 1, perTooth: false },
  ],
  es: [
    { id: "implant", name: "Implante + corona", material: "implante de titanio + corona de zirconio", min: 1600, max: 2500, visits: 3, perTooth: false },
    { id: "align", name: "Ortodoncia invisible", material: "alineadores transparentes, 2 arcadas", min: 2900, max: 4500, visits: 8, perTooth: false },
    { id: "veneer", name: "Carillas", material: "cerámica de disilicato de litio", min: 380, max: 650, visits: 2, perTooth: true },
    { id: "white", name: "Blanqueamiento láser", material: "blanqueamiento clínico LED", min: 250, max: 390, visits: 1, perTooth: false },
    { id: "hygiene", name: "Higiene + revisión", material: "ultrasonidos, airflow y revisión", min: 70, max: 120, visits: 1, perTooth: false },
    { id: "urgent", name: "Triaje de dolor urgente", material: "urgencia, sin diagnóstico en la demo", min: 60, max: 120, visits: 1, perTooth: false },
  ],
};

const dentalCopy = {
  de: {
    htmlLang: "de-CH", brand: "Zahnzentrum Seeblick", place: "Zürichsee · Beispielpraxis",
    title: "Zahnarzt Demo · Kostenvoranschlag und Empfang 24/7 · BOLLA STUDIO",
    h1: "Orientierungspreis und Terminwunsch in 30 Sekunden.",
    intro: "Behandlungen antippen, Spanne und Raten sehen, danach einen Slot wählen. Alles indikativ, bis die klinische Untersuchung erfolgt.",
    ctaCalc: "Voranschlag öffnen", ctaChat: "Empfang testen",
    q1t: "1. Behandlung wählen", q1: "Implantat, Schienen, Veneers, Bleaching, Hygiene oder Schmerz.",
    q2t: "2. Rate sehen", q2: "Preisspanne, Besuche und 0% auf 12–36 Monate.",
    q3t: "3. Termin testen", q3: "Grund, Spezialist und Slot. WhatsApp-Bestätigung nur simuliert.",
    treats: "Behandlungen", treatsLead: "Mehrfachauswahl möglich. Veneers rechnen pro Zahn.",
    calc: "Orientierungs-Voranschlag", teeth: "Anzahl Zähne (Veneers)", plan: "Ratenzahlung",
    live: "Live-Spanne", range: "Indikative Spanne", visitsLabel: "Besuche geschätzt", month: "Monatsrate",
    book: "Triage und Termin", reason: "Grund", spec: "Spezialist", bookCta: "Termin simulieren",
    assist: "24/7 Empfang", assistLead: "Tippen Sie eine typische Patientenfrage. Geschriebenes Beispiel.",
    foot: "Zahnzentrum Seeblick ist eine fiktive Beispielpraxis. Demo von Bolla Studio.",
    note: "Indikativ, abhängig von der Untersuchung. Keine Diagnose.",
  },
  it: {
    htmlLang: "it", brand: "Studio Dentistico Aurelia", place: "Milano · studio di esempio",
    title: "Demo studio dentistico · Preventivo e reception 24/7 · BOLLA STUDIO",
    h1: "Preventivo orientativo e richiesta appuntamento in 30 secondi.",
    intro: "Tocca i trattamenti, vedi fascia e rata, poi scegli uno slot. Tutto indicativo fino alla visita.",
    ctaCalc: "Apri il preventivo", ctaChat: "Prova la reception",
    q1t: "1. Scegli il trattamento", q1: "Impianto, allineatori, faccette, sbiancamento, igiene o dolore.",
    q2t: "2. Vedi la rata", q2: "Fascia di prezzo, visite e 0% in 12–36 mesi.",
    q3t: "3. Prova l’agenda", q3: "Motivo, specialista e slot. Conferma WhatsApp solo simulata.",
    treats: "Trattamenti", treatsLead: "Selezione multipla. Le faccette si calcolano per dente.",
    calc: "Preventivo orientativo", teeth: "Numero denti (faccette)", plan: "Rate",
    live: "Fascia live", range: "Fascia indicativa", visitsLabel: "Visite stimate", month: "Rata mensile",
    book: "Triage e appuntamento", reason: "Motivo", spec: "Specialista", bookCta: "Simula appuntamento",
    assist: "Reception 24/7", assistLead: "Tocca una domanda tipica. Esempio scritto.",
    foot: "Studio Dentistico Aurelia è uno studio fittizio di esempio. Demo di Bolla Studio.",
    note: "Indicativo, dipende dalla visita. Nessuna diagnosi.",
  },
  es: {
    htmlLang: "es", brand: "Clínica Dental Miramar", place: "Valencia · clínica de ejemplo",
    title: "Demo clínica dental · Presupuesto y recepción 24/7 · BOLLA STUDIO",
    h1: "Presupuesto orientativo y cita en 30 segundos.",
    intro: "Pulsa tratamientos, ve el rango y la cuota, luego elige un hueco. Todo indicativo hasta la exploración.",
    ctaCalc: "Abrir presupuestador", ctaChat: "Probar recepción",
    q1t: "1. Elige tratamiento", q1: "Implante, alineadores, carillas, blanqueamiento, higiene o dolor.",
    q2t: "2. Ve la cuota", q2: "Rango de precio, visitas y 0% a 12–36 meses.",
    q3t: "3. Prueba la agenda", q3: "Motivo, especialista y hueco. Confirmación WhatsApp solo simulada.",
    treats: "Tratamientos", treatsLead: "Puedes elegir varios. Las carillas se calculan por diente.",
    calc: "Presupuestador orientativo", teeth: "Número de dientes (carillas)", plan: "Financiación",
    live: "Rango en vivo", range: "Rango indicativo", visitsLabel: "Visitas estimadas", month: "Cuota mensual",
    book: "Triaje y cita", reason: "Motivo", spec: "Especialista", bookCta: "Simular cita",
    assist: "Recepción 24/7", assistLead: "Pulsa una pregunta típica. Ejemplo escrito.",
    foot: "Clínica Dental Miramar es una clínica ficticia de ejemplo. Demo de Bolla Studio.",
    note: "Indicativo, pendiente de exploración. No es un diagnóstico.",
  },
};

const dentalT = {
  de: { tooth: "Zahn", visits: "Besuche", months: "Monate", payOnce: "Einmalzahlung", bundleOn: "6% Kombi-Vorteil aktiv", bundleOff: "ab 2 Behandlungen 6%", hello: "Guten Tag, hier ist der Beispiel-Empfang vom Zahnzentrum Seeblick.", pickSlot: "Bitte Tag und Uhrzeit wählen.", bookOk: "Demo-Bestätigung: {reason} bei {spec} · {day} · {slot}. WhatsApp und 24h-Erinnerung nur simuliert. Nichts gebucht." },
  it: { tooth: "dente", visits: "visite", months: "mesi", payOnce: "Pagamento unico", bundleOn: "vantaggio 6% attivo", bundleOff: "dal 2° trattamento 6%", hello: "Buongiorno, reception di esempio dello Studio Dentistico Aurelia.", pickSlot: "Scegli giorno e orario.", bookOk: "Conferma demo: {reason} con {spec} · {day} · {slot}. WhatsApp e promemoria 24h solo simulati. Nulla è prenotato." },
  es: { tooth: "diente", visits: "visitas", months: "meses", payOnce: "Pago único", bundleOn: "ventaja 6% activa", bundleOff: "desde 2 tratamientos 6%", hello: "Hola, recepción de ejemplo de Clínica Dental Miramar.", pickSlot: "Elige día y hora.", bookOk: "Confirmación demo: {reason} con {spec} · {day} · {slot}. WhatsApp y recordatorio 24h solo simulados. Nada reservado." },
};

const dentalPrompts = {
  de: [
    { id: "pain", q: "Ich habe heute starke Zahnschmerzen.", a: "Das tut mir leid. Ich markiere die Anfrage als dringend. In der Demo ist heute 17:40 noch ein Schmerz-Slot frei. Ausserhalb der Zeiten nenne ich den zahnärztlichen Notfalldienst der Region. Eine Diagnose stelle ich nicht.", lead: "Lead: Schmerz heute · dringend · Slot 17:40 vorgeschlagen" },
    { id: "align", q: "Was kosten unsichtbare Schienen, und gibt es Raten?", a: "Die Beispielspanne liegt bei CHF 3 900–5 900, abhängig vom Befund. 0% auf 12, 24 oder 36 Monate ist in der Demo möglich. Der genaue Plan kommt nach Scan und Untersuchung.", lead: "Lead: Aligner · Frage Preis + Raten" },
    { id: "evening", q: "Habt ihr nach 18:00 einen ersten Termin?", a: "Ja. Dienstag und Donnerstag gibt es in der Demo 18:20. Für den ersten Besuch plane ich 30 Minuten inklusive kurzer Kontrolle.", lead: "Lead: Neupatient · Wunsch nach 18:00" },
    { id: "kk", q: "Übernimmt die Krankenkasse das Implantat?", a: "Die Grundversicherung zahlt Implantate in der Regel nicht. Zusatzversicherungen können einen Teil übernehmen. Ich kann einen Voranschlag für die Kasse vorbereiten, die Zusage bleibt bei der Versicherung.", lead: "Lead: Frage Krankenkasse · Implantat" },
  ],
  it: [
    { id: "pain", q: "Ho un forte mal di denti oggi.", a: "Mi dispiace. Segno la richiesta come urgente. In demo oggi alle 17:40 c’è ancora uno slot dolore. Fuori orario indico il servizio di emergenza. Non faccio diagnosi.", lead: "Lead: dolore oggi · urgente · slot 17:40" },
    { id: "align", q: "Quanto costano gli allineatori e si può rateizzare?", a: "La fascia di esempio è 3 200–4 900 €, secondo il caso. In demo lo 0% a 12, 24 o 36 mesi è possibile. Il piano vero arriva dopo scansione e visita.", lead: "Lead: allineatori · prezzo + rate" },
    { id: "evening", q: "Avete un primo appuntamento dopo le 18:00?", a: "Sì. Martedì e giovedì in demo c’è lo slot 18:20. Per la prima visita prevedo 30 minuti con controllo breve.", lead: "Lead: nuovo paziente · dopo le 18:00" },
    { id: "kk", q: "Il fondo o l’assicurazione copre l’impianto?", a: "Dipende dal piano. Posso preparare un preventivo da inviare al fondo. La conferma resta all’assicurazione, non allo studio.", lead: "Lead: domanda fondo/assicurazione · impianto" },
  ],
  es: [
    { id: "pain", q: "Tengo un dolor de muelas fuerte hoy.", a: "Lo siento. Marco la consulta como urgente. En la demo hoy a las 17:40 queda un hueco de dolor. Fuera de horario indico el servicio de urgencias. No hago diagnósticos.", lead: "Lead: dolor hoy · urgente · hueco 17:40" },
    { id: "align", q: "¿Cuánto cuestan los alineadores y hay financiación?", a: "El rango de ejemplo es 2 900–4 500 €, según el caso. En la demo el 0% a 12, 24 o 36 meses es posible. El plan real llega tras escáner y exploración.", lead: "Lead: alineadores · precio + financiación" },
    { id: "evening", q: "¿Tenéis primera visita después de las 18:00?", a: "Sí. Martes y jueves en la demo hay hueco a las 18:20. Para la primera visita reservo 30 minutos con revisión breve.", lead: "Lead: paciente nuevo · después de las 18:00" },
    { id: "kk", q: "¿La mutua cubre el implante?", a: "Depende de la póliza. Puedo preparar un presupuesto para la mutua. La cobertura la confirma la aseguradora, no la clínica.", lead: "Lead: pregunta mutua · implante" },
  ],
};

function dentalPage(lang) {
  const c = dentalCopy[lang];
  const pack = {
    currency: lang === "de" ? "CHF" : "EUR",
    locale: lang === "de" ? "de-CH" : lang === "it" ? "it-IT" : "es-ES",
    treatments: dentalTreat[lang],
    dentalExtras: lang === "de"
      ? [{ id: "cbct", name: "3D CBCT Scan", min: 180, max: 280, visits: 1 }, { id: "sedation", name: "Sedierung", min: 220, max: 380, visits: 0 }, { id: "hygienePack", name: "Hygiene-Paket 2 Follow-ups", min: 240, max: 320, visits: 2 }]
      : lang === "it"
        ? [{ id: "cbct", name: "Scansione 3D CBCT", min: 120, max: 190, visits: 1 }, { id: "sedation", name: "Sedazione cosciente", min: 150, max: 260, visits: 0 }, { id: "hygienePack", name: "Pacchetto igiene 2 richiami", min: 140, max: 200, visits: 2 }]
        : [{ id: "cbct", name: "Escáner 3D CBCT", min: 90, max: 160, visits: 1 }, { id: "sedation", name: "Sedación consciente", min: 120, max: 220, visits: 0 }, { id: "hygienePack", name: "Pack higiene 2 revisiones", min: 110, max: 170, visits: 2 }],
    reasons: lang === "de"
      ? [{ id: "new", name: "Neupatient" }, { id: "aes", name: "Ästhetische Beratung" }, { id: "imp", name: "Implantat-Voranschlag" }, { id: "pain", name: "Akuter Schmerz" }]
      : lang === "it"
        ? [{ id: "new", name: "Nuovo paziente" }, { id: "aes", name: "Consulenza estetica" }, { id: "imp", name: "Preventivo impianto" }, { id: "pain", name: "Dolore urgente" }]
        : [{ id: "new", name: "Paciente nuevo" }, { id: "aes", name: "Consulta estética" }, { id: "imp", name: "Presupuesto de implante" }, { id: "pain", name: "Dolor urgente" }],
    specs: lang === "de"
      ? [{ id: "gen", name: "Allgemeine Zahnmedizin" }, { id: "imp", name: "Implantologie" }, { id: "ort", name: "Kieferorthopädie" }]
      : lang === "it"
        ? [{ id: "gen", name: "Odontoiatria generale" }, { id: "imp", name: "Implantologia" }, { id: "ort", name: "Ortodonzia" }]
        : [{ id: "gen", name: "Odontología general" }, { id: "imp", name: "Implantología" }, { id: "ort", name: "Ortodoncia" }],
    days: lang === "de" ? ["Heute", "Dienstag", "Donnerstag"] : lang === "it" ? ["Oggi", "Martedì", "Giovedì"] : ["Hoy", "Martes", "Jueves"],
    slots: ["09:30", "12:10", "17:40", "18:20"],
    t: { ...dentalT[lang], ...c },
    prompts: dentalPrompts[lang],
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
${metrics(`/bolla-demo-dental-pro/${lang}`, `dental-pro demo ${lang}`)}
</head>
<body>
<div class="banner">${banner[lang]}</div>
<div class="wrap">
  <nav class="nav"><div class="brand"><b>${c.brand}</b><span>${c.place}</span></div><div class="langs">${langs}</div></nav>
  <section class="hero">
    <div class="copy">
      <div class="kicker">Bolla Studio · ${lang === "de" ? "Beispiel-Demo" : lang === "it" ? "Demo di esempio" : "Demo de ejemplo"}</div>
      <h1>${c.h1}</h1>
      <p>${c.intro}</p>
      <div class="cta-row"><a class="btn btn-teal" href="#calculator">${c.ctaCalc}</a><a class="btn btn-line" href="#assist">${c.ctaChat}</a></div>
    </div>
    <div class="photo"><img src="../assets/hero.webp" alt="" onerror="this.parentNode.style.background='#d7ece9'"></div>
  </section>
  <div class="quick"><div><b>${c.q1t}</b>${c.q1}</div><div><b>${c.q2t}</b>${c.q2}</div><div><b>${c.q3t}</b>${c.q3}</div></div>
  <section class="section" id="calculator">
    <h2>${c.calc}</h2><p class="lead">${c.treatsLead}</p>
    <div class="treats" id="treats"></div>
    <div class="calc" style="margin-top:16px">
      <div class="panel">
        <label>${c.teeth}</label><input id="teeth" type="number" min="1" max="12" value="2">
        <label>${c.plan}</label>
        <select id="months"><option value="0">${dentalT[lang].payOnce}</option><option value="12">12</option><option value="24" selected>24</option><option value="36">36</option></select>
        <label>${lang === "de" ? "Zusatzleistungen" : lang === "it" ? "Extra" : "Extras"}</label>
        <div id="dentalExtras"></div>
        <p class="note">${c.note}</p>
      </div>
      <div class="panel">
        <h3>${c.live}</h3>
        <div class="quote-line"><span>${c.range}</span><b id="q-range"></b></div>
        <div class="quote-line"><span>${c.visitsLabel}</span><b id="q-visits"></b></div>
        <div class="quote-line"><span>${c.plan}</span><b id="q-plan"></b></div>
        <div class="quote-line"><span>${lang === "de" ? "Kombi-Vorteil" : lang === "it" ? "Vantaggio combinato" : "Ventaja combinada"}</span><b id="q-bundle"></b></div>
        <div class="total"><span>${c.month}</span><b id="q-month"></b></div>
      </div>
    </div>
  </section>
  <section class="section" id="booking">
    <h2>${c.book}</h2>
    <div class="book">
      <div class="panel">
        <label>${c.reason}</label><select id="reason"></select>
        <label>${c.spec}</label><select id="spec"></select>
        <div class="slots" id="days" style="margin-top:10px"></div>
        <div class="slots" id="slots"></div>
        <button class="btn btn-teal" id="book" type="button" style="width:100%;margin-top:12px">${c.bookCta}</button>
        <div class="okbox" id="bookOk"></div>
      </div>
      <div class="panel">
        <img src="../assets/clinic.webp" alt="" onerror="this.style.display='none'" style="border-radius:14px;margin-bottom:10px">
        <img src="../assets/smile.webp" alt="" onerror="this.style.display='none'" style="border-radius:14px">
      </div>
    </div>
  </section>
  <section class="section" id="assist">
    <h2>${c.assist}</h2><p class="lead">${c.assistLead}</p>
    <div class="assist">
      <div class="panel"><div class="chat" id="chat"></div><div class="chips" id="chips"></div></div>
      <div class="panel"><h3>Lead</h3><div class="leadcard" id="lead">${lang === "de" ? "Noch keine Anfrage." : lang === "it" ? "Nessuna richiesta." : "Aún no hay consulta."}</div></div>
    </div>
  </section>
  <footer>${c.foot}<br><a href="https://bollastudio.com">bollastudio.com</a></footer>
</div>
<script type="application/json" id="pack">${JSON.stringify(pack)}</script>
<script src="../assets/app.js"></script>
${keepQuery()}
<script src="/bolla-analytics.js" defer></script></body></html>`;
}

write("dental-pro/index.html", selectorPage({
  slug: "dental-pro",
  title: "Dental Pro · Demo Bolla Studio",
  kicker: "Dental clinic",
  h1: "Elige el idioma del prospecto",
  lead: "Enlaces directos para cold email. Cada demo calcula un presupuesto orientativo y simula triaje y cita en 30 segundos.",
  cards: [
    { href: "it/", name: "Italiano", sub: "Studio Dentistico Aurelia · EUR" },
    { href: "es/", name: "Español", sub: "Clínica Dental Miramar · EUR" },
    { href: "de/", name: "Deutsch (CH)", sub: "Zahnzentrum Seeblick · CHF" },
  ],
  base: "/bolla-demo-dental-pro",
  metricTitle: "dental-pro selector",
}));
for (const lang of ["de", "it", "es"]) write(`dental-pro/${lang}/index.html`, dentalPage(lang));

console.log("wrote charter-pro, auto-pro, dental-pro");
