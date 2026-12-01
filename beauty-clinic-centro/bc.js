/* "Programma BC" – DEMO COMPLETA della richiesta di Veronica (1/12/2026), punto per punto.
   È una DEMO: tutto gira nel browser con dati ESEMPIO. Nessun collegamento reale a cassetto fiscale / registratore telematico,
   email, firma elettronica, pagamenti, Meta, SMS o WhatsApp Business. Scontrini e ricevute: ESEMPIO NON FISCALE.
   Contratto e privacy: modelli ESEMPIO (il testo vero è di Beauty Clinic). Clienti inventati.
   Tutto usa la stessa agenda anti-overbooking (Engine.book/move con lock), la stessa Inbox e le stesse notifiche (UNA chat WhatsApp + UNA Telegram). */
(function (G) {
  const E = G.Engine, D = G.DEMO;
  const eur = p => (p % 1 ? p.toFixed(2).replace(".", ",") : p) + " €";
  const MESE = 30 * 86400e3;
  const AZIENDA = { rs: "Beauty Clinic Estetica Sartoriale SCS", piva: "04006370920" };
  const first = n => String(n || "").replace(/\s*\(.*\)/, "").split(" ")[0];
  const quiet = () => { const h = new Date(E.now()).getHours(); return h < 9 || h >= 20; };
  const isMed = x => x && x.gruppo === "medicina";
  const MOTIVI = ["dormiente", "annuale laser", "annuale dermo", "medicale con i dottori"];
  /* Sedute contenute in una voce: solo se il NOME pubblicato lo dice (5+1, prima + seconda seduta, 3 trattamenti). Altrimenti 1 per unità. */
  const seduteOf = x => /5\+1/.test(x.n) ? 6 : /prima \+ seconda/.test(x.n) ? 2 : /3 trattamenti/.test(x.n) ? 3 : 1;
  const dayTxt = (sede, day) => E.dayLabel(day) + (E.dayKind(sede, day) === "esempio" ? " (agenda di prova ESEMPIO)" : "");
  const dove = se => se.indirizzoOk ? ` (${se.indirizzo})` : " (indirizzo: te lo conferma lo staff)";

  function init() {
    if (E.S.bc) return E.S.bc;
    const now = E.now(), L = D.listino, f = re => L.find(x => re.test(x.cat + " " + x.n));
    const bc = E.S.bc = { seq: 1, prog: 0, scontrini: [], vendite: [], docs: [], emails: [], dormienti: [], tasks: [], campagne: [], sub: "gest", agente: "cc", dormF: "tutti", proSede: "cagliari", piNote: "", promo: {} };
    const d = (nome, item, mesi, motivo, sede) => bc.dormienti.push({ id: "d" + bc.seq++, nome: nome + " (esempio)", item: item.id, last: now - mesi * MESE, mesi, motivo, sede, inviati: 0, stato: "da contattare", offerte: [] });
    d("Camilla E.", f(/laser donna Ascelle/), 11, "annuale laser", "cagliari");
    d("Serena V.", f(/laser uomo Schiena alta/), 12, "annuale laser", "olbia");
    d("Giorgia F.", f(/laser donna Gambe/), 12, "annuale laser", "sassari");
    d("Beatrice O.", f(/Dermopigmentazione Seduta annuale/), 12, "annuale dermo", "cagliari");
    d("Rita L.", f(/Dermopigmentazione Sopracciglia/), 13, "annuale dermo", "olbia");
    d("Paola A.", f(/Controllo nutrizione/), 11, "medicale con i dottori", "cagliari");
    d("Noemi C.", f(/Visita di medicina estetica/), 12, "medicale con i dottori", "oristano");
    d("Marta G.", f(/Visita endocrinologica/), 12, "medicale con i dottori", "cagliari");
    d("Alice V.", f(/Giornata viso/), 7, "dormiente", "milano");
    d("Irene N.", f(/Massaggio drenante/), 9, "dormiente", "cagliari");
    d("Silvia R.", f(/^Viso e corpo Oxygeneo/), 8, "dormiente", "olbia");
    const t = (txt, sede, chi, h, stato, rip) => bc.tasks.push({ id: "t" + bc.seq++, txt, sede, chi, due: now + h * 3600e3, stato, rip: rip || 0 });
    t("Richiamare Sara M. (lead Meta Ads laser gambe)", "cagliari", "Call center", -2, "non svolto", 1);
    t("Preparare Cabina 2 per il primo appuntamento", "olbia", "Operatrice D", -1, "non svolto");
    t("Verificare firma contratto di Federica L.", "cagliari", "Amministrazione", 3, "da fare");
    t("Ordinare Kit Geneo per lo shop", "cagliari", "Amministrazione", 26, "da fare");
    t("Rifissare seduta annuale dermo di Beatrice O.", "cagliari", "Booking", -20, "non svolto", 2);
    return bc;
  }

  /* ───── PDF minimo (testo) generato nel browser: ricevuta e modelli documento, sempre con filigrana ESEMPIO ───── */
  function pdfEnc(s) {
    const map = { "€": 128, "–": 150, "—": 151, "’": 146, "‘": 145, "“": 147, "”": 148, "•": 149, "…": 133 };
    let o = ""; for (const ch of String(s)) { const c = ch.codePointAt(0); const b = map[ch] != null ? map[ch] : c < 256 ? c : 63; const k = String.fromCharCode(b); o += k === "(" || k === ")" || k === "\\" ? "\\" + k : k; }
    return o;
  }
  function pdfBytes(lines, mark) {
    let st = `q 0.88 g BT /F2 58 Tf 0.7071 0.7071 -0.7071 0.7071 120 190 Tm (${pdfEnc(mark || "ESEMPIO NON FISCALE")}) Tj ET Q\n`;
    for (const l of lines) st += `BT /${l.b ? "F2" : "F1"} ${l.s || 11} Tf ${l.x || 56} ${l.y} Td (${pdfEnc(l.t)}) Tj ET\n`;
    const objs = ["<< /Type /Catalog /Pages 2 0 R >>", "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
      "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>",
      "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>", "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>",
      `<< /Length ${st.length} >>\nstream\n${st}endstream`];
    let out = "%PDF-1.4\n", offs = [];
    objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
    const xr = out.length; out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, "0") + " 00000 n \n").join("") + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xr}\n%%EOF\n`;
    const u = new Uint8Array(out.length); for (let i = 0; i < out.length; i++) u[i] = out.charCodeAt(i) & 255; return u;
  }
  function ricevutaPdf(scOrVend) {
    const bc = init(), sc = scOrVend.righe && scOrVend.numero ? scOrVend : bc.scontrini.find(s => s.id === scOrVend.sc);
    const se = E.sedeOf(sc.sede), dt = new Date(sc.ts); let y = 790; const L = [];
    const add = (t, o = {}) => { L.push({ t, y, ...o }); y -= o.gap || 17; };
    add("ESEMPIO NON FISCALE – documento generato dalla demo, non valido ai fini fiscali", { b: true, s: 10, gap: 26 });
    add(AZIENDA.rs, { b: true, s: 15, gap: 19 }); add("P.IVA " + AZIENDA.piva); add("Sede di " + se.nome + (se.indirizzoOk ? " – " + se.indirizzo : " – indirizzo da indicare"), { gap: 26 });
    add("RICEVUTA / SCONTRINO " + sc.numero, { b: true, s: 13, gap: 19 });
    add("Data " + dt.toLocaleDateString("it-IT") + " ore " + String(dt.getHours()).padStart(2, "0") + ":" + String(dt.getMinutes()).padStart(2, "0") + " · consulente: " + sc.consulente, { gap: 24 });
    for (const r of sc.righe) { const x = E.servOf(r.id); add(`${r.q} x ${E.svcName(x)}`); L.push({ t: eur(x.p * r.q), y: y + 17, x: 470 }); }
    y -= 8; add("TOTALE " + eur(sc.totale), { b: true, s: 13, gap: 19 }); add("Pagamento: " + sc.metodo, { gap: 18 });
    if (sc.cliente) add("Cliente: " + sc.cliente, { gap: 26 });
    add("Prezzi dal listino pubblicato su beautyclinicstore.com.", { s: 9 });
    add("Cassetto fiscale / registratore telematico: NON collegato in questa demo. Nessun dato inviato all'Agenzia delle Entrate.", { s: 9 });
    return pdfBytes(L);
  }
  function documentoPdf(doc) {
    let y = 790; const L = []; const add = (t, o = {}) => { L.push({ t, y, ...o }); y -= o.gap || 17; };
    add("MODELLO ESEMPIO – non è il documento vero", { b: true, s: 12, gap: 26 }); add(AZIENDA.rs + " · P.IVA " + AZIENDA.piva, { b: true, gap: 24 });
    add(doc.tipo, { b: true, s: 14, gap: 26 }); add("Cliente: " + doc.cliente + " · email: " + doc.email, { gap: 26 });
    add("Qui andrà il testo vero del documento, fornito da Beauty Clinic."); add("In questa demo non scriviamo nessuna clausola: nessun testo legale inventato.", { gap: 30 });
    add(doc.stato === "firmato" ? `Firmato (simulazione) da ${doc.firmatoDa} il ${new Date(doc.signedAt).toLocaleString("it-IT")}` : "Firma: ____________________ (in attesa)");
    return pdfBytes(L, "MODELLO ESEMPIO");
  }

  /* ───── 1. GESTIONALE ───── */
  function email(o) { const bc = init(); const m = { id: "m" + bc.seq++, ts: E.now(), ...o }; bc.emails.unshift(m); return m; }
  /* Lo scontrino "arriva" dal registratore telematico. Qui è SIMULATO: ESEMPIO NON FISCALE. */
  function simulaScontrino(o) {
    const bc = init();
    const righe = (o.righe || []).map(r => ({ id: r.id, q: +r.q || 0 })).filter(r => E.servOf(r.id) && E.servOf(r.id).p != null && r.q > 0);
    if (!righe.length) return null;
    bc.prog++; const n = String(bc.prog).padStart(4, "0");
    const sc = { id: "sc" + n, numero: "ESEMPIO-" + n, ts: E.now(), sede: o.sede || "cagliari", consulente: o.consulente || "Consulente A (esempio)", metodo: o.metodo || "POS", cliente: o.cliente || "",
      righe: righe.map(r => ({ id: r.id, q: r.q, p: E.servOf(r.id).p })), totale: righe.reduce((a, r) => a + E.servOf(r.id).p * r.q, 0), vend: null, fiscale: false };
    bc.scontrini.unshift(sc);
    E.notify({ kind: "info", title: "Scontrino in arrivo (simulazione)", text: `${E.sedeOf(sc.sede).nome} · ${sc.consulente}: ${sc.numero}, ${eur(sc.totale)} con ${sc.metodo}. ESEMPIO non fiscale: il cassetto fiscale non è collegato.`, ref: sc.id });
    E.emit({ type: "bc" }); return sc;
  }
  /* Carica il pacchetto dallo scontrino: crea la vendita (cliente, email, acconto, sedute scelte dal consulente), manda riepilogo + ricevuta + documenti */
  function caricaDaScontrino(scId, v) {
    const bc = init(), sc = bc.scontrini.find(s => s.id === scId); if (!sc) return null; if (sc.vend) return bc.vendite.find(x => x.id === sc.vend);
    const acc = v.acconto ? Math.max(0, +v.acconto) : 0;
    const holds = acc ? (v.sedute || []).filter(h => h && h.day && h.start != null && E.days(sc.sede).includes(h.day) && sc.righe.some(r => r.id === h.servizio && !E.servOf(r.id).noBook)) : [];
    const vend = { id: "v" + sc.id.slice(2), sc: sc.id, scontrino: sc.numero, ts: E.now(), cliente: v.cliente || "Cliente (esempio)", email: v.email || "", tel: v.tel || "", sede: sc.sede, consulente: sc.consulente, metodo: sc.metodo,
      acconto: acc, accontoPagato: false, righe: sc.righe.map(r => ({ id: r.id, q: r.q })), totale: sc.totale, holds: holds.map((h, i) => ({ servizio: h.servizio, n: h.n || i + 1, day: h.day, start: +h.start })), app: [], daFissare: [], conv: null };
    sc.vend = vend.id; sc.cliente = vend.cliente; bc.vendite.unshift(vend);
    for (const tipo of ["Contratto del pacchetto (modello ESEMPIO)", "Informativa privacy e consenso al trattamento dati (modello ESEMPIO)"])
      bc.docs.unshift({ id: "doc" + bc.seq++, vend: vend.id, cliente: vend.cliente, email: vend.email, tipo, stato: "inviato", sentAt: E.now(), openedAt: null, signedAt: null, firmatoDa: null, promemoria: 0, promAt: [], escalated: false });
    const c = E.addConv({ id: "bc" + vend.id, canale: "whatsapp", sede: vend.sede, cliente: vend.cliente, tag: "Acquisto · " + vend.scontrino, stato: "assistente" }); vend.conv = c.id;
    E.addMsg(c.id, "bot", "📩 " + riepilogo(vend) + "\n📎 ricevuta-" + vend.scontrino + ".pdf (ESEMPIO NON FISCALE)");
    if (acc) E.addMsg(c.id, "bot", `📩 Per prenotare in automatico ${vend.holds.length ? "gli appuntamenti scelti con la consulente" : "il primo appuntamento"} ti basta versare l'acconto online di ${eur(acc)}: link di pagamento (ESEMPIO, nessun pagamento reale).`);
    email({ vend: vend.id, to: vend.email, kind: "riepilogo", subject: `Beauty Clinic – riepilogo del tuo acquisto (${vend.scontrino})`, body: riepilogo(vend), att: [{ name: `ricevuta-${vend.scontrino}.pdf`, kind: "ricevuta", ref: sc.id }] });
    email({ vend: vend.id, to: vend.email, kind: "documenti", subject: "Beauty Clinic – contratto e informativa privacy da firmare",
      body: `Ciao ${first(vend.cliente)}, grazie per aver scelto Beauty Clinic – Estetica Sartoriale. In allegato trovi il contratto del pacchetto e l'informativa privacy. Puoi leggerli e firmarli da questo link: [Apri e firma – link ESEMPIO]. Se hai domande rispondi a questa email.`,
      att: bc.docs.filter(d => d.vend === vend.id).map(d => ({ name: (/Contratto/.test(d.tipo) ? "contratto" : "privacy") + "-modello-ESEMPIO.pdf", kind: "doc", ref: d.id })) });
    E.notify({ kind: "prenotazione", title: "Vendita caricata dallo scontrino (ESEMPIO)", text: `${vend.consulente} · ${vend.cliente}: ${vend.righe.map(r => r.q + "× " + E.svcName(E.servOf(r.id))).join(", ")} = ${eur(vend.totale)} · ${vend.metodo} · ${vend.scontrino}. Riepilogo, ricevuta, contratto e privacy inviati (simulazione).`, ref: vend.id });
    E.emit({ type: "bc" }); return vend;
  }
  /* Percorso manuale: il consulente compila a mano → stesso scontrino ESEMPIO + stessa vendita */
  async function registraVendita(v) {
    const sc = simulaScontrino({ sede: v.sede, consulente: v.consulente, metodo: v.metodo, righe: v.righe, cliente: v.cliente }); if (!sc) return null;
    return caricaDaScontrino(sc.id, v);
  }
  /* Acconto online pagato (simulazione) → prenotazione automatica sull'agenda unica, con lo stesso lock. Prima vince, nessun doppione. */
  async function pagaAcconto(id) {
    const bc = init(), vend = bc.vendite.find(x => x.id === id);
    if (!vend || !vend.acconto || vend.accontoPagato || vend._paying) return vend;
    vend._paying = true;
    try {
      for (const r of vend.righe) {
        const x = E.servOf(r.id); if (x.noBook) continue;
        const tot = r.q * seduteOf(x), hs = vend.holds.filter(h => h.servizio === r.id).sort((a, b) => a.n - b.n);
        if (hs.length) for (const h of hs) {
          const res = await E.book({ sede: vend.sede, day: h.day, start: h.start, dur: x.dur, servizio: x.id, cliente: vend.cliente, tel: vend.tel, canale: "staff", stato: isMed(x) ? "bloccato" : "confermato", nota: isMed(x) ? "orario da confermare con il professionista" : "", vend: vend.id });
          vend.app.push(res.ok ? { servizio: x.id, n: h.n, booking: res.booking.id } : { servizio: x.id, n: h.n, booking: null, day: h.day, start: h.start, alt: res.alternatives || [] });
        } else {
          let done = null;
          for (const d of E.days(vend.sede)) { const sl = E.availableSlots(vend.sede, d, x.dur); if (!sl.length) continue;
            const res = await E.book({ sede: vend.sede, day: d, start: sl[0], dur: x.dur, servizio: x.id, cliente: vend.cliente, tel: vend.tel, canale: "staff", stato: isMed(x) ? "bloccato" : "confermato", nota: isMed(x) ? "orario da confermare con il professionista" : "", vend: vend.id });
            if (res.ok) { done = res.booking; break; } }
          vend.app.push(done ? { servizio: x.id, n: 1, booking: done.id } : { servizio: x.id, n: 1, booking: null, alt: [] });
        }
        const rest = tot - Math.max(hs.length, 1); if (rest > 0) vend.daFissare.push({ servizio: x.id, n: rest });
      }
      vend.accontoPagato = true; vend.accontoAt = E.now();
    } finally { vend._paying = false; }
    if (vend.conv) E.addMsg(vend.conv, "bot", `📩 Acconto online di ${eur(vend.acconto)} ricevuto (simulazione). Riepilogo aggiornato: ` + appText(vend));
    email({ vend: vend.id, to: vend.email, kind: "riepilogo", subject: `Beauty Clinic – riepilogo aggiornato con gli appuntamenti (${vend.scontrino})`, body: riepilogo(vend), att: [{ name: `ricevuta-${vend.scontrino}.pdf`, kind: "ricevuta", ref: vend.sc }] });
    E.notify({ kind: "prenotazione", title: "Acconto online ricevuto → prenotazione automatica", text: `${vend.cliente}: ${appText(vend)}`, ref: vend.id });
    E.emit({ type: "bc" }); return vend;
  }
  /* Uno slot scelto era stato preso: si sceglie un'alternativa (±4 ore, dal motore) */
  async function scegliAlternativa(vid, idx, start) {
    const vend = init().vendite.find(v => v.id === vid), a = vend && vend.app[idx]; if (!a || a.booking) return null;
    const x = E.servOf(a.servizio);
    const res = await E.book({ sede: vend.sede, day: a.day, start, dur: x.dur, servizio: x.id, cliente: vend.cliente, tel: vend.tel, canale: "staff", stato: isMed(x) ? "bloccato" : "confermato", nota: isMed(x) ? "orario da confermare con il professionista" : "", vend: vend.id });
    if (res.ok) { a.booking = res.booking.id; a.alt = []; if (vend.conv) E.addMsg(vend.conv, "bot", "📩 Aggiornamento appuntamenti: " + appText(vend)); }
    else a.alt = res.alternatives || [];
    E.emit({ type: "bc" }); return res;
  }
  function appLines(vend) {
    const out = [];
    vend.app.forEach(a => {
      const x = E.servOf(a.servizio), b = a.booking && E.S.bookings.find(z => z.id === a.booking);
      if (b && b.stato !== "cancellato") { const se = E.sedeOf(b.sede); out.push(`${E.svcName(x)} – ${a.n}ª seduta: ${dayTxt(b.sede, b.day)} alle ${E.hhmm(b.start)} a ${se.nome}${dove(se)}${isMed(x) ? " · orario da confermare con il professionista" : ""}`); }
      else if (!a.booking) out.push(`${E.svcName(x)} – ${a.n}ª seduta: ${a.day ? "l'orario scelto (" + E.dayLabel(a.day) + " " + E.hhmm(a.start) + ") era già stato preso: lo staff ti propone un'alternativa" : "agenda piena nei prossimi giorni: ti chiama lo staff"}`);
    });
    vend.daFissare.forEach(f => out.push(`${E.svcName(E.servOf(f.servizio))}: ${f.n === 1 ? "l'altra seduta la fissi" : "le altre " + f.n + " sedute le fissi"} con l'estetista (gli intervalli tra le sedute non sono pubblicati)`));
    return out;
  }
  function appText(vend) {
    const book = vend.righe.filter(r => !E.servOf(r.id).noBook);
    if (!book.length) return "Appuntamenti: nessuno (Card Sartoriali e prodotti non si prenotano).";
    if (vend.accontoPagato) { const l = appLines(vend); return "Appuntamenti:" + (l.length ? "\n• " + l.join("\n• ") : " li fissa lo staff con te."); }
    const tipo = book.some(r => r.q * seduteOf(E.servOf(r.id)) > 1) ? "pacchetto" : "unica seduta";
    if (vend.acconto) {
      const hs = vend.holds.map(h => `${E.svcName(E.servOf(h.servizio))} ${h.n}ª seduta ${dayTxt(vend.sede, h.day)} alle ${E.hhmm(h.start)}`);
      return `Appuntamenti (${tipo}): ` + (hs.length ? "orari scelti con la consulente, non ancora confermati:\n• " + hs.join("\n• ") + "\n" : "") + `Si prenotano in automatico appena versi l'acconto online di ${eur(vend.acconto)}.`;
    }
    return `Appuntamenti (${tipo}): senza acconto online non c'è prenotazione automatica, li fissa lo staff con te.`;
  }
  function riepilogo(vend) {
    const righe = vend.righe.map(r => { const x = E.servOf(r.id); return `${r.q} × ${E.svcName(x)} (${eur(x.p)}${r.q > 1 ? " cad." : ""})`; }).join("; ");
    return `Ciao ${first(vend.cliente)}, ecco il riepilogo del tuo acquisto a Beauty Clinic.\n🛍️ Cosa hai acquistato: ${righe}.\n💶 Totale ${eur(vend.totale)} (prezzi del listino pubblicato).\n💳 Come hai pagato: ${vend.metodo}${vend.acconto ? ` · acconto online ${eur(vend.acconto)} ${vend.accontoPagato ? "pagato" : "da versare"}` : ""}.\n📎 In allegato la ricevuta (scontrino ${vend.scontrino}, ESEMPIO non fiscale).\n🗓️ ` +
      appText(vend) + `\n✍️ Ti abbiamo inviato via email contratto e informativa privacy da firmare.`;
  }

  /* ───── 1b. CONTRATTI E PRIVACY: inviato → aperto → firmato, max 2 promemoria (9–20), poi escalation ───── */
  function apriDoc(id) { const d = init().docs.find(x => x.id === id); if (!d) return null; if (d.stato === "inviato") { d.stato = "aperto"; d.openedAt = E.now(); E.emit({ type: "bc" }); } return d; }
  function firmaDoc(id, nome) {
    const bc = init(), d = bc.docs.find(x => x.id === id); if (!d || d.stato === "firmato") return d;
    if (!d.openedAt) d.openedAt = E.now(); d.stato = "firmato"; d.signedAt = E.now(); d.firmatoDa = nome || d.cliente;
    E.notify({ kind: "info", title: "Documento firmato (simulazione)", text: `${d.cliente}: ${d.tipo.replace(/ \(.*\)/, "")} firmato da ${d.firmatoDa}.`, ref: d.id });
    bc.tasks.filter(t => t.doc === d.id && t.stato !== "fatto").forEach(t => { t.stato = "fatto"; });
    E.emit({ type: "bc" }); return d;
  }
  function controlloFirme() {
    const bc = init(), out = [];
    if (quiet()) return { inCoda: true, out: ["Sono fuori dalla fascia 9–20: i promemoria partono alle 9:00."] };
    for (const d of bc.docs.filter(x => x.stato !== "firmato")) {
      if (d.promemoria < 2) {
        d.promemoria++; d.promAt.push(E.now());
        email({ vend: d.vend, to: d.email, kind: "promemoria", subject: `Promemoria ${d.promemoria}/2 – ${d.tipo.replace(/ \(.*\)/, "")} da firmare`, body: `Ciao ${first(d.cliente)}, ti ricordo gentilmente di firmare «${d.tipo.replace(/ \(.*\)/, "")}». Bastano due minuti dal link: [Apri e firma – link ESEMPIO].${d.promemoria === 2 ? " È l'ultimo promemoria automatico." : ""}`, att: [] });
        const v = bc.vendite.find(x => x.id === d.vend); if (v && v.conv) E.addMsg(v.conv, "bot", `📩 Promemoria ${d.promemoria}/2: ti manca da firmare «${d.tipo.replace(/ \(.*\)/, "")}» (link nella email).`);
        out.push(`Promemoria ${d.promemoria}/2 a ${d.cliente} (${d.tipo.replace(/ \(.*\)/, "")})`);
      } else if (!d.escalated) {
        d.escalated = true;
        bc.tasks.unshift({ id: "t" + bc.seq++, doc: d.id, txt: `Firma mancante dopo 2 promemoria: chiamare ${d.cliente} (${d.tipo.replace(/ \(.*\)/, "")})`, sede: (bc.vendite.find(x => x.id === d.vend) || {}).sede || "cagliari", chi: "Amministrazione", due: E.now() + 2 * 3600e3, stato: "da fare", rip: 0 });
        E.notify({ kind: "ritardo", title: "Da firmare · passa ad Amministrazione", text: `${d.cliente}: «${d.tipo.replace(/ \(.*\)/, "")}» non firmato dopo 2 promemoria. Niente altri messaggi automatici: ci pensa una persona.`, ref: d.id });
        out.push(`${d.cliente}: niente più promemoria, passa ad Amministrazione`);
      }
    }
    E.emit({ type: "bc" }); return { inCoda: false, out };
  }

  /* ───── 2. RISVEGLIO DORMIENTI + ANNUALI (max 2 messaggi, solo 9–20, STOP per sempre, nomina il trattamento, solo listino) ───── */
  function msgDormiente(x) {
    const it = E.servOf(x.item), nome = first(x.nome), se = E.sedeOf(x.sede);
    if (x.inviati === 0) {
      if (/laser/.test(x.motivo)) return `Ciao ${nome}! È passato circa un anno dalla tua ${E.svcName(it).toLowerCase()} a ${se.nome}. Se vuoi rifissare la seduta annuale ti propongo io gli orari liberi: rispondi pure qui. Per non ricevere più messaggi scrivi STOP.`;
      if (/dermo/.test(x.motivo)) return `Ciao ${nome}! È passato circa un anno dalla tua dermopigmentazione (${it.n.replace(/\s*\(.*\)/, "").toLowerCase()}) a ${se.nome}. Nel listino c'è la seduta annuale (${eur(D.listino.find(z => /Seduta annuale/.test(z.n)).p)}): se vuoi fissarla ti propongo gli orari liberi. Per non ricevere più messaggi scrivi STOP.`;
      if (/medicale/.test(x.motivo)) return `Ciao ${nome}! È passato circa un anno dalla tua ${it.n.toLowerCase()} (${eur(it.p)}) con il professionista a ${se.nome}. Vuoi che ti cerchiamo un orario per il controllo? L'orario poi lo conferma il professionista. Per non ricevere più messaggi scrivi STOP.`;
      return `Ciao ${nome}! Era da un po' che non ci vedevamo a ${se.nome}. Se ti va di tornare per ${E.svcName(it)} (${eur(it.p)}), ti propongo io gli orari liberi: rispondi pure qui. Per non ricevere più messaggi scrivi STOP.`;
    }
    return `Ultimo messaggio da parte nostra, promesso 🙂 Se vuoi fissare ${E.svcName(it)} scrivi "orari". Per non ricevere più messaggi scrivi STOP.`;
  }
  function dzConv(x) { let c = E.conv("dz" + x.id); if (!c) c = E.addConv({ id: "dz" + x.id, canale: "whatsapp", sede: x.sede, cliente: x.nome, tag: "Risveglio · " + x.motivo }); return c; }
  function inviaDormiente(id) {
    const bc = init(), x = bc.dormienti.find(z => z.id === id); if (!x) return "";
    if (x.stato === "STOP") return "Ha scritto STOP: non le scriviamo più.";
    if (/prenotat|riattivata/.test(x.stato)) return "Ha già risposto: ci pensa l'assistente in Inbox.";
    if (x.inviati >= 2) { x.stato = "fermo (2 messaggi senza risposta)"; E.emit({ type: "bc" }); return "Già 2 messaggi senza risposta: ci fermiamo, non insistiamo."; }
    const t = msgDormiente(x); x.inviati++; x.stato = x.inviati === 1 ? "1° messaggio inviato" : "2° e ultimo messaggio inviato";
    E.addMsg(dzConv(x).id, "bot", "📩 " + t + (quiet() ? " [in coda: parte alle 9:00]" : ""));
    E.emit({ type: "bc" }); return t;
  }
  function stopDormiente(id) { const x = init().dormienti.find(z => z.id === id); if (!x) return; x.stato = "STOP"; E.addMsg(dzConv(x).id, "in", "STOP"); E.addMsg(dzConv(x).id, "bot", "Certo, non ti scriviamo più messaggi automatici. Se ti serve qualcosa, scrivi pure qui quando vuoi."); E.emit({ type: "bc" }); }
  async function rispondeDormiente(id) {
    const bc = init(), x = bc.dormienti.find(z => z.id === id); if (!x || x.stato === "STOP") return null;
    const c = dzConv(x), it = E.servOf(x.item), se = E.sedeOf(x.sede);
    E.addMsg(c.id, "in", "Sì, vorrei fissare " + E.queryFor(it).toLowerCase() + " a " + se.nome);
    x.offerte = [];
    for (const d of E.days(x.sede)) { const sl = E.availableSlots(x.sede, d, it.dur); if (sl.length) { x.offerte = [sl[0], sl[Math.floor(sl.length / 2)], sl[sl.length - 1]].filter((v, i, a) => a.indexOf(v) === i).map(s => ({ day: d, start: s })); break; } }
    if (x.offerte.length) E.addMsg(c.id, "bot", `Perfetto ${first(x.nome)}! Per ${E.svcName(it)} (${eur(it.p)}) a ${se.nome} ${dayTxt(x.sede, x.offerte[0].day)} ho libero alle ${x.offerte.map(o => E.hhmm(o.start)).join(", ")}. Quale preferisci?${isMed(it) ? " L'orario poi lo conferma il professionista." : ""}`);
    else E.addMsg(c.id, "bot", "In questi giorni l'agenda è piena: ti faccio ricontattare dallo staff per trovare un orario.");
    x.stato = "riattivata → sceglie l'orario"; c.tag = "Riattivata · " + E.svcName(it);
    E.notify({ kind: "lead", title: "Contatto riattivato", text: `${x.nome} ha risposto (${x.motivo}): l'assistente le propone gli orari liberi a ${se.nome}.`, ref: x.id, actions: ["Apri chat"] });
    E.emit({ type: "bc" }); return x.offerte;
  }
  async function prenotaDormiente(id, idx) {
    const bc = init(), x = bc.dormienti.find(z => z.id === id), o = x && x.offerte[idx || 0]; if (!o) return null;
    const it = E.servOf(x.item), c = dzConv(x);
    E.addMsg(c.id, "in", "Va bene alle " + E.hhmm(o.start));
    const r = await E.book({ sede: x.sede, day: o.day, start: o.start, dur: it.dur, servizio: it.id, cliente: x.nome, canale: "whatsapp", stato: isMed(it) ? "bloccato" : "confermato", nota: isMed(it) ? "orario da confermare con il professionista" : "", convId: c.id });
    if (r.ok) { x.stato = isMed(it) ? "prenotata · orario da confermare con il professionista" : "prenotata"; x.booking = r.booking.id; x.offerte = [];
      E.addMsg(c.id, "bot", isMed(it) ? `Ho fissato ${it.n} ${dayTxt(x.sede, o.day)} alle ${E.hhmm(o.start)} a ${E.sedeOf(x.sede).nome}: l'orario è da confermare con il professionista, ti scriviamo appena lo conferma.` : `Fatto! ${E.svcName(it)} ${dayTxt(x.sede, o.day)} alle ${E.hhmm(o.start)} a ${E.sedeOf(x.sede).nome}. Ti mando conferma e promemoria qui su WhatsApp.`); }
    else { x.offerte = (r.alternatives || []).map(s => ({ day: o.day, start: s })); E.addMsg(c.id, "bot", `Mi dispiace, quell'orario è appena stato preso.${x.offerte.length ? " Ho ancora libero alle " + x.offerte.map(z => E.hhmm(z.start)).join(", ") + "." : ""}`); }
    E.emit({ type: "bc" }); return r;
  }

  /* ───── 2b. MARKETING (ESEMPIO): canali, campagne senza sconti inventati, lead → Call center, Meta → Inbox ───── */
  const CANALI_MKT = [
    { k: "whatsapp", n: "WhatsApp", st: "in demo: risposte automatiche, promemoria, risvegli", ok: true },
    { k: "instagram", n: "Instagram", st: "DM e commenti in demo · profilo da verificare con te", ok: false },
    { k: "facebook", n: "Facebook / Messenger", st: "messaggi e commenti in demo", ok: true },
    { k: "web", n: "Sito beautyclinicstore.com", st: "listino e prezzi presi da qui", ok: true },
    { k: "landing", n: "Landing / Ads", st: "lead → Richiamate 5' (Call center)", ok: true },
    { k: "tiktok", n: "TikTok", st: "da verificare: non sappiamo se lo usate", ok: false }
  ];
  const CAMPAGNE = [
    { k: "annuali-laser", n: "Annuali laser", target: "clienti con laser di circa un anno fa", item: /^Ascelle$/, cat: /laser donna/, canale: "WhatsApp" },
    { k: "annuale-dermo", n: "Seduta annuale dermopigmentazione", target: "clienti con dermopigmentazione di circa un anno fa", item: /^Seduta annuale$/, cat: /Dermopigmentazione/, canale: "WhatsApp" },
    { k: "controlli", n: "Controlli medicali con i professionisti", target: "clienti con visita di circa un anno fa", item: /^Controllo nutrizione$/, cat: /Medicina/, canale: "WhatsApp" },
    { k: "oxygeneo", n: "Oxygeneo – post e storie", target: "follower Instagram / Facebook", item: /^Oxygeneo/, cat: /Viso e corpo/, canale: "Instagram + Facebook" },
    { k: "card", n: "Card Sartoriali (idea regalo)", target: "clienti attive", item: /^Card 300/, cat: /Card/, canale: "WhatsApp + Instagram" },
    { k: "lead-laser", n: "Lead Ads laser → richiamata in 5 minuti", target: "chi lascia il numero sulla landing", item: /^Gambe$/, cat: /laser donna/, canale: "Landing / Ads" }
  ];
  const campItem = c => D.listino.find(x => c.cat.test(x.cat) && c.item.test(x.n));
  function campagnaTesto(k) {
    const bc = init(), c = CAMPAGNE.find(z => z.k === k), x = campItem(c), promo = (bc.promo[k] || "").trim();
    const base = c.k === "card" ? `Le Card Sartoriali di Beauty Clinic: ${D.listino.filter(z => z.gruppo === "card").map(z => z.n).join(", ")}. Il bonus si spende in trattamenti sartoriali o prodotti skin care.`
      : `${E.svcName(x)} a Beauty Clinic: ${eur(x.p)} (prezzo del listino pubblicato).${isMed(x) ? " Con il professionista esterno; l'orario lo conferma il professionista." : ""} Rispondi a questo messaggio e ti propongo io gli orari liberi.`;
    return base + (promo ? ` Promozione indicata da voi: ${promo}.` : "") + (/WhatsApp/.test(c.canale) ? " Per non ricevere più messaggi scrivi STOP." : "");
  }
  const PIANO = [["Lunedì", "Post Instagram/Facebook: Oxygeneo, cos'è e prezzo dal listino"], ["Martedì", "Storia: Olbia, Via Lazio 48 presso Villa Tina – oggi ci siamo (martedì)"], ["Mercoledì", "Risveglio dormienti: massimo 2 messaggi, solo 9–20"],
    ["Giovedì", "Post: Card Sartoriali (bonus 10/15/20% dal sito)"], ["Venerdì", "Annuali laser e dermo: messaggio con il trattamento e il prezzo del listino"]];
  function leadDaAds(nome, interesse, sede) {
    const l = E.addLead({ nome: nome || "Valeria B. (esempio)", fonte: "Meta Ads · landing (esempio)", interesse: interesse || "Laser gambe", sede: sede || "cagliari" });
    const x = D.listino.find(z => /laser donna/.test(z.cat) && z.n === "Gambe");
    const c = E.addConv({ id: "ld" + l.id, canale: "landing", sede: l.sede, cliente: l.nome, tag: "Lead Ads · richiamare entro 5'", stato: "callback" });
    E.addMsg(c.id, "bot", `📩 Ciao ${first(l.nome)}, grazie per la richiesta su ${l.interesse.toLowerCase()}! Da listino l'${E.svcName(x).toLowerCase()} è ${eur(x.p)} a seduta. Ti chiamiamo entro pochi minuti; se preferisci scrivi qui il giorno che ti è comodo.`);
    l.conv = c.id; E.emit({ type: "lead" }); return l;
  }
  async function metaDemo(tipo) {
    const map = { dm: ["instagram", "@giorgia.f (esempio)", "Messaggio Instagram", "Ciao! Quanto costa l'Oxygeneo?"], msg: ["facebook", "Silvia R. (esempio)", "Messenger", "Buongiorno, fate la dermopigmentazione delle sopracciglia? Quanto costa?"], com: ["commento", "@serena.v (esempio)", "Commento Instagram", "quanto costa il laser total body donna?"] }[tipo];
    const c = E.addConv({ id: "mt" + tipo + E.S.seq++, canale: map[0], sede: "cagliari", cliente: map[1], tag: map[2] });
    E.addMsg(c.id, "in", map[3]); const a = G.LocalAgent.create(map[0]); const out = await a.reply(map[3]);
    out.forEach(o => E.addMsg(c.id, "bot", typeof o === "string" ? o : "📩 " + o.text));
    if (tipo === "com") { E.addMsg(c.id, "sys", "↪ continua in privato (DM)"); const x = D.listino.find(z => /laser donna/.test(z.cat) && z.n === "Total body"); E.addMsg(c.id, "bot", `Ciao! Ti scrivo in privato come promesso: l'${E.svcName(x).toLowerCase()} è ${eur(x.p)} a seduta (listino pubblicato). Vuoi che ti cerchi un orario? Ti dico io i posti liberi.`); }
    return c;
  }

  /* ───── 3. AGENTI PER REPARTO (stessa Inbox, stessa agenda, stesse notifiche) ───── */
  const AGENTI = [
    { k: "cc", ic: "📞", n: "Call center e gestione leads", fa: "Lead da landing e Ads: scrive subito su WhatsApp, timer dei 5 minuti, chiamata dello staff o dell'assistente, allarme se nessuno chiama.", dove: "Richiamate 5' · Inbox" },
    { k: "amm", ic: "🧾", n: "Amministrazione", fa: "Vendite, scontrini, ricevute, contratti, firme e promemoria (massimo 2), poi passa a una persona.", dove: "Gestionale · Contratti" },
    { k: "book", ic: "🗓️", n: "Booking", fa: "Prenota, sposta e conferma sull'agenda unica: un posto (cabina + operatrice) si dà una volta sola.", dove: "Agenda · Prenotazioni" },
    { k: "comm", ic: "💼", n: "Commerciale", fa: "Dopo la Consulenza Avanzata prepara la proposta solo con i prezzi del listino. Gli sconti li inserite voi.", dove: "Inbox · Gestionale" },
    { k: "cab", ic: "💆", n: "Operatrici cabina", fa: "Tabella di marcia, «sono qui» della cliente, avvisi di spostamenti e annullamenti alla sua operatrice.", dove: "Agenda · avvisi operatrice" },
    { k: "pi", ic: "🧩", n: "Operatori PI", fa: "Ruolo da definire con te: non indoviniamo cosa intendi.", dove: "da definire", pi: true },
    { k: "meta", ic: "📱", n: "Meta", fa: "DM Instagram, Messenger e commenti: in pubblico risposta breve con il prezzo del listino, poi in privato.", dove: "Inbox · Agenda" },
    { k: "wa", ic: "💬", n: "Gestione WhatsApp", fa: "Risposte automatiche con il listino, prenotazione sull'agenda unica, e se serve una chiamata (Demo voce).", dove: "Inbox · Agenda · Demo voce" }
  ];
  async function agenteDemo(k) {
    const sede = "cagliari";
    if (k === "cc") { leadDaAds(); return "Lead creato: lo vedi in Richiamate 5' con il timer; l'assistente le ha già scritto."; }
    if (k === "amm") { const r = controlloFirme(); return r.out.join(" · ") || "Tutti i documenti sono firmati."; }
    if (k === "book") { const sv = D.listino.find(x => /^Oxygeneo/.test(x.n)); for (const d of E.days(sede)) { const sl = E.availableSlots(sede, d, sv.dur); if (sl.length) { const r = await E.book({ sede, day: d, start: sl[0], dur: sv.dur, servizio: sv.id, cliente: "Irene N. (esempio)", canale: "whatsapp" }); if (r.ok) return `Prenotato ${E.dayLabel(d)} ${E.hhmm(sl[0])} a Cagliari (${r.booking.cabina}).`; } } return "Agenda piena."; }
    if (k === "comm") { const c = proposta("Camilla E. (esempio)", [{ id: D.listino.find(z => /^Oxygeneo/.test(z.n)).id, q: 3 }], ""); return "Proposta in Inbox: " + c.msgs[0].text.slice(0, 60) + "…"; }
    if (k === "meta") { await metaDemo("com"); return "Commento gestito: risposta pubblica breve + privato (Inbox)."; }
    if (k === "wa") { const c = await waAuto("Ciao, quanto costa la giornata viso?"); return "Risposta automatica in Inbox: " + c.msgs[c.msgs.length - 1].text.slice(0, 60) + "…"; }
    return "";
  }
  function proposta(cliente, righe, promo) {
    const rr = righe.filter(r => E.servOf(r.id) && E.servOf(r.id).p != null && r.q > 0), tot = rr.reduce((a, r) => a + E.servOf(r.id).p * r.q, 0);
    const txt = `Ciao ${first(cliente)}, grazie per la Consulenza Avanzata. Ecco la proposta che abbiamo visto insieme, con i prezzi del listino pubblicato: ${rr.map(r => `${r.q} × ${E.svcName(E.servOf(r.id))} (${eur(E.servOf(r.id).p)})`).join("; ")}. Totale ${eur(tot)}.` + (promo && promo.trim() ? ` Promozione indicata dal centro: ${promo.trim()}.` : "") + " Il numero di sedute lo decide l'estetista con te. Vuoi che ti fissi il primo appuntamento?";
    const c = E.addConv({ id: "cm" + E.S.seq++, canale: "whatsapp", sede: "cagliari", cliente, tag: "Commerciale · dopo consulenza" });
    E.addMsg(c.id, "bot", txt); c.proposta = { righe: rr, totale: tot }; return c;
  }
  async function waAuto(q, cliente) {
    const c = E.addConv({ id: "wa" + E.S.seq++, canale: "whatsapp", sede: "cagliari", cliente: cliente || "Rita L. (esempio)", tag: "WhatsApp automatico" });
    E.addMsg(c.id, "in", q); const a = G.LocalAgent.create("whatsapp", { convId: c.id }); (await a.reply(q)).forEach(o => E.addMsg(c.id, "bot", typeof o === "string" ? o : "📩 " + o.text)); return c;
  }
  function offriChiamata(cid) {
    const c = E.conv(cid); if (!c) return null;
    E.addMsg(c.id, "bot", "Se preferisci, ti chiamiamo noi: rispondi «chiamami» e ti chiama l'assistente vocale o una persona dello staff (in questa demo la chiamata è di prova, nessuna telefonata reale).");
    return c;
  }
  function chiamataSimulata(cid) {
    const c = E.conv(cid); if (!c) return null;
    E.addMsg(c.id, "in", "chiamami"); E.addMsg(c.id, "sys", "📞 Chiamata di prova avviata dall'assistente vocale (simulazione: nessuna telefonata reale). Per sentirla dal vivo usa «Demo voce».");
    E.notify({ kind: "info", title: "Chiamata dall'assistente (simulazione)", text: `${c.cliente}: ha chiesto di essere chiamata da WhatsApp. Chiamata di prova, nessuna telefonata reale.`, ref: c.id });
    return c;
  }

  /* ───── 4. OPERATORE AI DEL PROFESSIONISTA ───── */
  const attivi = b => !["cancellato"].includes(b.stato);
  function occupazione(sede, day) {
    const se = E.sedeOf(sede), cap = (D.ORARI.close - D.ORARI.open) * 60, bk = E.S.bookings.filter(b => b.sede === sede && b.day === day && attivi(b));
    const pc = m => Math.min(100, Math.round(m / cap * 100));
    return { sede: pc(bk.reduce((a, b) => a + b.dur, 0) / se.cabine.length), n: bk.length,
      op: se.operatrici.map(o => ({ k: o, p: pc(bk.filter(b => b.op === o).reduce((a, b) => a + b.dur, 0)), n: bk.filter(b => b.op === o).length })),
      cab: se.cabine.map(o => ({ k: o, p: pc(bk.filter(b => b.cabina === o).reduce((a, b) => a + b.dur, 0)), n: bk.filter(b => b.cabina === o).length })) };
  }
  function ritardo(b) { return b.day === E.todayId() && ["bloccato", "confermato"].includes(b.stato) && E.nowMin() > b.start + 10; }
  function urgenze() {
    const now = E.now(), out = [], bc = init(), today = E.todayId(), nm = E.nowMin();
    E.S.leads.filter(l => l.stato === "da_chiamare" && now - l.ts > 5 * 60e3).forEach(l => out.push({ u: true, t: `Lead ${l.nome} non richiamato da ${Math.floor((now - l.ts) / 60e3)} min (regola: entro 5)`, chi: "Call center" }));
    E.S.bookings.filter(b => b.stato === "arrivata").forEach(b => out.push({ u: true, t: `${b.cliente} è in sede a ${E.sedeOf(b.sede).nome}: preparare ${b.cabina}`, chi: b.op }));
    E.S.bookings.filter(ritardo).slice(0, 4).forEach(b => out.push({ u: true, t: `${b.cliente} non è ancora arrivata (appuntamento delle ${E.hhmm(b.start)}, ${E.sedeOf(b.sede).nome})`, chi: b.op }));
    E.S.notifs.filter(n => /Lamentela/.test(n.title) && now - n.ts < 86400e3).forEach(n => out.push({ u: true, t: n.title + ": " + n.text.slice(0, 90), chi: "Responsabile sede" }));
    E.S.bookings.filter(b => b.day === today && b.stato === "bloccato" && b.start > nm && b.start - nm <= 120).forEach(b => out.push({ u: true, t: `Appuntamento delle ${E.hhmm(b.start)} (${b.cliente}) non ancora confermato`, chi: "Booking" }));
    E.S.leads.filter(l => l.stato === "da_chiamare" && now - l.ts <= 5 * 60e3).forEach(l => out.push({ u: false, t: `Lead ${l.nome}: richiamare entro 5 minuti`, chi: "Call center" }));
    E.S.bookings.filter(b => b.stato === "bloccato" && b.day !== today).slice(0, 4).forEach(b => out.push({ u: false, t: `Da confermare: ${b.cliente}, ${E.dayLabel(b.day)} ${E.hhmm(b.start)} (${E.sedeOf(b.sede).nome})${b.nota ? " · " + b.nota : ""}`, chi: "Booking" }));
    bc.docs.filter(d => d.stato !== "firmato").forEach(d => out.push({ u: false, t: `${d.escalated ? "DA FIRMARE dopo 2 promemoria" : "Documento non firmato"}: ${d.tipo.replace(/ \(.*\)/, "")} di ${d.cliente}`, chi: "Amministrazione" }));
    bc.vendite.filter(v => v.acconto && !v.accontoPagato).forEach(v => out.push({ u: false, t: `Acconto online non ancora pagato: ${v.cliente} (${eur(v.acconto)}), appuntamenti non prenotati`, chi: "Amministrazione" }));
    bc.dormienti.filter(d => /annuale|medicale/.test(d.motivo) && d.inviati === 0 && !/prenotat|riattivata/.test(d.stato)).forEach(d => out.push({ u: false, t: `Rifissare ${d.motivo}: ${d.nome} (${d.mesi} mesi)`, chi: "Booking" }));
    return out;
  }
  function tabella(sede, day) {
    const se = E.sedeOf(sede), bk = E.S.bookings.filter(b => b.sede === sede && b.day === day && b.stato !== "cancellato").sort((a, b) => a.start - b.start);
    return se.operatrici.map(op => ({ op, list: bk.filter(b => b.op === op) }));
  }
  function tabellaTesto(sede, day, op) {
    const t = tabella(sede, day).find(x => x.op === op); if (!t) return "";
    return `${op} – ${E.sedeOf(sede).nome}, ${dayTxt(sede, day)}:\n` + (t.list.map(b => `${E.hhmm(b.start)}–${E.hhmm(b.start + b.dur)} ${b.cabina} · ${b.cliente.replace(" (esempio)", "")} · ${E.svcName(E.servOf(b.servizio))}${b.nota ? " (" + b.nota + ")" : ""}`).join("\n") || "nessun appuntamento");
  }
  function inviaTabella(sede, day, op) {
    const ops = op ? [op] : E.sedeOf(sede).operatrici;
    ops.forEach(o => E.notify({ kind: "info", title: `Tabella di marcia → ${o} (simulazione)`, text: tabellaTesto(sede, day, o) }));
    return ops.length;
  }
  function riprogramma(id) { const t = init().tasks.find(x => x.id === id); if (!t) return; t.due = Math.max(t.due, E.now()) + 86400e3; t.rip++; t.stato = "riprogrammato"; E.emit({ type: "bc" }); return t; }
  function fatto(id) { const t = init().tasks.find(x => x.id === id); if (!t) return; t.stato = "fatto"; E.emit({ type: "bc" }); return t; }
  function memorandum() { const now = E.now(); init().tasks.forEach(t => { if (t.stato === "da fare" && t.due < now) t.stato = "non svolto"; }); return init().tasks; }
  function avvisiOperatori(op) { return E.S.notifs.filter(n => /spostato|cancellato|annullamento|spostamento|Avviso operatrice|Tabella di marcia|Cliente arrivata/i.test(n.title) && (!op || n.text.includes(op) || /Tabella di marcia → /.test(n.title) && n.title.includes(op))).slice(-8).reverse(); }

  /* ───── RENDER ───── */
  const ui = { selSc: null, cliCh: "whatsapp", cliAgent: null, cliMsgs: [], cab: null, bk: {}, comm: { cliente: "Camilla E. (esempio)", r: [], promo: "" }, waConv: null, metaConv: null, prefill: null, book: null };
  const SUB = [["gest", "🧾 Gestionale e cassa"], ["contr", "✍️ Contratti e privacy"], ["risv", "🔁 Dormienti e annuali"], ["mkt", "📣 Marketing"], ["agenti", "🤖 Agenti per reparto"], ["pro", "🧭 Operatore professionista"], ["cli", "💬 Operatore cliente"]];
  const note = (chiesto, demo) => `<div class="note bcnote"><div><b>📌 Hai chiesto:</b> ${chiesto}</div><div><b>✅ In questa demo:</b> ${demo}</div></div>`;
  const pdfUrls = {};
  function pdfLink(key, make, label, name) {
    if (typeof Blob === "undefined") return "";
    if (!pdfUrls[key]) pdfUrls[key] = URL.createObjectURL(new Blob([make()], { type: "application/pdf" }));
    return `<a class="pdfl" href="${pdfUrls[key]}" target="_blank" rel="noopener" download="${name}">${label}</a>`;
  }
  const opts = (arr, sel) => arr.map(([v, l]) => `<option value="${v}" ${v === sel ? "selected" : ""}>${l}</option>`).join("");
  const listinoOpts = (esc, sel, filt) => D.CATS.map(c => { const it = D.listino.filter(x => x.cat === c && x.p != null && (!filt || filt(x))); return it.length ? `<optgroup label="${esc(c)}">${it.map(x => `<option value="${x.id}" ${x.id === sel ? "selected" : ""}>${esc(x.n)} · ${eur(x.p)}</option>`).join("")}</optgroup>` : ""; }).join("");
  const giorniOpts = (sede, sel) => E.days(sede).map(d => `<option value="${d}" ${d === sel ? "selected" : ""}>${E.dayLabel(d)}${E.dayKind(sede, d) === "esempio" ? " (ESEMPIO)" : " ✓"}</option>`).join("");
  const stPill = st => ({ bloccato: `<span class="pill tbc">da confermare</span>`, confermato: `<span class="pill ok">confermato</span>`, arrivata: `<span class="pill ex">in sede</span>`, completato: `<span class="pill gray">completato</span>`, cancellato: `<span class="pill red">cancellato</span>`, "non presentata": `<span class="pill red">non presentata</span>` }[st] || `<span class="pill gray">${st}</span>`);
  function miniChat(c, esc, h) {
    if (!c) return `<div class="mchat"><div class="msg sys">Qui vedi la conversazione (la stessa che trovi in 📥 Inbox).</div></div>`;
    return `<div class="mchat">${c.msgs.slice(-8).map(m => `<div class="msg ${m.who === "in" ? "in" : m.who === "sys" ? "sys" : /^📩/.test(m.text) ? "auto" : "out"}">${esc(m.text)}</div>`).join("")}</div><div class="tiny muted" style="margin-top:4px">${h.chB(c.canale)} ${esc(c.cliente)} · <a href="#inbox">apri in Inbox</a></div>`;
  }
  function receipt(sc, esc) {
    const se = E.sedeOf(sc.sede);
    return `<div class="receipt"><div class="wm">ESEMPIO NON FISCALE</div><div class="tiny" style="text-align:center"><b>${AZIENDA.rs}</b><br>P.IVA ${AZIENDA.piva} · ${se.nome}${se.indirizzoOk ? ", " + esc(se.indirizzo) : " (indirizzo da indicare)"}<br>n. ${sc.numero} · ${new Date(sc.ts).toLocaleDateString("it-IT")} ${String(new Date(sc.ts).getHours()).padStart(2, "0")}:${String(new Date(sc.ts).getMinutes()).padStart(2, "0")}</div>
      ${sc.righe.map(r => { const x = E.servOf(r.id); return `<div class="rr"><span>${r.q} × ${esc(E.svcName(x))}</span><span>${eur(x.p * r.q)}</span></div>`; }).join("")}<div class="rr tot"><span>TOTALE</span><span>${eur(sc.totale)}</span></div><div class="rr"><span>Pagamento</span><span>${esc(sc.metodo)}</span></div><div class="rr"><span>Consulente</span><span>${esc(sc.consulente)}</span></div></div>`;
  }
  function seduteRows(sc, esc) {
    const rows = [];
    sc.righe.forEach(r => { const x = E.servOf(r.id); if (x.noBook) return; const tot = Math.min(r.q * seduteOf(x), 8);
      for (let n = 1; n <= tot; n++) rows.push(`<div class="sedrow" data-sv="${x.id}" data-n="${n}" data-dur="${x.dur}"><span class="small">${esc(E.svcName(x))} · <b>${n}ª seduta</b>${isMed(x) ? ' <span class="pill tbc">orario da confermare con il professionista</span>' : ""}</span>
        <select class="sd-day"><option value="">${n === 1 ? "prima libera (automatica)" : "da fissare dopo"}</option>${giorniOpts(sc.sede)}</select><select class="sd-ora" disabled><option value="">ora</option></select></div>`); });
    return rows.length ? rows.join("") : `<div class="small muted">Nessun trattamento prenotabile (Card e prodotti non creano appuntamenti).</div>`;
  }
  function venditaCard(v, esc, h) {
    const sc = init().scontrini.find(s => s.id === v.sc), se = E.sedeOf(v.sede), docs = init().docs.filter(d => d.vend === v.id);
    const book = v.righe.some(r => !E.servOf(r.id).noBook);
    const appHtml = !book ? `<div class="small muted">Card Sartoriali e prodotti: nessun appuntamento.</div>` : v.accontoPagato
      ? v.app.map((a, i) => { const x = E.servOf(a.servizio), b = a.booking && E.S.bookings.find(z => z.id === a.booking);
          return b ? `<div class="aprow">✅ <b>${esc(E.svcName(x))} · ${a.n}ª</b> ${esc(dayTxt(b.sede, b.day))} ${E.hhmm(b.start)} · ${b.cabina} · ${esc(b.op)} ${stPill(b.stato)}${b.nota ? ` <span class="pill tbc">${esc(b.nota)}</span>` : ""}</div>`
            : `<div class="aprow">⛔ <b>${esc(E.svcName(x))} · ${a.n}ª</b> ${a.day ? `${E.dayLabel(a.day)} ${E.hhmm(a.start)} era già preso. Alternative: ${a.alt.length ? a.alt.map(t => `<button class="ghost sm" data-act="alt" data-v="${v.id}" data-i="${i}" data-t="${t}">${E.hhmm(t)}</button>`).join(" ") : "nessuna nello stesso giorno, la fissa lo staff"}` : "agenda piena: la fissa lo staff"}</div>`; }).join("") + v.daFissare.map(f => `<div class="aprow">🗓️ ${esc(E.svcName(E.servOf(f.servizio)))}: ${f.n === 1 ? "l'altra seduta da fissare" : "altre " + f.n + " sedute da fissare"} con l'estetista <span class="tiny muted">(intervalli non pubblicati)</span></div>`).join("")
      : v.acconto ? (v.holds.length ? v.holds.map(hh => `<div class="aprow">⏳ ${esc(E.svcName(E.servOf(hh.servizio)))} · ${hh.n}ª ${esc(dayTxt(v.sede, hh.day))} ${E.hhmm(hh.start)} <span class="pill tbc">in attesa di acconto</span></div>`).join("") : `<div class="aprow">⏳ 1ª seduta: prima libera, si prenota da sola con l'acconto</div>`)
      : `<div class="aprow">🗓️ Senza acconto online: nessuna prenotazione automatica, la fissa lo staff (Booking).</div>`;
    return `<div class="card vcard"><div class="vhead"><b>${esc(v.cliente)}</b><span class="small muted">${se.nome} · ${esc(v.consulente)} · ${v.scontrino}</span></div>
      <div class="grid g2" style="margin-top:8px">${sc ? receipt(sc, esc) : ""}
      <div><div class="small"><b>📲 Riepilogo alla cliente</b> <span class="tiny muted">WhatsApp + email (simulazione)</span></div><div class="fu-it small" style="margin-top:4px;white-space:pre-wrap">${esc(riepilogo(v))}</div>
        <div class="att">${sc ? pdfLink("r" + sc.id, () => ricevutaPdf(sc), "📎 ricevuta-" + v.scontrino + ".pdf", "ricevuta-" + v.scontrino + ".pdf") : ""}<button class="ghost sm" data-act="mail" data-v="${v.id}">📧 Vedi email</button><button class="ghost sm" data-act="goin" data-c="${v.conv}">💬 WhatsApp in Inbox</button></div></div></div>
      <div class="apbox"><div class="small"><b>🗓️ Appuntamenti nel riepilogo</b></div>${appHtml}
        <div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap;align-items:center">${v.acconto ? (v.accontoPagato ? `<span class="pill ok">✓ acconto online ${eur(v.acconto)} pagato · prenotazione automatica fatta</span> <a class="small" href="#agenda">vedi in Agenda →</a>` : `<button class="sm" data-act="acc" data-v="${v.id}">💳 Simula pagamento acconto online (${eur(v.acconto)})</button>`) : ""}
        <span class="small">Documenti: ${docs.map(d => d.stato === "firmato" ? '<span class="pill ok">firmato</span>' : d.escalated ? '<span class="pill red">da firmare</span>' : `<span class="pill tbc">${d.stato}</span>`).join(" ")}</span></div></div></div>`;
  }
  function emailModal(list, esc, h) {
    h.modal(`<h3>📧 Email inviate (simulazione: non parte nessuna email)</h3>${list.map(m => `<div class="email"><div class="tiny muted">A: ${esc(m.to || "(email mancante)")} · ${h.clock(m.ts)}</div><div><b>Oggetto:</b> ${esc(m.subject)}</div><div class="small" style="margin-top:6px;white-space:pre-wrap">${esc(m.body)}</div>
      ${m.att.length ? `<div class="att">${m.att.map(a => a.kind === "ricevuta" ? pdfLink("r" + a.ref, () => ricevutaPdf(init().scontrini.find(s => s.id === a.ref)), "📎 " + a.name, a.name) : pdfLink("d" + a.ref + init().docs.find(d => d.id === a.ref).stato, () => documentoPdf(init().docs.find(d => d.id === a.ref)), "📎 " + a.name, a.name)).join("")}</div>` : ""}</div>`).join("") || '<div class="muted">Nessuna email.</div>'}
      <div style="text-align:right;margin-top:10px"><button data-close>Chiudi</button></div>`);
  }
  function clienteModal(d, esc, h, el) {
    const draw = () => { const x = init().docs.find(z => z.id === d.id);
      h.modal(`<div class="pill ex">Vista della cliente (simulazione)</div><h3 style="margin-top:8px">${esc(x.tipo)}</h3>
        <div class="docph"><b>MODELLO ESEMPIO</b><br>${AZIENDA.rs} · P.IVA ${AZIENDA.piva}<br><br>Qui andrà il testo vero del documento, fornito da Beauty Clinic. In questa demo non scriviamo nessuna clausola.</div>
        <div class="tl3"><span class="${x.sentAt ? "on" : ""}">inviato ${x.sentAt ? h.clock(x.sentAt) : ""}</span><span class="${x.openedAt ? "on" : ""}">aperto ${x.openedAt ? h.clock(x.openedAt) : ""}</span><span class="${x.signedAt ? "on" : ""}">firmato ${x.signedAt ? h.clock(x.signedAt) : ""}</span></div>
        ${x.stato === "firmato" ? `<p class="small"><span class="pill ok">✓ firmato da ${esc(x.firmatoDa)}</span> ${pdfLink("d" + x.id + "firmato", () => documentoPdf(x), "📄 PDF firmato (modello ESEMPIO)", "documento-firmato-ESEMPIO.pdf")}</p>`
          : x.stato === "inviato" ? `<button id="cmOpen">📂 Apri il documento</button>` : `<label class="small" style="display:flex;gap:8px;align-items:center;margin:8px 0"><input type="checkbox" id="cmRead" style="width:auto"> Ho letto il documento</label><div style="display:flex;gap:8px"><input id="cmName" value="${esc(first(x.cliente) + " " + (x.cliente.replace(/\s*\(.*\)/, "").split(" ")[1] || ""))}" style="flex:1"><button id="cmSign">✍️ Firma (simulazione)</button></div><div class="tiny muted" style="margin-top:4px">Firma simulata: nessuna firma elettronica reale.</div>`}
        <div style="text-align:right;margin-top:10px"><button class="ghost" data-close>Chiudi</button></div>`);
      const o = document.querySelector("#cmOpen"); if (o) o.onclick = () => { apriDoc(x.id); draw(); render(el, h); };
      const s = document.querySelector("#cmSign"); if (s) s.onclick = () => { if (!document.querySelector("#cmRead").checked) { h.toast("Spunta «Ho letto il documento»"); return; } firmaDoc(x.id, document.querySelector("#cmName").value.trim() || x.cliente); draw(); render(el, h); };
    };
    draw();
  }

  function render(el, h) {
    const bc = init(), esc = h.esc;
    const head = `<div class="head-row"><div><h2>Programma BC <span class="pill ex">demo completa · dati ESEMPIO</span></h2><div class="muted">La tua richiesta del 1/12, punto per punto, collegata allo stesso sistema: una Inbox, una agenda anti-overbooking, tu da UNA chat WhatsApp e UNA Telegram.</div></div></div>
      <div class="honest">🔒 <b>Simulato in questa demo:</b> cassetto fiscale e registratore telematico, email, firma, pagamenti, Meta, SMS, WhatsApp Business e telefonate. Contratti: modelli ESEMPIO. Non è installato in clinica.</div>
      <div class="chips bcsub" id="bcSub">${SUB.map(([k, l]) => `<button data-s="${k}" class="${bc.sub === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
    let body = "";
    const sediO = sel => opts(D.sedi.map(s => [s.id, s.nome]), sel);

    if (bc.sub === "gest") {
      const pf = ui.prefill || {}; const r0 = (pf.righe && pf.righe[0]) || { id: D.listino.find(x => /^Oxygeneo/.test(x.n)).id, q: 3 }, r1 = (pf.righe && pf.righe[1]) || { id: "", q: 0 };
      const sel = bc.scontrini.find(s => s.id === ui.selSc && !s.vend);
      body = note("gestionale collegato al cassetto fiscale; pacchetto caricato dallo scontrino come l'ha venduto il consulente (PagoDil, POS o contanti); riepilogo alla cliente con acquisto, pagamento, ricevuta e appuntamenti (pacchetto o unica seduta); prenotazione automatica solo con acconto online.",
        "lo scontrino arriva (simulato) dalla cassa, lo carichi con un clic, parte il riepilogo su WhatsApp e per email con la ricevuta PDF, e con l'acconto online gli appuntamenti si prenotano da soli sull'agenda unica. Scontrino e ricevuta sono <b>ESEMPIO NON FISCALE</b>.") +
      `<div class="card fisc"><div class="fisc-h"><h3>🧾 Cassetto fiscale / Registratore telematico</h3><span class="pill red">Non collegato (demo)</span></div>
        <div class="tiny muted">Registratore telematico = la cassa che emette lo scontrino; cassetto fiscale = l'area dell'Agenzia delle Entrate dove arrivano gli scontrini. In produzione si collega con il vostro fornitore di cassa.</div>
        <div class="flow5"><div><b>1</b> Il consulente batte lo scontrino (PagoDil, POS o contanti)</div><div><b>2</b> Lo scontrino arriva qui <span class="pill tbc">oggi simulato</span></div><div><b>3</b> Carichi il pacchetto con un clic</div><div><b>4</b> Riepilogo + ricevuta + contratto e privacy alla cliente</div><div><b>5</b> Acconto online → appuntamenti prenotati da soli</div></div>
        <form id="scForm" class="scform"><div><label class="tiny">Sede</label><select name="sede">${sediO(pf.sede || "cagliari")}</select></div><div><label class="tiny">Consulente</label><input name="consulente" value="Consulente A (esempio)"></div><div><label class="tiny">Pagamento</label><select name="metodo">${opts([["PagoDil", "PagoDil"], ["POS", "POS"], ["Contanti", "Contanti"]], pf.metodo || "PagoDil")}</select></div>
          <div class="sc-r"><label class="tiny">Voci dal listino (quantità decisa dal consulente)</label>${[r0, r1].map((r, i) => `<div style="display:flex;gap:6px;margin-top:4px"><select name="r${i}" style="flex:1"><option value="">${i ? "(nessuna seconda voce)" : "Scegli dal listino…"}</option>${listinoOpts(esc, r.id)}</select><input name="q${i}" type="number" min="0" max="12" value="${r.q}" style="width:64px"></div>`).join("")}</div>
          <div class="sc-b"><button>⚡ Simula scontrino fiscale in arrivo</button></div></form></div>
      <div class="grid g2 bcg" style="margin-top:14px"><div class="card"><h3>📥 Scontrini in arrivo</h3>
        ${bc.scontrini.slice(0, 5).map(s => `<div class="scrow ${sel && sel.id === s.id ? "on" : ""}"><div><b>${s.numero}</b> · ${eur(s.totale)} · ${esc(s.metodo)}<div class="tiny muted">${E.sedeOf(s.sede).nome} · ${esc(s.consulente)} · ${s.righe.map(r => r.q + "× " + esc(E.svcName(E.servOf(r.id)))).join(", ")}</div></div>
          ${s.vend ? `<span class="pill ok">caricato · ${esc(s.cliente)}</span>` : `<button class="sm" data-act="selsc" data-s="${s.id}">Carica il pacchetto dallo scontrino</button>`}</div>`).join("") || `<div class="muted small">Premi «Simula scontrino fiscale in arrivo»: lo scontrino compare qui.</div>`}
        ${sel ? `<form id="ldForm" class="ldform"><h4>Carica il pacchetto da ${sel.numero}</h4>${receipt(sel, esc)}
          <div class="grid g2" style="margin-top:8px"><div><label class="tiny">Cliente</label><input name="cliente" value="${esc(pf.cliente || "Federica L. (esempio)")}"></div><div><label class="tiny">Email</label><input name="email" value="federica.e@example.com"></div><div><label class="tiny">Telefono</label><input name="tel" value="+39 3·· ··· ··12 (esempio)"></div>
          <div><label class="tiny">Acconto online (lo decidete voi)</label><div style="display:flex;gap:6px;align-items:center"><input type="checkbox" name="acc" checked style="width:auto"><input name="acconto" type="number" min="1" placeholder="importo €" style="flex:1"></div></div></div>
          <div id="sedBox"><div class="small" style="margin-top:10px"><b>Sedute sull'agenda unica</b> <span class="tiny muted">la consulente sceglie le date con la cliente; gli intervalli tra le sedute non sono pubblicati e non li inventiamo. Gli orari scelti non bloccano l'agenda finché non arriva l'acconto.</span></div>${seduteRows(sel, esc)}</div>
          <button style="margin-top:10px">Carica pacchetto e invia riepilogo (simulazione)</button><div id="ldRes" class="small" style="margin-top:6px"></div></form>` : ""}
        <details class="manual"><summary>Secondo percorso: vendita a mano (senza scontrino in arrivo)</summary>
          <form id="vForm" class="grid g2" style="margin-top:8px"><div><label class="tiny">Cliente</label><input name="cliente" value="Valeria B. (esempio)"></div><div><label class="tiny">Email</label><input name="email" value="valeria.esempio@example.com"></div>
            <div><label class="tiny">Sede</label><select name="sede">${sediO("olbia")}</select></div><div><label class="tiny">Pagamento</label><select name="metodo">${opts([["PagoDil", "PagoDil"], ["POS", "POS"], ["Contanti", "Contanti"]], "POS")}</select></div>
            <div style="grid-column:1/-1;display:flex;gap:6px"><select name="r0" style="flex:1">${listinoOpts(esc, D.listino.find(x => /^Giornata viso/.test(x.n)).id)}</select><input name="q0" type="number" min="1" value="1" style="width:64px"></div>
            <div><label class="tiny">Acconto online €</label><input name="acconto" type="number" min="0" placeholder="0 = senza acconto"></div><div style="align-self:end"><button class="sm">Registra (stesso scontrino ESEMPIO + vendita)</button></div></form></details></div>
      <div class="grid" style="gap:12px;align-content:start">${bc.vendite.length ? bc.vendite.slice(0, 3).map(v => venditaCard(v, esc, h)).join("") : `<div class="card muted">Qui compaiono la vendita, la ricevuta PDF, il riepilogo alla cliente e gli appuntamenti.</div>`}</div></div>`;
    }

    if (bc.sub === "contr") {
      const ds = bc.docs, k = s => ds.filter(d => d.stato === s).length;
      body = note("invio di contratto e privacy alla mail della cliente e la certezza che venga firmato.",
        "partono per email (simulata) con i due PDF <b>modello ESEMPIO</b> (il testo vero è vostro). Stato per documento: inviato → aperto → firmato. Promemoria automatici al massimo 2, solo 9–20; poi passa ad Amministrazione e nelle priorità dell'operatore professionista.") +
      `<div class="grid g4" style="margin:12px 0"><div class="kpi"><b class="bcnum">${k("inviato")}</b><span>inviati, non aperti</span></div><div class="kpi"><b class="bcnum">${k("aperto")}</b><span>aperti, non firmati</span></div><div class="kpi"><b class="bcnum">${k("firmato")}</b><span>firmati</span></div><div class="kpi"><b class="bcnum" style="color:#a23530">${ds.filter(d => d.escalated && d.stato !== "firmato").length}</b><span>da firmare · ad Amministrazione</span></div></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:10px"><button class="sm" data-act="firme">⏱️ Esegui il controllo automatico delle firme</button><span class="tiny muted">Ogni volta che lo premi è come se passasse un giorno: promemoria 1, poi 2, poi basta.</span></div>
      <div class="twrap"><table class="t"><tr><th>Cliente</th><th>Documento</th><th>Stato</th><th>Promemoria</th><th></th></tr>
      ${ds.map(d => `<tr><td>${esc(d.cliente)}<div class="tiny muted">${esc(d.email)}</div></td><td class="small">${esc(d.tipo)}</td>
        <td><div class="tl3 sm"><span class="on">inviato ${h.clock(d.sentAt)}</span><span class="${d.openedAt ? "on" : ""}">aperto ${d.openedAt ? h.clock(d.openedAt) : ""}</span><span class="${d.signedAt ? "on" : ""}">firmato ${d.signedAt ? h.clock(d.signedAt) : ""}</span></div>${d.escalated && d.stato !== "firmato" ? '<span class="pill red">da firmare · passato ad Amministrazione</span>' : ""}</td>
        <td class="small">${d.promemoria}/2</td><td style="white-space:nowrap">${pdfLink("d" + d.id + d.stato, () => documentoPdf(d), "📄 PDF", "documento-ESEMPIO.pdf")} <button class="ghost sm" data-act="mail" data-v="${d.vend}">📧 Email</button> ${d.stato !== "firmato" ? `<button class="sm" data-act="cli" data-d="${d.id}">👤 Vista cliente: ${d.stato === "inviato" ? "apri" : "firma"}</button>` : ""}</td></tr>`).join("") || `<tr><td colspan="5" class="muted">Nessun documento: carica una vendita nel Gestionale.</td></tr>`}</table></div>`;
    }

    if (bc.sub === "risv") {
      const F = bc.dormF, list = bc.dormienti.filter(x => F === "tutti" || x.motivo === F);
      body = note("risvegliare i contatti dormienti e rifissare gli annuali di laser, dermo e trattamenti medicali con i dottori.",
        "quattro code. Massimo 2 messaggi se non risponde, solo 9–20, «STOP» ferma per sempre; ogni messaggio nomina il trattamento e usa solo il listino. Quando risponde, sceglie l'orario e si prenota sull'agenda unica. Visite mediche: <b>orario da confermare con il professionista</b> (i calendari dei medici non li abbiamo).") +
      `<div class="grid g4" style="margin:12px 0">${MOTIVI.map(m => `<button class="kpi kbtn ${F === m ? "on" : ""}" data-act="dormf" data-m="${m}"><b class="bcnum">${bc.dormienti.filter(x => x.motivo === m).length}</b><span>${m === "medicale con i dottori" ? "medicali con i dottori" : m}</span></button>`).join("")}</div>
      <div class="chips" style="margin-bottom:8px"><button data-act="dormf" data-m="tutti" class="${F === "tutti" ? "on" : ""}">Tutte le code</button>${MOTIVI.map(m => `<button data-act="dormf" data-m="${m}" class="${F === m ? "on" : ""}">${m}</button>`).join("")}</div>
      <div class="twrap"><table class="t"><tr><th>Cliente</th><th>Coda</th><th>Ultimo trattamento</th><th>Sede</th><th>Messaggi</th><th>Stato</th><th></th></tr>
      ${list.map(x => { const it = E.servOf(x.item), b = x.booking && E.S.bookings.find(z => z.id === x.booking);
        const act = x.stato === "STOP" ? '<span class="pill red">STOP · mai più</span>' : b ? `<span class="pill ok">${esc(dayTxt(b.sede, b.day))} ${E.hhmm(b.start)}</span>${b.nota ? ` <span class="pill tbc">${esc(b.nota)}</span>` : ""}`
          : x.offerte.length ? x.offerte.map((o, i) => `<button class="sm" data-act="dzbook" data-d="${x.id}" data-i="${i}">${E.hhmm(o.start)}</button>`).join(" ") + ` <span class="tiny muted">${esc(E.dayLabel(x.offerte[0].day))}</span>`
          : x.inviati >= 2 ? '<span class="tiny muted">fermo: niente altri messaggi</span> <button class="ghost sm" data-act="dzrisp" data-d="' + x.id + '">Risponde</button>'
          : `<button class="sm" data-act="dzsend" data-d="${x.id}">Invia ${x.inviati + 1}/2</button> <button class="ghost sm" data-act="dzrisp" data-d="${x.id}">Risponde «sì»</button> <button class="ghost sm" data-act="dzstop" data-d="${x.id}">STOP</button>`;
        return `<tr><td>${esc(x.nome)}</td><td><span class="pill ${x.motivo === "dormiente" ? "gray" : "tbc"}">${esc(x.motivo)}</span></td><td class="small">${esc(E.svcName(it))} · ${eur(it.p)}<div class="tiny muted">${x.mesi} mesi fa</div></td><td>${E.sedeOf(x.sede).nome}</td><td>${x.inviati}/2</td><td class="small">${esc(x.stato)}</td><td style="white-space:nowrap">${act}</td></tr>`; }).join("")}</table></div>
      <div class="card" style="margin-top:12px"><h3>Anteprima del primo messaggio per coda</h3><div class="grid g4">${MOTIVI.map(m => { const x = bc.dormienti.find(z => z.motivo === m); return `<div class="fu-it"><div class="fu-t"><b>${m}</b></div><div class="fu-b">${esc(msgDormiente({ ...x, inviati: 0 }))}</div></div>`; }).join("")}</div></div>`;
    }

    if (bc.sub === "mkt") {
      body = note("gestire tutto l'aspetto del marketing.",
        "una scrivania marketing di <b>esempio</b>: canali, campagne con i prezzi del listino (le promozioni le inserite voi, non ne inventiamo), lead dalle Ads al Call center in 5 minuti, DM e commenti Meta nella stessa Inbox. Nessun numero di follower, budget o risultato: non li conosciamo.") +
      `<h3 style="margin-top:14px">Canali</h3><div class="grid g3 mchan">${CANALI_MKT.map(c => `<div class="card"><div style="display:flex;gap:8px;align-items:center">${h.chB(c.k)}<b>${esc(c.n)}</b></div><div class="small muted" style="margin-top:4px">${esc(c.st)}</div>${c.ok ? "" : '<span class="pill tbc" style="margin-top:6px">da verificare con te</span>'}</div>`).join("")}</div>
      <h3 style="margin-top:16px">Campagne (ESEMPIO)</h3><div class="grid g3">${CAMPAGNE.map(c => { const x = campItem(c); return `<div class="card camp"><div class="tiny muted">${esc(c.canale)} · per ${esc(c.target)}</div><h4 style="margin:4px 0">${esc(c.n)}</h4><div class="small">${esc(E.svcName(x))} · <b>${eur(x.p)}</b> <span class="tiny muted">listino</span></div>
        <input data-promo="${c.k}" value="${esc(bc.promo[c.k] || "")}" placeholder="Promozione: la inserite voi (vuoto = nessuna)" style="width:100%;margin-top:8px">
        <div class="fu-it small" style="margin-top:8px">${esc(campagnaTesto(c.k))}</div>
        <div style="margin-top:8px">${/annuali-laser|annuale-dermo|controlli/.test(c.k) ? `<button class="sm" data-act="campq" data-k="${c.k}">Invia alla coda (regole: max 2, 9–20, STOP)</button>` : c.k === "lead-laser" ? `<button class="sm" data-act="lead">Simula lead dalla landing</button>` : c.k === "oxygeneo" ? `<button class="sm" data-act="meta" data-t="dm">Simula DM Instagram</button>` : `<span class="tiny muted">anteprima: la inviate voi quando volete</span>`}</div></div>`; }).join("")}</div>
      <div class="grid g2" style="margin-top:14px"><div class="card"><h3>Piano della settimana <span class="pill ex">ESEMPIO</span></h3><table class="t">${PIANO.map(([g, t]) => `<tr><td><b>${g}</b></td><td class="small">${esc(t)}</td></tr>`).join("")}</table><div class="tiny muted" style="margin-top:6px">Piano di esempio: i contenuti veri e il calendario li decidete voi.</div></div>
      <div class="card"><h3>Meta nella stessa Inbox</h3><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="sm" data-act="meta" data-t="com">💬 Simula commento</button><button class="ghost sm" data-act="meta" data-t="dm">Instagram DM</button><button class="ghost sm" data-act="meta" data-t="msg">Messenger</button></div><div style="margin-top:8px">${miniChat(ui.metaConv && E.conv(ui.metaConv), esc, h)}</div></div></div>`;
    }

    if (bc.sub === "agenti") body = agentiBody(bc, esc, h);
    if (bc.sub === "pro") body = proBody(bc, esc, h);
    if (bc.sub === "cli") body = cliBody(bc, esc, h);
    el.innerHTML = head + body;
    bind(el, h);
  }

  function agentiBody(bc, esc, h) {
    const k = bc.agente || "cc", A = AGENTI.find(a => a.k === k);
    let con = "";
    if (k === "cc") {
      const L = E.S.leads.slice().sort((a, b) => (a.stato === "da_chiamare" ? 0 : 1) - (b.stato === "da_chiamare" ? 0 : 1) || a.ts - b.ts).slice(0, 8), now = E.now();
      const late = L.filter(l => l.stato === "da_chiamare" && now - l.ts > 5 * 60e3);
      con = `<div class="cbar"><button class="sm" data-act="lead">+ Nuovo lead da Ads (esempio)</button><button class="ghost sm" data-act="lead6">⏩ Simula: passano 6 minuti senza chiamata</button><a class="small" href="#richiamate">Richiamate 5' →</a></div>
        ${late.length ? `<div class="alarm">⚠️ Nessuno ha chiamato ${late.map(l => esc(l.nome)).join(", ")} entro 5 minuti: avviso inviato a Veronica (WhatsApp + Telegram).</div>` : ""}
        <table class="t"><tr><th>Lead</th><th>Interesse</th><th>Tempo</th><th>Stato</th><th></th></tr>${L.map(l => { const m = Math.floor((now - l.ts) / 60e3); return `<tr><td>${esc(l.nome)}<div class="tiny muted">${esc(l.fonte)} · ${E.sedeOf(l.sede).nome}</div></td><td class="small">${esc(l.interesse)}</td><td>${l.stato === "da_chiamare" ? `<span class="pill ${m >= 5 ? "red" : "tbc"}">${m} min</span>` : "—"}</td><td class="small">${l.stato === "da_chiamare" ? "da chiamare" : "✓ chiamata da " + esc(l.by || "")}</td>
          <td style="white-space:nowrap">${l.stato === "da_chiamare" ? `<button class="sm" data-act="call" data-l="${l.id}">📞 Chiamo io</button> <button class="ghost sm" data-act="callai" data-l="${l.id}">🤖 Chiama l'assistente</button>` : ""} ${l.conv ? `<button class="ghost sm" data-act="goin" data-c="${l.conv}">💬</button>` : ""}</td></tr>`; }).join("") || '<tr><td colspan="5" class="muted">Nessun lead: premi «Nuovo lead».</td></tr>'}</table>`;
    }
    if (k === "amm") {
      const V = bc.vendite, tot = V.reduce((a, v) => a + v.totale, 0), per = m => V.filter(v => v.metodo === m).length;
      con = `<div class="grid g4" style="margin-bottom:10px"><div class="kpi"><b class="bcnum">${V.length}</b><span>vendite (ESEMPIO)</span></div><div class="kpi"><b class="bcnum">${eur(tot)}</b><span>totale scontrini ESEMPIO</span></div><div class="kpi"><b class="bcnum">${per("PagoDil")}/${per("POS")}/${per("Contanti")}</b><span>PagoDil / POS / Contanti</span></div><div class="kpi"><b class="bcnum">${bc.docs.filter(d => d.stato !== "firmato").length}</b><span>documenti da firmare</span></div></div>
        <div class="cbar"><button class="sm" data-act="firme">⏱️ Controllo firme e promemoria (max 2)</button><button class="ghost sm" data-act="sub" data-s="gest">🧾 Vai alla cassa</button><button class="ghost sm" data-act="sub" data-s="contr">✍️ Contratti</button></div>
        <table class="t"><tr><th>Scontrino</th><th>Cliente</th><th>Totale</th><th>Ricevuta</th><th>Acconto</th><th>Firme</th></tr>${V.map(v => { const sc = bc.scontrini.find(s => s.id === v.sc), ds = bc.docs.filter(d => d.vend === v.id);
          return `<tr><td class="small">${v.scontrino}</td><td>${esc(v.cliente)}</td><td>${eur(v.totale)} · ${esc(v.metodo)}</td><td>${sc ? pdfLink("r" + sc.id, () => ricevutaPdf(sc), "📎 PDF", "ricevuta-" + v.scontrino + ".pdf") : ""}</td><td>${v.acconto ? (v.accontoPagato ? '<span class="pill ok">pagato</span>' : '<span class="pill tbc">da pagare</span>') : '<span class="pill gray">senza</span>'}</td><td>${ds.filter(d => d.stato === "firmato").length}/${ds.length} · promemoria ${Math.max(0, ...ds.map(d => d.promemoria))}/2</td></tr>`; }).join("") || '<tr><td colspan="6" class="muted">Nessuna vendita: simulane una dalla cassa.</td></tr>'}</table>`;
    }
    if (k === "book") {
      const b0 = ui.book || (ui.book = { sede: "cagliari", day: E.days("cagliari")[0], sv: D.listino.find(x => /^Oxygeneo/.test(x.n)).id }); if (!E.days(b0.sede).includes(b0.day)) b0.day = E.days(b0.sede)[0];
      const sv = E.servOf(b0.sv), slots = E.availableSlots(b0.sede, b0.day, sv.dur);
      const day = E.S.bookings.filter(b => b.sede === b0.sede && b.day === b0.day && b.stato !== "cancellato").sort((a, b) => a.start - b.start);
      con = `<form id="bkForm" class="cbar"><select name="sede">${opts(D.sedi.map(s => [s.id, s.nome]), b0.sede)}</select><select name="sv" style="max-width:240px">${listinoOpts(esc, b0.sv, x => !x.noBook)}</select><select name="day">${giorniOpts(b0.sede, b0.day)}</select><select name="ora">${slots.map(t => `<option value="${t}">${E.hhmm(t)}</option>`).join("") || "<option value=''>pieno</option>"}</select><input name="cliente" value="Laura D. (esempio)" style="width:150px"><button class="sm">Prenota sull'agenda unica</button></form>
        <div class="cbar"><button class="ghost sm" data-act="dbl">🧪 Prova a dare lo stesso posto due volte</button><span id="bkRes" class="small">${ui.bkRes || ""}</span></div>
        <table class="t"><tr><th>Ora</th><th>Cliente</th><th>Trattamento</th><th>Posto</th><th>Stato</th><th></th></tr>${day.map(b => { const alt = E.availableSlots(b.sede, b.day, b.dur).slice(0, 6);
          return `<tr><td>${E.hhmm(b.start)}</td><td>${esc(b.cliente)}</td><td class="small">${esc(E.svcName(E.servOf(b.servizio)))}</td><td class="small">${b.cabina} · ${esc(b.op)}</td><td>${stPill(b.stato)}</td><td style="white-space:nowrap">${b.stato === "bloccato" ? `<button class="sm" data-act="bconf" data-b="${b.id}">Conferma</button>` : ""} ${["bloccato", "confermato"].includes(b.stato) ? `<select data-mv="${b.id}" class="sm"><option value="">Sposta a…</option>${alt.map(t => `<option value="${t}">${E.hhmm(t)}</option>`).join("")}</select> <button class="ghost sm" data-act="bann" data-b="${b.id}">Annulla</button>` : ""}</td></tr>`; }).join("") || '<tr><td colspan="6" class="muted">Nessun appuntamento.</td></tr>'}</table><div class="tiny muted">${esc(E.giorniLabel(b0.sede))}</div>`;
    }
    if (k === "comm") {
      const cm = ui.comm; if (!cm.r.length) cm.r = [{ id: D.listino.find(x => /^Oxygeneo/.test(x.n)).id, q: 3 }, { id: D.listino.find(x => /^Card 500/.test(x.n)).id, q: 0 }];
      const rr = cm.r.filter(r => r.id && r.q > 0), tot = rr.reduce((a, r) => a + E.servOf(r.id).p * r.q, 0);
      con = `<div class="grid g2"><form id="cmForm"><label class="tiny">Consulenza Avanzata fatta con (ESEMPIO)</label><select name="cliente">${opts(["Camilla E. (esempio)", "Noemi C. (esempio)", "Giorgia F. (esempio)"].map(x => [x, x]), cm.cliente)}</select>
          ${cm.r.map((r, i) => `<div style="display:flex;gap:6px;margin-top:6px"><select name="r${i}" style="flex:1"><option value="">—</option>${listinoOpts(esc, r.id)}</select><input name="q${i}" type="number" min="0" value="${r.q}" style="width:64px"></div>`).join("")}
          <input name="promo" value="${esc(cm.promo)}" placeholder="Promozione: la inserite voi (vuoto = nessuna)" style="width:100%;margin-top:6px"><div class="cbar"><button class="ghost sm">Aggiorna</button></div></form>
        <div><div class="fu-it small"><b>Proposta (solo listino)</b><br>${rr.map(r => `${r.q} × ${esc(E.svcName(E.servOf(r.id)))} · ${eur(E.servOf(r.id).p)}`).join("<br>") || "—"}<br><b>Totale ${eur(tot)}</b>${cm.promo.trim() ? `<br>Promozione indicata da voi: ${esc(cm.promo)}` : '<br><span class="tiny muted">Nessuno sconto: le promozioni le inserite voi.</span>'}</div>
          <div class="cbar"><button class="sm" data-act="prop">📲 Invia proposta su WhatsApp (simulazione)</button><button class="ghost sm" data-act="cassa">🧾 Porta in cassa</button></div>${miniChat(ui.commConv && E.conv(ui.commConv), esc, h)}</div></div>`;
    }
    if (k === "cab") {
      const c0 = ui.cab || (ui.cab = { sede: "cagliari", day: E.days("cagliari")[0], op: "Operatrice A" }); const se = E.sedeOf(c0.sede); if (!se.operatrici.includes(c0.op)) c0.op = se.operatrici[0]; if (!E.days(c0.sede).includes(c0.day)) c0.day = E.days(c0.sede)[0];
      const t = tabella(c0.sede, c0.day).find(x => x.op === c0.op), av = avvisiOperatori(c0.op);
      con = `<div class="cbar"><select data-cab="sede">${opts(D.sedi.map(s => [s.id, s.nome]), c0.sede)}</select><select data-cab="day">${giorniOpts(c0.sede, c0.day)}</select><select data-cab="op">${opts(se.operatrici.map(o => [o, o + " (esempio)"]), c0.op)}</select><button class="sm" data-act="tab1" data-op="${c0.op}">📲 Invia la tabella a ${esc(c0.op)} (simulazione)</button></div>
        <div class="grid g2"><div class="card"><h4>📋 Tabella di marcia · ${esc(c0.op)}</h4>${t.list.map(b => `<div class="tm-row"><b>${E.hhmm(b.start)}–${E.hhmm(b.start + b.dur)}</b> ${b.cabina} · ${esc(b.cliente.replace(" (esempio)", ""))}<div class="tiny muted">${esc(E.svcName(E.servOf(b.servizio)))} ${stPill(b.stato)}${ritardo(b) ? ' <span class="pill red">in ritardo</span>' : ""}</div>
          <div>${["bloccato", "confermato"].includes(b.stato) ? `<button class="ghost sm" data-act="st" data-b="${b.id}" data-s="arrivata">🚪 Sono qui</button> ` : ""}${b.stato === "arrivata" ? `<button class="ghost sm" data-act="st" data-b="${b.id}" data-s="completato">✓ Completato</button>` : ""}</div></div>`).join("") || '<div class="muted small">Nessun appuntamento.</div>'}</div>
        <div class="card"><h4>🔔 Avvisi per ${esc(c0.op)}</h4>${av.map(n => `<div class="small rule"><span class="ic">•</span><div><b>${esc(n.title)}</b><div class="tiny muted" style="white-space:pre-wrap">${esc(n.text)}</div></div></div>`).join("") || '<div class="small muted">Nessun avviso. Quando un appuntamento suo viene spostato o annullato (da Booking, Agenda o dalla cliente), l\'avviso arriva qui.</div>'}</div></div>`;
    }
    if (k === "pi") {
      con = `<div class="card pi"><h4>🧩 Operatori PI <span class="pill tbc">ruolo da definire con te</span></h4><p class="small">Nella tua lista c'è «Operatori PI». Non sappiamo ancora cosa intendi e non vogliamo indovinare: per questo qui non c'è nessuna funzione di prova. Appena ce lo spieghi, lo colleghiamo alla stessa Inbox e alla stessa agenda come gli altri reparti.</p>
        <label class="small"><b>Domanda per te:</b> cosa intendi per «Operatori PI»? Scrivilo qui (resta solo in questa demo, nel tuo browser).</label><textarea id="piNote" rows="3" style="width:100%;margin-top:6px" placeholder="Per esempio: chi sono, cosa fanno durante la giornata, cosa dovrebbe fare l'agente per loro…">${esc(bc.piNote)}</textarea><div class="cbar"><button class="sm" data-act="pi">Salva la nota</button>${bc.piNote ? '<span class="pill ok">nota salvata</span>' : ""}</div></div>`;
    }
    if (k === "meta") {
      con = `<div class="cbar"><button class="sm" data-act="meta" data-t="com">💬 Commento Instagram</button><button class="ghost sm" data-act="meta" data-t="dm">Instagram DM</button><button class="ghost sm" data-act="meta" data-t="msg">Messenger</button></div><div class="tiny muted" style="margin-bottom:6px">Commento: risposta pubblica breve con il prezzo del listino, poi continua in privato. Tutto finisce nella stessa Inbox.</div>${miniChat(ui.metaConv && E.conv(ui.metaConv), esc, h)}`;
    }
    if (k === "wa") {
      con = `<form id="waForm" class="cbar"><input name="q" placeholder="Scrivi come una cliente su WhatsApp…" style="flex:1;min-width:220px"><button class="sm">Invia</button></form>
        <div class="sim" style="margin-bottom:8px">${["Quanto costa la giornata viso?", "Fate il laser alle ascelle? Vorrei prenotare a Olbia", "Che giorni siete a Sassari?", "Mi chiamate voi?"].map(q => `<button class="ghost sm" data-act="waq">${esc(q)}</button>`).join("")}</div>
        <div class="cbar"><button class="sm" data-act="wacall" ${ui.waConv ? "" : "disabled"}>📞 Offri una chiamata</button><button class="ghost sm" data-act="wacall2" ${ui.waConv ? "" : "disabled"}>La cliente risponde «chiamami»</button><a class="gbtn ghost" href="#voce">🎙️ Avvia chiamata di prova (Demo voce)</a></div>${miniChat(ui.waConv && E.conv(ui.waConv), esc, h)}`;
    }
    return note("un agente per reparto: Call center e lead, Amministrazione, Booking, Commerciale, Operatrici cabina, Operatori PI, Meta, Gestione WhatsApp con risposte automatiche o chiamate.",
      "ogni reparto ha la sua console. Non sono 8 sistemi separati: scrivono nella <b>stessa Inbox</b> e nella <b>stessa agenda</b> (niente doppie prenotazioni tra reparti) e ti avvisano nella stessa chat WhatsApp e Telegram.") +
      `<div class="agchips">${AGENTI.map(a => `<button data-act="ag" data-k="${a.k}" class="${a.k === k ? "on" : ""}"><span>${a.ic}</span>${esc(a.n)}${a.pi ? ' <i class="pill tbc">da definire</i>' : ""}</button>`).join("")}</div>
      <div class="card console"><div class="con-h"><div><h3>${A.ic} ${esc(A.n)}</h3><div class="small muted">${esc(A.fa)}</div></div><span class="tiny muted">Scrive in: ${esc(A.dove)}</span></div>${con}</div>`;
  }

  function proBody(bc, esc, h) {
    const sd = bc.proSede, days = E.days(sd), day = bc.proDay && days.includes(bc.proDay) ? bc.proDay : days[0]; bc.proDay = day;
    const oc = occupazione(sd, day), U = urgenze(), T = memorandum(), tb = tabella(sd, day);
    const apps = E.S.bookings.filter(b => b.sede === sd && b.day === day && b.stato !== "cancellato").sort((a, b) => a.start - b.start);
    const bar = (l, p, n) => `<div class="obar"><span>${esc(l)}</span><div class="bar"><i style="width:${p}%"></i></div><b>${p}%</b><span class="tiny muted">${n} app.</span></div>`;
    return note("monitorare l'operatività, tabelle di marcia per le operatrici, urgenze separate dalle priorità, memorandum dei compiti non svolti e riprogrammati, avvisi agli operatori su orari e annullamenti.",
      "un cruscotto vivo che legge l'agenda e le notifiche della demo. Operatrici e cabine sono esempi (A–M).") +
    `<div class="cbar" style="margin:12px 0"><select id="proSe">${opts(D.sedi.map(s => [s.id, s.nome]), sd)}</select><select id="proDay">${giorniOpts(sd, day)}</select><button class="sm" data-act="taball">📲 Invia tabelle di marcia a tutte (simulazione)</button></div>
    <div class="grid g4"><div class="kpi"><b class="bcnum">${oc.sede}%</b><span>occupazione ${E.sedeOf(sd).nome}</span></div><div class="kpi"><b class="bcnum">${oc.n}</b><span>appuntamenti del giorno</span></div><div class="kpi"><b class="bcnum" style="color:#a23530">${U.filter(x => x.u).length}</b><span>urgenze adesso</span></div><div class="kpi"><b class="bcnum">${U.filter(x => !x.u).length}</b><span>priorità di oggi</span></div></div>
    <div class="grid g2" style="margin-top:12px"><div class="card"><h3>🚨 Urgenze (adesso)</h3>${U.filter(x => x.u).map(x => `<div class="rule"><span class="ic">🔴</span><div><b>${esc(x.t)}</b><div class="tiny muted">${esc(x.chi)}</div></div></div>`).join("") || '<div class="muted small">Nessuna urgenza.</div>'}</div>
      <div class="card"><h3>📌 Priorità (oggi)</h3>${U.filter(x => !x.u).slice(0, 9).map(x => `<div class="rule"><span class="ic">🟡</span><div>${esc(x.t)}<div class="tiny muted">${esc(x.chi)}</div></div></div>`).join("") || '<div class="muted small">Nessuna.</div>'}</div></div>
    <div class="grid g2" style="margin-top:12px"><div class="card"><h3>📊 Operatività · ${E.sedeOf(sd).nome}, ${esc(dayTxt(sd, day))}</h3><div class="tiny muted">per operatrice</div>${oc.op.map(o => bar(o.k, o.p, o.n)).join("")}<div class="tiny muted" style="margin-top:6px">per cabina</div>${oc.cab.map(o => bar(o.k, o.p, o.n)).join("")}
        <h4 style="margin:12px 0 4px">Appuntamenti del giorno</h4><div class="aplist">${apps.map(b => `<div class="tm-row"><b>${E.hhmm(b.start)}</b> ${esc(b.cliente.replace(" (esempio)", ""))} · ${b.cabina} · ${esc(b.op)} ${stPill(b.stato)}${ritardo(b) ? ` <span class="pill red">in ritardo</span> <button class="ghost sm" data-act="st" data-b="${b.id}" data-s="arrivata">Arrivata</button> <button class="ghost sm" data-act="st" data-b="${b.id}" data-s="non presentata">Non presentata</button>` : ""}</div>`).join("") || '<div class="muted small">Nessun appuntamento.</div>'}</div></div>
      <div class="card"><h3>🗒️ Memorandum compiti</h3><form id="tkForm" class="cbar"><input name="t" placeholder="Nuovo compito (es. richiamare una cliente)" style="flex:1"><select name="chi">${opts(["Amministrazione", "Booking", "Call center", ...E.sedeOf(sd).operatrici].map(x => [x, x]), "Booking")}</select><button class="sm">Aggiungi</button></form>
        ${T.map(t => `<div class="rule"><span class="ic">${t.stato === "fatto" ? "✅" : t.stato === "non svolto" ? "⏰" : t.stato === "riprogrammato" ? "🔁" : "•"}</span><div style="flex:1"><b>${esc(t.txt)}</b><div class="tiny muted">${esc(t.chi)} · ${E.sedeOf(t.sede).nome} · ${esc(t.stato)} · scadenza ${new Date(t.due).getDate()}/${new Date(t.due).getMonth() + 1} ${h.clock(t.due)}${t.rip ? ` · riprogrammato ${t.rip} ${t.rip === 1 ? "volta" : "volte"}` : ""}</div></div>${t.stato !== "fatto" ? `<button class="ghost sm" data-act="trip" data-t="${t.id}">Riprogramma</button> <button class="sm" data-act="tdone" data-t="${t.id}">Fatto</button>` : ""}</div>`).join("")}</div></div>
    <div class="card" style="margin-top:12px"><h3>📋 Tabelle di marcia · ${E.sedeOf(sd).nome}, ${esc(dayTxt(sd, day))}</h3><div class="grid g3">${tb.map(x => `<div class="fu-it"><div style="display:flex;justify-content:space-between;gap:6px;align-items:center"><b>${esc(x.op)} (esempio)</b><button class="ghost sm" data-act="tab1" data-op="${x.op}">📲 Invia</button></div>${x.list.map(b => `<div class="small">${E.hhmm(b.start)}–${E.hhmm(b.start + b.dur)} · ${esc(b.cliente.replace(" (esempio)", ""))} · ${esc(E.svcName(E.servOf(b.servizio)))} · ${b.cabina}</div>`).join("") || '<div class="small muted">Nessun appuntamento</div>'}</div>`).join("")}</div>
      <h4 style="margin:12px 0 4px">🔔 Avvisi agli operatori (orari, spostamenti, annullamenti)</h4>${avvisiOperatori().slice(0, 6).map(n => `<div class="small">• <b>${esc(n.title)}</b>: ${esc(n.text.split("\n")[0])}</div>`).join("") || '<div class="small muted">Nessun avviso ancora: quando sposti o annulli un appuntamento (Booking, Agenda o la cliente), l\'operatrice interessata riceve l\'avviso.</div>'}</div>`;
  }

  function cliBody(bc, esc, h) {
    if (!ui.cliAgent) ui.cliAgent = G.LocalAgent.create(ui.cliCh);
    const CH = [["whatsapp", "WhatsApp"], ["instagram", "Instagram DM"], ["facebook", "Messenger"], ["commento", "Commento IG/FB"], ["sms", "SMS (senza emoji)"]];
    const st = ui.cliAgent.st, b = st.booking || st.moving, cur = b && E.S.bookings.find(z => z.id === b.id);
    const quick = st.step === "pick" && st.offered.length ? st.offered.map(o => `<button class="sm" data-act="clisay" data-q="alle ${E.hhmm(o.start)}">${E.hhmm(o.start)}</button>`).join("") : st.step === "confirm" ? `<button class="sm" data-act="clisay" data-q="Sì, va bene">Sì, va bene</button>` : "";
    return note("risponde ai messaggi, rimodula gli appuntamenti, risolve lamentele piccole e medie, ricorda gli appuntamenti, risponde su Meta, commenti e SMS, indicazioni sulle sedi.",
      "usa solo il listino; sposta davvero l'appuntamento sull'agenda unica (stesso controllo anti-overbooking) e avvisa l'operatrice; lamentele piccole: scuse + proposta concreta + avviso allo staff; problemi sulla pelle o reclami gravi: subito a una persona, nessun consiglio medico. Indirizzi veri solo per Cagliari e Olbia.") +
    `<div class="chat-layout" style="margin-top:12px"><div class="phone th-${ui.cliCh === "commento" || ui.cliCh === "sms" ? "web" : ui.cliCh}"><div class="p-head"><img src="img/logo.jpg" alt=""><div class="t"><b>Beauty Clinic – Operatore AI cliente</b><span>${esc(D.canali[ui.cliCh].nome)}</span></div></div>
      <div class="p-body" id="cliBody">${ui.cliMsgs.map(m => `<div class="msg ${m.w}">${esc(m.t)}</div>`).join("") || `<div class="msg sys">Scegli un canale e uno scenario, o scrivi.</div>`}</div>
      ${quick ? `<div class="p-quick">${quick}</div>` : ""}<form class="p-input" id="cliForm"><input id="cliIn" placeholder="Scrivi come una cliente…" autocomplete="off"><button>➤</button></form></div>
    <div class="card"><h3>Canale</h3><div class="chips" id="cliCh">${CH.map(([k, l]) => `<button data-c="${k}" class="${k === ui.cliCh ? "on" : ""}">${h.chB(k)} ${l}</button>`).join("")} <a class="gbtn ghost" href="#voce">${h.chB("telefono")} Telefono (Demo voce)</a></div>
      <h3>Scenari</h3><div class="sim">${["Ho un appuntamento, devo spostarlo", "Mi ricordi quando ho l'appuntamento?", "Ieri ho aspettato 30 minuti e nessuno mi ha avvisata, non va bene", "Dopo il trattamento ho un'irritazione", "Come arrivo alla sede di Olbia?", "Dov'è la sede di Milano?", "Quanto costa il laser total body uomo?", "Voglio annullare l'appuntamento"].map(q => `<button class="ghost" data-act="clisay" data-q="${esc(q)}">${esc(q)}</button>`).join("")}</div>
      <div class="apbox" style="margin-top:12px"><b class="small">🗓️ Appuntamento in agenda (verifica dal vivo)</b><div class="small" style="margin-top:4px">${cur ? `${esc(cur.cliente)} · ${esc(E.svcName(E.servOf(cur.servizio)))} · ${esc(dayTxt(cur.sede, cur.day))} ${E.hhmm(cur.start)} · ${E.sedeOf(cur.sede).nome} · ${cur.cabina} · ${esc(cur.op)} ${stPill(cur.stato)} <a href="#agenda">Agenda →</a>` : '<span class="muted">«Ho un appuntamento, devo spostarlo» crea prima un appuntamento ESEMPIO, poi lo sposta davvero quando la cliente sceglie il nuovo orario.</span>'}</div></div></div></div>`;
  }

  const LEADN = ["Valeria B. (esempio)", "Sara M. (esempio)", "Laura D. (esempio)", "Elena S. (esempio)", "Chiara P. (esempio)"];
  function bind(el, h) {
    const bc = init(), re = () => render(el, h), $ = s => el.querySelector(s);
    const say = async q => { if (!q || !q.trim()) return;
      const a = ui.cliAgent;
      if (/^Ho un appuntamento/.test(q) && !a.st.booking) { const sv = D.listino.find(x => /laser donna/.test(x.cat) && x.n === "Ascelle");
        for (const d of E.days("cagliari")) { const sl = E.availableSlots("cagliari", d, sv.dur); if (sl.length) { const r = await E.book({ sede: "cagliari", day: d, start: sl[0], dur: sv.dur, servizio: sv.id, cliente: "Serena V. (esempio)", canale: ui.cliCh, stato: "confermato" }); if (r.ok) { a.st.booking = r.booking; a.st.svc = sv; ui.cliMsgs.push({ w: "sys", t: `Appuntamento ESEMPIO in agenda: ${E.svcName(sv)}, ${dayTxt("cagliari", d)} ${E.hhmm(sl[0])}, Cagliari` }); } break; } } }
      ui.cliMsgs.push({ w: "in", t: q }); const out = await a.reply(q); out.forEach(o => ui.cliMsgs.push({ w: typeof o === "string" ? "out" : "auto", t: typeof o === "string" ? o : o.text }));
      re(); const bb = $("#cliBody"); if (bb) bb.scrollTop = bb.scrollHeight; };
    el.onclick = async e => {
      const sb = e.target.closest("#bcSub button"); if (sb) { bc.sub = sb.dataset.s; E.save(); re(); window.scrollTo({ top: 0 }); return; }
      const cc = e.target.closest("#cliCh button"); if (cc) { ui.cliCh = cc.dataset.c; ui.cliAgent = G.LocalAgent.create(ui.cliCh); ui.cliMsgs = []; re(); return; }
      const b = e.target.closest("[data-act]"); if (!b || b.tagName === "SELECT" || b.tagName === "INPUT") return;
      const d = b.dataset, act = d.act;
      if (act === "selsc") { ui.selSc = d.s; re(); const f = $("#ldForm"); if (f) f.scrollIntoView({ block: "nearest", behavior: "smooth" }); return; }
      if (act === "acc") { b.disabled = true; await pagaAcconto(d.v); h.toast("Acconto online ricevuto (simulazione): appuntamenti prenotati sull'agenda unica"); re(); return; }
      if (act === "alt") { const r = await scegliAlternativa(d.v, +d.i, +d.t); h.toast(r && r.ok ? "Alternativa prenotata" : "Anche questo orario è stato preso: scegline un altro"); re(); return; }
      if (act === "mail") { emailModal(bc.emails.filter(m => m.vend === d.v), h.esc, h); return; }
      if (act === "goin") { location.hash = "inbox"; return; }
      if (act === "firme") { const r = controlloFirme(); h.toast(r.out.length ? r.out.join(" · ").slice(0, 160) : "Tutti i documenti sono firmati"); re(); return; }
      if (act === "cli") { clienteModal(bc.docs.find(x => x.id === d.d), h.esc, h, el); return; }
      if (act === "dormf") { bc.dormF = d.m; E.save(); re(); return; }
      if (act === "dzsend") { const t = inviaDormiente(d.d); h.toast(t.length > 90 ? "Messaggio inviato (simulazione): lo vedi in Inbox" : t); re(); return; }
      if (act === "dzrisp") { await rispondeDormiente(d.d); h.toast("Ha risposto: l'assistente le propone gli orari liberi"); re(); return; }
      if (act === "dzstop") { stopDormiente(d.d); h.toast("STOP: non le scriviamo più"); re(); return; }
      if (act === "dzbook") { const r = await prenotaDormiente(d.d, +d.i); h.toast(r && r.ok ? "Prenotato sull'agenda unica" : "Orario appena preso: ecco le alternative"); re(); return; }
      if (act === "campq") { const m = { "annuali-laser": "annuale laser", "annuale-dermo": "annuale dermo", controlli: "medicale con i dottori" }[d.k]; let n = 0; bc.dormienti.filter(x => x.motivo === m && x.inviati < 2 && x.stato !== "STOP" && !/prenotat|riattivata/.test(x.stato)).forEach(x => { inviaDormiente(x.id); n++; }); h.toast(n ? `${n} messaggi inviati (simulazione), regole rispettate` : "Coda già contattata: niente altri messaggi"); re(); return; }
      if (act === "lead") { leadDaAds(LEADN[E.S.leads.length % LEADN.length]); h.toast("Nuovo lead: in Richiamate 5' e nel Call center"); re(); return; }
      if (act === "lead6") { const now = E.now(); E.S.leads.filter(l => l.stato === "da_chiamare").forEach(l => { l.ts -= 6 * 60e3; if (now - l.ts > 5 * 60e3 && !l.alerted) { l.alerted = true; E.notify({ kind: "ritardo", title: "Lead non richiamato entro 5 minuti", text: `${l.nome} (${l.interesse}) aspetta da ${Math.floor((now - l.ts) / 60e3)} minuti. Chiami tu o faccio chiamare l'assistente?`, ref: l.id, actions: ["Chiamo io", "Fai chiamare l'assistente"] }); } }); E.emit({ type: "lead" }); re(); return; }
      if (act === "call" || act === "callai") { const l = E.leadCalled(d.l, act === "call" ? "Call center" : "Assistente vocale (simulazione)"); if (l && l.conv && act === "callai") E.addMsg(l.conv, "sys", "📞 Chiamata di prova dell'assistente vocale (simulazione: nessuna telefonata reale)."); h.toast(act === "call" ? "Segnata come chiamata dal call center" : "Simulazione: l'assistente vocale chiama il lead"); re(); return; }
      if (act === "meta") { const c = await metaDemo(d.t); ui.metaConv = c.id; h.toast("Gestito dall'agente Meta: lo trovi anche in Inbox"); re(); return; }
      if (act === "ag") { bc.agente = d.k; E.save(); re(); return; }
      if (act === "sub") { bc.sub = d.s; E.save(); re(); return; }
      if (act === "dbl") { const bk = ui.book, x = E.S.bookings.find(z => z.sede === bk.sede && z.day === bk.day && ["bloccato", "confermato"].includes(z.stato));
        if (!x) { ui.bkRes = "Nessun appuntamento da duplicare in questo giorno."; re(); return; }
        const r = await E.book({ sede: x.sede, day: x.day, start: x.start, dur: x.dur, servizio: x.servizio, cabina: x.cabina, op: x.op, cliente: "Prova doppia (esempio)", canale: "instagram" });
        ui.bkRes = r.ok ? "?" : `⛔ ${x.cabina} con ${x.op} alle ${E.hhmm(x.start)} è già di ${x.cliente}: richiesta rifiutata. Alternative: ${r.alternatives.map(E.hhmm).join(", ") || "nessuna"}.`; re(); return; }
      if (act === "bconf") { E.setStato(d.b, "confermato"); re(); return; }
      if (act === "bann") { E.setStato(d.b, "cancellato"); h.toast("Annullato: l'operatrice riceve l'avviso"); re(); return; }
      if (act === "prop") { const rr = ui.comm.r.filter(r => r.id && r.q > 0); if (!rr.length) { h.toast("Scegli almeno una voce"); return; } const c = proposta(ui.comm.cliente, rr, ui.comm.promo); ui.commConv = c.id; h.toast("Proposta inviata su WhatsApp (simulazione)"); re(); return; }
      if (act === "cassa") { ui.prefill = { cliente: ui.comm.cliente, righe: ui.comm.r.filter(r => r.id && r.q > 0) }; bc.sub = "gest"; re(); h.toast("Voci portate nella cassa: simula lo scontrino"); return; }
      if (act === "tab1" || act === "taball") { const ctx = bc.sub === "pro" ? { sede: bc.proSede, day: bc.proDay } : ui.cab; const n = inviaTabella(ctx.sede, ctx.day, act === "tab1" ? d.op : null); h.toast(`${n === 1 ? "Tabella inviata" : n + " tabelle inviate"} (simulazione)`); re(); return; }
      if (act === "st") { const x = E.setStato(d.b, d.s); if (d.s === "non presentata" && x) E.notify({ kind: "ritardo", title: "Cliente non presentata", text: `${x.cliente} · ${E.hhmm(x.start)} a ${E.sedeOf(x.sede).nome} (${x.cabina}, ${x.op}). Da richiamare per riprogrammare.`, ref: x.id }); re(); return; }
      if (act === "pi") { bc.piNote = ($("#piNote").value || "").trim(); E.save(); h.toast("Nota salvata nella demo"); re(); return; }
      if (act === "waq") { const c = await waAuto(b.textContent); if (/chiam/i.test(b.textContent)) offriChiamata(c.id); ui.waConv = c.id; re(); return; }
      if (act === "wacall") { offriChiamata(ui.waConv); re(); return; }
      if (act === "wacall2") { chiamataSimulata(ui.waConv); h.toast("Chiamata di prova (simulazione)"); re(); return; }
      if (act === "trip") { riprogramma(d.t); re(); return; }
      if (act === "tdone") { fatto(d.t); re(); return; }
      if (act === "clisay") { say(d.q); return; }
    };
    el.onsubmit = async e => {
      e.preventDefault(); const f = e.target, F = new FormData(f), id = f.id;
      if (id === "scForm") { const sc = simulaScontrino({ sede: F.get("sede"), consulente: F.get("consulente"), metodo: F.get("metodo"), righe: [0, 1].map(i => ({ id: F.get("r" + i), q: +F.get("q" + i) || 0 })).filter(r => r.id && r.q), cliente: (ui.prefill || {}).cliente });
        if (!sc) { h.toast("Scegli almeno una voce del listino"); return; } ui.selSc = sc.id; h.toast("Scontrino " + sc.numero + " arrivato (simulazione, non fiscale)"); re(); return; }
      if (id === "ldForm") { const res = $("#ldRes"), acc = F.get("acc") ? +F.get("acconto") : 0;
        if (F.get("acc") && !(acc > 0)) { res.innerHTML = '<span class="pill tbc">Scrivi l\'importo dell\'acconto (lo decidete voi) o togli la spunta</span>'; return; }
        const holds = [...f.querySelectorAll(".sedrow")].map(r => ({ servizio: r.dataset.sv, n: +r.dataset.n, dur: +r.dataset.dur, day: r.querySelector(".sd-day").value, start: r.querySelector(".sd-ora").value })).filter(x => x.day && x.start !== "").map(x => ({ ...x, start: +x.start }));
        for (let i = 0; i < holds.length; i++) for (let j = i + 1; j < holds.length; j++) if (holds[i].day === holds[j].day && E.overlap({ start: holds[i].start, dur: holds[i].dur }, { start: holds[j].start, dur: holds[j].dur })) { res.innerHTML = '<span class="pill red">Due sedute si sovrappongono nello stesso giorno: cambia un orario</span>'; return; }
        const v = caricaDaScontrino(ui.selSc, { cliente: F.get("cliente"), email: F.get("email"), tel: F.get("tel"), acconto: acc, sedute: holds }); ui.selSc = null; ui.prefill = null;
        h.toast(`Pacchetto caricato da ${v.scontrino}: riepilogo, ricevuta e documenti inviati (simulazione)`); re(); return; }
      if (id === "vForm") { const acc = +F.get("acconto") || 0; const v = await registraVendita({ cliente: F.get("cliente"), email: F.get("email"), tel: "", consulente: "Consulente B (esempio)", sede: F.get("sede"), metodo: F.get("metodo"), righe: [{ id: F.get("r0"), q: +F.get("q0") || 1 }], acconto: acc });
        h.toast(v ? `Registrata a mano: stesso scontrino ESEMPIO (${v.scontrino}) e stessa vendita` : "Scegli una voce"); re(); return; }
      if (id === "bkForm") { const bk = ui.book, sv = E.servOf(F.get("sv")), st = F.get("ora"); if (st === "" || st == null) { ui.bkRes = "Giorno pieno: scegli un altro giorno."; re(); return; }
        const r = await E.book({ sede: bk.sede, day: bk.day, start: +st, dur: sv.dur, servizio: sv.id, cliente: F.get("cliente") || "Cliente (esempio)", canale: "staff" });
        ui.bkRes = r.ok ? `✓ Prenotato ${E.dayLabel(bk.day)} ${E.hhmm(+st)} · ${r.booking.cabina} · ${r.booking.op}: è già in Agenda e Prenotazioni.` : `⛔ Posto appena preso. Alternative: ${r.alternatives.map(E.hhmm).join(", ") || "nessuna"}`; re(); return; }
      if (id === "cmForm") { ui.comm = { cliente: F.get("cliente"), r: [0, 1].map(i => ({ id: F.get("r" + i), q: +F.get("q" + i) || 0 })), promo: F.get("promo") || "" }; re(); return; }
      if (id === "waForm") { const q = (F.get("q") || "").trim(); if (!q) return; const c = await waAuto(q); if (/chiam/i.test(q)) offriChiamata(c.id); ui.waConv = c.id; re(); return; }
      if (id === "tkForm") { const t = (F.get("t") || "").trim(); if (!t) return; bc.tasks.unshift({ id: "t" + bc.seq++, txt: t, sede: bc.proSede, chi: F.get("chi"), due: E.now() + 3 * 3600e3, stato: "da fare", rip: 0 }); E.emit({ type: "bc" }); re(); return; }
      if (id === "cliForm") { const i = $("#cliIn"); const v = i.value; i.value = ""; say(v); return; }
    };
    el.onchange = async e => {
      const t = e.target;
      if (t.classList.contains("sd-day")) { const row = t.closest(".sedrow"), o = row.querySelector(".sd-ora"), sc = init().scontrini.find(s => s.id === ui.selSc);
        if (!t.value || !sc) { o.innerHTML = '<option value="">ora</option>'; o.disabled = true; return; }
        const sl = E.availableSlots(sc.sede, t.value, +row.dataset.dur); o.innerHTML = sl.map(m => `<option value="${m}">${E.hhmm(m)}</option>`).join("") || '<option value="">pieno</option>'; o.disabled = !sl.length; return; }
      if (t.name === "acc" && t.closest("#ldForm")) { $("#sedBox").style.display = t.checked ? "" : "none"; return; }
      if (t.dataset.promo) { bc.promo[t.dataset.promo] = t.value; E.save(); re(); return; }
      if (t.closest("#bkForm") && ["sede", "sv", "day"].includes(t.name)) { ui.book[t.name] = t.value; if (t.name === "sede") ui.book.day = E.days(t.value)[0]; ui.bkRes = ""; re(); return; }
      if (t.dataset.mv) { if (!t.value) return; const r = await E.move(t.dataset.mv, ui.book.day, +t.value); ui.bkRes = r.ok ? `✓ Spostato alle ${E.hhmm(+t.value)}: avviso a ${r.booking.op} e nuova conferma alla cliente.` : "⛔ Non disponibile: scegli un altro orario."; re(); return; }
      if (t.dataset.cab) { ui.cab[t.dataset.cab] = t.value; if (t.dataset.cab === "sede") { ui.cab.day = E.days(t.value)[0]; ui.cab.op = E.sedeOf(t.value).operatrici[0]; } re(); return; }
      if (t.id === "proSe") { bc.proSede = t.value; bc.proDay = null; re(); return; }
      if (t.id === "proDay") { bc.proDay = t.value; re(); return; }
    };
    const bb = $("#cliBody"); if (bb) bb.scrollTop = bb.scrollHeight;
  }

  G.BCProg = { render, init, ui, AZIENDA, seduteOf, registraVendita, simulaScontrino, caricaDaScontrino, pagaAcconto, scegliAlternativa, riepilogo, appText, ricevutaPdf, documentoPdf, pdfBytes,
    apriDoc, firmaDoc, controlloFirme, inviaDormiente, stopDormiente, rispondeDormiente, prenotaDormiente, msgDormiente, MOTIVI, campagnaTesto, CAMPAGNE, CANALI_MKT, PIANO, leadDaAds, metaDemo,
    AGENTI, agenteDemo, proposta, waAuto, offriChiamata, chiamataSimulata, occupazione, urgenze, tabella, tabellaTesto, inviaTabella, memorandum, riprogramma, fatto, avvisiOperatori, ritardo };
})(typeof window !== "undefined" ? window : globalThis);
