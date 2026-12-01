/* Assistente scritto LOCALE (funziona offline, senza AI esterna). Stesse regole del prompt di Giulia:
   solo dati del listino pubblicato, niente durate/sedute/promo inventate, niente consigli medici.
   Prenota DAVVERO nell'agenda condivisa (Engine.book), quindi non può creare doppie prenotazioni.
   Si usa sia per la chat (WhatsApp ecc.) sia per la voce (canale "telefono"). */
(function (G) {
  const E = G.Engine, D = G.DEMO;
  const eur = p => (p % 1 ? p.toFixed(2).replace(".", ",") : p) + " €";
  const has = (t, re) => re.test(t);
  const norm = E.norm, svcName = E.svcName;

  /* voci del listino senza doppioni (laser donna/uomo allo stesso prezzo = una sola voce) */
  function distinct(ties) {
    const m = new Map();
    for (const x of ties) { const k = x.gruppo === "laser" ? "L|" + x.n + "|" + x.p : x.id; if (!m.has(k)) m.set(k, []); m.get(k).push(x); }
    return [...m.values()];
  }
  const joinIt = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " e " + a[a.length - 1];
  const joinO = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " o " + a[a.length - 1];

  function create(canale, opts = {}) {
    const voice = canale === "telefono";
    const st = { canale, step: null, svc: null, svcText: "", sede: null, day: null, offered: [], pick: null, nome: opts.nome || null, tel: null, booking: null, nudges: 0, optout: false, asked: [] };

    const unit = x => (x.gruppo === "laser" || x.gruppo === "cera") ? " a seduta" : "";
    const priceBase = x => x.p == null ? "" : `${eur(x.p)}${unit(x)}`;
    const itemLines = items => voice
      ? joinIt(items.map(x => x.gruppo === "card" ? `card ${x.p} €, con bonus del ${(x.n.match(/\+(\d+)%/) || [, ""])[1]} per cento` : `${x.n.replace(/\(.*\)/, "").trim().toLowerCase()} ${eur(x.p)}`))
      : items.map(x => x.gruppo === "card" ? `• ${x.n}` : `• ${x.n} – ${x.p == null ? "prezzo da confermare" : eur(x.p)}`).join("\n");

    /* risposta su UN trattamento: conferma la voce, prezzo pubblicato, descrizione SOLO se pubblicata */
    function info(x, out, collapsed) {
      const nm = collapsed && x.gruppo === "laser" ? "Epilazione laser – " + x.n.toLowerCase() : svcName(x);
      if (x.gruppo === "consulenza") {
        out.push("La Consulenza Avanzata è il punto di partenza dei trattamenti personalizzati del centro: è lì che l'estetista ti spiega nel dettaglio cosa fare per la tua pelle. Il prezzo non è pubblicato, te lo conferma lo staff. Si può fare anche in videoconsulenza, inviando una foto con luce naturale e senza filtri.");
      } else if (x.gruppo === "shop") {
        out.push(`${x.n}: ${eur(x.p)}. È un prodotto dello shop del sito, non un trattamento. Lo trovi nello shop online o in sede.`);
      } else if (x.gruppo === "card") {
        out.push(`${x.n}. ${x.desc} Si acquista in sede o nello shop del sito.`);
      } else {
        let a = `${nm}: ${priceBase(x)}${collapsed ? " (stesso prezzo per donna e uomo)" : ""}, prezzo del listino pubblicato sul sito (lo staff te lo conferma).`;
        if (x.desc) a += " " + x.desc;
        else if (x.gruppo === "medicina") a += " È una visita con un professionista esterno al centro.";
        else if (x.gruppo === "laser") a += " Sul sito non sono pubblicati durata, numero di sedute e tipo di laser: te li conferma l'estetista, anche in Consulenza Avanzata.";
        else a += " Il sito non pubblica una descrizione dettagliata: cosa prevede e se è adatto a te te lo spiega l'estetista in Consulenza Avanzata.";
        out.push(a);
      }
      out.push(x.noBook ? "Posso aiutarti con qualcos'altro?" : "Vuoi sapere altro o preferisci prenotare?");
    }
    function durLine(x) {
      if (x && x.durOk) return `Il ${x.n.replace(/ \(.*\)/, "").toLowerCase()} dura ${x.dur} minuti.`;
      return "La durata e il numero di sedute non sono pubblicati: te li conferma l'estetista, anche in Consulenza Avanzata.";
    }
    function sediLine() {
      return "Le sedi sono Cagliari (Viale Regina Margherita 77), Olbia (Via Lazio 48, presso Villa Tina), Sassari, Oristano e Milano. In quale sede preferisci venire?";
    }
    function giorniSede(sede) {
      if (sede.id === "olbia") return "A Olbia, dalle conferme di appuntamento del centro, risulta il martedì; gli altri giorni li deve indicare il centro.";
      if (sede.id === "cagliari") return "Per Cagliari i giorni sono da indicare; la scheda Google del centro riporta lunedì–venerdì 9:00–19:00, da confermare.";
      return `Per ${sede.nome} giorni e orari sono da indicare: te li conferma lo staff.`;
    }
    function catalog(out) {
      st.step = "cat"; st.svcText = "";
      if (voice) out.push("Abbiamo epilazione laser donna e uomo, epilazione classica con la cera, viso e corpo, massaggi, dermopigmentazione, medicina specialistica con professionisti esterni, le Card Sartoriali e, come primo passo, la Consulenza Avanzata. Nello shop del sito ci sono anche dei prodotti, ma non sono trattamenti. Di quale vuoi sapere i prezzi?");
      else out.push("Ecco le categorie del listino:\n" + D.CATS.map(c => "• " + (c === "Primo passo" ? "Primo passo: Consulenza Avanzata" : c)).join("\n") + "\nNello shop del sito ci sono prodotti (come il dispositivo GENEO): non sono trattamenti.\nDi quale categoria vuoi vedere i trattamenti e i prezzi?");
    }
    function listCategory(c, m, out) {
      if (c.key === "laser") {
        if (!m.sesso) { st.step = "svc"; st.svcText = "laser"; out.push("Il listino dell'epilazione laser è diverso per donna e per uomo: è per una donna o per un uomo?"); return; }
        const cats = ["Epilazione laser " + m.sesso]; const items = D.listino.filter(x => cats.includes(x.cat));
        st.step = "svc"; st.svcText = "laser " + m.sesso;
        out.push(`Epilazione laser ${m.sesso} (prezzi a seduta, dal listino pubblicato):${voice ? " " : "\n"}${itemLines(items)}${voice ? "." : ""}`); out.push("Quale zona ti interessa?"); return;
      }
      const items = E.catItems(c); st.step = "svc"; st.svcText = c.key === "cera" ? "cera" : c.key === "dermo" ? "dermopigmentazione" : c.key === "card" ? "card" : "";
      if (c.key === "shop") { out.push("Nello shop del sito ci sono prodotti per viso e corpo, tra cui il dispositivo TriPollar GENEO e i suoi kit: sono prodotti, non trattamenti, e non si prenotano. Se vuoi ti dico i prezzi dei prodotti GENEO oppure ti aiuto con un trattamento."); st.svcText = "shop"; return; }
      const head = { cera: "Epilazione classica con la cera (prezzi a seduta)", viso: "Viso e corpo", massaggi: "Massaggi", dermo: "Dermopigmentazione", medicina: "Medicina specialistica, visite con professionisti esterni", card: "Card Sartoriali (credito con bonus)" }[c.key] || c.label;
      out.push(`${head}:${voice ? " " : "\n"}${itemLines(items)}${voice ? "." : ""}`);
      out.push(c.key === "card" ? "Quale card ti interessa?" : "Quale ti interessa?");
    }
    function offer(out, note) {
      const sede = E.sedeOf(st.sede), x = st.svc, ds = E.days(st.sede);
      let day = st.day && ds.includes(st.day) ? st.day : null;
      let prefix = "";
      if (st.day && !ds.includes(st.day)) prefix = `${sede.nome}: in agenda ho solo ${joinIt(E.giorniNomi(sede.id).map(g => g + (sede.id === "olbia" ? "" : "")))}${sede.id === "olbia" ? " (gli altri giorni li deve indicare il centro)" : ""}. `;
      let slots = day ? E.availableSlots(st.sede, day, x.dur) : [];
      if (day && !slots.length) { prefix = `${E.cap(E.dayLabel(day))} a ${sede.nome} è tutto pieno. `; day = null; }
      if (!day) for (const d of ds) { const s = E.availableSlots(st.sede, d, x.dur); if (s.length) { day = d; slots = s; break; } }
      if (!day) { out.push("In questi giorni l'agenda è piena: ti faccio ricontattare dallo staff per trovare un orario."); return; }
      const pickN = [slots[0], slots[Math.floor(slots.length / 2)], slots[slots.length - 1]].filter((v, i, a) => v != null && a.indexOf(v) === i);
      st.day = day; st.offered = pickN.map(start => ({ day, start })); st.step = "pick";
      if (E.dayKind(st.sede, day) === "esempio") prefix += `Per ${sede.nome} i giorni reali sono ancora da indicare: quello che ti mostro è un'agenda di prova (ESEMPIO). `;
      out.push(`${note || ""}${prefix}A ${sede.nome} ${E.dayLabel(day)} ho libero alle ${pickN.map(E.hhmm).join(", ").replace(/, ([^,]*)$/, " o alle $1")}. Quale preferisci?`);
    }
    function askNext(out) {
      if (!st.svc) { st.step = "svc"; out.push("Per quale trattamento? Per esempio epilazione laser o cera, Oxygeneo, un massaggio, dermopigmentazione o una Consulenza Avanzata."); return; }
      if (st.svc.noBook) { info(st.svc, out); return; }
      if (!st.sede) { st.step = "sede"; out.push(sediLine()); return; }
      if (!st.pick) { offer(out); return; }
      if (st.moving) { st.step = "confirm"; out.push(`Sposto il tuo appuntamento per ${svcName(st.svc)} da ${E.dayLabel(st.moving.day)} alle ${E.hhmm(st.moving.start)} a ${E.dayLabel(st.pick.day)} alle ${E.hhmm(st.pick.start)} (${E.sedeOf(st.sede).nome})${E.dayKind(st.sede, st.pick.day) === "esempio" ? " (orario di agenda di prova ESEMPIO: giorni da indicare)" : ""}. Va bene?`); return; }
      if (!st.nome) { st.step = "nome"; out.push("Perfetto. Mi dici nome e cognome?"); return; }
      if (!st.tel) {
        st.step = "tel";
        out.push(canale === "whatsapp" ? "Per conferma e promemoria uso questo numero WhatsApp, va bene?" : "E un numero di telefono per la conferma su WhatsApp?");
        return;
      }
      st.step = "confirm";
      const s = E.sedeOf(st.sede);
      out.push(`Riepilogo: ${svcName(st.svc)} a ${s.nome}, ${E.dayLabel(st.pick.day)} alle ${E.hhmm(st.pick.start)}, a nome ${st.nome}, telefono ${st.tel}${E.dayKind(st.sede, st.pick.day) === "esempio" ? " (orario di agenda di prova ESEMPIO: giorni da indicare)" : ""}. Va bene così?`);
    }

    /* Capisce il trattamento (o la categoria) nel messaggio. Ritorna: "item" | "ask" | "list" | null */
    function understand(text, out, isDur) {
      const t0 = norm(text);
      if (/micro ?blading/.test(t0)) {
        const x = D.listino.find(z => z.cat === "Dermopigmentazione" && /^Sopracciglia/.test(z.n)); st.svc = x; st.pick = null; st.step = "offerBook"; st.svcText = "";
        out.push(`Nel listino del centro non c'è il microblading: c'è la dermopigmentazione, per esempio delle sopracciglia (prima + seconda seduta) a ${eur(x.p)}. Che tecnica sia più adatta a te te lo spiega l'estetista in Consulenza Avanzata.`);
        out.push("Vuoi sapere altro o preferisci prenotare?"); return "special";
      }
      if (/\bcard\b|\bcarte\b/.test(t0) && !/\b(300|500|1000)\b/.test(t0)) { listCategory(E.CATMAP.find(k => k.key === "card"), {}, out); return "list"; }
      let m = E.matchServizio(text);
      const ctx = st.svcText ? (st.svcText + " " + text).trim() : "";
      if (ctx && !(m.item && distinct(m.ties).length === 1)) { const mc = E.matchServizio(ctx); if (mc.item || !m.item) m = mc.item ? mc : m; }
      if (!m.item) {
        if (isDur) return null;
        const probe = ctx && norm(text).split(" ").length <= 3 ? norm(ctx) : t0;
        const c = E.CATMAP.find(k => k.re.test(probe));
        if (c) { listCategory(c, c.key === "laser" ? E.matchServizio(ctx || text) : m, out); return "list"; }
        if (has(t0, /(che|quali|cosa|quanti|quante)\s+(\w+\s+){0,2}(trattament|servizi|prestazion|fate|fai|offrite|proponete|avete)|\b(listino|catalogo|menu|elenco)\b|tutti i trattament|mi fai vedere|di cosa vi occupate|\bprezzi\b|\btariffe\b|\bprezzo\b$/)) { catalog(out); return "list"; }
        return null;
      }
      const d = distinct(m.ties);
      if (d.length > 1) {
        const groups = new Set(m.ties.map(x => x.gruppo)), full = ctx || text;
        st.svcText = full; st.step = "svc";
        if (groups.has("laser") && groups.has("cera")) { out.push(`Intendi l'epilazione laser o quella classica con la cera? ${/laser/.test(t0) ? "" : ""}`.trim()); return "ask"; }
        const laserKeys = new Map(); m.ties.filter(x => x.gruppo === "laser").forEach(x => { laserKeys.set(x.n, (laserKeys.get(x.n) || new Set()).add(x.p)); });
        const needSex = !m.sesso && [...laserKeys.values()].some(ps => ps.size > 1);
        if (m.ties.every(x => x.gruppo === "laser") && !m.sesso && needSex) { out.push("È per una donna o per un uomo? Nel laser il listino cambia."); return "ask"; }
        const opts2 = d.map(g => g[0]);
        out.push(`Intendi ${joinO(opts2.map(x => `${svcName(x)} (${x.p == null ? "prezzo da confermare" : eur(x.p)})`))}?`);
        return "ask";
      }
      const x = d[0][0]; st.svc = x; st.svcText = ""; st.pick = null; st.offered = []; st.day = st.day && E.days().includes(st.day) ? st.day : st.day;
      st.collapsed = d[0].length > 1;
      return "item";
    }

    async function reply(text) {
      let out = await core(text);
      if (canale === "commento") { const first = out.find(o => typeof o === "string") || ""; out = [(/\n/.test(first) ? "Facciamo epilazione laser e con la cera, trattamenti viso e corpo, massaggi, dermopigmentazione, visite specialistiche e Card Sartoriali." : first.split(/(?<=[.!?])\s/)[0]) + " Ti scrivo in privato per i dettagli e per prenotare 💬"]; }
      if (canale === "sms") out = out.map(o => typeof o === "string" ? o.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu, "").trim() : o);
      return voice ? out.map(o => typeof o === "string" ? o.replace(/(\d+(?:,\d+)?) ?€/g, "$1 euro").replace(/ – /g, ", ") : o) : out;
    }
    async function core(text) {
      const out = [], t = " " + norm(text) + " ";
      if (has(t, /\bstop\b|non scrivermi|cancellami/)) { st.optout = true; out.push("Certo, non ti scriviamo più messaggi automatici. Se ti serve qualcosa, scrivi pure qui quando vuoi."); return out; }
      // Step con risposta libera
      if (st.step === "nome" && !has(t, /\?|quanto|prezzo/)) { st.nome = text.trim().replace(/^(sono|mi chiamo|il mio nome e|il mio nome è)\s+/i, "").replace(/\b\w/g, c => c.toUpperCase()); askNext(out); return out; }
      if (st.step === "tel") {
        const ph = text.replace(/[^\d+]/g, "");
        if (canale === "whatsapp" && has(t, /\b(si|sì|ok|va bene|certo|perfetto|esatto)\b/)) st.tel = "+39 3·· ··· ··47 (numero WhatsApp, esempio)";
        else if (ph.length >= 8) st.tel = text.trim();
        else { out.push("Mi scrivi il numero di telefono, per favore?"); return out; }
        askNext(out); return out;
      }
      if (st.step === "confirm") {
        if (has(t, /\b(si|ok|va bene|confermo|perfetto|esatto|certo|giusto|corretto)\b/)) {
          const p = st.pick, x = st.svc;
          if (st.moving) {
            const mv = await E.move(st.moving.id, p.day, p.start);
            if (mv.ok) {
              const b = mv.booking; st.booking = b; st.moving = null; st.step = "done";
              E.notify({ kind: "info", title: "Avviso operatrice · spostamento", text: `${b.op} (${E.sedeOf(b.sede).nome}): ${b.cliente} · ${svcName(x)} ora è ${E.dayLabel(b.day)} alle ${E.hhmm(b.start)} in ${b.cabina}. Spostato dalla cliente con l'assistente (${D.canali[canale] ? D.canali[canale].nome : canale}).`, ref: b.id });
              out.push(`Fatto: ho spostato il tuo appuntamento per ${svcName(x)} a ${E.dayLabel(b.day)} alle ${E.hhmm(b.start)} a ${E.sedeOf(b.sede).nome}. Il vecchio orario è di nuovo libero e ho avvisato la tua estetista.`);
              out.push({ auto: true, text: b.followups[0].testo });
            } else {
              st.pick = null; st.step = "pick";
              if (mv.alternatives && mv.alternatives.length) { st.offered = mv.alternatives.map(start => ({ day: p.day, start })); out.push(`Mi dispiace, quell'orario è appena stato preso. ${E.cap(E.dayLabel(p.day))} ho ancora libero alle ${mv.alternatives.map(E.hhmm).join(", ").replace(/, ([^,]*)$/, " o alle $1")}: quale preferisci? Il tuo appuntamento attuale resta valido finché non scegli.`); }
              else { st.day = null; offer(out, "Mi dispiace, quell'orario è appena stato preso. "); }
            }
            return out;
          }
          const r = await E.book({ sede: st.sede, day: p.day, start: p.start, dur: x.dur, servizio: x.id, cliente: st.nome, tel: st.tel, canale, convId: opts.convId });
          if (r.ok) {
            st.booking = r.booking; st.step = "done";
            out.push(`Perfetto, ho bloccato il tuo appuntamento per ${svcName(x)}: ${E.dayLabel(p.day)} alle ${E.hhmm(p.start)} a ${E.sedeOf(st.sede).nome}. Nessun altro canale può più prendere questo orario.${E.dayKind(st.sede, p.day) === "esempio" ? " (Agenda di prova ESEMPIO: i giorni reali di questa sede sono da indicare.)" : ""}`);
            out.push({ auto: true, text: r.booking.followups[0].testo });
          } else {
            st.pick = null; st.step = "pick";
            if (r.alternatives.length) { st.offered = r.alternatives.map(start => ({ day: p.day, start })); out.push(`Mi dispiace, quell'orario è appena stato preso da un'altra cliente. ${E.cap(E.dayLabel(p.day))} ho ancora libero alle ${r.alternatives.map(E.hhmm).join(", ").replace(/, ([^,]*)$/, " o alle $1")}: quale preferisci?`); }
            else { st.day = null; offer(out, "Mi dispiace, quell'orario è appena stato preso. "); }
          }
          return out;
        }
        if (has(t, /\bno\b|cambia|sbagliat|non va/)) { st.pick = null; st.step = "pick"; out.push("Nessun problema: cosa vuoi cambiare, il giorno o l'orario?"); return out; }
      }
      // Intenti globali
      if (has(t, /sono qui|sono arrivat|sono fuori|sono davanti|sono in sede/)) {
        if (st.booking) { E.setStato(st.booking.id, "arrivata"); out.push("Benvenuta! Ho avvisato la tua estetista: le ragazze stanno preparando la cabina, qualche minuto e iniziamo."); }
        else out.push("Benvenuta! Avviso subito lo staff in sede che sei arrivata.");
        return out;
      }
      // Lamentele: gravi -> subito a una persona; piccole/medie -> scuse, soluzione concreta (spostare/richiamare), segnalazione allo staff
      if (has(t, /rimbors|avvocat|denunc|ustion|bruciat|irritaz|reazione|arrossat|gonfi|dolore/)) {
        out.push("Mi dispiace molto. È una cosa che deve vedere subito una persona dello staff: ho già avvisato la responsabile della sede, ti contatta a breve. Se hai un problema sulla pelle, non posso darti indicazioni io: ne parli con l'estetista o con il tuo medico.");
        E.notify({ kind: "umano", title: "Lamentela importante · urgente", text: `Da ${D.canali[canale] ? D.canali[canale].nome : canale}: «${text.slice(0, 140)}». Serve una persona subito.`, actions: ["Apri chat"] });
        if (opts.onHandoff) opts.onHandoff("Lamentela importante"); return out;
      }
      if (has(t, /lamentel|reclamo|non va bene|delus|arrabbiat|ho aspettato|aspettare|attesa|in ritardo|nessuno mi (ha )?rispost|non mi avete|scortes|maleducat|non sono contenta|non sono soddisf|disorganizz/)) {
        st.complaint = (st.complaint || 0) + 1;
        out.push("Hai ragione a dircelo e mi dispiace. Ho segnalato subito la cosa allo staff della sede: una persona ti ricontatta oggi stesso per capire meglio.");
        out.push(st.booking ? `Intanto, se vuoi, posso spostarti l'appuntamento di ${E.dayLabel(st.booking.day)} alle ${E.hhmm(st.booking.start)}: scrivimi «sposta».` : "Intanto, se vuoi, posso proporti un nuovo orario o passarti subito una persona: dimmi tu.");
        E.notify({ kind: "umano", title: "Lamentela da gestire (piccola/media)", text: `Da ${D.canali[canale] ? D.canali[canale].nome : canale}: «${text.slice(0, 140)}». L'assistente si è scusata e ha promesso un ricontatto oggi.`, actions: ["Apri chat"] });
        return out;
      }
      if (has(t, /come arrivo|come ci arrivo|indicazion|\bdov e\b|\bdove e\b|\bdove sta\b|dove siete|dove si trova|dove vi trovo|come vi trovo|parcheggi|indirizzo/)) {
        const sd = E.matchSede(text) || (st.sede ? E.sedeOf(st.sede) : null);
        if (!sd) { out.push("Le sedi sono Cagliari (Viale Regina Margherita 77), Olbia (Via Lazio 48, presso Villa Tina), Sassari, Oristano e Milano. Di quale sede ti servono le indicazioni?"); return out; }
        st.sede = sd.id;
        out.push(sd.indirizzoOk ? `La sede di ${sd.nome} è in ${sd.indirizzo}.` : `L'indirizzo della sede di ${sd.nome} non l'ho ancora: te lo manda lo staff insieme alla conferma.`);
        if (has(t, /parcheggi/)) out.push("Sul parcheggio non ho informazioni: te lo dice lo staff.");
        out.push(giorniSede(sd)); return out;
      }
      if (has(t, /ricordami|mi ricordi|promemoria|quando ho l appuntamento|a che ora ho|ho un appuntamento/) && !has(t, /spost|cancell|disdi|annull|rimand/)) {
        const b = st.booking || (opts.nome ? E.S.bookings.find(x => x.cliente.startsWith(opts.nome) && x.stato !== "cancellato") : null);
        if (b) { const se = E.sedeOf(b.sede); out.push(`Il tuo appuntamento per ${svcName(E.servOf(b.servizio))} è ${E.dayLabel(b.day)} alle ${E.hhmm(b.start)} a ${se.nome}${se.indirizzoOk ? ", " + se.indirizzo : ""}. Ti mando anche il promemoria il giorno prima.`); }
        else out.push("Mi dici nome e cognome? Controllo l'agenda e ti scrivo giorno e ora.");
        return out;
      }
      if (has(t, /operatric|una persona|un umano|titolare|parlare con|veronica/)) {
        out.push("Certo, ti passo subito una persona dello staff: ti risponde qui a breve.");
        if (opts.onHandoff) opts.onHandoff("Richiesta di parlare con una persona");
        return out;
      }
      if (has(t, /incinta|gravidanz|allatt|farmac|antibiotic|allergi|pelle sensibil|abbronzat|dermatit|malatti|controindic|ferit|diabet|tumor|cicatric|\bnei\b|\bneo\b/)) {
        out.push("È una domanda importante e non posso valutarla io: ne parli con l'estetista in Consulenza Avanzata, che si può fare anche in videoconsulenza con una foto. Vuoi che ti cerchi un orario?");
        st.step = "offerConsult"; if (opts.onFlag) opts.onFlag("Domanda medica: serve l'estetista"); return out;
      }
      if (has(t, /spost|cancell|disdi|annull|rimand/)) {
        if (st.booking && has(t, /annull|cancell|disdi/) && !has(t, /spost|rimand|cambi/)) {
          const b = st.booking; E.setStato(b.id, "cancellato");
          E.notify({ kind: "info", title: "Avviso operatrice · annullamento", text: `${b.op} (${E.sedeOf(b.sede).nome}): ${b.cliente} ha annullato ${svcName(E.servOf(b.servizio))} di ${E.dayLabel(b.day)} alle ${E.hhmm(b.start)} (${b.cabina}). Slot di nuovo libero.`, ref: b.id });
          st.svc = E.servOf(b.servizio); st.sede = b.sede; st.booking = null; st.pick = null; st.step = "offerBook";
          out.push(`Fatto: ho annullato il tuo appuntamento per ${svcName(st.svc)} di ${E.dayLabel(b.day)} alle ${E.hhmm(b.start)} e ho avvisato la tua estetista. Se vuoi un nuovo orario scrivimi pure, te lo cerco io.`); return out;
        }
        if (st.booking) { /* RIMODULA: l'appuntamento resta suo finché non sceglie il nuovo orario; poi E.move() con lo stesso lock anti-overbooking */
          out.push(`Nessun problema. Il tuo appuntamento per ${svcName(E.servOf(st.booking.servizio))} è ${E.dayLabel(st.booking.day)} alle ${E.hhmm(st.booking.start)}: lo tengo fermo finché non scegli il nuovo orario.`);
          st.moving = st.booking; st.svc = E.servOf(st.booking.servizio); st.sede = st.booking.sede; st.pick = null; st.day = null; offer(out, ""); }
        else out.push("Certo. Mi dici nome, giorno dell'appuntamento e telefono? Lo staff lo sposta e ricevi la conferma.");
        return out;
      }
      if (has(t, /promo|sconto|offert|black friday|regalo|gift/)) {
        out.push("In questo momento non ho promozioni da comunicarti: se ce n'è una attiva te la scrive lo staff. Esistono le Card Sartoriali, un credito con bonus: 300 € (+10%), 500 € (+15%) o 1000 € (+20%).");
        return out;
      }
      const sedeHit0 = E.matchSede(text);
      if (st.step === "orariSede" && sedeHit0) { st.sede = sedeHit0.id; out.push(giorniSede(sedeHit0)); out.push("Vuoi che ti cerchi un orario?"); st.step = "offerBook"; return out; }
      if (has(t, /orari|aperti|apertura|chiudete|sabato|domenica|che giorni|quali giorni|giorni di|\bgiorni\b/) && !has(t, /prenot|appuntament/)) {
        const sd = sedeHit0 || (st.sede ? E.sedeOf(st.sede) : null);
        if (sd) { out.push(giorniSede(sd)); out.push("Vuoi che ti cerchi un orario?"); st.step = "offerBook"; }
        else { out.push("Giorni e orari cambiano da sede a sede e vanno confermati: a Olbia risulta il martedì; per Cagliari la scheda Google riporta lunedì–venerdì 9:00–19:00 (da confermare); per Sassari, Oristano e Milano sono da indicare. Di quale sede ti interessa?"); st.step = "orariSede"; }
        return out;
      }
      const sedeHit = sedeHit0; if (sedeHit) st.sede = sedeHit.id;
      const dayHit = E.parseGiorno(text); if (dayHit) { st.day = dayHit; if (st.step === "pick" || st.pick) st.pick = null; }
      if (st.step === "pick" && !dayHit) {
        const tm = text.match(/(\d{1,2})(?:[:.](\d{2}))?/); let choice = null;
        const ord = { primo: 0, prima: 0, "1": 0, secondo: 1, seconda: 1, "2": 1, terzo: 2, terza: 2, ultimo: st.offered.length - 1, ultima: st.offered.length - 1, "3": 2 };
        for (const k in ord) if (has(t, new RegExp("\\b" + k + "\\b")) && st.offered[ord[k]] && !(tm && +tm[1] > 3)) choice = st.offered[ord[k]];
        if (!choice && tm) { const m = (+tm[1]) * 60 + (+(tm[2] || 0)); choice = st.offered.find(o => o.start === m) || null;
          if (!choice && E.findFree(st.sede, st.day, m, st.svc.dur) && E.availableSlots(st.sede, st.day, st.svc.dur).includes(m)) choice = { day: st.day, start: m };
          if (!choice) { out.push(`Alle ${E.hhmm(m)} non ho posto. Ti posso offrire ${st.offered.map(o => E.hhmm(o.start)).join(", ")}: va bene uno di questi?`); return out; } }
        if (choice) { st.pick = choice; askNext(out); return out; }
      }
      const isPrice = has(t, /quanto|prezz|cost|listino|tariff/);
      const isDur = has(t, /quanto dura|durata|quante sedute|quante sessioni|che laser|tipo di laser|quanti minuti|quanto tempo/);
      const bookWords = has(t, /prenot|appuntament|disponib|posso venire|vorrei venire|avete posto|libero|fissare|un orario|\borari\b/);
      const yes = (st.step === "offerBook" || st.step === "offerConsult") && has(t, /\b(si|sì|ok|va bene|certo|dai|volentieri|prenota|prenotiamo)\b/);
      const wantsBook = bookWords || yes;
      if (st.step === "offerBook" && has(t, /^ ?(no|no grazie|niente|nulla|basta cosi|va bene cosi|per ora no)\b/)) { out.push("Perfetto. Se ti serve altro, o se vuoi prenotare più avanti, scrivimi pure qui."); st.step = null; return out; }
      if (st.step === "offerConsult" && wantsBook && !st.svc) st.svc = D.listino.find(x => x.gruppo === "consulenza");

      const inFlowSede = st.step === "sede" && !sedeHit;
      const u = (st.step === "nome" || st.step === "tel" || st.step === "confirm") ? null : understand(text, out, isDur);
      if (u === "ask" || u === "list" || u === "special") return out;
      if (u === "item") {
        const x = st.svc;
        if (isDur) { out.push(durLine(x) + (x.noBook ? "" : " Vuoi che ti cerchi un orario?")); st.step = x.noBook ? null : "offerBook"; return out; }
        if (x.noBook) { info(x, out, st.collapsed); st.step = null; return out; }
        if (wantsBook || sedeHit || dayHit) { askNext(out); return out; }
        info(x, out, st.collapsed); st.step = "offerBook"; return out;
      }
      if (inFlowSede) { out.push(sediLine()); return out; }
      if (isDur) {
        if (st.svc) { out.push(durLine(st.svc) + " Vuoi che ti cerchi un orario?"); st.step = "offerBook"; return out; }
        out.push(has(t, /laser/) ? "Durata, numero di sedute e tipo di laser non sono pubblicati: te li conferma l'estetista, anche in Consulenza Avanzata. Di quale zona ti interessa il prezzo?" : "La durata dipende dal trattamento e, dove non è pubblicata, te la conferma l'estetista. Di quale trattamento parli?");
        return out;
      }
      if (isPrice && st.svc) { info(st.svc, out, st.collapsed); st.step = st.svc.noBook ? null : "offerBook"; return out; }
      if (isPrice) { catalog(out); return out; }
      if (wantsBook || st.svc || st.sede || st.step) { askNext(out); return out; }
      if (has(t, /\b(dove|indirizzo|sedi|sede)\b/)) { out.push(sediLine()); return out; }
      if (has(t, /grazie|perfetto|ok\b|a presto|ciao ciao/) && st.booking) { out.push("Grazie a te! Ti aspettiamo, a presto 💚"); return out; }
      if (has(t, /\b(ciao|buongiorno|buonasera|salve|hello|hola)\b/)) { out.push("Ciao! Sono Giulia di Beauty Clinic – Estetica Sartoriale. Dimmi pure: vuoi un'informazione su un trattamento o preferisci prenotare?"); return out; }
      out.push("Posso darti prezzi del listino, giorni e sedi, e prenotarti un appuntamento. Dimmi pure il trattamento che ti interessa, oppure chiedimi «che trattamenti fate?».");
      return out;
    }

    /* Messaggi automatici verso la CLIENTE (non lo staff) per il trattamento di cui ha parlato/prenotato */
    function followups() {
      if (st.booking) return st.booking.followups.map(f => ({ k: f.k, titolo: f.titolo, testo: f.testo }));
      return [1, 2].map(n => ({ k: "tiepido" + n, titolo: n === 1 ? "Lead tiepido · dopo 1 giorno" : "Lead tiepido · ultimo messaggio", testo: nudgeText(n) }));
    }
    function nudgeText(n) {
      const svc = st.svc ? svcName(st.svc) : "il trattamento che ti interessava";
      if (n === 1) return `Ciao! Ti scrivo solo per non lasciarti senza risposta su ${svc}: se vuoi ti tengo da parte un orario questa settimana. Rispondi pure quando ti è comodo.`;
      return `Ultimo messaggio da parte mia, promesso 🙂 Se ti va di provare ${svc}, scrivi "orari" e ti propongo i posti liberi. Per non ricevere più messaggi scrivi STOP.`;
    }
    function nudge() {
      if (st.optout || st.booking) return null;
      st.nudges++;
      return st.nudges <= 2 ? nudgeText(st.nudges) : null;
    }
    return { st, reply, nudge, followups };
  }
  G.LocalAgent = { create };
})(typeof window !== "undefined" ? window : globalThis);
