/* Beauty Clinic – Sistema unificato · DEMO LOCALE di BOLLA STUDIO (non pubblicata).
   VERIFICATO: listino (shop del sito beautyclinicstore.com), 5 sedi (Cagliari, Olbia, Sassari, Oristano, Milano), indirizzi di Cagliari e Olbia.
   GIORNI: Olbia = martedì verificato dalle conferme WhatsApp del centro (altri giorni da indicare). Le altre sedi: giorni da indicare.
   DA CONFERMARE: orari (solo la scheda Google di Cagliari: lun–ven 9–19), durate (non pubblicate, tranne massaggio svedese 60' e massaggio zona 20').
   ESEMPIO: cabine, operatrici, clienti, conversazioni, appuntamenti, lead, regole dei follow-up. */
(function (G) {
  const sedi = [
    { id: "cagliari", giorni: { verificati: [], esempio: [1, 2, 3, 4, 5], etichetta: "giorni da indicare (agenda di prova ESEMPIO: lun–ven)" }, nome: "Cagliari", indirizzo: "Viale Regina Margherita 77, 09124", verificata: true, indirizzoOk: true,
      fonte: "sito ufficiale", cabine: ["Cabina 1", "Cabina 2", "Cabina 3"], operatrici: ["Operatrice A", "Operatrice B", "Operatrice C"] },
    { id: "olbia", giorni: { verificati: [2], esempio: [], etichetta: "martedì verificato dalle loro conferme; altri giorni da indicare" }, nome: "Olbia", indirizzo: "Via Lazio 48, presso Villa Tina", verificata: true, indirizzoOk: true,
      fonte: "conferme appuntamento del centro (martedì)", cabine: ["Cabina 1", "Cabina 2"], operatrici: ["Operatrice D", "Operatrice E"] },
    { id: "sassari", giorni: { verificati: [], esempio: [1, 2, 3, 4, 5], etichetta: "giorni da indicare (agenda di prova ESEMPIO: lun–ven)" }, nome: "Sassari", indirizzo: "Indirizzo non ancora indicato", verificata: true, indirizzoOk: false,
      fonte: "sede confermata da Marcelo il 1/12/2026", cabine: ["Cabina 1", "Cabina 2"], operatrici: ["Operatrice F", "Operatrice G"] },
    { id: "oristano", giorni: { verificati: [], esempio: [1, 2, 3, 4, 5], etichetta: "giorni da indicare (agenda di prova ESEMPIO: lun–ven)" }, nome: "Oristano", indirizzo: "Indirizzo non ancora indicato", verificata: true, indirizzoOk: false,
      fonte: "sede confermata da Marcelo il 1/12/2026", cabine: ["Cabina 1", "Cabina 2"], operatrici: ["Operatrice H", "Operatrice I"] },
    { id: "milano", giorni: { verificati: [], esempio: [1, 2, 3, 4, 5], etichetta: "giorni da indicare (agenda di prova ESEMPIO: lun–ven)" }, nome: "Milano", indirizzo: "Indirizzo non ancora indicato", verificata: true, indirizzoOk: false,
      fonte: "sede confermata da Marcelo il 1/12/2026", cabine: ["Cabina 1", "Cabina 2"], operatrici: ["Operatrice L", "Operatrice M"] }
  ];
  const ORARI = { open: 9, close: 19, label: "fascia 9:00–19:00 usata come ESEMPIO per l'agenda di prova (la scheda Google di Cagliari indica lun–ven 9–19, da confermare; per le altre sedi giorni e orari sono da indicare)" };

  /* LISTINO COMPLETO dal sito (prezzo a seduta/zona). k = parole chiave per il riconoscimento. */
  const L = (cat, items, extra) => items.map(([n, p, k]) => ({ cat, n, p, k: (k || n).toLowerCase(), ...(extra || {}) }));
  const listino = [].concat(
    L("Epilazione laser donna", [["Naso-labiale", 50, "naso labiale baffetti labbro"], ["Zigomi", 50], ["Guance", 50], ["Mento", 50], ["Viso completo", 100, "viso completo viso"],
      ["Collo", 50], ["Mani", 25], ["Ascelle", 70, "ascelle ascella"], ["Braccio", 70, "braccio"], ["Avambraccio", 70], ["Inguine parziale", 60, "inguine parziale bikini"],
      ["Inguine completo", 70, "inguine completo inguine integrale brasiliana inguine"], ["Gambe", 180, "gambe gamba"], ["Cosce", 190, "cosce coscia"], ["Schiena alta", 160], ["Schiena bassa", 160],
      ["Addome", 70, "addome pancia"], ["Total body", 250, "total body corpo intero tutto il corpo"]], { gruppo: "laser", sesso: "donna" }),
    L("Epilazione laser uomo", [["Zigomi", 50], ["Guance", 50], ["Mento", 50], ["Collo", 50], ["Mani", 25], ["Ascelle", 80, "ascelle ascella"], ["Braccio", 70, "braccio"],
      ["Avambraccio", 70], ["Inguine parziale", 60, "inguine parziale inguine"], ["Gambe", 180, "gambe gamba"], ["Cosce", 190, "cosce coscia"], ["Schiena alta", 160],
      ["Schiena bassa", 160], ["Addome", 80, "addome pancia"], ["Total body", 350, "total body corpo intero tutto il corpo"]], { gruppo: "laser", sesso: "uomo" }),
    L("Epilazione classica (cera)", [["Sopracciglia pulizia", 10, "sopracciglia pulizia sopracciglia"], ["Sopracciglia forma", 15], ["Baffi / mento / zigomo", 5, "baffi baffetti mento zigomo"],
      ["Braccia", 10, "braccia"], ["Torace", 20, "torace petto"], ["Addome uomo", 15], ["Addome donna", 11, "addome pancia"], ["Inguine parziale", 9, "inguine parziale bikini"],
      ["Inguine integrale", 12, "inguine integrale inguine completo inguine"], ["Cosce", 11, "cosce coscia"], ["Gambe", 9, "gambe gamba"], ["Glutei", 13], ["Mani", 5], ["Piedi", 5],
      ["Schiena", 25], ["Cera completa donna", 45, "cera completa donna completa"], ["Cera completa uomo", 60, "cera completa uomo"]], { gruppo: "cera" }),
    L("Viso e corpo", [["Giornata viso", 57, "giornata viso"], ["Giornata corpo", 57, "giornata corpo"], ["Maschera viso", 18, "maschera"],
      ["Oxygeneo (TriPollar GENEO)", 180, "oxygeneo geneo ossigenazione tripollar oxy oxigeneo oxigeno"], ["Ripristino NMF", 50, "nmf ripristino"], ["Trattamento Starter (3 trattamenti preparativi sartoriali)", 300, "starter"],
      ["Peeling enzimatico", 70, "peeling enzimatico peeling enzimatici"], ["Peeling chimico", 90, "peeling chimico peeling chimici peeling"], ["Multipeeling", 150, "multipeeling multi peeling"],
      ["Needling", 140, "needling microneedling micro needling"], ["Needling frazionato", 240, "needling frazionato frazionato"], ["Bendaggi", 70, "bendaggi bendaggio"]], { gruppo: "viso" }),
    L("Massaggi", [["Massaggio zona (20 minuti)", 30, "massaggio zona"], ["Massaggio relax", 80, "massaggio relax rilassante relax"], ["Massaggio drenante", 80, "massaggio drenante drenante linfodrenaggio"],
      ["Massaggio svedese (60 minuti)", 60, "massaggio svedese svedese"], ["Pacchetto massaggio svedese 5+1", 300, "pacchetto svedese 5+1 pacchetto"]], { gruppo: "massaggi" }),
    L("Dermopigmentazione", [["Sopracciglia (prima + seconda seduta)", 700, "dermopigmentazione sopracciglia"], ["Occhi", 500, "dermopigmentazione occhi eyeliner"],
      ["Labbra", 500, "dermopigmentazione labbra"], ["Areola", 800, "areola"], ["Seduta annuale", 350, "seduta annuale ritocco annuale"], ["Remover", 300, "remover rimozione"], ["Correttivo", 300, "correttivo"],
      ["Tricopigmentazione (a settore)", 800, "tricopigmentazione capelli cuoio capelluto"]], { gruppo: "dermo" }),
    L("Medicina specialistica (professionisti esterni)", [["Visita endocrinologica", 80, "endocrinologica endocrinologo endocrinologia visita endocrinologica"], ["Visita di medicina estetica", 70, "medicina estetica medico estetico"],
      ["Prima visita nutrizione", 150, "prima visita nutrizione nutrizionista dieta"], ["Controllo nutrizione", 80, "controllo nutrizione"]], { gruppo: "medicina" }),
    L("Card Sartoriali", [["Card 300 € (+10% di credito)", 300, "card 300"], ["Card 500 € (+15% di credito)", 500, "card 500"], ["Card 1000 € (+20% di credito)", 1000, "card 1000"]], { gruppo: "card", noBook: true }),
    L("Shop GENEO (prodotti, non prenotabili)", [["Dispositivo TriPollar GENEO Personal + 2 kit da 4 trattamenti", 269.9, "dispositivo geneo personal"], ["TriPollar GENEO kit personale", 10.9, "kit personale geneo"], ["Kit Geneo", 35, "kit geneo"]], { gruppo: "shop", noBook: true }),
    [{ cat: "Primo passo", n: "Consulenza Avanzata", p: null, k: "consulenza avanzata consulenza videoconsulenza", gruppo: "consulenza" }]
  );
  listino.forEach((x, i) => { x.id = "s" + i; });
  // Durata verificata solo per i massaggi che la indicano; il resto usa un BLOCCO AGENDA DI ESEMPIO.
  listino.forEach(x => {
    if (/20 minuti/.test(x.n)) { x.dur = 20; x.durOk = true; }
    else if (/svedese \(60/.test(x.n)) { x.dur = 60; x.durOk = true; }
    else { x.dur = { laser: 30, cera: 30, viso: 60, massaggi: 60, dermo: 90, medicina: 30, consulenza: 30 }[x.gruppo] || 30; x.durOk = false; }
  });

  /* Regole di riconoscimento extra */
  listino.forEach(x => {
    if (/5\+1/.test(x.n)) x.req = /pacchett|5 ?\+ ?1|cinque/;
    if (x.gruppo === "shop") x.req = /dispositiv|kit|personal|shop|negozio|prodott|acquist|compr/;
    if (x.gruppo === "card") x.req = /card|carta|credito|bonus|sartorial/;
  });
  /* DESCRIZIONI PUBBLICATE sul sito / nei documenti verificati. Dove non c'è, NON si inventa: prezzo + l'estetista spiega in Consulenza Avanzata. */
  const DESC = [
    [/^Giornata viso/, "Il sito la presenta per chi ha la pelle secca, la zona T lucida, prurito vicino al naso, brufoletti o macchie della pelle: è la giornata in cui «tocchi con mano» il Trattamento e la Consulenza sartoriale del centro."],
    [/^Card 300/, "Card Sartoriale con bonus del 10%. Esempio dal sito: con la card da 300 € puoi avere 4 manicure e pedicure e, grazie al bonus, una manicure in omaggio. Il bonus si può spendere anche per altri trattamenti sartoriali o per prodotti skin care."],
    [/^Card 500/, "Card Sartoriale con bonus del 15%: il bonus si può spendere per i trattamenti sartoriali o per prodotti skin care."],
    [/^Card 1000/, "Card Sartoriale con bonus del 20%: il bonus si può spendere per i trattamenti sartoriali o per prodotti skin care."],
    [/^Pacchetto massaggio svedese/, "Dal sito: massaggio singolo da listino 60 €, durata 60 minuti; per il pacchetto è indicato «10% di 300 € da spendere entro tre mesi in azienda»."],
    [/^Massaggio svedese/, "Dura 60 minuti. C'è anche il pacchetto 5+1 a 300 €."],
    [/^Massaggio zona/, "Dura 20 minuti."],
    [/^Trattamento Starter/, "Dal sito: sono 3 trattamenti preparativi sartoriali."],
    [/^Tricopigmentazione/, "Il prezzo pubblicato sul sito è 800 € a settore."]
  ];
  listino.forEach(x => { const d = DESC.find(([re]) => re.test(x.n)); if (d) x.desc = d[1]; });
  const CATS = [...new Set(listino.map(x => x.cat))];

  const canali = {
    whatsapp: { nome: "WhatsApp", short: "WA", col: "#25d366" },
    instagram: { nome: "Instagram", short: "IG", col: "#d62976" },
    facebook: { nome: "Facebook / Messenger", short: "FB", col: "#0866ff" },
    telegram: { nome: "Telegram", short: "TG", col: "#229ed9" },
    tiktok: { nome: "TikTok (da verificare)", short: "TT", col: "#111111" },
    web: { nome: "Chat del sito", short: "WEB", col: "#5fae92" },
    telefono: { nome: "Telefono · assistente vocale", short: "TEL", col: "#7a5cff" },
    landing: { nome: "Lead da landing / Ads", short: "ADS", col: "#f08c00" },
    callcenter: { nome: "Call center", short: "CC", col: "#495057" },
    commento: { nome: "Commenti Instagram / Facebook", short: "COM", col: "#c13584" },
    sms: { nome: "SMS", short: "SMS", col: "#6c757d" },
    staff: { nome: "Staff in sede", short: "STAFF", col: "#2f3432" }
  };

  const NOMI = ["Chiara P.", "Federica L.", "Elena S.", "Sara M.", "Laura D.", "Noemi C.", "Alice V.", "Marta G.", "Valeria B.", "Irene N.", "Giorgia F.", "Silvia R.",
    "Francesca T.", "Paola A.", "Roberta C.", "Davide M.", "Luca S.", "Anna Z.", "Beatrice O.", "Camilla E.", "Ilaria P.", "Serena V.", "Michele D.", "Rita L."];

  G.DEMO = { sedi, ORARI, listino, canali, NOMI, CATS };
})(typeof window !== "undefined" ? window : globalThis);
