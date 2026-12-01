/* "Programma BC" – BOZZA DIMOSTRATIVA della richiesta di Veronica (1/12/2026), migliorata.
   Tutto è ESEMPIO / da costruire: nessun collegamento al cassetto fiscale, nessuna email/SMS/WhatsApp reale,
   scontrini e documenti finti, clienti inventati. Usa la stessa agenda anti-overbooking, la stessa inbox
   e le stesse notifiche (UNA chat WhatsApp + UNA Telegram) del resto della demo. */
(function (G) {
  const E = G.Engine, D = G.DEMO;
  const eur = p => (p % 1 ? p.toFixed(2).replace(".", ",") : p) + " €";
  const MESE = 30 * 86400e3;
  const CLIENTI = ["Federica L.", "Valeria B.", "Irene N.", "Camilla E.", "Serena V.", "Beatrice O.", "Rita L.", "Paola A.", "Noemi C.", "Alice V."];

  function init() {
    if (E.S.bc) return E.S.bc;
    const now = E.now(), L = D.listino, f = re => L.find(x => re.test(x.cat + " " + x.n));
    const bc = E.S.bc = { seq: 1, vendite: [], docs: [], dormienti: [], tasks: [], sub: "gest", proSede: "cagliari" };
    // Contatti dormienti e annuali (ESEMPIO)
    const d = (nome, item, mesi, motivo, sede) => bc.dormienti.push({ id: "d" + bc.seq++, nome: nome + " (esempio)", item: item.id, last: now - mesi * MESE, mesi, motivo, sede, inviati: 0, stato: "da contattare" });
    d("Camilla E.", f(/laser donna Ascelle/), 11, "annuale laser", "cagliari");
    d("Serena V.", f(/laser uomo Schiena alta/), 12, "annuale laser", "olbia");
    d("Beatrice O.", f(/Dermopigmentazione Seduta annuale/), 12, "annuale dermo", "cagliari");
    d("Rita L.", f(/Dermopigmentazione Sopracciglia/), 13, "annuale dermo", "sassari");
    d("Paola A.", f(/Controllo nutrizione/), 11, "controllo con il professionista", "cagliari");
    d("Noemi C.", f(/Visita di medicina estetica/), 12, "controllo con il professionista", "oristano");
    d("Alice V.", f(/Giornata viso/), 7, "dormiente", "milano");
    d("Irene N.", f(/Massaggio drenante/), 9, "dormiente", "cagliari");
    // Memorandum compiti (ESEMPIO)
    const t = (txt, sede, chi, h, stato, rip) => bc.tasks.push({ id: "t" + bc.seq++, txt, sede, chi, due: now + h * 3600e3, stato, rip: rip || 0 });
    t("Richiamare Sara M. (lead Meta Ads laser gambe)", "cagliari", "Call center", -2, "non svolto", 1);
    t("Preparare Cabina 2 per il primo appuntamento", "olbia", "Operatrice D", -1, "non svolto");
    t("Verificare firma contratto di Federica L.", "cagliari", "Amministrazione", 3, "da fare");
    t("Ordinare Kit Geneo per lo shop", "cagliari", "Amministrazione", 26, "da fare");
    t("Rifissare seduta annuale dermo di Beatrice O.", "cagliari", "Booking", -20, "non svolto", 2);
    return bc;
  }

  /* ───── 1. GESTIONALE: vendita pacchetto → scontrino ESEMPIO → riepilogo → (acconto online) prenotazione automatica ───── */
  async function registraVendita(v) {
    const bc = init();
    const righe = v.righe.map(r => ({ ...r, x: E.servOf(r.id) })).filter(r => r.x && r.q > 0);
    const totale = righe.reduce((a, r) => a + r.x.p * r.q, 0);
    const n = String(bc.seq++).padStart(4, "0");
    const vend = { id: "v" + n, ts: E.now(), cliente: v.cliente, email: v.email, tel: v.tel, sede: v.sede, consulente: v.consulente, metodo: v.metodo,
      acconto: v.acconto ? +v.acconto : 0, accontoPagato: false, righe: righe.map(r => ({ id: r.id, q: r.q })), totale, scontrino: "ESEMPIO-" + n, app: [], conv: null };
    bc.vendite.unshift(vend);
    // documenti da firmare
    for (const tipo of ["Contratto del pacchetto (modello ESEMPIO)", "Informativa privacy e consenso al trattamento dati (modello ESEMPIO)"])
      bc.docs.unshift({ id: "doc" + bc.seq++, vend: vend.id, cliente: v.cliente, email: v.email, tipo, stato: "inviato", sentAt: E.now(), openedAt: null, signedAt: null, promemoria: 0 });
    // conversazione WhatsApp della cliente nella stessa inbox
    const c = E.addConv({ id: "bc" + vend.id, canale: "whatsapp", sede: v.sede, cliente: v.cliente, tag: "Acquisto · " + vend.scontrino, stato: "assistente" });
    vend.conv = c.id;
    E.addMsg(c.id, "bot", "📩 " + riepilogo(vend));
    if (vend.acconto) E.addMsg(c.id, "bot", `📩 Per prenotare in automatico il primo appuntamento ti basta versare l'acconto online di ${eur(vend.acconto)}: link di pagamento (ESEMPIO, nessun pagamento reale).`);
    E.notify({ kind: "prenotazione", title: "Vendita registrata (ESEMPIO)", text: `${v.consulente} · ${v.cliente}: ${righe.map(r => r.q + "× " + E.svcName(r.x)).join(", ")} = ${eur(totale)} · ${v.metodo} · ${vend.scontrino}. Riepilogo e documenti inviati alla cliente (simulazione).`, ref: vend.id });
    E.emit({ type: "bc" });
    return vend;
  }
  async function pagaAcconto(id) {
    const bc = init(), vend = bc.vendite.find(x => x.id === id); if (!vend || vend.accontoPagato) return vend;
    vend.accontoPagato = true;
    for (const r of vend.righe) {
      const x = E.servOf(r.id); if (x.noBook) continue;
      let done = false;
      for (const d of E.days(vend.sede)) { const sl = E.availableSlots(vend.sede, d, x.dur); if (!sl.length) continue;
        const res = await E.book({ sede: vend.sede, day: d, start: sl[0], dur: x.dur, servizio: x.id, cliente: vend.cliente, tel: vend.tel, canale: "staff", stato: "confermato" });
        if (res.ok) { vend.app.push({ booking: res.booking.id, n: 1, q: r.q }); done = true; break; } }
      if (!done) vend.app.push({ booking: null, n: 1, q: r.q });
    }
    if (vend.conv) { E.addMsg(vend.conv, "bot", `📩 Acconto di ${eur(vend.acconto)} ricevuto (simulazione). ` + appText(vend)); }
    E.notify({ kind: "prenotazione", title: "Acconto online ricevuto → prenotazione automatica", text: `${vend.cliente}: ${appText(vend)}`, ref: vend.id });
    E.emit({ type: "bc" }); return vend;
  }
  function appText(vend) {
    const parts = [];
    for (const a of vend.app) {
      const b = a.booking && E.S.bookings.find(x => x.id === a.booking);
      if (b) { const se = E.sedeOf(b.sede); parts.push(`${E.svcName(E.servOf(b.servizio))}: 1ª seduta ${E.dayLabel(b.day)} alle ${E.hhmm(b.start)} a ${se.nome}${se.indirizzoOk ? " (" + se.indirizzo + ")" : ""}${a.q > 1 ? `; le altre ${a.q - 1} sedute le fissi con l'estetista (gli intervalli tra le sedute non sono pubblicati)` : ""}`); }
    }
    return parts.length ? "Appuntamenti: " + parts.join(" · ") + "." : "Gli appuntamenti li fissa lo staff con te.";
  }
  function riepilogo(vend) {
    const righe = vend.righe.map(r => { const x = E.servOf(r.id); return `${r.q} × ${E.svcName(x)} (${eur(x.p)}${r.q > 1 ? " cad." : ""})`; }).join("; ");
    const nome = vend.cliente.replace(/\s*\(.*\)/, "").split(" ")[0];
    return `Ciao ${nome}, ecco il riepilogo del tuo acquisto a Beauty Clinic: ${righe}. Totale ${eur(vend.totale)} (prezzi del listino pubblicato), pagato con ${vend.metodo}. In allegato la ricevuta (scontrino ${vend.scontrino}, ESEMPIO non fiscale). ` +
      (vend.app.length ? appText(vend) : vend.righe.some(r => !E.servOf(r.id).noBook) ? (vend.acconto ? "Appuntamenti: si prenotano in automatico appena versi l'acconto online." : "Appuntamenti: li fissa lo staff con te.") : "") +
      ` Ti abbiamo inviato via email contratto e informativa privacy da firmare.`;
  }

  /* ───── 3. RISVEGLIO DORMIENTI + ANNUALI (max 2 messaggi, STOP, 9–20) ───── */
  function msgDormiente(x) {
    const it = E.servOf(x.item), nome = x.nome.replace(/\s*\(.*\)/, "").split(" ")[0], se = E.sedeOf(x.sede);
    if (x.inviati === 0) {
      if (/laser/.test(x.motivo)) return `Ciao ${nome}! È passato circa un anno dalla tua ${E.svcName(it).toLowerCase()} a ${se.nome}. Se vuoi rifissare la seduta annuale ti propongo io gli orari liberi: rispondi pure qui. Per non ricevere più messaggi scrivi STOP.`;
      if (/dermo/.test(x.motivo)) return `Ciao ${nome}! È passato circa un anno dalla tua dermopigmentazione a ${se.nome}. Nel listino c'è la seduta annuale (${eur(E.servOf(D.listino.find(z => /Seduta annuale/.test(z.n)).id).p)}): se vuoi fissarla ti propongo gli orari liberi. Per non ricevere più messaggi scrivi STOP.`;
      if (/professionista/.test(x.motivo)) return `Ciao ${nome}! È passato circa un anno dalla tua ${it.n.toLowerCase()} con il professionista esterno a ${se.nome}. Vuoi che ti cerchiamo un orario per il controllo? Te lo confermiamo con il professionista. Per non ricevere più messaggi scrivi STOP.`;
      return `Ciao ${nome}! Era da un po' che non ci vedevamo a ${se.nome}. Se ti va di tornare per ${E.svcName(it)}, ti propongo io gli orari liberi: rispondi pure qui. Per non ricevere più messaggi scrivi STOP.`;
    }
    return `Ultimo messaggio da parte nostra, promesso 🙂 Se vuoi fissare ${E.svcName(it)} scrivi "orari". Per non ricevere più messaggi scrivi STOP.`;
  }
  function inviaDormiente(id) {
    const bc = init(), x = bc.dormienti.find(z => z.id === id); if (!x) return "";
    if (x.stato === "STOP") return "Ha scritto STOP: non le scriviamo più.";
    if (x.inviati >= 2) { x.stato = "fermo (2 messaggi senza risposta)"; E.emit({ type: "bc" }); return "Già 2 messaggi senza risposta: ci fermiamo, non insistiamo."; }
    const h = new Date(E.now()).getHours(); const quiet = h < 9 || h >= 20;
    const t = msgDormiente(x); x.inviati++; x.stato = x.inviati === 1 ? "1° messaggio inviato" : "2° e ultimo messaggio inviato";
    let c = E.conv("dz" + x.id); if (!c) c = E.addConv({ id: "dz" + x.id, canale: "whatsapp", sede: x.sede, cliente: x.nome, tag: "Risveglio · " + x.motivo });
    E.addMsg(c.id, "bot", "📩 " + t + (quiet ? " [in coda: parte alle 9:00]" : ""));
    E.emit({ type: "bc" }); return t;
  }
  async function rispondeDormiente(id) {
    const bc = init(), x = bc.dormienti.find(z => z.id === id); if (!x) return;
    let c = E.conv("dz" + x.id); if (!c) c = E.addConv({ id: "dz" + x.id, canale: "whatsapp", sede: x.sede, cliente: x.nome, tag: "Risveglio · " + x.motivo });
    const q = "Sì, vorrei prenotare " + E.queryFor(E.servOf(x.item)).toLowerCase() + " a " + E.sedeOf(x.sede).nome;
    E.addMsg(c.id, "in", q);
    const a = LocalAgent.create("whatsapp", { convId: c.id }); const out = await a.reply(q);
    out.forEach(o => E.addMsg(c.id, "bot", typeof o === "string" ? o : "📩 " + o.text));
    x.stato = "riattivata → in Inbox con l'assistente"; c.tag = "Riattivata · " + E.svcName(E.servOf(x.item));
    E.notify({ kind: "lead", title: "Contatto riattivato", text: `${x.nome} ha risposto al messaggio (${x.motivo}): l'assistente le propone gli orari liberi a ${E.sedeOf(x.sede).nome}.`, ref: x.id, actions: ["Apri chat"] });
    E.emit({ type: "bc" });
  }

  /* ───── 5. OPERATORE AI DEL PROFESSIONISTA ───── */
  function urgenze() {
    const now = E.now(), out = [];
    E.S.leads.filter(l => l.stato === "da_chiamare").forEach(l => out.push({ u: true, t: `Lead ${l.nome} non richiamato da ${Math.floor((now - l.ts) / 60e3)} min (regola: entro 5)`, chi: "Call center" }));
    E.S.bookings.filter(b => b.stato === "arrivata").forEach(b => out.push({ u: true, t: `${b.cliente} è in sede a ${E.sedeOf(b.sede).nome}: preparare ${b.cabina}`, chi: b.op }));
    E.S.notifs.filter(n => /Lamentela/.test(n.title) && now - n.ts < 86400e3).forEach(n => out.push({ u: true, t: n.title + ": " + n.text.slice(0, 90), chi: "Responsabile sede" }));
    const today = E.todayId(), nm = E.nowMin();
    E.S.bookings.filter(b => b.day === today && b.stato === "bloccato" && b.start > nm && b.start - nm <= 120).forEach(b => out.push({ u: true, t: `Appuntamento delle ${E.hhmm(b.start)} (${b.cliente}) non ancora confermato`, chi: "Booking" }));
    const bc = init();
    E.S.bookings.filter(b => b.stato === "bloccato" && b.day !== today).slice(0, 4).forEach(b => out.push({ u: false, t: `Da confermare: ${b.cliente}, ${E.dayLabel(b.day)} ${E.hhmm(b.start)} (${E.sedeOf(b.sede).nome})`, chi: "Booking" }));
    bc.docs.filter(d => d.stato !== "firmato").forEach(d => out.push({ u: false, t: `Documento non firmato: ${d.tipo.replace(/ \(.*\)/, "")} di ${d.cliente}`, chi: "Amministrazione" }));
    bc.dormienti.filter(d => /annuale|controllo/.test(d.motivo) && d.inviati === 0).forEach(d => out.push({ u: false, t: `Rifissare ${d.motivo}: ${d.nome} (${d.mesi} mesi)`, chi: "Booking" }));
    return out;
  }
  function tabella(sede, day) {
    const se = E.sedeOf(sede), bk = E.S.bookings.filter(b => b.sede === sede && b.day === day && b.stato !== "cancellato").sort((a, b) => a.start - b.start);
    return se.operatrici.map(op => ({ op, list: bk.filter(b => b.op === op) }));
  }

  /* ───── RENDER ───── */
  const AGENTI = [
    { k: "cc", ic: "📞", n: "Call center e gestione leads", fa: "Riceve i lead da landing e Ads, scrive subito alla persona e mette in coda la richiamata con il timer dei 5 minuti. Se nessuno chiama, avvisa Veronica e può chiamare l'assistente vocale.", dove: "Richiamate 5' · Inbox · avviso WA/TG", demo: "Nuovo lead (esempio)" },
    { k: "amm", ic: "🧾", n: "Amministrazione", fa: "Registra la vendita come l'ha chiusa il consulente (PagoDil, POS o contanti), allega la ricevuta, manda riepilogo, contratto e privacy e controlla le firme.", dove: "Gestionale · Contratti · avviso WA/TG", demo: "Controlla firme mancanti" },
    { k: "book", ic: "🗓️", n: "Booking", fa: "Prenota, sposta e conferma sull'agenda unica: un posto (cabina + operatrice) si dà una volta sola, in tutte e 5 le sedi e da tutti i canali.", dove: "Agenda · Prenotazioni · avviso WA/TG", demo: "Prenota un posto (esempio)" },
    { k: "comm", ic: "💼", n: "Commerciale", fa: "Dopo la Consulenza Avanzata prepara la proposta con i prezzi del listino pubblicato (pacchetti, Card Sartoriali). Non inventa sconti: le promozioni le inserite voi.", dove: "Gestionale · Inbox", demo: "Proposta dopo consulenza" },
    { k: "cab", ic: "💆", n: "Operatrici cabina", fa: "Ognuna riceve la sua tabella di marcia del giorno, gli avvisi di arrivo cliente («sono qui»), spostamenti e annullamenti.", dove: "Operatore professionista · avviso WhatsApp operatrice", demo: "Manda la tabella di marcia" },
    { k: "pi", ic: "🧩", n: "Operatori PI", fa: "Hai scritto «Operatori PI»: non sappiamo ancora a cosa si riferisce e non lo indoviniamo. Lo definiamo insieme e lo colleghiamo alla stessa inbox e agenda.", dove: "da definire", demo: null },
    { k: "meta", ic: "📱", n: "Meta", fa: "Risponde ai messaggi Instagram e Messenger e ai commenti: in pubblico una risposta breve con il prezzo del listino, poi continua in privato e prenota.", dove: "Inbox · Agenda", demo: "Commento Instagram (esempio)" },
    { k: "wa", ic: "💬", n: "Gestione WhatsApp", fa: "Risposte automatiche 24/7 con i prezzi del listino, prenotazione sull'agenda unica, conferma e promemoria; se serve, passa la conversazione a una persona o fa partire una chiamata.", dove: "Inbox · Agenda · Follow-up", demo: "Messaggio WhatsApp (esempio)" }
  ];
  async function agenteDemo(k, h) {
    const sede = "cagliari";
    if (k === "cc") { const l = E.addLead({ nome: "Valeria B. (esempio)", fonte: "Meta Ads · landing laser (esempio)", interesse: "Laser gambe", sede }); return "Lead creato: lo vedi in Richiamate 5' con il timer, e Veronica ha l'avviso nella chat di controllo."; }
    if (k === "amm") { const n = init().docs.filter(d => d.stato !== "firmato").length; E.notify({ kind: "ritardo", title: "Amministrazione · documenti da firmare", text: n ? `${n} documenti non ancora firmati: promemoria gentile pronto (massimo 2).` : "Tutti i documenti sono firmati.", actions: [] }); return n + " documenti non firmati segnalati a Veronica."; }
    if (k === "book") { const sv = D.listino.find(x => /^Oxygeneo/.test(x.n)); for (const d of E.days(sede)) { const sl = E.availableSlots(sede, d, sv.dur); if (sl.length) { const r = await E.book({ sede, day: d, start: sl[0], dur: sv.dur, servizio: sv.id, cliente: "Irene N. (esempio)", canale: "whatsapp" }); if (r.ok) return `Prenotato ${E.dayLabel(d)} ${E.hhmm(sl[0])} a Cagliari (${r.booking.cabina}): è in Agenda e Prenotazioni, avviso a Veronica.`; } } return "Agenda piena."; }
    if (k === "comm") { const c = E.addConv({ id: "cm" + Date.now(), canale: "whatsapp", sede, cliente: "Camilla E. (esempio)", tag: "Commerciale · dopo consulenza" });
      const x = D.listino.find(z => /^Oxygeneo/.test(z.n)), card = D.listino.find(z => /^Card 500/.test(z.n));
      E.addMsg(c.id, "bot", `Ciao Camilla, grazie per la Consulenza Avanzata. Come ti ha detto l'estetista, ecco i prezzi del listino: ${E.svcName(x)} ${eur(x.p)} a seduta. Se preferisci un credito con bonus c'è la ${card.n}. Il numero di sedute lo decide l'estetista con te. Vuoi che ti fissi il primo appuntamento?`); return "Proposta scritta in Inbox, solo con prezzi del listino."; }
    if (k === "cab") { const t = tabella(sede, E.days(sede)[0]); E.notify({ kind: "info", title: "Tabelle di marcia inviate (simulazione)", text: t.map(x => `${x.op}: ${x.list.length} appuntamenti${x.list[0] ? ", primo alle " + E.hhmm(x.list[0].start) : ""}`).join(" · ") }); return "Tabelle di marcia inviate alle operatrici (simulazione)."; }
    if (k === "meta") { const c = E.addConv({ id: "mt" + Date.now(), canale: "commento", sede, cliente: "@serena.v (esempio)", tag: "Commento Instagram" });
      const q = "quanto costa il laser total body?"; E.addMsg(c.id, "in", q); const a = LocalAgent.create("commento"); (await a.reply(q + " donna")).forEach(o => E.addMsg(c.id, "bot", o)); return "Commento gestito: risposta pubblica breve + continua in privato (Inbox)."; }
    if (k === "wa") { const c = E.addConv({ id: "wa" + Date.now(), canale: "whatsapp", sede, cliente: "Rita L. (esempio)", tag: "WhatsApp automatico" });
      const q = "Ciao, quanto costa la giornata viso?"; E.addMsg(c.id, "in", q); const a = LocalAgent.create("whatsapp"); (await a.reply(q)).forEach(o => E.addMsg(c.id, "bot", o)); return "Risposta automatica in Inbox con il prezzo del listino."; }
    return "";
  }

  let cliAgent = null, cliCh = "whatsapp", cliMsgs = [];
  function render(el, h) {
    const bc = init(), esc = h.esc, chB = h.chB;
    const SUB = [["gest", "🧾 Gestionale e pacchetti"], ["contr", "✍️ Contratti e privacy"], ["risv", "🔁 Dormienti e annuali"], ["agenti", "🤖 Agenti per reparto"], ["pro", "🧭 Operatore AI professionista"], ["cli", "💬 Operatore AI cliente"]];
    const head = `<div class="head-row"><div><h2>Programma BC <span class="pill tbc">bozza · da costruire</span></h2><div class="muted">La tua richiesta del 1/12, migliorata e collegata allo stesso sistema: stessa inbox, stessa agenda anti-overbooking, tu da UNA chat WhatsApp e UNA Telegram. Tutto qui è <b>ESEMPIO</b>: nessun cassetto fiscale collegato, nessuna email o messaggio reale, clienti inventati.</div></div></div>
      <div class="chips" id="bcSub">${SUB.map(([k, l]) => `<button data-s="${k}" class="${bc.sub === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
    let body = "";
    const bookable = D.listino.filter(x => x.p != null);
    if (bc.sub === "gest") {
      body = `<div class="note">📌 <b>Hai chiesto:</b> gestionale collegato al cassetto fiscale, pacchetto caricato come l'ha venduto il consulente (PagoDil, POS o contanti) dallo scontrino, riepilogo alla cliente con acquisto, pagamento, ricevuta e appuntamenti; prenotazione automatica solo con acconto online.<br>🛠️ <b>In questa bozza:</b> lo scontrino è un <b>ESEMPIO non fiscale</b> (il collegamento al cassetto fiscale / registratore telematico è da costruire con il vostro fornitore). I prezzi arrivano dal listino pubblicato; il numero di sedute lo sceglie il consulente. L'acconto lo decidete voi. Con l'acconto online pagato, la prima seduta si prenota da sola sull'agenda unica (stessi giorni della sede, nessun overbooking); le altre sedute si fissano con l'estetista perché gli intervalli non sono pubblicati.</div>
      <div class="grid g2" style="margin-top:12px;grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)">
      <form class="card" id="vForm"><h3>Nuova vendita (consulente)</h3>
        <div class="grid g2"><div><label class="tiny">Cliente</label><input name="cliente" value="Federica L. (esempio)"></div><div><label class="tiny">Email</label><input name="email" value="federica.esempio@example.com"></div>
        <div><label class="tiny">Telefono</label><input name="tel" value="+39 3·· ··· ··12 (esempio)"></div><div><label class="tiny">Consulente</label><input name="consulente" value="Consulente A (esempio)"></div>
        <div><label class="tiny">Sede</label><select name="sede">${D.sedi.map(s => `<option value="${s.id}">${s.nome}</option>`).join("")}</select></div>
        <div><label class="tiny">Pagamento</label><select name="metodo"><option>PagoDil</option><option>POS</option><option>contanti</option></select></div></div>
        ${[0, 1].map(i => `<div style="display:flex;gap:6px;margin-top:8px"><select name="r${i}" style="flex:1"><option value="">${i ? "(nessuna seconda voce)" : "Scegli dal listino…"}</option>${D.CATS.map(c => `<optgroup label="${esc(c)}">${bookable.filter(x => x.cat === c).map(x => `<option value="${x.id}" ${i === 0 && /^Oxygeneo/.test(x.n) ? "selected" : ""}>${esc(x.n)} · ${eur(x.p)}</option>`).join("")}</optgroup>`).join("")}</select><input name="q${i}" type="number" min="0" value="${i ? 0 : 3}" style="width:70px" title="quantità decisa dal consulente"></div>`).join("")}
        <label style="display:flex;gap:8px;align-items:center;margin-top:10px" class="small"><input type="checkbox" name="acc" checked style="width:auto"> Acconto online per la prenotazione automatica: <input name="acconto" type="number" min="1" value="" placeholder="importo (lo decidete voi)" style="width:170px"> €</label>
        <div class="tiny muted">Senza acconto online la prenotazione non parte da sola: la fa lo staff (come hai chiesto).</div>
        <button style="margin-top:10px">Registra vendita e invia riepilogo (simulazione)</button><div id="vRes" class="small" style="margin-top:6px"></div></form>
      <div class="grid" style="gap:12px">${bc.vendite.length ? bc.vendite.slice(0, 3).map(v => venditaCard(v, esc)).join("") : `<div class="card muted">Registra una vendita: qui compaiono scontrino ESEMPIO, riepilogo alla cliente e appuntamenti.</div>`}</div></div>`;
    }
    if (bc.sub === "contr") {
      body = `<div class="note">📌 <b>Hai chiesto:</b> invio di contratto e privacy alla mail della cliente e la certezza che venga firmato.<br>🛠️ <b>In questa bozza:</b> i documenti sono <b>modelli ESEMPIO</b> (il vostro testo di contratto e informativa lo fornite voi), l'email non parte davvero, la firma è simulata. Da costruire: invio email reale e firma elettronica con un servizio da scegliere. Miglioria: stato per ogni documento (inviato → aperto → firmato), massimo 2 promemoria gentili, e i non firmati finiscono nelle priorità dell'operatore professionista.</div>
      <div class="twrap" style="margin-top:12px"><table class="t"><tr><th>Cliente</th><th>Documento</th><th>Email</th><th>Stato</th><th>Promemoria</th><th></th></tr>
      ${bc.docs.map(d => `<tr><td>${esc(d.cliente)}</td><td class="small">${esc(d.tipo)}</td><td class="small">${esc(d.email)}</td><td>${d.stato === "firmato" ? `<span class="pill ok">✓ firmato ${h.clock(d.signedAt)}</span>` : d.stato === "aperto" ? `<span class="pill tbc">aperto</span>` : `<span class="pill gray">inviato</span>`}</td><td class="small">${d.promemoria}/2</td>
        <td style="white-space:nowrap"><button class="ghost sm" data-dv="${d.id}">Anteprima email</button> ${d.stato !== "firmato" ? `<button class="ghost sm" data-dp="${d.id}">Promemoria</button> <button class="sm" data-ds="${d.id}">Simula firma</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="6" class="muted">Nessun documento: registra una vendita nel Gestionale.</td></tr>`}</table></div>`;
    }
    if (bc.sub === "risv") {
      body = `<div class="note">📌 <b>Hai chiesto:</b> risvegliare i contatti dormienti, gestire il marketing, rifissare gli annuali per laser, dermo e trattamenti medicali con i dottori.<br>🛠️ <b>Miglioria (regola di Marcelo):</b> senza disturbare: al massimo 2 messaggi se non risponde, solo tra le 9 e le 20, «STOP» li ferma per sempre. Ogni messaggio nomina il trattamento e usa solo il listino pubblicato; le promozioni le inserite voi. Quando risponde, l'assistente riprende in Inbox e prenota sull'agenda unica. Contatti e date sono <b>ESEMPIO</b>.</div>
      <div class="twrap" style="margin-top:12px"><table class="t"><tr><th>Cliente</th><th>Motivo</th><th>Ultimo trattamento</th><th>Sede</th><th>Messaggi</th><th>Stato</th><th></th></tr>
      ${bc.dormienti.map(x => `<tr><td>${esc(x.nome)}</td><td><span class="pill ${/annuale|controllo/.test(x.motivo) ? "tbc" : "gray"}">${esc(x.motivo)}</span></td><td class="small">${esc(E.svcName(E.servOf(x.item)))}<div class="tiny muted">${x.mesi} mesi fa</div></td><td>${E.sedeOf(x.sede).nome}</td><td>${x.inviati}/2</td><td class="small">${esc(x.stato)}</td>
        <td style="white-space:nowrap">${x.stato === "STOP" || /riattivata|fermo/.test(x.stato) || x.inviati >= 2 ? (x.inviati >= 2 && !/riattivata/.test(x.stato) ? '<span class="tiny muted">fermo: niente altri messaggi</span>' : "") : `<button class="sm" data-rs="${x.id}">Invia (simulazione)</button> <button class="ghost sm" data-rr="${x.id}">Risponde</button> <button class="ghost sm" data-rx="${x.id}">STOP</button>`}</td></tr>`).join("")}</table></div>
      <div class="card" style="margin-top:12px"><h3>Anteprima del primo messaggio</h3><div class="grid g2">${bc.dormienti.slice(0, 4).map(x => `<div class="fu-it"><div class="fu-t"><b>${esc(x.nome)}</b> · ${esc(x.motivo)}</div><div class="fu-b">${esc(msgDormiente({ ...x, inviati: 0 }))}</div></div>`).join("")}</div></div>`;
    }
    if (bc.sub === "agenti") {
      body = `<div class="note">📌 <b>Hai chiesto</b> un agente per reparto. 🛠️ <b>Miglioria:</b> non sono 8 sistemi separati: scrivono tutti nella <b>stessa Inbox</b> e nella <b>stessa agenda</b> (quindi niente doppie prenotazioni tra reparti) e ti avvisano nella stessa chat WhatsApp e Telegram. I pulsanti creano esempi nel sistema.</div>
      <div class="flowline" style="margin:12px 0"><span>8 agenti</span><b>→</b><span class="mid">📥 Inbox unica</span><span class="mid new">🗓️ Agenda unica (nuovo software)</span><b>→</b><span>📲 1 WhatsApp + 1 Telegram di Veronica</span></div>
      <div class="grid g4 agents">${AGENTI.map(a => `<div class="card"><div class="ic2">${a.ic}</div><h3 style="margin:4px 0">${esc(a.n)}</h3><p class="small">${esc(a.fa)}</p><div class="tiny muted">Scrive in: ${esc(a.dove)}</div>${a.demo ? `<button class="ghost sm" data-ag="${a.k}" style="margin-top:8px">▶ ${esc(a.demo)}</button>` : `<span class="pill tbc" style="margin-top:8px">ruolo da definire con te</span>`}<div class="tiny" id="agr-${a.k}" style="margin-top:6px;color:#226b4b"></div></div>`).join("")}</div>`;
    }
    if (bc.sub === "pro") {
      const sd = bc.proSede, days = E.days(sd), day = bc.proDay && days.includes(bc.proDay) ? bc.proDay : days[0]; bc.proDay = day;
      const tb = tabella(sd, day), U = urgenze();
      body = `<div class="note">📌 <b>Hai chiesto:</b> monitorare l'operatività, tabelle di marcia per le operatrici, urgenze separate dalle priorità, memorandum dei compiti non svolti e riprogrammati, avvisi agli operatori su orari e annullamenti.<br>🛠️ <b>In questa bozza</b> i dati arrivano dall'agenda e dalle notifiche della demo (ESEMPIO); operatrici e cabine sono esempi.</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0"><select id="proSe">${D.sedi.map(s => `<option value="${s.id}" ${s.id === sd ? "selected" : ""}>${s.nome}</option>`).join("")}</select><select id="proDay">${days.map(d => `<option value="${d}" ${d === day ? "selected" : ""}>${E.dayLabel(d)}${E.dayKind(sd, d) === "esempio" ? " (ESEMPIO)" : " ✓"}</option>`).join("")}</select><button class="sm" id="proSend">📲 Invia tabelle di marcia e avvisi (simulazione)</button></div>
      <div class="grid g2"><div class="card"><h3>🚨 Urgenze (adesso)</h3>${U.filter(x => x.u).map(x => `<div class="rule"><span class="ic">🔴</span><div><b>${esc(x.t)}</b><div class="tiny muted">${esc(x.chi)}</div></div></div>`).join("") || '<div class="muted small">Nessuna urgenza</div>'}
        <h3 style="margin-top:14px">📌 Priorità (oggi)</h3>${U.filter(x => !x.u).map(x => `<div class="rule"><span class="ic">🟡</span><div>${esc(x.t)}<div class="tiny muted">${esc(x.chi)}</div></div></div>`).join("") || '<div class="muted small">Nessuna</div>'}</div>
      <div class="card"><h3>🗒️ Memorandum compiti</h3>${bc.tasks.map(t => `<div class="rule"><span class="ic">${t.stato === "fatto" ? "✅" : t.stato === "non svolto" ? "⏰" : "•"}</span><div style="flex:1"><b>${esc(t.txt)}</b><div class="tiny muted">${esc(t.chi)} · ${E.sedeOf(t.sede).nome} · scadenza ${h.clock(t.due)} ${new Date(t.due).toDateString() === new Date(E.now()).toDateString() ? "oggi" : new Date(t.due).getDate() + "/" + (new Date(t.due).getMonth() + 1)}${t.rip ? ` · riprogrammato ${t.rip} volta/e` : ""}</div></div>${t.stato !== "fatto" ? `<button class="ghost sm" data-tr="${t.id}">Riprogramma a domani</button> <button class="sm" data-tf="${t.id}">Fatto</button>` : ""}</div>`).join("")}</div></div>
      <div class="card" style="margin-top:12px"><h3>📋 Tabelle di marcia · ${E.sedeOf(sd).nome}, ${E.dayLabel(day)}</h3><div class="grid g3">${tb.map(x => `<div class="fu-it"><b>${esc(x.op)} (esempio)</b>${x.list.map(b => `<div class="small">${E.hhmm(b.start)}–${E.hhmm(b.start + b.dur)} · ${esc(b.cliente.replace(" (esempio)", ""))} · ${esc(E.svcName(E.servOf(b.servizio)))} · ${b.cabina}</div>`).join("") || '<div class="small muted">Nessun appuntamento</div>'}</div>`).join("")}</div>
        <h4 style="margin:12px 0 4px">Avvisi agli operatori</h4>${E.S.notifs.filter(n => /cancellato|spostato/i.test(n.title)).slice(-5).map(n => `<div class="small">• ${esc(n.title)}: ${esc(n.text)}</div>`).join("") || '<div class="small muted">Nessun annullamento o spostamento: quando succede, l\'operatrice interessata riceve l\'avviso.</div>'}</div>`;
    }
    if (bc.sub === "cli") {
      if (!cliAgent) cliAgent = LocalAgent.create(cliCh);
      const CH = [["whatsapp", "WhatsApp"], ["instagram", "Instagram DM"], ["facebook", "Messenger"], ["commento", "Commento IG/FB"], ["sms", "SMS"]];
      body = `<div class="note">📌 <b>Hai chiesto:</b> risponde ai messaggi, rimodula gli appuntamenti, risolve lamentele di piccola e media difficoltà, ricorda gli appuntamenti, risponde su Meta, commenti, SMS, indicazioni sulle sedi.<br>🛠️ <b>Miglioria:</b> usa solo il listino pubblicato, non inventa prezzi, durate, indirizzi o giorni (Olbia: martedì verificato; altre sedi: da indicare); prenota e sposta solo sull'agenda unica; le lamentele gravi o con problemi sulla pelle vanno subito a una persona; nessun consiglio medico.</div>
      <div class="chat-layout" style="margin-top:12px"><div class="phone th-${cliCh === "commento" || cliCh === "sms" ? "web" : cliCh}"><div class="p-head"><img src="img/logo.jpg" alt=""><div class="t"><b>Beauty Clinic – Operatore AI cliente</b><span>${esc(D.canali[cliCh].nome)}</span></div></div>
        <div class="p-body" id="cliBody">${cliMsgs.map(m => `<div class="msg ${m.w}">${esc(m.t)}</div>`).join("") || `<div class="msg sys">Scegli un canale e uno scenario, o scrivi.</div>`}</div>
        <form class="p-input" id="cliForm"><input id="cliIn" placeholder="Scrivi come una cliente…" autocomplete="off"><button>➤</button></form></div>
      <div class="card"><h3>Canale</h3><div class="chips" id="cliCh">${CH.map(([k, l]) => `<button data-c="${k}" class="${k === cliCh ? "on" : ""}">${chB(k)} ${l}</button>`).join("")}</div>
        <h3>Scenari</h3><div class="sim" id="cliSc">${["Ho un appuntamento, devo spostarlo", "Ieri ho aspettato 30 minuti e nessuno mi ha avvisata, non va bene", "Mi ricordi quando ho l'appuntamento?", "Come arrivo alla sede di Olbia?", "Dov'è la sede di Milano?", "Quanto costa il laser total body uomo?", "Dopo il trattamento ho un'irritazione", "Che trattamenti fate?"].map(q => `<button class="ghost">${esc(q)}</button>`).join("")}</div>
        <p class="tiny muted">«Ho un appuntamento» crea prima un appuntamento ESEMPIO in agenda per poterlo spostare. Le lamentele arrivano a Veronica nella chat di controllo.</p></div></div>`;
    }
    el.innerHTML = head + body;
    // bind
    el.querySelector("#bcSub").onclick = e => { const b = e.target.closest("button"); if (!b) return; bc.sub = b.dataset.s; E.save(); render(el, h); };
    const vf = el.querySelector("#vForm");
    if (vf) vf.onsubmit = async e => { e.preventDefault(); const f = new FormData(vf); const righe = [0, 1].map(i => ({ id: f.get("r" + i), q: +f.get("q" + i) || 0 })).filter(r => r.id && r.q);
      if (!righe.length) { h.toast("Scegli almeno una voce del listino"); return; }
      const acc = f.get("acc") ? +f.get("acconto") : 0; if (f.get("acc") && !(acc > 0)) { el.querySelector("#vRes").innerHTML = '<span class="pill tbc">Inserisci l\'importo dell\'acconto (lo decidete voi) o togli la spunta</span>'; return; }
      await registraVendita({ cliente: f.get("cliente"), email: f.get("email"), tel: f.get("tel"), consulente: f.get("consulente"), sede: f.get("sede"), metodo: f.get("metodo"), righe, acconto: acc }); h.toast("Vendita registrata (ESEMPIO): riepilogo e documenti inviati (simulazione)"); render(el, h); };
    el.querySelectorAll("[data-pa]").forEach(b => b.onclick = async () => { await pagaAcconto(b.dataset.pa); h.toast("Acconto online ricevuto (simulazione): prima seduta prenotata in agenda"); render(el, h); });
    el.querySelectorAll("[data-dv]").forEach(b => b.onclick = () => { const d = bc.docs.find(x => x.id === b.dataset.dv); if (d.stato === "inviato") { d.stato = "aperto"; d.openedAt = E.now(); }
      h.modal(`<h3>Anteprima email (non inviata)</h3><div class="small muted">A: ${esc(d.email)} · Oggetto: Beauty Clinic – documenti da firmare</div><div class="fu-it" style="margin-top:10px">Ciao ${esc(d.cliente.split(" ")[0])}, grazie per aver scelto Beauty Clinic – Estetica Sartoriale. In allegato trovi <b>${esc(d.tipo)}</b>. Puoi leggerlo e firmarlo da qui: [Firma il documento – link ESEMPIO]. Se hai domande rispondi a questa email.<br><br><span class="tiny muted">Il testo del documento non è incluso: è un modello ESEMPIO, il testo vero lo fornisce Beauty Clinic.</span></div><div style="text-align:right;margin-top:10px"><button data-close>Chiudi</button></div>`); render(el, h); });
    el.querySelectorAll("[data-ds]").forEach(b => b.onclick = () => { const d = bc.docs.find(x => x.id === b.dataset.ds); d.stato = "firmato"; d.signedAt = E.now(); E.notify({ kind: "info", title: "Documento firmato (simulazione)", text: `${d.cliente}: ${d.tipo.replace(/ \(.*\)/, "")} firmato alle ${h.clock(d.signedAt)}.` }); E.emit({ type: "bc" }); render(el, h); });
    el.querySelectorAll("[data-dp]").forEach(b => b.onclick = () => { const d = bc.docs.find(x => x.id === b.dataset.dp); if (d.promemoria >= 2) { h.toast("Già 2 promemoria: ci pensa una persona dello staff, non insistiamo"); return; } d.promemoria++; E.emit({ type: "bc" }); h.toast(`Promemoria ${d.promemoria}/2 inviato (simulazione)`); render(el, h); });
    el.querySelectorAll("[data-rs]").forEach(b => b.onclick = () => { const t = inviaDormiente(b.dataset.rs); h.toast(t.length > 90 ? "Messaggio inviato (simulazione): lo vedi in Inbox" : t); render(el, h); });
    el.querySelectorAll("[data-rr]").forEach(b => b.onclick = async () => { await rispondeDormiente(b.dataset.rr); h.toast("Ha risposto: l'assistente le propone gli orari (Inbox)"); render(el, h); });
    el.querySelectorAll("[data-rx]").forEach(b => b.onclick = () => { const x = bc.dormienti.find(z => z.id === b.dataset.rx); x.stato = "STOP"; E.emit({ type: "bc" }); render(el, h); });
    el.querySelectorAll("[data-ag]").forEach(b => b.onclick = async () => { const r = await agenteDemo(b.dataset.ag, h); const o = el.querySelector("#agr-" + b.dataset.ag); if (o) o.textContent = "✓ " + r; });
    const ps = el.querySelector("#proSe"); if (ps) { ps.onchange = e => { bc.proSede = e.target.value; bc.proDay = null; render(el, h); }; el.querySelector("#proDay").onchange = e => { bc.proDay = e.target.value; render(el, h); };
      el.querySelector("#proSend").onclick = () => { const tb = tabella(bc.proSede, bc.proDay); E.notify({ kind: "info", title: "Tabelle di marcia inviate (simulazione)", text: `${E.sedeOf(bc.proSede).nome}, ${E.dayLabel(bc.proDay)}: ` + tb.map(x => `${x.op} ${x.list.length} app.${x.list[0] ? " dalle " + E.hhmm(x.list[0].start) : ""}`).join(" · ") }); h.toast("Tabelle di marcia e avvisi inviati alle operatrici (simulazione)"); }; }
    el.querySelectorAll("[data-tr]").forEach(b => b.onclick = () => { const t = bc.tasks.find(x => x.id === b.dataset.tr); t.due = Math.max(t.due, E.now()) + 86400e3; t.rip++; t.stato = "riprogrammato"; E.emit({ type: "bc" }); render(el, h); });
    el.querySelectorAll("[data-tf]").forEach(b => b.onclick = () => { const t = bc.tasks.find(x => x.id === b.dataset.tf); t.stato = "fatto"; E.emit({ type: "bc" }); render(el, h); });
    const cf = el.querySelector("#cliForm");
    if (cf) {
      const say = async q => { if (!q.trim()) return;
        if (/^Ho un appuntamento/.test(q) && !cliAgent.st.booking) { const sv = D.listino.find(x => /laser donna/.test(x.cat) && x.n === "Ascelle"); for (const d of E.days("cagliari")) { const sl = E.availableSlots("cagliari", d, sv.dur); if (sl.length) { const r = await E.book({ sede: "cagliari", day: d, start: sl[0], dur: sv.dur, servizio: sv.id, cliente: "Serena V. (esempio)", canale: cliCh, stato: "confermato" }); if (r.ok) { cliAgent.st.booking = r.booking; cliAgent.st.svc = sv; cliMsgs.push({ w: "sys", t: `Appuntamento ESEMPIO: ${E.svcName(sv)}, ${E.dayLabel(d)} ${E.hhmm(sl[0])}, Cagliari` }); } break; } } }
        cliMsgs.push({ w: "in", t: q }); const out = await cliAgent.reply(q); out.forEach(o => cliMsgs.push({ w: typeof o === "string" ? "out" : "auto", t: typeof o === "string" ? o : o.text })); render(el, h); const bb = el.querySelector("#cliBody"); if (bb) bb.scrollTop = bb.scrollHeight; };
      cf.onsubmit = e => { e.preventDefault(); const i = el.querySelector("#cliIn"); const v = i.value; i.value = ""; say(v); };
      el.querySelector("#cliSc").onclick = e => { const b = e.target.closest("button"); if (b) say(b.textContent); };
      el.querySelector("#cliCh").onclick = e => { const b = e.target.closest("button"); if (!b) return; cliCh = b.dataset.c; cliAgent = LocalAgent.create(cliCh); cliMsgs = []; render(el, h); };
      const bb = el.querySelector("#cliBody"); if (bb) bb.scrollTop = bb.scrollHeight;
    }
  }
  function venditaCard(v, esc) {
    const se = E.sedeOf(v.sede);
    return `<div class="card"><div style="display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap"><b>${esc(v.cliente)}</b><span class="small muted">${se.nome} · ${esc(v.consulente)}</span></div>
      <div class="grid g2" style="margin-top:8px"><div class="receipt"><div class="tiny" style="text-align:center"><b>SCONTRINO ESEMPIO · NON FISCALE</b><br>Beauty Clinic – Estetica Sartoriale<br>n. ${v.scontrino} · ${new Date(v.ts).toLocaleDateString("it-IT")}</div>
        ${v.righe.map(r => { const x = E.servOf(r.id); return `<div class="rr"><span>${r.q} × ${esc(x.n)}</span><span>${eur(x.p * r.q)}</span></div>`; }).join("")}<div class="rr tot"><span>TOTALE</span><span>${eur(v.totale)}</span></div><div class="rr"><span>Pagamento</span><span>${esc(v.metodo)}</span></div>
        <div class="tiny muted" style="text-align:center;margin-top:4px">Collegamento al cassetto fiscale: da costruire</div></div>
      <div><div class="small"><b>📲 Riepilogo inviato alla cliente</b> <span class="tiny muted">(WhatsApp + email, simulazione)</span></div><div class="fu-it small" style="margin-top:4px">${esc(riepilogo(v))}<div class="tiny" style="margin-top:4px">📎 ricevuta ${v.scontrino}.pdf (ESEMPIO)</div></div>
        <div style="margin-top:8px">${v.acconto ? (v.accontoPagato ? `<span class="pill ok">✓ acconto online ${eur(v.acconto)} pagato · prenotazione automatica fatta</span>` : `<button class="sm" data-pa="${v.id}">💳 Simula pagamento acconto online (${eur(v.acconto)})</button>`) : `<span class="pill gray">senza acconto online: appuntamenti fissati dallo staff</span>`}</div></div></div></div>`;
  }
  G.BCProg = { render, init, registraVendita, pagaAcconto, inviaDormiente, rispondeDormiente, urgenze, tabella, riepilogo, agenteDemo, AGENTI };
})(typeof window !== "undefined" ? window : globalThis);
