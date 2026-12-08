/* Motore di risposta per la demo Giteinbarca (BOLLA STUDIO).
   Base di conoscenza = SOLO fatti pubblicati su giteinbarca.com (verificati 08/12/2026).
   Niente LLM esterno: nessun costo, nessun dato inviato fuori dal browser.
   Cosa non è sul sito -> "lo staff conferma". La disponibilità è un ESEMPIO fittizio. */
(function (G) {
  "use strict";
  var LANGS = ["it", "en", "de", "fr", "es"];
  var PHONE1 = "+39 328 658 2193", PHONE2 = "+39 339 387 7196", MAIL = "info@giteinbarca.com";
  var BOOK_URL = "https://www.giteinbarca.it/en/booking";
  var CAPACITY = 150;

  /* ---------- Listino (https://www.giteinbarca.com/pricing/) ---------- */
  var SEASONS = [
    { id: "low", from: [6, 1], to: [6, 16], a: 55, c: 35, i: 10 },
    { id: "mid", from: [6, 17], to: [7, 7], a: 60, c: 40, i: 20 },
    { id: "high", from: [7, 8], to: [8, 4], a: 65, c: 45, i: 20 },
    { id: "peak", from: [8, 5], to: [9, 2], a: 70, c: 55, i: 30 },
    { id: "high", from: [9, 3], to: [9, 12], a: 65, c: 45, i: 20 },
    { id: "low", from: [9, 13], to: [10, 15], a: 55, c: 35, i: 10 }
  ];
  function md(m, d) { return m * 100 + d; }
  function seasonFor(date) {
    var k = md(date.getMonth() + 1, date.getDate());
    for (var i = 0; i < SEASONS.length; i++) { var s = SEASONS[i]; if (k >= md(s.from[0], s.from[1]) && k <= md(s.to[0], s.to[1])) return s; }
    return null;
  }
  function inTourSeason(date) { var m = date.getMonth() + 1; return m >= 5 && m <= 10; }
  function isHigh(date) { var m = date.getMonth() + 1; return m === 7 || m === 8; }
  function landingFee(date) { var m = date.getMonth() + 1; if (m === 5 || m === 9) return "2.50"; if (m >= 6 && m <= 8) return "5.00"; return null; }

  /* ---------- Disponibilità: ESEMPIO fittizio (deterministico per data) ---------- */
  function demoSeats(date) {
    var s = date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate(), x = (s * 2654435761) >>> 0;
    x = (x ^ (x >>> 15)) >>> 0; x = (x * 2246822519) >>> 0; x = (x ^ (x >>> 13)) >>> 0;
    var m = date.getMonth() + 1, lo = (m === 7 || m === 8) ? 6 : 20, hi = (m === 7 || m === 8) ? 70 : 130;
    return lo + (x % (hi - lo + 1));
  }

  /* ---------- Utilità di testo ---------- */
  function norm(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ß/g, "ss"); }
  var MONTHS = {
    gennaio: 1, febbraio: 2, marzo: 3, aprile: 4, maggio: 5, giugno: 6, luglio: 7, agosto: 8, settembre: 9, ottobre: 10, novembre: 11, dicembre: 12,
    january: 1, february: 2, march: 3, april: 4, may: 5, june: 6, july: 7, august: 8, september: 9, october: 10, november: 11, december: 12,
    jan: 1, feb: 2, mar: 3, apr: 4, jun: 6, jul: 7, aug: 8, sep: 9, sept: 9, oct: 10, nov: 11, dec: 12,
    januar: 1, februar: 2, maerz: 3, marz: 3, mai: 5, juni: 6, juli: 7, oktober: 10, dezember: 12,
    janvier: 1, fevrier: 2, mars: 3, avril: 4, juin: 6, juillet: 7, aout: 8, septembre: 9, octobre: 10, decembre: 12,
    enero: 1, febrero: 2, abril_: 4, mayo: 5, junio: 6, julio: 7, agosto_: 8, septiembre: 9, setiembre: 9, octubre: 10, noviembre: 11, diciembre: 12
  };
  var MWORDS = Object.keys(MONTHS).join("|");
  var NUMW = { un: 1, uno: 1, una: 1, one: 1, ein: 1, eine: 1, einen: 1, une: 1, due: 2, two: 2, zwei: 2, deux: 2, dos: 2, tre: 3, three: 3, drei: 3, trois: 3, tres: 3, quattro: 4, four: 4, vier: 4, quatre: 4, cuatro: 4, cinque: 5, five: 5, funf: 5, fuenf: 5, cinq: 5, cinco: 5, sei: 6, six: 6, sechs: 6, seis: 6, sette: 7, seven: 7, sieben: 7, sept_: 7, siete: 7, otto: 8, eight: 8, acht: 8, huit: 8, ocho: 8, nove: 9, nine: 9, neun: 9, neuf: 9, nueve: 9, dieci: 10, ten: 10, zehn: 10, dix: 10, diez: 10 };
  function numWords(s) {
    return s.replace(/\b([a-z]+)\b(?=\s+(?:adult|adulti|adulte|adultes|adultos|erwachsene|bambin|ragazz|figli|kid|child|kinder|enfant|nino|nina|neonat|infant|bab|bebe|persone|people|persons|personen|personnes|personas|pax|piccol|kleinkind))/g, function (m, w) { return NUMW[w] != null && w !== "sept_" ? String(NUMW[w]) : m; });
  }
  function today() { var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function mkDate(d, m, y) {
    var t = today(), yy = y;
    if (yy == null) { yy = t.getFullYear(); if (new Date(yy, m - 1, d) < t) yy++; }
    else if (yy < 100) yy += 2000;
    var dt = new Date(yy, m - 1, d);
    if (dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return dt;
  }
  function parseDate(raw) {
    var s = norm(raw), m;
    if ((m = s.match(/\b(20\d\d)-(\d{1,2})-(\d{1,2})\b/))) return mkDate(+m[3], +m[2], +m[1]);
    if ((m = s.match(new RegExp("\\b(\\d{1,2})\\s*(?:st|nd|rd|th|o|\\.|°)?\\s*(?:de\\s+|of\\s+|d'\\s*)?(" + MWORDS + ")\\b(?:\\s*,?\\s*(?:de\\s+)?(20\\d\\d))?"))))
      return mkDate(+m[1], MONTHS[m[2]], m[3] ? +m[3] : null);
    if ((m = s.match(new RegExp("\\b(" + MWORDS + ")\\s+(\\d{1,2})(?:st|nd|rd|th)?\\b(?!\\s*(?:adult|people|kid|child|person))(?:\\s*,?\\s*(20\\d\\d))?"))))
      return mkDate(+m[2], MONTHS[m[1]], m[3] ? +m[3] : null);
    if ((m = s.match(/\b(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?\b/))) {
      var dd = +m[1], mm = +m[2]; if (mm >= 1 && mm <= 12) return mkDate(dd, mm, m[3] ? +m[3] : null);
    }
    return null;
  }
  var AGE_RE = /((?:\d{1,2})(?:\s*(?:,|e|and|und|et|y|&|\/)\s*\d{1,2})*)\s*(?:anni|years?(?:\s*old)?|yo|jahre\w*|jahr|ans|an|anos)\b/g;
  function parseParty(raw) {
    var s = numWords(norm(raw)), out = {}, m, any = false, re;
    var ages = [];
    while ((m = AGE_RE.exec(s))) { m[1].split(/\D+/).forEach(function (x) { if (x !== "") ages.push(+x); }); }
    AGE_RE.lastIndex = 0;
    var sAges = s.replace(AGE_RE, " "); AGE_RE.lastIndex = 0;
    function grab(rx) { var n = 0, f = false; while ((m = rx.exec(sAges))) { n += +m[1]; f = true; } return f ? n : null; }
    var ad = grab(/(\d+)\s*(?:adult\w*|adulte\w*|adulto\w*|erwachsene\w*|grandi)\b/g);
    var ch = grab(/(\d+)\s*(?:bambin\w*|ragazz\w*|figli\w*|kids?|child\w*|kinder|kind|enfants?|ninos?|ninas?|chicos|hijos|children)\b/g);
    var inf = grab(/(\d+)\s*(?:neonat\w*|infants?|babies|baby|babys|bebes?|kleinkind\w*|piccolissim\w*|toddlers?)\b/g);
    var tot = grab(/(\d+)\s*(?:persone|people|persons|personen|personnes|personas|pax|ospiti|guests|gaeste|invites|personen)\b/g);
    if (ad != null) { out.adults = ad; any = true; }
    if (ch != null) { out.children = ch; any = true; }
    if (inf != null) { out.infants = inf; any = true; }
    if (ages.length) {
      var c = 0, i = 0, a = 0;
      ages.forEach(function (x) { if (x <= 3) i++; else if (x <= 10) c++; else a++; });
      if (ch != null) { out.children = Math.max(0, ch - i - a); } else { out.children = c; }
      out.infants = (inf != null ? inf : 0) + i;
      if (a && ad == null) { out.adults = a; out.teens = a; } else if (a) { out.teens = a; }
      any = true;
    }
    if (tot != null) { out.total = tot; any = true; }
    if (!any) { m = s.match(/^\s*(\d{1,2})\s*$/); if (m) { out.bare = +m[1]; } }
    return out;
  }
  function parsePort(raw) {
    var s = norm(raw);
    var p = /palau/.test(s), l = /maddalena/.test(s) && !/(da|from|von|de|depuis|desde|ab)\s+palau.*maddalena/.test(s);
    if (/(da|from|von|de|depuis|desde|ab)\s+la\s+maddalena/.test(s) || /(porto|port|hafen|puerto)\s+(di\s+|de\s+|von\s+)?la\s+maddalena/.test(s)) return "maddalena";
    if (p && !(/maddalena/.test(s) && /(to|per|verso|nach|vers|hacia|a la|visit|islands|arcip|archip|archipel)/.test(s) && !/(da|from|von|de|depuis|desde|ab)\s+la\s+maddalena/.test(s))) return "palau";
    if (p) return "palau";
    if (l && /^\s*(la\s+)?maddalena\s*[.!]?\s*$/.test(s)) return "maddalena";
    return null;
  }
  function parsePhone(raw) { var m = String(raw).match(/(\+?\d[\d\s().\-]{7,}\d)/); return m ? m[1].trim() : null; }

  /* ---------- Lingua ---------- */
  var LANG_HINTS = {
    it: /\b(ciao|buongiorno|buonasera|salve|grazie|prezzo|prezzi|quanto|costa|orari|orario|partenza|partite|bambini|posso|vorrei|volevo|prenotare|prenotazione|persone|adulti|dove|quando|che|come|cosa|il|la|di|per|con|non|sono|siete|avete|c'e|ce)\b/g,
    en: /\b(hello|hi|hey|thanks|thank|price|prices|how much|cost|times|time|departure|kids|children|can|could|would|like|book|booking|people|adults|where|when|what|the|and|for|with|do|you|is|are|there|have|please|bad weather)\b/g,
    de: /\b(hallo|guten|danke|preis|preise|wie|viel|kostet|abfahrt|uhr|kinder|kann|konnen|koennen|mochte|moechte|buchen|buchung|personen|erwachsene|wo|wann|was|der|die|das|und|fur|fuer|mit|ich|sie|ist|sind|gibt|bitte|wetter|stornieren)\b/g,
    fr: /\b(bonjour|salut|merci|prix|combien|coute|horaires|horaire|depart|enfants|puis|pourrais|voudrais|reserver|reservation|personnes|adultes|ou|quand|quoi|le|la|les|et|pour|avec|je|vous|est|sont|y a|s'il|meteo|annuler)\b/g,
    es: /\b(hola|buenas|gracias|precio|precios|cuanto|cuesta|horarios|horario|salida|ninos|puedo|podria|quisiera|reservar|reserva|personas|adultos|donde|cuando|que|el|la|los|y|para|con|yo|usted|es|son|hay|por favor|tiempo|cancelar)\b/g
  };
  function detectLang(raw, prev) {
    var s = norm(raw), best = null, bs = 0, sc = {};
    LANGS.forEach(function (l) { var m = s.match(LANG_HINTS[l]); sc[l] = m ? m.length : 0; if (sc[l] > bs) { bs = sc[l]; best = l; } });
    if (!best) return prev;
    var second = 0; LANGS.forEach(function (l) { if (l !== best && sc[l] > second) second = sc[l]; });
    if (bs === second && prev && sc[prev] === bs) return prev;
    if (bs < 1) return prev;
    return best;
  }

  /* ---------- Intenti (parole chiave in 5 lingue) ---------- */
  var INTENTS = [
    ["human", /\b(operator\w*|operatore|persona vera|parlare con (?:una|un) (?:persona|umano)|staff|umano|human|real person|speak (?:to|with) (?:a |someone|somebody)|mitarbeiter|echten mensch|conseiller|agent humain|parler a (?:une|un)|persona real|hablar con (?:una|un|alguien)|personal)\b/],
    ["contact", /\b(telefono|numero|contatt\w*|chiamare|chiamarvi|whatsapp|email|mail|phone|call you|contact|number|telefon|anrufen|kontakt|telephone|appeler|numero de|llamar|contacto|telefono)\b/],
    ["availability", /\b(disponibil\w*|posti liberi|posti|liberi|free seats|seats|available|availability|space|verfugbar\w*|freie plaetze|plaetze|frei|noch plaetze|disponible\w*|places|plazas|libres)\b/],
    ["booking", /\b(prenot\w*|riserv\w*|book\w*|reserv\w*|buch\w*|reserver|reservar|reserva|reserve)\b/],
    ["price", /\b(prezz\w*|costo|costi|costa|costano|quanto|tariff\w*|listino|euro|price\w*|cost\w*|how much|fare|fares|preis\w*|kostet|kosten|wie viel|prix|combien|coute|tarif\w*|precio\w*|cuesta|cuanto|cuanta)\b|€/],
    ["times", /\b(orari\w*|ora|ore|a che ora|partenz\w*|partite|partono|ritorn\w*|rientr\w*|quando parte|time\w*|what time|departure|depart\w*|return|schedule|abfahrt|uhr|wann|zeit\w*|ruckkehr|rueckkehr|horaires?|heure\w*|depart|retour|horario\w*|salida\w*|hora|regreso|vuelta)\b/],
    ["where", /\b(dove|imbarc\w*|molo|banchina|porto|meeting point|where|dock|pier|harbou?r|boarding|meet|treffpunkt|wo|hafen|anleger|einsteigen|ou|embarqu\w*|quai|port|donde|embarque|muelle|puerto)\b/],
    ["parking", /\b(parcheggi\w*|parcheggiare|autobus|bus|navetta|transfer|arrivare|raggiungere|come si arriva|parking|park|drive|how to get|get there|reach|parkplatz|parken|anreise|ankommen|stationnement|garer|arriver|aparcamiento|aparcar|llegar|como llego|estacionamiento)\b/],
    ["included", /\b(incluso|inclusi|inclusa|comprende|compreso|comprende|include\w*|cosa c'e|included|include|includes|what do i get|inklusive|enthalten|im preis|inclus|compris|comprend|incluido|incluye|incluida)\b/],
    ["food", /\b(pranz\w*|mangiare|mangi\w*|cibo|menu|bere|bevande|drink\w*|lunch|food|eat|meal\w*|bar|snack|essen|mittag\w*|getranke|getraenke|verpflegung|manger|dejeuner|nourriture|boisson\w*|repas|comer|almuerzo|comida|bebida\w*)\b/],
    ["allergy", /\b(celiac\w*|glutine|allergi\w*|intolleran\w*|vegetarian\w*|vegan\w*|gluten|allerg\w*|intoleran\w*|zoeliakie|zöliakie|vegetarisch|coeliaque|sans gluten|celiaquia|celiaco|sin gluten|alergia)\b/],
    ["kids", /\b(bambin\w*|figli\w*|ragazz\w*|neonat\w*|famigli\w*|kids?|child\w*|babies|baby|famil\w*|toddler\w*|kinder|kind|kleinkind\w*|baby|enfants?|bebe\w*|famille|ninos?|nino|hijos|bebe\w*|familia)\b/],
    ["cancel", /\b(cancell\w*|annull\w*|disdire|disdetta|rimborso|rimborsare|cancel\w*|refund\w*|storn\w*|rueckerstattung|erstattung|annul\w*|rembours\w*|cancelar|anular|reembols\w*|devoluci\w*)\b/],
    ["datechange", /\b(cambiar\w* (?:la )?data|spostare|modificare|change (?:the |my )?date|reschedule|move my|datum (?:andern|aendern)|umbuchen|aendern|changer (?:la )?date|reporter|cambiar (?:la )?fecha|cambiar mi reserva)\b/],
    ["weather", /\b(meteo|maltempo|pioggia|piove|vento|mare mosso|brutto tempo|weather|rain\w*|wind\w*|storm|bad weather|rough sea|wetter|regen|sturm|schlechtwetter|meteo|pluie|vent|mauvais temps|tempete|tiempo|lluvia|viento|mal tiempo|tormenta)\b/],
    ["late", /\b(ritardo|in ritardo|tardi|late|delay\w*|miss\w*|verspaet\w*|verspat\w*|zu spat|zu spaet|retard\w*|en retard|tarde|retraso\w*|perder)\b/],
    ["itinerary", /\b(itinerar\w*|tappe|isole|isola|programma|cosa si vede|budelli|spargi|santa maria|caprera|razzoli|spiaggia rosa|pink beach|piscine naturali|stops?|islands?|itinerary|route|what do we see|natural pools|inseln|insel|route|stationen|rosa strand|itineraire|iles?|plage rose|escales?|islas|isla|playa rosa|paradas|ruta)\b/],
    ["boat", /\b(barca|lady luna|imbarcazione|nave|motonave|boat|ship|vessel|boot|schiff|bateau|navire|barco)\b/],
    ["dog", /\b(cane|cani|cagnolin\w*|animali|dog\w*|pet\w*|hund\w*|haustier\w*|chien\w*|animaux|perro\w*|mascota\w*)\b/],
    ["access", /\b(disabil\w*|sedia a rotelle|carrozzina|mobilita ridotta|accessibil\w*|wheelchairs?|disabled|disabilit\w*|reduced mobility|accessible|rollstuhl|behinder\w*|eingeschraenkt|fauteuil roulant|handicap\w*|mobilite reduite|silla de ruedas|discapacidad|movilidad reducida|minusval\w*)\b/],
    ["seasick", /\b(mal di mare|mal d'auto|nausea|seasick\w*|motion sickness|seekrank\w*|reiseuebelkeit|mal de mer|mareo\w*|mareado)\b/],
    ["private", /\b(privat\w*|noleggio|noleggiare|affitt\w*|isla bonita|charter|private|rent a boat|boat hire|hire|privat|mieten|bootsverleih|prive\w*|louer|location|alquiler|alquilar|privado)\b/],
    ["season", /\b(stagione|quando (?:aprite|iniziate|siete aperti)|da quando|maggio a ottobre|season|when do you (?:open|start|run)|open|saison|wann (?:fahren|beginnt)|quand|temporada|cuando (?:abren|empiezan))\b/],
    ["payment", /\b(pagament\w*|pagare|pago|acconto|carta|contanti|caparra|pay|paying|payment|deposit|card|cash|zahl\w*|bezahl\w*|anzahlung|payer|paiement|acompte|especes|pagar|pago|deposito|efectivo)\b/],
    ["languages", /\b(lingue|parlate|parla\w*|languages?|speak|spoken|sprachen?|sprecht|spricht|langues?|parlez|idiomas?|habla\w*)\b/],
    ["bring", /\b(portare|portarmi|cosa porto|costume|crema solare|asciugamano|what (?:should|to|do) (?:i )?bring|bring|towel|sunscreen|swimsuit|mitbringen|mitnehmen|badesachen|apporter|prendre|maillot|llevar|traer|toalla)\b/],
    ["thanks", /\b(grazie|thanks|thank you|danke|merci|gracias|perfetto|ottimo|great|super|genial)\b/],
    ["greet", /^\s*(ciao|buongiorno|buonasera|salve|hello|hi|hey|good (?:morning|evening|afternoon)|hallo|guten (?:tag|morgen|abend)|servus|bonjour|salut|bonsoir|hola|buenas|buenos dias)\b/]
  ];
  function intentsOf(raw) {
    var s = norm(raw).replace(/'/g, "'"), out = [];
    INTENTS.forEach(function (it) { if (it[1].test(s)) out.push(it[0]); });
    return out;
  }

  /* ---------- Testi (5 lingue) ---------- */
  function T(o, l, p) { var s = o[l] || o.en; return s.replace(/\{(\w+)\}/g, function (_, k) { return p && p[k] != null ? p[k] : ""; }); }
  var BR = "\n";
  var KB = {
    greet: {
      it: "Ciao! Sono l'assistente virtuale di Gite in Barca (Lady Luna 3). Rispondo 24 ore su 24, anche mentre l'equipaggio è in mare. Posso aiutarti con prezzi, orari, imbarco, cosa è incluso e con una richiesta di prenotazione. Scrivimi in italiano, inglese, tedesco, francese o spagnolo.",
      en: "Hello! I'm the virtual assistant of Gite in Barca (Lady Luna 3). I answer 24/7, even while the crew is at sea. I can help with prices, times, boarding points, what's included and a booking request. Write to me in Italian, English, German, French or Spanish.",
      de: "Hallo! Ich bin der virtuelle Assistent von Gite in Barca (Lady Luna 3). Ich antworte rund um die Uhr, auch wenn die Crew auf See ist. Ich helfe bei Preisen, Abfahrtszeiten, Einstiegsorten, Inklusivleistungen und einer Buchungsanfrage. Schreiben Sie auf Italienisch, Englisch, Deutsch, Französisch oder Spanisch.",
      fr: "Bonjour ! Je suis l'assistant virtuel de Gite in Barca (Lady Luna 3). Je réponds 24h/24, même quand l'équipage est en mer. Je peux vous aider pour les prix, les horaires, les points d'embarquement, ce qui est inclus et une demande de réservation. Écrivez-moi en italien, anglais, allemand, français ou espagnol.",
      es: "¡Hola! Soy el asistente virtual de Gite in Barca (Lady Luna 3). Respondo las 24 horas, incluso cuando la tripulación está en el mar. Puedo ayudarte con precios, horarios, puntos de embarque, qué incluye y una solicitud de reserva. Escríbeme en italiano, inglés, alemán, francés o español."
    },
    times: {
      it: "Le gite partono ogni giorno da maggio a ottobre da due porti:" + BR + "• PALAU: ritrovo 9:30–10:00, partenza 10:30. Rientro previsto verso le 17:15–17:45." + BR + "• LA MADDALENA: ritrovo 8:40, partenza 8:45. Rientro previsto verso le 16:00–16:15." + BR + "Il sito riporta per il rientro due orari leggermente diversi: lo staff conferma quello esatto del giorno. La barca non può aspettare chi è in ritardo.",
      en: "Excursions run daily from May to October from two ports:" + BR + "• PALAU: meet 9:30–10:00 AM, departure 10:30 AM. Expected return around 5:15–5:45 PM." + BR + "• LA MADDALENA: meet 8:40 AM, departure 8:45 AM. Expected return around 4:00–4:15 PM." + BR + "The website gives two slightly different return times, so staff will confirm the exact one for your day. The boat cannot wait for latecomers.",
      de: "Die Ausflüge fahren täglich von Mai bis Oktober ab zwei Häfen:" + BR + "• PALAU: Treffpunkt 9:30–10:00 Uhr, Abfahrt 10:30 Uhr. Rückkehr voraussichtlich ca. 17:15–17:45 Uhr." + BR + "• LA MADDALENA: Treffpunkt 8:40 Uhr, Abfahrt 8:45 Uhr. Rückkehr voraussichtlich ca. 16:00–16:15 Uhr." + BR + "Die Website nennt für die Rückkehr zwei leicht abweichende Zeiten – das Team bestätigt die genaue Zeit für Ihren Tag. Das Boot kann nicht auf Verspätete warten.",
      fr: "Les excursions partent tous les jours de mai à octobre depuis deux ports :" + BR + "• PALAU : rendez-vous 9h30–10h00, départ 10h30. Retour prévu vers 17h15–17h45." + BR + "• LA MADDALENA : rendez-vous 8h40, départ 8h45. Retour prévu vers 16h00–16h15." + BR + "Le site indique deux horaires de retour légèrement différents : l'équipe confirme l'horaire exact de votre jour. Le bateau ne peut pas attendre les retardataires.",
      es: "Las excursiones salen todos los días de mayo a octubre desde dos puertos:" + BR + "• PALAU: encuentro 9:30–10:00, salida 10:30. Regreso previsto sobre las 17:15–17:45." + BR + "• LA MADDALENA: encuentro 8:40, salida 8:45. Regreso previsto sobre las 16:00–16:15." + BR + "La web da dos horarios de regreso ligeramente distintos: el equipo confirma el exacto de tu día. El barco no puede esperar a quien llegue tarde."
    },
    where: {
      it: "Imbarco:" + BR + "• PALAU: Molo n. 4, vicino al terminal dei traghetti (di fronte alla Stazione Marittima / Guardia Costiera). Indirizzo: Piazza del Molo, 07020 Palau." + BR + "• LA MADDALENA: al molo dei traghetti, nel porto commerciale (non nel porto turistico dei gommoni e delle barche a vela). L'escursione indica Via Amendola; per il punto esatto lo staff conferma.",
      en: "Boarding:" + BR + "• PALAU: Pier no. 4, near the ferry terminal (opposite the Maritime Station / Coast Guard). Address: Piazza del Molo, 07020 Palau." + BR + "• LA MADDALENA: at the ferry dock in the commercial port (not the tourist marina used by dinghies and sailboats). The excursion page says Via Amendola; staff will confirm the exact spot.",
      de: "Einstieg:" + BR + "• PALAU: Pier Nr. 4, nahe dem Fährterminal (gegenüber der Seestation / Küstenwache). Adresse: Piazza del Molo, 07020 Palau." + BR + "• LA MADDALENA: am Fähranleger im Handelshafen (nicht im Yachthafen der Beiboote und Segelboote). Die Ausflugsseite nennt Via Amendola; die genaue Stelle bestätigt das Team.",
      fr: "Embarquement :" + BR + "• PALAU : quai n° 4, près du terminal des ferries (en face de la gare maritime / garde-côtes). Adresse : Piazza del Molo, 07020 Palau." + BR + "• LA MADDALENA : au quai des ferries, dans le port de commerce (pas dans le port de plaisance des annexes et voiliers). La page de l'excursion indique Via Amendola ; l'équipe confirme le point exact.",
      es: "Embarque:" + BR + "• PALAU: muelle n.º 4, junto a la terminal de ferris (frente a la Estación Marítima / Guardia Costera). Dirección: Piazza del Molo, 07020 Palau." + BR + "• LA MADDALENA: en el muelle de los ferris, en el puerto comercial (no en el puerto deportivo de botes y veleros). La página de la excursión indica Via Amendola; el equipo confirma el punto exacto."
    },
    parking: {
      it: "Per arrivare a Palau: i parcometri accettano solo monete o carta (niente banconote) e il parcheggio costa tra €8 e €16 per la fascia 10:00–18:00, a seconda del parcheggio. In estate la SS125 può essere molto trafficata: parti con anticipo, la partenza delle 10:30 è puntuale. Senza auto: autobus ARST da Olbia (tutto l'anno), Turmotravel da aeroporto di Olbia (sei corse al giorno, giugno–settembre) e Caramelli (linee stagionali). C'è anche il transfer privato Turmotravel nei giorni di escursione, lun–ven; costi e orari li gestisce Turmotravel.",
      en: "Getting to Palau: parking meters take coins or card only (no notes) and parking costs €8–16 for 10:00–18:00 depending on the car park. In summer the SS125 can be very busy, so leave early — the 10:30 departure is on time. Without a car: ARST buses from Olbia (year-round), Turmotravel from Olbia airport (six daily connections, June–September) and Caramelli (seasonal routes). Turmotravel also offers a private transfer on excursion days, Mon–Fri; its prices and times are managed by Turmotravel.",
      de: "Anreise nach Palau: Die Parkautomaten akzeptieren nur Münzen oder Karte (keine Scheine); Parken kostet je nach Parkplatz €8–16 für 10:00–18:00 Uhr. Im Sommer ist die SS125 oft stark befahren – fahren Sie früh los, die Abfahrt um 10:30 Uhr ist pünktlich. Ohne Auto: ARST-Busse ab Olbia (ganzjährig), Turmotravel ab Flughafen Olbia (sechs Verbindungen täglich, Juni–September) und Caramelli (saisonal). Turmotravel bietet an Ausflugstagen auch einen privaten Transfer (Mo–Fr); Preise und Zeiten liegen bei Turmotravel.",
      fr: "Pour venir à Palau : les horodateurs n'acceptent que les pièces ou la carte (pas de billets) et le parking coûte entre 8 et 16 € pour 10h00–18h00 selon le parking. En été la SS125 peut être très chargée : partez tôt, le départ de 10h30 est ponctuel. Sans voiture : bus ARST depuis Olbia (toute l'année), Turmotravel depuis l'aéroport d'Olbia (six liaisons par jour, juin–septembre) et Caramelli (lignes saisonnières). Turmotravel propose aussi un transfert privé les jours d'excursion, lun–ven ; tarifs et horaires gérés par Turmotravel.",
      es: "Para llegar a Palau: los parquímetros solo aceptan monedas o tarjeta (sin billetes) y el aparcamiento cuesta entre 8 y 16 € de 10:00 a 18:00 según el parking. En verano la SS125 puede estar muy cargada: sal con tiempo, la salida de las 10:30 es puntual. Sin coche: autobuses ARST desde Olbia (todo el año), Turmotravel desde el aeropuerto de Olbia (seis servicios diarios, junio–septiembre) y Caramelli (líneas de temporada). Turmotravel ofrece también un transfer privado en los días de excursión, lun–vie; precios y horarios los gestiona Turmotravel."
    },
    included: {
      it: "Il biglietto comprende l'escursione in barca, i servizi a bordo e la tassa di sbarco. Pasti e bevande non sono inclusi: li puoi acquistare a bordo o portare da casa. A bordo c'è un bar, una guida multilingue e un bagnino per le soste in acqua.",
      en: "The ticket covers the boat excursion, on-board services and the landing fee. Meals and drinks are not included: you can buy them on board or bring your own. On board there is a bar, a multilingual tour guide and a lifeguard for the swimming stops.",
      de: "Im Ticket enthalten sind die Bootsfahrt, die Services an Bord und die Anlandegebühr. Mahlzeiten und Getränke sind nicht inklusive: Sie können sie an Bord kaufen oder selbst mitbringen. An Bord gibt es eine Bar, einen mehrsprachigen Guide und einen Rettungsschwimmer für die Badestopps.",
      fr: "Le billet comprend l'excursion en bateau, les services à bord et la taxe de débarquement. Repas et boissons ne sont pas inclus : vous pouvez les acheter à bord ou apporter les vôtres. À bord, il y a un bar, un guide multilingue et un maître-nageur pour les baignades.",
      es: "El billete incluye la excursión en barco, los servicios a bordo y la tasa de desembarco. Las comidas y bebidas no están incluidas: puedes comprarlas a bordo o llevar las tuyas. A bordo hay bar, guía multilingüe y socorrista para las paradas de baño."
    },
    food: {
      it: "I pasti non sono inclusi. A bordo si possono acquistare: pasta con gamberetti o al pomodoro €10, specialità sarde €13, insalata Caprese €10. Puoi anche portare cibo e bevande da casa. C'è un bar a bordo per snack e bevande. Su richiesta è disponibile un'escursione con pranzo a bordo con prodotti locali: lo staff dà i dettagli.",
      en: "Meals are not included. On board you can buy: pasta with prawns or tomato sauce €10, Sardinian specialities €13, Caprese salad €10. You are also welcome to bring your own food and drinks. There is an on-board bar for snacks and drinks. On request, an excursion with lunch on board with local products is available: staff will give details.",
      de: "Mahlzeiten sind nicht inklusive. An Bord erhältlich: Pasta mit Garnelen oder Tomatensauce €10, sardische Spezialitäten €13, Caprese-Salat €10. Eigene Speisen und Getränke dürfen Sie mitbringen. Es gibt eine Bar für Snacks und Getränke. Auf Anfrage ist ein Ausflug mit Mittagessen an Bord mit lokalen Produkten möglich – Details nennt das Team.",
      fr: "Les repas ne sont pas inclus. À bord, vous pouvez acheter : pâtes aux crevettes ou sauce tomate 10 €, spécialités sardes 13 €, salade Caprese 10 €. Vous pouvez aussi apporter votre nourriture et vos boissons. Il y a un bar à bord pour snacks et boissons. Sur demande, une excursion avec déjeuner à bord avec produits locaux est possible : l'équipe donne les détails.",
      es: "Las comidas no están incluidas. A bordo se pueden comprar: pasta con gambas o con tomate 10 €, especialidades sardas 13 €, ensalada Caprese 10 €. También puedes llevar tu propia comida y bebida. Hay bar a bordo para snacks y bebidas. Bajo petición hay una excursión con almuerzo a bordo con productos locales: el equipo da los detalles."
    },
    allergy: {
      it: "Puoi portare il tuo pranzo al sacco. Per celiachia o intolleranze, per ragioni di sicurezza alimentare non possiamo garantire pasti senza glutine né modifiche ai piatti serviti a bordo. Per altre allergie scrivi allo staff, che ti dirà cosa è possibile.",
      en: "You are welcome to bring your own packed lunch. For coeliac disease or food intolerances, for food-safety reasons we cannot guarantee gluten-free meals or changes to the dishes served on board. For other allergies, staff will tell you what is possible.",
      de: "Sie dürfen Ihr eigenes Lunchpaket mitbringen. Bei Zöliakie oder Unverträglichkeiten können wir aus Gründen der Lebensmittelsicherheit weder glutenfreie Mahlzeiten noch Änderungen der Gerichte an Bord garantieren. Bei anderen Allergien sagt Ihnen das Team, was möglich ist.",
      fr: "Vous pouvez apporter votre propre repas. En cas de maladie cœliaque ou d'intolérances, pour des raisons de sécurité alimentaire nous ne pouvons garantir ni repas sans gluten ni modification des plats servis à bord. Pour d'autres allergies, l'équipe vous dira ce qui est possible.",
      es: "Puedes llevar tu propia comida. En caso de celiaquía o intolerancias, por razones de seguridad alimentaria no podemos garantizar comidas sin gluten ni cambios en los platos servidos a bordo. Para otras alergias, el equipo te dirá qué es posible."
    },
    kids: {
      it: "I bambini sono benvenuti. Tariffe ridotte: bambini 4–10 anni e neonati 0–3 anni (vedi il listino per la tua data). I bambini sotto i 6 anni sono esenti dalla tassa di sbarco, che si applica dai 7 anni. Il sito descrive Santa Maria come baia riparata con acque basse, adatta a chi viaggia in famiglia. A bordo c'è un bagnino per le soste in acqua. Per esigenze specifiche (passeggini, seggiolini, ecc.) il sito non dice nulla: lo staff conferma.",
      en: "Children are welcome. Reduced fares: children 4–10 and infants 0–3 (ask me the price for your date). Children under 6 are exempt from the landing fee, which applies from age 7. The website describes Santa Maria as a sheltered bay with shallow water, ideal for families. A lifeguard is on board for the swimming stops. For specific needs (strollers, child seats, etc.) the website says nothing: staff will confirm.",
      de: "Kinder sind willkommen. Ermäßigte Preise: Kinder 4–10 Jahre und Kleinkinder 0–3 Jahre (fragen Sie mich nach dem Preis für Ihr Datum). Kinder unter 6 Jahren sind von der Anlandegebühr befreit, sie gilt ab 7 Jahren. Die Website beschreibt Santa Maria als geschützte Bucht mit flachem Wasser, ideal für Familien. Für die Badestopps ist ein Rettungsschwimmer an Bord. Zu besonderen Bedürfnissen (Kinderwagen, Kindersitze usw.) sagt die Website nichts: das Team bestätigt.",
      fr: "Les enfants sont les bienvenus. Tarifs réduits : enfants 4–10 ans et bébés 0–3 ans (demandez-moi le prix pour votre date). Les enfants de moins de 6 ans sont exemptés de la taxe de débarquement, qui s'applique dès 7 ans. Le site décrit Santa Maria comme une baie abritée à l'eau peu profonde, idéale en famille. Un maître-nageur est à bord pour les baignades. Pour des besoins précis (poussettes, sièges enfants, etc.) le site ne dit rien : l'équipe confirme.",
      es: "Los niños son bienvenidos. Tarifas reducidas: niños de 4 a 10 años y bebés de 0 a 3 (pregúntame el precio para tu fecha). Los menores de 6 años están exentos de la tasa de desembarco, que se aplica desde los 7. La web describe Santa María como una bahía resguardada de aguas poco profundas, ideal para familias. Hay socorrista a bordo en las paradas de baño. Para necesidades concretas (carritos, sillas infantiles, etc.) la web no dice nada: el equipo confirma."
    },
    cancel: {
      it: "Se devi annullare non perdi soldi: il biglietto si paga il giorno dell'escursione. Avvisa il prima possibile, almeno 24 ore prima, per telefono o WhatsApp (le email non vanno bene perché potrebbero non essere lette in tempo): Sara " + PHONE2 + "; Anna, Debora, Sara " + PHONE1 + " (WhatsApp). Così possiamo offrire il posto a un altro ospite. Per le prenotazioni fatte su piattaforme internazionali, per motivi validi puoi avere rimborso o cambio data gratuito. Per cambiare data: in bassa stagione per telefono, in base ai posti; in alta stagione è più difficile.",
      en: "If you need to cancel you don't lose money: the ticket is paid on the day of the tour. Please tell us as soon as possible, at least 24 hours before, by phone or WhatsApp (email is not accepted because it may not be read in time): Sara " + PHONE2 + "; Anna, Debora, Sara " + PHONE1 + " (WhatsApp). That lets us offer your spot to another guest. For bookings made on international platforms, for valid reasons you can get a refund or a free date change. To change date: in low season by phone, subject to seats; in high season it is harder.",
      de: "Wenn Sie stornieren müssen, verlieren Sie kein Geld: Das Ticket wird am Tag des Ausflugs bezahlt. Bitte melden Sie sich so früh wie möglich, mindestens 24 Stunden vorher, per Telefon oder WhatsApp (E-Mails werden nicht akzeptiert, da sie evtl. nicht rechtzeitig gelesen werden): Sara " + PHONE2 + "; Anna, Debora, Sara " + PHONE1 + " (WhatsApp). So können wir Ihren Platz anderen Gästen anbieten. Bei Buchungen über internationale Plattformen gibt es aus triftigen Gründen eine Erstattung oder eine kostenlose Umbuchung. Datumsänderung: in der Nebensaison per Telefon je nach Verfügbarkeit; in der Hochsaison schwieriger.",
      fr: "Si vous devez annuler, vous ne perdez pas d'argent : le billet se paie le jour de l'excursion. Prévenez-nous le plus tôt possible, au moins 24 heures avant, par téléphone ou WhatsApp (les e-mails ne sont pas acceptés car ils peuvent ne pas être lus à temps) : Sara " + PHONE2 + " ; Anna, Debora, Sara " + PHONE1 + " (WhatsApp). Nous pouvons ainsi proposer votre place à un autre client. Pour les réservations faites sur des plateformes internationales, remboursement ou changement de date gratuit pour motif valable. Changement de date : en basse saison par téléphone selon les places ; en haute saison c'est plus difficile.",
      es: "Si tienes que cancelar no pierdes dinero: el billete se paga el día de la excursión. Avísanos lo antes posible, al menos 24 horas antes, por teléfono o WhatsApp (el correo no se acepta porque puede no leerse a tiempo): Sara " + PHONE2 + "; Anna, Debora, Sara " + PHONE1 + " (WhatsApp). Así podemos ofrecer tu plaza a otro huésped. En reservas hechas en plataformas internacionales, por motivos válidos puedes obtener reembolso o cambio de fecha gratuito. Cambio de fecha: en temporada baja por teléfono según plazas; en temporada alta es más difícil."
    },
    datechange: null,
    weather: {
      it: "Con vento o cielo coperto l'escursione si svolge regolarmente. Viene annullata solo in base alle condizioni meteo locali, come pioggia forte o vento forte, e ti avvisiamo la sera prima o la mattina presto (tra le 7:30 e le 8:45): tieni il telefono acceso. Se il tempo peggiora durante la gita, decide il comandante per la tua sicurezza: possono cambiare spiagge o isole, senza rimborsi né sconti per le variazioni di itinerario. Il biglietto si paga il giorno dell'escursione, quindi se viene annullata non hai pagato nulla in anticipo.",
      en: "In wind or overcast skies the excursion goes ahead as planned. It is cancelled only based on local weather conditions, such as heavy rain or strong wind, and we notify you the evening before or early in the morning (between 7:30 and 8:45): keep your phone on. If the weather worsens during the trip, the captain decides for your safety: beaches or islands may change, with no refunds or discounts for itinerary changes. The ticket is paid on the day of the tour, so if it is cancelled you haven't paid anything in advance.",
      de: "Bei Wind oder bedecktem Himmel findet der Ausflug wie geplant statt. Er wird nur aufgrund der örtlichen Wetterlage abgesagt, z. B. bei starkem Regen oder starkem Wind; wir informieren Sie am Vorabend oder früh am Morgen (zwischen 7:30 und 8:45 Uhr): Halten Sie Ihr Telefon eingeschaltet. Verschlechtert sich das Wetter während der Fahrt, entscheidet der Kapitän zu Ihrer Sicherheit: Strände oder Inseln können geändert werden, ohne Erstattung oder Rabatt für Routenänderungen. Das Ticket wird am Tag des Ausflugs bezahlt – bei einer Absage haben Sie also nichts im Voraus gezahlt.",
      fr: "En cas de vent ou de ciel couvert, l'excursion a lieu comme prévu. Elle n'est annulée qu'en fonction des conditions météo locales, comme une forte pluie ou un vent fort, et nous vous prévenons la veille au soir ou tôt le matin (entre 7h30 et 8h45) : gardez votre téléphone allumé. Si le temps se dégrade pendant la sortie, le capitaine décide pour votre sécurité : plages ou îles peuvent changer, sans remboursement ni réduction pour les changements d'itinéraire. Le billet se paie le jour de l'excursion : en cas d'annulation, vous n'avez rien payé à l'avance.",
      es: "Con viento o cielo nublado la excursión se hace según lo previsto. Solo se cancela según las condiciones meteorológicas locales, como lluvia fuerte o viento fuerte, y te avisamos la noche anterior o a primera hora (entre las 7:30 y las 8:45): mantén el teléfono encendido. Si el tiempo empeora durante la excursión, decide el capitán por tu seguridad: pueden cambiar playas o islas, sin reembolsos ni descuentos por cambios de itinerario. El billete se paga el día de la excursión, así que si se cancela no has pagado nada por adelantado."
    },
    late: {
      it: "Lady Luna 3 non può ritardare la partenza (Palau 10:30, La Maddalena 8:45). Se sei in ritardo chiama subito lo staff per vedere se puoi ancora salire: " + PHONE1 + ". Se a una sosta a terra sei in ritardo di oltre 10 minuti, la barca deve ripartire: puoi rientrare con i traghetti (uno ogni 15 minuti, biglietto a tuo carico).",
      en: "Lady Luna 3 cannot delay departure (Palau 10:30, La Maddalena 8:45). If you are running late, call staff right away to see whether you can still join: " + PHONE1 + ". If you are more than 10 minutes late back from a beach stop, the boat has to leave: you can return by ferry (every 15 minutes, ticket at your expense).",
      de: "Lady Luna 3 kann die Abfahrt nicht verschieben (Palau 10:30, La Maddalena 8:45). Wenn Sie sich verspäten, rufen Sie sofort das Team an, um zu klären, ob Sie noch mitfahren können: " + PHONE1 + ". Sind Sie von einem Strandstopp mehr als 10 Minuten zu spät zurück, muss das Boot ablegen: Sie können mit der Fähre zurückkehren (alle 15 Minuten, Ticket auf eigene Kosten).",
      fr: "Lady Luna 3 ne peut pas retarder le départ (Palau 10h30, La Maddalena 8h45). Si vous êtes en retard, appelez tout de suite l'équipe pour voir si vous pouvez encore embarquer : " + PHONE1 + ". Si vous avez plus de 10 minutes de retard au retour d'un arrêt à terre, le bateau doit repartir : vous pouvez rentrer en ferry (toutes les 15 minutes, billet à votre charge).",
      es: "Lady Luna 3 no puede retrasar la salida (Palau 10:30, La Maddalena 8:45). Si vas con retraso, llama enseguida al equipo para ver si aún puedes subir: " + PHONE1 + ". Si te retrasas más de 10 minutos al volver de una parada en tierra, el barco tiene que salir: puedes volver en ferri (cada 15 minutos, billete por tu cuenta)."
    },
    itinerary: {
      it: "Un giorno intero nell'Arcipelago di La Maddalena (Parco Nazionale):" + BR + "1) Santa Maria: bagno davanti all'antico monastero benedettino." + BR + "2) Piscine naturali di Budelli: acque basse e turchesi, con vista dal mare sulla Spiaggia Rosa (Cala di Roto), protetta e visibile solo dall'acqua." + BR + "3) Spargi: Cala Granara o Cala Ferrigno, tra graniti scolpiti dal vento." + BR + "4) Centro storico di La Maddalena: tempo libero tra Via Garibaldi e Piazza Comando." + BR + "L'itinerario può cambiare per meteo o per disposizioni del Parco: ti avvisiamo e proponiamo le migliori alternative.",
      en: "A full day in the La Maddalena Archipelago (National Park):" + BR + "1) Santa Maria: swim in front of the ancient Benedictine monastery." + BR + "2) Natural Pools of Budelli: shallow turquoise water, with a view from the sea of the Pink Beach (Cala di Roto), protected and visible only from the water." + BR + "3) Spargi: Cala Granara or Cala Ferrigno, among wind-carved granite." + BR + "4) Old town of La Maddalena: free time along Via Garibaldi and Piazza Comando." + BR + "The itinerary can change due to weather or National Park instructions: we let you know and offer the best alternatives.",
      de: "Ein ganzer Tag im Archipel La Maddalena (Nationalpark):" + BR + "1) Santa Maria: Baden vor dem alten Benediktinerkloster." + BR + "2) Natürliche Pools von Budelli: flaches, türkisfarbenes Wasser mit Blick vom Meer auf den Rosa Strand (Cala di Roto), geschützt und nur vom Wasser aus sichtbar." + BR + "3) Spargi: Cala Granara oder Cala Ferrigno zwischen vom Wind geformtem Granit." + BR + "4) Altstadt von La Maddalena: Freizeit entlang der Via Garibaldi und der Piazza Comando." + BR + "Die Route kann sich wegen Wetter oder Vorgaben des Nationalparks ändern: Wir informieren Sie und bieten die besten Alternativen an.",
      fr: "Une journée entière dans l'archipel de La Maddalena (parc national) :" + BR + "1) Santa Maria : baignade devant l'ancien monastère bénédictin." + BR + "2) Piscines naturelles de Budelli : eau turquoise peu profonde, avec vue depuis la mer sur la Plage Rose (Cala di Roto), protégée et visible uniquement depuis l'eau." + BR + "3) Spargi : Cala Granara ou Cala Ferrigno, entre granits sculptés par le vent." + BR + "4) Vieille ville de La Maddalena : temps libre le long de la Via Garibaldi et de la Piazza Comando." + BR + "L'itinéraire peut changer selon la météo ou les consignes du Parc : nous vous prévenons et proposons les meilleures alternatives.",
      es: "Un día completo en el Archipiélago de La Maddalena (Parque Nacional):" + BR + "1) Santa María: baño frente al antiguo monasterio benedictino." + BR + "2) Piscinas naturales de Budelli: aguas turquesas poco profundas, con vista desde el mar de la Playa Rosa (Cala di Roto), protegida y visible solo desde el agua." + BR + "3) Spargi: Cala Granara o Cala Ferrigno, entre granito esculpido por el viento." + BR + "4) Casco antiguo de La Maddalena: tiempo libre por Via Garibaldi y Piazza Comando." + BR + "El itinerario puede cambiar por el tiempo o por indicaciones del Parque: te avisamos y proponemos las mejores alternativas."
    },
    boat: {
      it: "Lady Luna 3 è una motonave in servizio dal 2025, costruita dal cantiere Morri di Bellaria: 25 metri, fino a 150 passeggeri, 12 nodi di crociera, certificata Bureau Veritas. A bordo: ponte inferiore ombreggiato, solarium sul ponte superiore, salone coperto con tavoli e sedute individuali, due servizi igienici, bar, impianto audio, guida multilingue e bagnino.",
      en: "Lady Luna 3 is a motor vessel in service since 2025, built by the Morri shipyard in Bellaria: 25 metres, up to 150 passengers, 12 knots cruising speed, Bureau Veritas certified. On board: shaded lower deck, upper sun deck, covered lounge with individual tables and seats, twin toilets, bar, sound system, multilingual guide and lifeguard.",
      de: "Lady Luna 3 ist ein Motorschiff, seit 2025 im Einsatz, gebaut auf der Morri-Werft in Bellaria: 25 Meter, bis zu 150 Passagiere, 12 Knoten Reisegeschwindigkeit, Bureau-Veritas-zertifiziert. An Bord: schattiges Unterdeck, Sonnendeck oben, überdachter Salon mit Einzeltischen und -sitzen, zwei Toiletten, Bar, Soundsystem, mehrsprachiger Guide und Rettungsschwimmer.",
      fr: "Lady Luna 3 est un navire à moteur en service depuis 2025, construit au chantier Morri de Bellaria : 25 mètres, jusqu'à 150 passagers, 12 nœuds de vitesse de croisière, certifié Bureau Veritas. À bord : pont inférieur ombragé, solarium sur le pont supérieur, salon couvert avec tables et sièges individuels, deux toilettes, bar, sonorisation, guide multilingue et maître-nageur.",
      es: "Lady Luna 3 es una motonave en servicio desde 2025, construida en el astillero Morri de Bellaria: 25 metros, hasta 150 pasajeros, 12 nudos de velocidad de crucero, certificada Bureau Veritas. A bordo: cubierta inferior con sombra, solárium en la cubierta superior, salón cubierto con mesas y asientos individuales, dos baños, bar, equipo de sonido, guía multilingüe y socorrista."
    },
    dog: {
      it: "Sì, gli animali sono benvenuti. Telefona allo staff per confermare le regole specifiche: per i cani di taglia grande o altre situazioni possono esserci limitazioni. " + PHONE1,
      en: "Yes, pets are welcome. Please call staff to confirm the specific rules: there may be restrictions for larger breeds or other situations. " + PHONE1,
      de: "Ja, Haustiere sind willkommen. Bitte rufen Sie das Team an, um die genauen Regeln zu bestätigen: Für größere Rassen oder andere Fälle kann es Einschränkungen geben. " + PHONE1,
      fr: "Oui, les animaux sont les bienvenus. Appelez l'équipe pour confirmer les règles précises : il peut y avoir des restrictions pour les grandes races ou d'autres situations. " + PHONE1,
      es: "Sí, las mascotas son bienvenidas. Llama al equipo para confirmar las normas concretas: puede haber restricciones para razas grandes u otras situaciones. " + PHONE1
    },
    access: {
      it: "Purtroppo la motonave non è adatta a sedie a rotelle né a persone con mobilità ridotta: gli spazi a bordo sono limitati e i sentieri rocciosi verso le spiagge rendono difficile l'accesso. Ci dispiace per il disagio. Per maggiori informazioni telefona allo staff: " + PHONE1,
      en: "Unfortunately the boat is not suitable for wheelchairs or people with reduced mobility: space on board is limited and the rocky paths to the beaches make access difficult. We apologise for any inconvenience. For more information please call staff: " + PHONE1,
      de: "Leider ist das Schiff nicht für Rollstühle oder Personen mit eingeschränkter Mobilität geeignet: Der Platz an Bord ist begrenzt und die felsigen Wege zu den Stränden erschweren den Zugang. Wir bitten um Verständnis. Weitere Informationen erhalten Sie telefonisch: " + PHONE1,
      fr: "Malheureusement le bateau n'est pas adapté aux fauteuils roulants ni aux personnes à mobilité réduite : l'espace à bord est limité et les sentiers rocheux vers les plages rendent l'accès difficile. Nous nous excusons pour la gêne. Pour plus d'informations, appelez l'équipe : " + PHONE1,
      es: "Lamentablemente el barco no es adecuado para sillas de ruedas ni para personas con movilidad reducida: el espacio a bordo es limitado y los senderos rocosos hacia las playas dificultan el acceso. Lamentamos las molestias. Para más información llama al equipo: " + PHONE1
    },
    seasick: {
      it: "A bordo non forniamo farmaci per il mal di mare. Se ne soffri, ti consigliamo di prendere precauzioni prima dell'imbarco, per esempio bracciali anti-nausea o un farmaco da banco come un antistaminico: chiedi consiglio al tuo farmacista.",
      en: "We don't provide seasickness medication on board. If you are prone to seasickness, we recommend taking precautions before boarding, such as motion-sickness bands or an over-the-counter medicine like an antihistamine: ask your pharmacist.",
      de: "An Bord geben wir keine Medikamente gegen Seekrankheit aus. Wenn Sie dafür anfällig sind, empfehlen wir Vorsorge vor dem Einsteigen, z. B. Akupressurbänder oder ein rezeptfreies Mittel wie ein Antihistaminikum: Fragen Sie Ihren Apotheker.",
      fr: "Nous ne fournissons pas de médicaments contre le mal de mer à bord. Si vous y êtes sujet, nous conseillons de prendre des précautions avant l'embarquement, par exemple des bracelets anti-nausée ou un médicament en vente libre comme un antihistaminique : demandez conseil à votre pharmacien.",
      es: "A bordo no proporcionamos medicamentos para el mareo. Si eres propenso, te recomendamos tomar precauciones antes de embarcar, como pulseras antimareo o un medicamento sin receta como un antihistamínico: consulta a tu farmacéutico."
    },
    private: {
      it: "Sì: oltre alla gita di gruppo c'è il noleggio privato con Isla Bonita, motoscafo veloce di 10 metri per un massimo di 10 persone, con skipper incluso. Parti da Palau o La Maddalena, l'itinerario lo costruite insieme, e a metà giornata c'è un aperitivo con prodotti sardi e un bicchiere di Vermentino di Sardegna. Prezzi e disponibilità non sono sul sito: li dà lo staff su WhatsApp, " + PHONE1,
      en: "Yes: besides the group tour there is private hire with Isla Bonita, a fast 10-metre motor boat for up to 10 people, skipper included. Depart from Palau or La Maddalena, we build the route together, and midday there is an aperitivo with Sardinian produce and a glass of Vermentino di Sardegna. Prices and availability are not on the website: staff give them on WhatsApp, " + PHONE1,
      de: "Ja: Neben dem Gruppenausflug gibt es die Privatcharter mit Isla Bonita, einem schnellen 10-Meter-Motorboot für bis zu 10 Personen, Skipper inklusive. Start in Palau oder La Maddalena, die Route planen wir gemeinsam, und zur Tagesmitte gibt es einen Aperitivo mit sardischen Produkten und ein Glas Vermentino di Sardegna. Preise und Verfügbarkeit stehen nicht auf der Website: Das Team nennt sie per WhatsApp, " + PHONE1,
      fr: "Oui : en plus de l'excursion de groupe, il y a la location privée avec Isla Bonita, un bateau à moteur rapide de 10 mètres pour 10 personnes maximum, skipper inclus. Départ de Palau ou La Maddalena, l'itinéraire se construit ensemble et, en milieu de journée, un apéritif avec des produits sardes et un verre de Vermentino di Sardegna. Prix et disponibilités ne figurent pas sur le site : l'équipe les donne sur WhatsApp, " + PHONE1,
      es: "Sí: además de la excursión en grupo hay alquiler privado con Isla Bonita, una lancha rápida de 10 metros para hasta 10 personas, con patrón incluido. Salida desde Palau o La Maddalena, la ruta se construye juntos y a mitad del día hay un aperitivo con productos sardos y una copa de Vermentino di Sardegna. Precios y disponibilidad no están en la web: el equipo los da por WhatsApp, " + PHONE1
    },
    season: {
      it: "Le escursioni di gruppo sono ogni giorno da maggio a ottobre. Il listino pubblicato sul sito copre da inizio giugno a metà ottobre; per maggio e fine ottobre lo staff conferma tariffe e disponibilità.",
      en: "Group excursions run every day from May to October. The price list published on the website covers early June to mid October; for May and late October staff will confirm rates and availability.",
      de: "Die Gruppenausflüge finden täglich von Mai bis Oktober statt. Die auf der Website veröffentlichte Preisliste gilt von Anfang Juni bis Mitte Oktober; für Mai und Ende Oktober bestätigt das Team Preise und Verfügbarkeit.",
      fr: "Les excursions de groupe ont lieu tous les jours de mai à octobre. Le tarif publié sur le site couvre début juin à mi-octobre ; pour mai et fin octobre, l'équipe confirme tarifs et disponibilités.",
      es: "Las excursiones en grupo son todos los días de mayo a octubre. La lista de precios publicada en la web cubre de principios de junio a mediados de octubre; para mayo y finales de octubre el equipo confirma tarifas y disponibilidad."
    },
    payment: {
      it: "Puoi prenotare online senza pagare nulla in anticipo: il biglietto si paga il giorno dell'escursione. Il sito non specifica i metodi di pagamento accettati a bordo: lo staff conferma. In bassa stagione si può anche prenotare direttamente a bordo.",
      en: "You can book online with no upfront payment: the ticket is paid on the day of the tour. The website doesn't specify which payment methods are accepted on board: staff will confirm. In low season you can also book directly on board.",
      de: "Sie können online ohne Anzahlung buchen: Das Ticket wird am Tag des Ausflugs bezahlt. Die Website nennt die an Bord akzeptierten Zahlungsmittel nicht: Das Team bestätigt. In der Nebensaison kann man auch direkt an Bord buchen.",
      fr: "Vous pouvez réserver en ligne sans rien payer à l'avance : le billet se paie le jour de l'excursion. Le site ne précise pas les moyens de paiement acceptés à bord : l'équipe confirme. En basse saison, on peut aussi réserver directement à bord.",
      es: "Puedes reservar online sin pagar nada por adelantado: el billete se paga el día de la excursión. La web no especifica los medios de pago aceptados a bordo: el equipo confirma. En temporada baja también se puede reservar directamente a bordo."
    },
    languages: {
      it: "L'equipaggio parla cinque lingue e c'è una guida multilingue a bordo. Questo assistente risponde in italiano, inglese, tedesco, francese e spagnolo, e il sito è disponibile in queste cinque lingue.",
      en: "The crew speaks five languages and there is a multilingual guide on board. This assistant answers in Italian, English, German, French and Spanish, and the website is available in those five languages.",
      de: "Die Crew spricht fünf Sprachen und an Bord gibt es einen mehrsprachigen Guide. Dieser Assistent antwortet auf Italienisch, Englisch, Deutsch, Französisch und Spanisch, und die Website ist in diesen fünf Sprachen verfügbar.",
      fr: "L'équipage parle cinq langues et un guide multilingue est à bord. Cet assistant répond en italien, anglais, allemand, français et espagnol, et le site est disponible dans ces cinq langues.",
      es: "La tripulación habla cinco idiomas y hay un guía multilingüe a bordo. Este asistente responde en italiano, inglés, alemán, francés y español, y la web está disponible en esos cinco idiomas."
    },
    bring: {
      it: "Il sito non pubblica un elenco di cosa portare. Sappiamo che a bordo ci sono ponte ombreggiato e solarium, e che si fanno soste per nuotare; puoi portare il tuo cibo e le tue bevande. Per altri consigli pratici lo staff ti risponde volentieri: " + PHONE1,
      en: "The website doesn't publish a packing list. We know the boat has a shaded deck and a sun deck, there are swimming stops, and you can bring your own food and drinks. For other practical tips staff will gladly answer: " + PHONE1,
      de: "Die Website veröffentlicht keine Packliste. Wir wissen, dass es an Bord ein schattiges Deck und ein Sonnendeck gibt, Badestopps stattfinden und Sie eigene Speisen und Getränke mitbringen dürfen. Für weitere praktische Tipps antwortet das Team gern: " + PHONE1,
      fr: "Le site ne publie pas de liste de choses à apporter. Nous savons qu'il y a un pont ombragé et un solarium, des arrêts baignade, et que vous pouvez apporter votre nourriture et vos boissons. Pour d'autres conseils pratiques, l'équipe répond volontiers : " + PHONE1,
      es: "La web no publica una lista de qué llevar. Sabemos que hay cubierta con sombra y solárium, paradas para nadar, y que puedes llevar tu comida y bebida. Para otros consejos prácticos el equipo responde encantado: " + PHONE1
    },
    contact: {
      it: "Contatti dello staff:" + BR + "• Telefono / WhatsApp (Anna, Debora, Sara): " + PHONE1 + BR + "• Telefono (Sara): " + PHONE2 + BR + "• Email: " + MAIL + " (per annullare serve telefono o WhatsApp)" + BR + "• Prenotazione online: " + BOOK_URL,
      en: "Staff contacts:" + BR + "• Phone / WhatsApp (Anna, Debora, Sara): " + PHONE1 + BR + "• Phone (Sara): " + PHONE2 + BR + "• Email: " + MAIL + " (to cancel please use phone or WhatsApp)" + BR + "• Online booking: " + BOOK_URL,
      de: "Kontakt zum Team:" + BR + "• Telefon / WhatsApp (Anna, Debora, Sara): " + PHONE1 + BR + "• Telefon (Sara): " + PHONE2 + BR + "• E-Mail: " + MAIL + " (zum Stornieren bitte Telefon oder WhatsApp)" + BR + "• Online-Buchung: " + BOOK_URL,
      fr: "Contacts de l'équipe :" + BR + "• Téléphone / WhatsApp (Anna, Debora, Sara) : " + PHONE1 + BR + "• Téléphone (Sara) : " + PHONE2 + BR + "• E-mail : " + MAIL + " (pour annuler, téléphone ou WhatsApp)" + BR + "• Réservation en ligne : " + BOOK_URL,
      es: "Contactos del equipo:" + BR + "• Teléfono / WhatsApp (Anna, Debora, Sara): " + PHONE1 + BR + "• Teléfono (Sara): " + PHONE2 + BR + "• Email: " + MAIL + " (para cancelar, teléfono o WhatsApp)" + BR + "• Reserva online: " + BOOK_URL
    },
    human: {
      it: "Certo, ti passo allo staff. In questa demo, tocca «Vista staff» in alto per vedere come un operatore può subentrare nella conversazione e rispondere al posto dell'assistente. Nel frattempo puoi contattarli: " + PHONE1,
      en: "Of course, I'll hand you to staff. In this demo, tap “Staff view” at the top to see how a team member can step into the conversation and answer in place of the assistant. Meanwhile you can contact them: " + PHONE1,
      de: "Natürlich, ich übergebe an das Team. In dieser Demo tippen Sie oben auf «Team-Ansicht», um zu sehen, wie ein Mitarbeiter in das Gespräch einsteigen und anstelle des Assistenten antworten kann. Bis dahin erreichen Sie das Team unter: " + PHONE1,
      fr: "Bien sûr, je vous passe à l'équipe. Dans cette démo, touchez « Vue équipe » en haut pour voir comment un membre de l'équipe peut prendre la main dans la conversation et répondre à la place de l'assistant. En attendant, vous pouvez les joindre : " + PHONE1,
      es: "Claro, te paso con el equipo. En esta demo, toca «Vista del equipo» arriba para ver cómo una persona del equipo puede intervenir en la conversación y responder en lugar del asistente. Mientras tanto puedes contactarles: " + PHONE1
    },
    thanks: {
      it: "Di niente! Se vuoi, posso preparare una richiesta di prenotazione. Buona giornata dalla Lady Luna 3!",
      en: "You're welcome! If you like, I can prepare a booking request. Have a great day from Lady Luna 3!",
      de: "Gern geschehen! Wenn Sie möchten, bereite ich eine Buchungsanfrage vor. Einen schönen Tag von der Lady Luna 3!",
      fr: "Avec plaisir ! Si vous voulez, je peux préparer une demande de réservation. Belle journée de la part de Lady Luna 3 !",
      es: "¡De nada! Si quieres, puedo preparar una solicitud de reserva. ¡Buen día de parte de Lady Luna 3!"
    },
    fallback: {
      it: "Su questo non ho un'informazione verificata sul sito, quindi preferisco non inventare: la domanda va allo staff, che ti risponde (" + PHONE1 + ", WhatsApp). Intanto posso aiutarti con prezzi, orari, imbarco, cosa è incluso, bambini, meteo, cancellazioni o una richiesta di prenotazione.",
      en: "I don't have verified information on that from the website, so I'd rather not make anything up: your question goes to staff, who will answer (" + PHONE1 + ", WhatsApp). Meanwhile I can help with prices, times, boarding, what's included, kids, weather, cancellations or a booking request.",
      de: "Dazu habe ich keine geprüfte Information von der Website, deshalb erfinde ich nichts: Ihre Frage geht an das Team, das antwortet (" + PHONE1 + ", WhatsApp). Inzwischen helfe ich bei Preisen, Zeiten, Einstieg, Inklusivleistungen, Kindern, Wetter, Stornierungen oder einer Buchungsanfrage.",
      fr: "Je n'ai pas d'information vérifiée sur ce point sur le site, je préfère donc ne rien inventer : votre question va à l'équipe, qui vous répondra (" + PHONE1 + ", WhatsApp). En attendant, je peux vous aider pour les prix, horaires, embarquement, ce qui est inclus, enfants, météo, annulations ou une demande de réservation.",
      es: "Sobre esto no tengo información verificada en la web, así que prefiero no inventar: tu pregunta pasa al equipo, que te responderá (" + PHONE1 + ", WhatsApp). Mientras tanto puedo ayudarte con precios, horarios, embarque, qué incluye, niños, tiempo, cancelaciones o una solicitud de reserva."
    }
  };
  KB.datechange = KB.cancel;

  /* ---- Prezzi ---- */
  var SEASON_NAME = {
    low: { it: "bassa stagione", en: "low season", de: "Nebensaison", fr: "basse saison", es: "temporada baja" },
    mid: { it: "media stagione", en: "mid-season", de: "Mittelsaison", fr: "moyenne saison", es: "temporada media" },
    high: { it: "alta stagione", en: "high season", de: "Hochsaison", fr: "haute saison", es: "temporada alta" },
    peak: { it: "picco stagione", en: "peak season", de: "Spitzensaison", fr: "pleine saison", es: "temporada pico" }
  };
  var LOC = { it: "it-IT", en: "en-GB", de: "de-DE", fr: "fr-FR", es: "es-ES" };
  function fmtDate(d, l) { try { return d.toLocaleDateString(LOC[l] || "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" }); } catch (e) { return d.toDateString(); } }
  function eur(n) { return "€" + (Math.round(n * 100) % 100 === 0 ? String(Math.round(n)) : n.toFixed(2)); }

  var PX = {
    table: {
      it: "Listino (adulti / bambini 4–10 / neonati 0–3), tassa di sbarco inclusa:" + BR + "• 1–16 giugno e 13 set–15 ott (bassa): €55 / €35 / €10" + BR + "• 17 giugno–7 luglio (media): €60 / €40 / €20" + BR + "• 8 luglio–4 agosto e 3–12 settembre (alta): €65 / €45 / €20" + BR + "• 5 agosto–2 settembre (picco): €70 / €55 / €30" + BR + "Dimmi la data e quante persone siete, e ti calcolo il totale.",
      en: "Price list (adults / children 4–10 / infants 0–3), landing fee included:" + BR + "• Jun 1–16 and Sep 13–Oct 15 (low): €55 / €35 / €10" + BR + "• Jun 17–Jul 7 (mid): €60 / €40 / €20" + BR + "• Jul 8–Aug 4 and Sep 3–12 (high): €65 / €45 / €20" + BR + "• Aug 5–Sep 2 (peak): €70 / €55 / €30" + BR + "Tell me the date and how many of you, and I'll work out the total.",
      de: "Preisliste (Erwachsene / Kinder 4–10 / Kleinkinder 0–3), Anlandegebühr inklusive:" + BR + "• 1.–16. Juni und 13. Sep–15. Okt (Nebensaison): €55 / €35 / €10" + BR + "• 17. Juni–7. Juli (Mittelsaison): €60 / €40 / €20" + BR + "• 8. Juli–4. Aug und 3.–12. Sep (Hochsaison): €65 / €45 / €20" + BR + "• 5. Aug–2. Sep (Spitzensaison): €70 / €55 / €30" + BR + "Nennen Sie mir das Datum und die Personenzahl, dann berechne ich die Summe.",
      fr: "Tarifs (adultes / enfants 4–10 / bébés 0–3), taxe de débarquement incluse :" + BR + "• 1–16 juin et 13 sept–15 oct (basse) : 55 € / 35 € / 10 €" + BR + "• 17 juin–7 juil. (moyenne) : 60 € / 40 € / 20 €" + BR + "• 8 juil.–4 août et 3–12 sept (haute) : 65 € / 45 € / 20 €" + BR + "• 5 août–2 sept (pleine) : 70 € / 55 € / 30 €" + BR + "Dites-moi la date et combien vous êtes, je calcule le total.",
      es: "Tarifas (adultos / niños 4–10 / bebés 0–3), tasa de desembarco incluida:" + BR + "• 1–16 junio y 13 sep–15 oct (baja): 55 € / 35 € / 10 €" + BR + "• 17 junio–7 julio (media): 60 € / 40 € / 20 €" + BR + "• 8 julio–4 agosto y 3–12 sep (alta): 65 € / 45 € / 20 €" + BR + "• 5 agosto–2 sep (pico): 70 € / 55 € / 30 €" + BR + "Dime la fecha y cuántos sois y te calculo el total."
    },
    forDate: {
      it: "Per {date} ({season}): adulti {a}, bambini 4–10 anni {c}, neonati 0–3 anni {i}. La tassa di sbarco è già inclusa.",
      en: "For {date} ({season}): adults {a}, children 4–10 {c}, infants 0–3 {i}. The landing fee is already included.",
      de: "Für {date} ({season}): Erwachsene {a}, Kinder 4–10 Jahre {c}, Kleinkinder 0–3 Jahre {i}. Die Anlandegebühr ist bereits enthalten.",
      fr: "Pour le {date} ({season}) : adultes {a}, enfants 4–10 ans {c}, bébés 0–3 ans {i}. La taxe de débarquement est déjà incluse.",
      es: "Para el {date} ({season}): adultos {a}, niños 4–10 años {c}, bebés 0–3 años {i}. La tasa de desembarco ya está incluida."
    },
    total: {
      it: "Per {date} ({season}), per {party}: totale {total}.",
      en: "For {date} ({season}), for {party}: total {total}.",
      de: "Für {date} ({season}), für {party}: Gesamt {total}.",
      fr: "Pour le {date} ({season}), pour {party} : total {total}.",
      es: "Para el {date} ({season}), para {party}: total {total}."
    },
    teens: {
      it: "Nota: il listino indica solo le fasce adulti, bambini 4–10 e neonati 0–3; per chi ha 11 anni o più ho applicato la tariffa adulti, e lo staff conferma.",
      en: "Note: the price list only shows adults, children 4–10 and infants 0–3; for anyone aged 11 or over I applied the adult fare, and staff will confirm.",
      de: "Hinweis: Die Preisliste nennt nur Erwachsene, Kinder 4–10 und Kleinkinder 0–3; für Personen ab 11 Jahren habe ich den Erwachsenenpreis angesetzt – das Team bestätigt.",
      fr: "Note : le tarif ne mentionne que adultes, enfants 4–10 et bébés 0–3 ; pour les personnes de 11 ans et plus j'ai appliqué le tarif adulte, l'équipe confirme.",
      es: "Nota: la tarifa solo muestra adultos, niños 4–10 y bebés 0–3; para quien tenga 11 años o más he aplicado la tarifa de adulto y el equipo lo confirma."
    },
    noList: {
      it: "Per {date} il listino pubblicato sul sito non riporta una tariffa (copre da inizio giugno a metà ottobre). Il prezzo di partenza è €55 per adulto, ma per questa data lo staff conferma la tariffa esatta.",
      en: "For {date} the price list published on the website has no rate (it covers early June to mid October). The starting price is €55 per adult, but for this date staff will confirm the exact rate.",
      de: "Für {date} enthält die auf der Website veröffentlichte Preisliste keinen Preis (sie gilt von Anfang Juni bis Mitte Oktober). Ab €55 pro Erwachsenem – für dieses Datum bestätigt das Team den genauen Preis.",
      fr: "Pour le {date}, le tarif publié sur le site n'indique pas de prix (il couvre début juin à mi-octobre). Le prix de départ est de 55 € par adulte, mais pour cette date l'équipe confirme le tarif exact.",
      es: "Para el {date}, la lista de precios publicada en la web no indica tarifa (cubre de principios de junio a mediados de octubre). El precio de partida es 55 € por adulto, pero para esta fecha el equipo confirma la tarifa exacta."
    },
    outOfSeason: {
      it: "Il {date} le escursioni non sono in programma: la stagione va da maggio a ottobre. Scegli una data in quel periodo e ti aiuto subito.",
      en: "On {date} there are no excursions: the season runs from May to October. Pick a date in that period and I'll help right away.",
      de: "Am {date} finden keine Ausflüge statt: Die Saison dauert von Mai bis Oktober. Wählen Sie ein Datum in diesem Zeitraum, dann helfe ich sofort.",
      fr: "Le {date}, il n'y a pas d'excursions : la saison va de mai à octobre. Choisissez une date dans cette période et je vous aide tout de suite.",
      es: "El {date} no hay excursiones: la temporada va de mayo a octubre. Elige una fecha en ese periodo y te ayudo enseguida."
    }
  };
  var PARTY = {
    adults: { it: ["adulto", "adulti"], en: ["adult", "adults"], de: ["Erwachsener", "Erwachsene"], fr: ["adulte", "adultes"], es: ["adulto", "adultos"] },
    children: { it: ["bambino", "bambini"], en: ["child", "children"], de: ["Kind", "Kinder"], fr: ["enfant", "enfants"], es: ["niño", "niños"] },
    infants: { it: ["neonato", "neonati"], en: ["infant", "infants"], de: ["Kleinkind", "Kleinkinder"], fr: ["bébé", "bébés"], es: ["bebé", "bebés"] }
  };
  function partyText(p, l) {
    var parts = [];
    ["adults", "children", "infants"].forEach(function (k) { var n = p[k] || 0; if (n) parts.push(n + " " + PARTY[k][l][n === 1 ? 0 : 1]); });
    return parts.join(" + ");
  }
  function partySize(p) { return (p.adults || 0) + (p.children || 0) + (p.infants || 0); }
  function priceTotal(date, p) { var s = seasonFor(date); return s ? (p.adults || 0) * s.a + (p.children || 0) * s.c + (p.infants || 0) * s.i : null; }

  /* ---- Disponibilità (ESEMPIO) ---- */
  var AV = {
    head: {
      it: "ESEMPIO DEMO · disponibilità", en: "DEMO EXAMPLE · availability", de: "DEMO-BEISPIEL · Verfügbarkeit", fr: "EXEMPLE DÉMO · disponibilité", es: "EJEMPLO DEMO · disponibilidad"
    },
    line: {
      it: "{date}: {n} posti liberi su {cap} (dato di esempio, non reale).",
      en: "{date}: {n} seats free out of {cap} (example data, not real).",
      de: "{date}: {n} freie Plätze von {cap} (Beispieldaten, nicht real).",
      fr: "{date} : {n} places libres sur {cap} (données d'exemple, non réelles).",
      es: "{date}: {n} plazas libres de {cap} (dato de ejemplo, no real)."
    },
    note: {
      it: "Con il sistema reale collegato, qui vedresti i posti veri del vostro gestionale di prenotazione. In alta stagione (luglio e agosto) consigliamo di prenotare almeno 5 giorni prima.",
      en: "With the real system connected, you would see the real seats from your booking software here. In high season (July and August) we recommend booking at least 5 days ahead.",
      de: "Mit angebundenem Echtsystem sähen Sie hier die echten Plätze aus Ihrer Buchungssoftware. In der Hochsaison (Juli und August) empfehlen wir, mindestens 5 Tage im Voraus zu buchen.",
      fr: "Avec le système réel connecté, vous verriez ici les vraies places de votre logiciel de réservation. En haute saison (juillet et août), nous recommandons de réserver au moins 5 jours à l'avance.",
      es: "Con el sistema real conectado, aquí verías las plazas reales de tu software de reservas. En temporada alta (julio y agosto) recomendamos reservar con al menos 5 días de antelación."
    },
    noFit: {
      it: "Nel dato di esempio, per questa data non ci sono abbastanza posti per {n} persone: lo staff ti propone alternative.",
      en: "In the example data, there aren't enough seats for {n} people on this date: staff would suggest alternatives.",
      de: "In den Beispieldaten reichen die Plätze für {n} Personen an diesem Datum nicht: Das Team würde Alternativen vorschlagen.",
      fr: "Dans les données d'exemple, il n'y a pas assez de places pour {n} personnes à cette date : l'équipe proposerait des alternatives.",
      es: "En los datos de ejemplo no hay plazas suficientes para {n} personas en esta fecha: el equipo propondría alternativas."
    }
  };

  /* ---- Prenotazione guidata ---- */
  var ASK = {
    date: { it: "Perfetto! Per quale data vuoi prenotare? (es. 15 luglio)", en: "Great! Which date would you like to book? (e.g. 15 July)", de: "Gerne! Für welches Datum möchten Sie buchen? (z. B. 15. Juli)", fr: "Parfait ! Pour quelle date souhaitez-vous réserver ? (ex. 15 juillet)", es: "¡Perfecto! ¿Para qué fecha quieres reservar? (p. ej. 15 de julio)" },
    party: { it: "Quanti siete? Scrivimi adulti, bambini (4–10 anni) e neonati (0–3), ad esempio «2 adulti e 2 bambini».", en: "How many of you? Tell me adults, children (4–10) and infants (0–3), for example “2 adults and 2 children”.", de: "Wie viele Personen sind Sie? Nennen Sie Erwachsene, Kinder (4–10) und Kleinkinder (0–3), z. B. «2 Erwachsene und 2 Kinder».", fr: "Combien êtes-vous ? Indiquez adultes, enfants (4–10 ans) et bébés (0–3), par exemple « 2 adultes et 2 enfants ».", es: "¿Cuántos sois? Dime adultos, niños (4–10) y bebés (0–3), por ejemplo «2 adultos y 2 niños»." },
    split: { it: "Mi servono adulti e bambini (con l'età dei bambini) per calcolare il prezzo: ad esempio «2 adulti e 2 bambini di 5 e 8 anni».", en: "I need adults and children (with the children's ages) to work out the price: for example “2 adults and 2 children aged 5 and 8”.", de: "Für den Preis brauche ich Erwachsene und Kinder (mit Alter der Kinder): z. B. «2 Erwachsene und 2 Kinder, 5 und 8 Jahre».", fr: "J'ai besoin des adultes et des enfants (avec leur âge) pour calculer le prix : par exemple « 2 adultes et 2 enfants de 5 et 8 ans ».", es: "Necesito adultos y niños (con la edad de los niños) para calcular el precio: por ejemplo «2 adultos y 2 niños de 5 y 8 años»." },
    port: { it: "Da quale porto preferisci partire? PALAU (partenza 10:30) oppure LA MADDALENA (partenza 8:45)?", en: "Which port would you prefer? PALAU (departure 10:30 AM) or LA MADDALENA (departure 8:45 AM)?", de: "Von welchem Hafen möchten Sie starten? PALAU (Abfahrt 10:30 Uhr) oder LA MADDALENA (Abfahrt 8:45 Uhr)?", fr: "De quel port préférez-vous partir ? PALAU (départ 10h30) ou LA MADDALENA (départ 8h45) ?", es: "¿Desde qué puerto prefieres salir? PALAU (salida 10:30) o LA MADDALENA (salida 8:45)?" },
    name: { it: "Come ti chiami? (nome e cognome per la richiesta)", en: "What's your name? (full name for the request)", de: "Wie heißen Sie? (Vor- und Nachname für die Anfrage)", fr: "Comment vous appelez-vous ? (nom et prénom pour la demande)", es: "¿Cómo te llamas? (nombre y apellido para la solicitud)" },
    phone: { it: "A quale numero WhatsApp/telefono ti può contattare lo staff?", en: "Which WhatsApp/phone number can staff reach you on?", de: "Unter welcher WhatsApp-/Telefonnummer kann das Team Sie erreichen?", fr: "Sur quel numéro WhatsApp/téléphone l'équipe peut-elle vous joindre ?", es: "¿A qué número de WhatsApp/teléfono puede contactarte el equipo?" },
    confirm: { it: "Riepilogo della richiesta:", en: "Summary of your request:", de: "Zusammenfassung Ihrer Anfrage:", fr: "Récapitulatif de votre demande :", es: "Resumen de tu solicitud:" },
    confirmQ: { it: "Va bene così? Rispondi «sì» per inviare la richiesta allo staff, oppure dimmi cosa cambiare.", en: "Is that right? Reply “yes” to send the request to staff, or tell me what to change.", de: "Passt das so? Antworten Sie «ja», um die Anfrage an das Team zu senden, oder sagen Sie mir, was geändert werden soll.", fr: "C'est bon ainsi ? Répondez « oui » pour envoyer la demande à l'équipe, ou dites-moi ce qu'il faut changer.", es: "¿Está bien así? Responde «sí» para enviar la solicitud al equipo, o dime qué cambiar." },
    sent: {
      it: "Richiesta registrata (n. {ref}). Lo staff la controlla e ti conferma su WhatsApp: finché non arriva la loro conferma il posto non è garantito. Nessun pagamento anticipato. Se preferisci prenotare subito da solo: " + BOOK_URL,
      en: "Request recorded (no. {ref}). Staff will check it and confirm on WhatsApp: until their confirmation arrives the seat is not guaranteed. No upfront payment. If you prefer to book right away yourself: " + BOOK_URL,
      de: "Anfrage erfasst (Nr. {ref}). Das Team prüft sie und bestätigt per WhatsApp: Bis zur Bestätigung ist der Platz nicht garantiert. Keine Anzahlung. Wenn Sie lieber sofort selbst buchen möchten: " + BOOK_URL,
      fr: "Demande enregistrée (n° {ref}). L'équipe la vérifie et confirme sur WhatsApp : tant que leur confirmation n'est pas arrivée, la place n'est pas garantie. Aucun paiement à l'avance. Si vous préférez réserver tout de suite vous-même : " + BOOK_URL,
      es: "Solicitud registrada (n.º {ref}). El equipo la revisa y te confirma por WhatsApp: hasta que llegue su confirmación la plaza no está garantizada. Sin pago por adelantado. Si prefieres reservar ya tú mismo: " + BOOK_URL
    },
    redo: { it: "Nessun problema, ricominciamo: per quale data?", en: "No problem, let's start again: which date?", de: "Kein Problem, fangen wir neu an: für welches Datum?", fr: "Pas de souci, on recommence : pour quelle date ?", es: "Sin problema, empecemos de nuevo: ¿para qué fecha?" },
    portSet: { it: "Partenza da {port}.", en: "Departing from {port}.", de: "Abfahrt ab {port}.", fr: "Départ de {port}.", es: "Salida desde {port}." },
    labels: {
      it: { date: "Data", party: "Persone", port: "Partenza", est: "Totale indicativo", name: "Nome", phone: "Contatto" },
      en: { date: "Date", party: "Guests", port: "Departure", est: "Indicative total", name: "Name", phone: "Contact" },
      de: { date: "Datum", party: "Personen", port: "Abfahrt", est: "Richtpreis gesamt", name: "Name", phone: "Kontakt" },
      fr: { date: "Date", party: "Personnes", port: "Départ", est: "Total indicatif", name: "Nom", phone: "Contact" },
      es: { date: "Fecha", party: "Personas", port: "Salida", est: "Total orientativo", name: "Nombre", phone: "Contacto" }
    }
  };
  var PORTS = { palau: { it: "Palau, ore 10:30", en: "Palau, 10:30 AM", de: "Palau, 10:30 Uhr", fr: "Palau, 10h30", es: "Palau, 10:30" }, maddalena: { it: "La Maddalena, ore 8:45", en: "La Maddalena, 8:45 AM", de: "La Maddalena, 8:45 Uhr", fr: "La Maddalena, 8h45", es: "La Maddalena, 8:45" } };
  var YES = /^\s*(si|sì|yes|yep|yeah|ok|okay|va bene|certo|confermo|conferma|invia|ja|jawohl|passt|klar|oui|d'accord|bien sur|sí|vale|correcto|perfecto|dale)\b/i;
  var NO = /^\s*(no|nope|nein|non|annulla|cambia|modifica|change|cancel)\b/i;
  var CHIPS = {
    start: {
      it: ["Prezzi e orari", "Cosa è incluso?", "Bambini", "Se c'è maltempo?", "Prenota per 4 persone"],
      en: ["Prices & times", "What's included?", "Kids", "Bad weather?", "Book for 4 people"],
      de: ["Preise & Zeiten", "Was ist inklusive?", "Kinder", "Bei schlechtem Wetter?", "Für 4 Personen buchen"],
      fr: ["Prix et horaires", "Qu'est-ce qui est inclus ?", "Enfants", "Mauvais temps ?", "Réserver pour 4"],
      es: ["Precios y horarios", "¿Qué incluye?", "Niños", "¿Mal tiempo?", "Reservar para 4"]
    }
  };

  /* ---------- Motore ---------- */
  function newState() { return { lang: "it", slots: {}, awaiting: null, ref: 0, handoff: false, lastTopic: null }; }
  function missingSlot(S) {
    var s = S.slots;
    if (!s.date) return "date";
    if (!(partySize(s) > 0)) return s.total ? "split" : "party";
    if (!s.port) return "port";
    if (!s.name) return "name";
    if (!s.phone) return "phone";
    return null;
  }
  function summaryCard(S, l) {
    var s = S.slots, L = ASK.labels[l], rows = [];
    rows.push([L.date, fmtDate(s.date, l)]);
    rows.push([L.party, partyText(s, l)]);
    rows.push([L.port, PORTS[s.port][l]]);
    var tot = priceTotal(s.date, s);
    if (tot != null) rows.push([L.est, eur(tot) + " (" + SEASON_NAME[seasonFor(s.date).id][l] + ")"]);
    rows.push([L.name, s.name]); rows.push([L.phone, s.phone]);
    return { type: "summary", title: ASK.confirm[l], rows: rows };
  }
  function availabilityMsgs(date, l, party) {
    if (!inTourSeason(date)) return [{ text: T(PX.outOfSeason, l, { date: fmtDate(date, l) }) }];
    var n = demoSeats(date), rows = [[T(AV.line, l, { date: fmtDate(date, l), n: n, cap: CAPACITY }), ""]];
    var msgs = [{ type: "avail", title: AV.head[l], text: T(AV.line, l, { date: fmtDate(date, l), n: n, cap: CAPACITY }), n: n }];
    var sz = party ? partySize(party) : 0;
    if (sz && sz > n) msgs.push({ text: T(AV.noFit, l, { n: sz }) });
    msgs.push({ text: T(AV.note, l) });
    return msgs;
  }
  function priceMsgs(S, l) {
    var s = S.slots, d = s.date;
    if (d) {
      if (!inTourSeason(d)) return [{ text: T(PX.outOfSeason, l, { date: fmtDate(d, l) }) }];
      var se = seasonFor(d);
      if (!se) return [{ text: T(PX.noList, l, { date: fmtDate(d, l) }) }];
      var sn = SEASON_NAME[se.id][l];
      if (partySize(s) > 0) {
        var out = [{ text: T(PX.total, l, { date: fmtDate(d, l), season: sn, party: partyText(s, l), total: eur(priceTotal(d, s)) }) }];
        if (s.teens) out.push({ text: T(PX.teens, l) });
        return out;
      }
      return [{ text: T(PX.forDate, l, { date: fmtDate(d, l), season: sn, a: eur(se.a), c: eur(se.c), i: eur(se.i) }) }];
    }
    return [{ text: T(PX.table, l) }];
  }
  function tells(S, text, o) { return { who: "bot", text: text, chips: o && o.chips, card: o && o.card, type: o && o.type }; }

  /* Ritorna un array di messaggi {text|type...}. */
  function respond(S, raw) {
    var text = String(raw || "").trim(), out = [], prevLang = S.lang;
    S.lang = detectLang(text, S.lang);
    var l = S.lang, intents = intentsOf(text);
    var date = parseDate(text), party = parseParty(text), port = parsePort(text), phone = parsePhone(text);
    S.topics = intents.slice();
    if (S.handoff) { return { msgs: [], handoff: true, lang: l, topics: ["handoff"] }; }

    /* aggiorna slot */
    if (date) S.slots.date = date;
    var hadParty = false;
    ["adults", "children", "infants"].forEach(function (k) { if (party[k] != null) { hadParty = true; } });
    if (hadParty) {
      S.slots.adults = party.adults || 0; S.slots.children = party.children || 0; S.slots.infants = party.infants || 0; S.slots.teens = party.teens || 0; delete S.slots.total;
    } else if (party.total) { S.slots.total = party.total; S.slots.adults = 0; S.slots.children = 0; S.slots.infants = 0; S.slots.teens = 0; }
    else if (party.bare != null && S.awaiting === "party") { S.slots.adults = party.bare; S.slots.children = 0; S.slots.infants = 0; }
    if (port) S.slots.port = port;
    if (S.awaiting === "name") {
      var nm = text.replace(/^(mi chiamo|sono|il mio nome e|my name is|i am|i'm|ich heisse|ich heiße|ich bin|je m'appelle|je suis|me llamo|soy)\s+/i, "").replace(/[0-9+()]/g, "").trim();
      if (nm.length >= 2 && nm.length <= 50 && !intents.length) { S.slots.name = nm.replace(/\b\w/g, function (c) { return c.toUpperCase(); }); }
    }
    if (phone && (S.awaiting === "phone" || S.awaiting === "name" || S.awaiting === "confirm" || S.booking)) S.slots.phone = phone;

    /* conferma finale */
    if (S.awaiting === "confirm") {
      if (YES.test(text) && !date && !hadParty) {
        S.ref++; var ref = "GB-" + ("000" + (S.ref + 100)).slice(-4) + "-" + (S.slots.date.getMonth() + 1) + ("0" + S.slots.date.getDate()).slice(-2);
        var req = { ref: ref, date: S.slots.date, adults: S.slots.adults || 0, children: S.slots.children || 0, infants: S.slots.infants || 0, port: S.slots.port, name: S.slots.name, phone: S.slots.phone, total: priceTotal(S.slots.date, S.slots), lang: l, at: new Date() };
        S.awaiting = null; S.booking = false; S.slots = {};
        return { msgs: [{ text: T(ASK.sent, l, { ref: ref }) }], request: req, lang: l, topics: ["booking_sent"] };
      }
      if (NO.test(text)) { S.awaiting = null; S.slots = {}; S.booking = true; S.awaiting = "date"; return { msgs: [{ text: T(ASK.redo, l) }], lang: l, topics: ["booking_redo"] }; }
    }

    var wantsBooking = intents.indexOf("booking") >= 0 && intents.indexOf("cancel") < 0 && intents.indexOf("datechange") < 0 && intents.indexOf("payment") < 0;
    if (/prenotare|book|buchen|reserver|reservar/.test(norm(text)) && /come|how|wie|comment|como|posso|can|kann|puis|puedo/.test(norm(text)) && intents.indexOf("booking") >= 0 && !date && !hadParty) {
      /* "come posso prenotare?" → spiega e propone */
    }
    var asksAvail = intents.indexOf("availability") >= 0;
    var STRONG = ["included", "food", "private", "cancel", "datechange", "parking", "payment", "late", "human", "contact", "allergy", "weather", "access", "dog", "seasick"];
    var strong = intents.some(function (x) { return STRONG.indexOf(x) >= 0; });
    var asksPrice = intents.indexOf("price") >= 0 && !wantsBooking && !strong;

    /* risposte a domande informative (prima della prenotazione, se la domanda non è un semplice dato) */
    var info = null;
    var order = ["human", "contact", "cancel", "datechange", "weather", "late", "allergy", "kids", "dog", "access", "seasick", "private", "payment", "included", "food", "itinerary", "times", "where", "parking", "languages", "bring", "season", "boat", "thanks", "greet"];
    var infos = order.filter(function (k) { return intents.indexOf(k) >= 0; });
    if (infos.indexOf("weather") >= 0) infos = infos.filter(function (k) { return k !== "cancel" && k !== "datechange"; });
    if (infos.indexOf("food") >= 0) infos = infos.filter(function (k) { return k !== "included"; });
    if (infos.indexOf("cancel") >= 0) infos = infos.filter(function (k) { return k !== "datechange"; });
    if (infos.length > 1) infos = infos.filter(function (k) { return k !== "boat" && k !== "greet" && k !== "thanks"; });
    if (infos.indexOf("human") >= 0) infos = ["human"];
    infos = infos.slice(0, 3);
    info = infos[0] || null;
    /* precedenze: dati di slot e prenotazione */
    var slotOnly = (date || hadParty || port || phone || party.bare != null) && !intents.length;
    var inFlow = S.booking && S.awaiting && S.awaiting !== "confirm";

    var topic = null;
    if (wantsBooking || (inFlow && (slotOnly || S.awaiting === "name" || S.awaiting === "phone" || S.awaiting === "port" || S.awaiting === "party" || S.awaiting === "date"))) {
      /* prenotazione guidata (le domande informative vengono risposte prima, poi si riprende) */
      var pre = [];
      var isQ = /\?/.test(text) || (!date && !hadParty && !port && !phone);
      if (info && info !== "greet" && info !== "thanks" && !slotOnly && isQ && S.awaiting !== "name" && S.awaiting !== "phone") {
        if (info === "times" || info === "where" || info === "kids" || info === "included" || info === "weather" || info === "cancel") { pre.push({ text: T(KB[info], l) }); }
      }
      if (!S.booking) { S.booking = true; }
      if (asksPrice && S.slots.date && partySize(S.slots) > 0) { pre = pre.concat(priceMsgs(S, l)); }
      if (date) {
        if (!inTourSeason(date)) { pre.push({ text: T(PX.outOfSeason, l, { date: fmtDate(date, l) }) }); delete S.slots.date; }
        else { pre = pre.concat(availabilityMsgs(date, l, partySize(S.slots) ? S.slots : null)); if (!seasonFor(date)) pre.push({ text: T(PX.noList, l, { date: fmtDate(date, l) }) }); }
      }
      if (port && S.awaiting === "port") pre.push({ text: T(ASK.portSet, l, { port: PORTS[port][l] }) });
      var miss = missingSlot(S);
      if (miss) {
        S.awaiting = miss; pre.push({ text: T(ASK[miss], l), chips: miss === "port" ? [PORTS.palau[l], PORTS.maddalena[l]] : null });
      } else {
        S.awaiting = "confirm"; pre.push({ type: "summary", card: summaryCard(S, l) }); pre.push({ text: T(ASK.confirmQ, l), chips: [{ it: "Sì, invia", en: "Yes, send", de: "Ja, senden", fr: "Oui, envoyer", es: "Sí, enviar" }[l], { it: "Cambia qualcosa", en: "Change something", de: "Etwas ändern", fr: "Changer quelque chose", es: "Cambiar algo" }[l]] });
      }
      return { msgs: pre, lang: l, topics: ["booking"], state: S };
    }

    if (asksAvail || (date && !intents.length) || (date && asksPrice)) {
      var m2 = [];
      if (date) {
        m2 = m2.concat(availabilityMsgs(date, l, partySize(S.slots) ? S.slots : null));
        if (asksPrice || partySize(S.slots)) m2 = m2.concat(priceMsgs(S, l));
        m2.push({ text: { it: "Vuoi che prepari una richiesta di prenotazione per questa data?", en: "Shall I prepare a booking request for this date?", de: "Soll ich für dieses Datum eine Buchungsanfrage vorbereiten?", fr: "Voulez-vous que je prépare une demande de réservation pour cette date ?", es: "¿Quieres que prepare una solicitud de reserva para esta fecha?" }[l], chips: [{ it: "Sì, prenota", en: "Yes, book", de: "Ja, buchen", fr: "Oui, réserver", es: "Sí, reservar" }[l]] });
        return { msgs: m2, lang: l, topics: ["availability"] };
      }
      return { msgs: [{ text: T(ASK.date, l) }], lang: l, topics: ["availability"], state: (S.awaiting = "date", S.booking = false, S) };
    }
    if (asksPrice) {
      var pm = priceMsgs(S, l);
      var res = { msgs: pm, lang: l, topics: ["price"] };
      return res;
    }
    if (info) {
      var msgs = infos.map(function (k) { return { text: T(KB[k], l) }; });
      if (info === "kids" && (S.slots.date || intents.indexOf("price") >= 0)) { msgs = msgs.concat(priceMsgs(S, l)); }
      if (info === "greet") { msgs[0].chips = CHIPS.start[l]; }
      if (["itinerary", "times", "included", "kids", "where", "food"].indexOf(infos[infos.length - 1]) >= 0) { msgs[msgs.length - 1].chips = [{ it: "Quanto costa?", en: "How much is it?", de: "Was kostet es?", fr: "Combien ça coûte ?", es: "¿Cuánto cuesta?" }[l], { it: "Prenota", en: "Book", de: "Buchen", fr: "Réserver", es: "Reservar" }[l]]; }
      return { msgs: msgs, lang: l, topics: infos };
    }
    if (hadParty && !intents.length) {
      return { msgs: [{ text: { it: "Perfetto, ho segnato " + partyText(S.slots, l) + ". Per quale data?", en: "Got it: " + partyText(S.slots, l) + ". For which date?", de: "Notiert: " + partyText(S.slots, l) + ". Für welches Datum?", fr: "Noté : " + partyText(S.slots, l) + ". Pour quelle date ?", es: "Anotado: " + partyText(S.slots, l) + ". ¿Para qué fecha?" }[l] }], lang: l, topics: ["party"], state: (S.awaiting = "date", S.booking = true, S) };
    }
    return { msgs: [{ text: T(KB.fallback, l), chips: CHIPS.start[l] }], lang: l, topics: ["fallback"], fallback: true };
  }

  G.GIB = { respond: respond, newState: newState, CHIPS: CHIPS, KB: KB, seasonFor: seasonFor, demoSeats: demoSeats, parseDate: parseDate, parseParty: parseParty, parsePort: parsePort, detectLang: detectLang, intentsOf: intentsOf, priceTotal: priceTotal, fmtDate: fmtDate, PHONE1: PHONE1, PHONE2: PHONE2, BOOK_URL: BOOK_URL, PORTS: PORTS, partyText: partyText, eur: eur, LOC: LOC };
  if (typeof module !== "undefined" && module.exports) module.exports = G.GIB;
})(typeof window !== "undefined" ? window : globalThis);
