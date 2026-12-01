/* Conversazioni, lead e notifiche di ESEMPIO (clienti inventati). Pattern ispirati al modo di lavorare del centro,
   senza dati personali reali. */
(function (G) {
  G.SEEDCONV = function (E) {
    const now = E.now(), m = x => now - x * 60e3, ds = E.days();
    const add = (c, msgs) => { const x = { msgs: [], stato: "assistente", owner: "Assistente", unread: 0, ...c, ts: m(c.ago) }; x.msgs = msgs.map(([who, text, ago]) => ({ who, text, ts: m(ago) })); E.S.convs.push(x); return x; };
    add({ id: "c1", canale: "landing", sede: "cagliari", cliente: "Sara M. (esempio)", ago: 1, stato: "callback", owner: "Call center", tag: "Lead Meta Ads · richiamare entro 5 min" }, [
      ["sys", "Nuovo lead dalla landing \"Epilazione laser\" (campagna di esempio). Interesse: laser gambe, Cagliari.", 1],
      ["bot", "Ciao Sara! Sono Giulia di Beauty Clinic. Ho ricevuto la tua richiesta per l'epilazione laser alle gambe: tra pochi minuti ti chiama una nostra consulente. Intanto, preferisci mattina o pomeriggio?", 1]]);
    add({ id: "c2", canale: "instagram", sede: "milano", cliente: "@giorgia.f (esempio)", ago: 3, tag: "Prezzo + orario" }, [
      ["in", "Ciao! Quanto costa il laser ascelle? Sono a Milano", 4],
      ["bot", "Ciao! Epilazione laser donna – ascelle: 70 € a seduta, prezzo del listino pubblicato sul sito (lo staff te lo conferma per la sede di Milano). Vuoi che ti cerchi un orario libero?", 4],
      ["in", "Sì, giovedì pomeriggio", 3]]);
    add({ id: "c3", canale: "whatsapp", sede: "cagliari", cliente: "Martina R. (esempio)", ago: 9, stato: "chiusa", tag: "Prenotata · Oxygeneo" }, [
      ["in", "Buongiorno, vorrei prenotare un Oxygeneo", 11],
      ["bot", `Buongiorno! A Cagliari ${E.dayLabel(ds[2])} ho libero alle 10:00, 13:30 o alle 17:00. Quale preferisci?`, 11],
      ["in", "Le 10", 10],
      ["bot", `Perfetto, ho bloccato ${E.dayLabel(ds[2])} alle 10:00 a Cagliari. Ti arriva la conferma con le indicazioni per venire.`, 9]]);
    add({ id: "c4", canale: "telefono", sede: "olbia", cliente: "Elena S. (esempio)", ago: 15, stato: "chiusa", owner: "Assistente vocale", tag: "Chiamata · 2 min 40 s" }, [
      ["sys", "Chiamata in entrata gestita dall'assistente vocale · durata 2 min 40 s", 15],
      ["sys", `Riepilogo automatico: chiede dermopigmentazione sopracciglia (700 € da listino), prenotata Consulenza Avanzata a Olbia ${E.dayLabel(E.days("olbia")[0])} (martedì). Nessuna domanda aperta.`, 15]]);
    add({ id: "c5", canale: "facebook", sede: "sassari", cliente: "Francesca T. (esempio)", ago: 22, stato: "umano", owner: "Staff Sassari", tag: "Presa in carico da una persona" }, [
      ["in", "Ho la pelle molto sensibile, posso fare il peeling chimico?", 24],
      ["bot", "È una domanda importante e non posso valutarla io: ne parli con l'estetista in Consulenza Avanzata. Ti passo subito una persona dello staff.", 24],
      ["sys", "Staff Sassari ha preso in carico la conversazione: l'assistente è in pausa.", 23],
      ["staff", "Ciao Francesca, sono dello staff di Sassari. Ti propongo prima una Consulenza Avanzata: quando ti farebbe comodo?", 22]]);
    add({ id: "c6", canale: "telegram", sede: "oristano", cliente: "Noemi C. (esempio)", ago: 31, tag: "Spostamento" }, [
      ["in", "Devo spostare il mio appuntamento di domani, posso venire più tardi?", 32],
      ["bot", "Nessun problema: ti propongo gli orari liberi dopo quello attuale. Va bene alle 16:00 o alle 17:30?", 31]]);
    add({ id: "c7", canale: "web", sede: "olbia", cliente: "Visitatore sito (esempio)", ago: 47, tag: "Orari" }, [
      ["in", "Siete aperti il sabato a Olbia?", 47],
      ["bot", "A Olbia, dalle conferme di appuntamento del centro, risulta il martedì; gli altri giorni li deve indicare il centro. Vuoi che ti cerchi un orario?", 47]]);
    add({ id: "c8", canale: "tiktok", sede: "cagliari", cliente: "@laura.d (esempio)", ago: 58, tag: "Da verificare: TikTok" }, [
      ["in", "ho visto il video del total body, quanto costa??", 58],
      ["bot", "Ciao! Epilazione laser donna – total body: 250 € a seduta da listino (lo staff te lo conferma). Vuoi che ti tenga da parte un orario?", 58]]);
    add({ id: "c9", canale: "whatsapp", sede: "cagliari", cliente: "Ilaria P. (esempio)", ago: 1440, tag: "Lead tiepido · 1° follow-up" }, [
      ["in", "Quanto costa la Giornata viso?", 2900],
      ["bot", "Giornata viso: 57 € da listino (lo staff te lo conferma). Vuoi che ti cerchi un orario libero?", 2900],
      ["bot", "Ciao! Ti scrivo solo per non lasciarti senza risposta sulla Giornata viso: se vuoi ti tengo da parte un orario questa settimana. Rispondi pure quando ti è comodo.", 1440]]);
    add({ id: "c10", canale: "callcenter", sede: "oristano", cliente: "Alice V. (esempio)", ago: 64, stato: "chiusa", owner: "Call center", tag: "Richiamata in 3 min" }, [
      ["sys", "Lead da Google Ads (esempio) → richiamata dal call center dopo 3 min", 64],
      ["staff", "Ciao Alice, ti confermo la Consulenza Avanzata a Oristano. A presto!", 60]]);
    E.S.convs.sort((a, b) => b.ts - a.ts);
    E.S.leads.push(
      { id: "l1", ts: m(1), nome: "Sara M. (esempio)", fonte: "Meta Ads · landing laser", interesse: "Laser gambe", sede: "cagliari", stato: "da_chiamare", conv: "c1" },
      { id: "l2", ts: m(3.6), nome: "Paola A. (esempio)", fonte: "Google Ads · landing viso", interesse: "Oxygeneo", sede: "sassari", stato: "da_chiamare" },
      { id: "l3", ts: m(7), nome: "Roberta C. (esempio)", fonte: "Instagram · modulo lead", interesse: "Dermopigmentazione", sede: "milano", stato: "da_chiamare" },
      { id: "l4", ts: m(64), nome: "Alice V. (esempio)", fonte: "Google Ads · landing consulenza", interesse: "Consulenza Avanzata", sede: "oristano", stato: "chiamato", calledAt: m(61), by: "Call center", conv: "c10" },
      { id: "l5", ts: m(130), nome: "Beatrice O. (esempio)", fonte: "TikTok · modulo (da verificare)", interesse: "Laser total body", sede: "olbia", stato: "chiamato", calledAt: m(128), by: "Assistente vocale" });
    const n = (ago, kind, title, text, actions) => E.S.notifs.push({ id: "n" + ago + kind, ts: m(ago), kind, title, text, actions });
    n(130, "lead", "Nuovo lead · richiamare entro 5 min", "Beatrice O. da TikTok (laser total body, Olbia). Richiamata dall'assistente vocale dopo 2 min.");
    n(64, "lead", "Nuovo lead · richiamare entro 5 min", "Alice V. da Google Ads (Consulenza Avanzata, Oristano). Il call center l'ha richiamata dopo 3 min.");
    n(22, "umano", "Serve una persona", "Francesca T. (Facebook, Sassari) chiede del peeling con pelle sensibile: presa in carico da Staff Sassari.", ["Apri chat"]);
    n(9, "prenotazione", "Nuova prenotazione", `Martina R. · Oxygeneo (TriPollar GENEO) · Cagliari, ${E.dayLabel(ds[2])} alle 10:00. Canale: WhatsApp.`, ["Conferma", "Sposta"]);
    n(7, "ritardo", "Lead non richiamato da 7 minuti", "Roberta C. (Instagram, dermopigmentazione, Milano): nessuno l'ha ancora chiamata.", ["Chiamo io", "Fai chiamare l'assistente"]);
    n(1, "lead", "Nuovo lead · richiamare entro 5 min", "Sara M. da Meta Ads (laser gambe, Cagliari). L'assistente le ha già scritto su WhatsApp.", ["Chiamo io", "Fai chiamare l'assistente"]);
    E.S.notifs.sort((a, b) => a.ts - b.ts);
    // un appuntamento di oggi in corso di arrivo, per mostrare "cliente arrivata"
    E.S.stats.risposte = [4, 6, 3, 8, 5, 2, 7, 4, 3, 6];
  };
})(typeof window !== "undefined" ? window : globalThis);
