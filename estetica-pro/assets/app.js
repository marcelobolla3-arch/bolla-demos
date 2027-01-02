(function () {
  const pack = JSON.parse(document.getElementById("pack").textContent);
  const t = pack.t;
  const KEY = "bolla-estetica-pro-v2-" + pack.lang;
  const app = document.getElementById("app");
  const drawer = document.getElementById("drawer");
  const toastEl = document.getElementById("toast");
  const views = ["home", "assist", "booking", "quotes", "crm", "agenda"];

  const seed = () => JSON.parse(JSON.stringify(pack.seed));
  let state = load();
  let draft = { interest: pack.interests[0].id, day: "", slot: "", name: "" };
  let firstPaint = true;
  let lastView = "";

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.leads && parsed.quotes && parsed.bookings && parsed.chat) return parsed;
      }
    } catch (e) {}
    return seed();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function track(name) {
    if (typeof window.bsTrack === "function") window.bsTrack("/" + name, name);
  }
  function toast(text) {
    toastEl.hidden = false;
    toastEl.textContent = text;
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { toastEl.hidden = true; }, 2400);
  }
  function nowLabel() {
    return new Date().toLocaleString(pack.locale, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  }
  function notify(text, view) {
    state.notifications.unshift({ id: "n" + Date.now(), text, view: view || "home", read: false, at: nowLabel() });
    save();
    paintBadge();
  }
  function paintBadge() {
    const n = state.notifications.filter((item) => !item.read).length;
    document.getElementById("noteCount").textContent = n ? String(n) : "";
  }
  function interestName(id) {
    const item = pack.interests.find((entry) => entry.id === id);
    return item ? item.name : id;
  }
  function stageLabel(stage) {
    return (t.stages && t.stages[stage]) || stage;
  }
  function quoteLabel(status) {
    return (t.quoteStatus && t.quoteStatus[status]) || status;
  }
  function taken(day, slot) {
    return state.bookings.some((item) => item.day === day && item.slot === slot && item.status !== "cancelled");
  }
  function freeSlots(limit) {
    const open = [];
    pack.days.forEach((day) => {
      pack.slots.forEach((slot) => {
        if (!taken(day, slot)) open.push({ day, slot });
      });
    });
    return open.slice(0, limit || 3);
  }
  function dayInText(day) {
    if (pack.lang === "de") return day;
    return String(day).charAt(0).toLocaleLowerCase(pack.locale) + String(day).slice(1);
  }
  function fill(template, values) {
    return String(template).replace(/\{(\w+)\}/g, (_, key) => values[key] ?? "");
  }
  function promptMatches(prompt, lower) {
    const keys = Array.isArray(prompt.match) ? prompt.match : [prompt.match];
    return keys.some((key) => key && lower.includes(String(key).toLowerCase()));
  }

  function route() {
    const hash = (location.hash || "#home").slice(1);
    const view = hash.split("/")[0];
    return views.includes(view) ? view : "home";
  }
  function go(view) {
    location.hash = view;
  }

  function render() {
    const view = route();
    document.querySelectorAll(".tabs a").forEach((a) => a.classList.toggle("on", a.dataset.view === view));
    app.querySelectorAll(".view").forEach((node) => node.classList.remove("on"));
    const map = { home: renderHome, assist: renderAssist, booking: renderBooking, quotes: renderQuotes, crm: renderCrm, agenda: renderAgenda };
    map[view]();
    paintBadge();
    if (firstPaint) {
      firstPaint = false;
      lastView = view;
      window.scrollTo(0, 0);
    } else if (view !== lastView) {
      lastView = view;
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function renderHome() {
    const el = document.getElementById("home");
    const openLeads = state.leads.filter((lead) => lead.stage !== "closed").length;
    const openQuotes = state.quotes.filter((quote) => quote.status !== "accepted" && quote.status !== "closed").length;
    el.innerHTML = `
      <section class="hero">
        <img src="../assets/img/hero.webp" alt="">
        <div class="in">
          <div class="kicker">${t.kicker}</div>
          <h1>${t.heroTitle}</h1>
          <p>${t.heroLead}</p>
          <div class="row">
            <button class="btn warm" data-go="assist">${t.openAssist}</button>
            <button class="btn ghost" data-go="booking">${t.openBooking}</button>
          </div>
        </div>
      </section>
      <div class="grid g4">
        <div class="card kpi"><b>${openLeads}</b><span>${t.kpiLeads}</span></div>
        <div class="card kpi"><b>${state.bookings.filter((item) => item.status !== "cancelled").length}</b><span>${t.kpiBookings}</span></div>
        <div class="card kpi"><b>${openQuotes}</b><span>${t.kpiQuotes}</span></div>
        <div class="card kpi"><b>${state.leads.filter((lead) => lead.stage === "follow").length}</b><span>${t.kpiFollow}</span></div>
      </div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card">
          <h2>${t.today}</h2>
          ${state.bookings.slice(0, 4).map((item) => `<p><span class="pill">${item.day} · ${item.slot}</span> ${escapeHtml(item.name)} · ${escapeHtml(interestName(item.interest))}</p>`).join("")}
        </div>
        <div class="card">
          <h2>${t.spacesTitle}</h2>
          <p class="muted">${t.spacesLead}</p>
        </div>
      </div>
      <div class="card" style="margin-top:12px">
        <div class="spaces">
          <figure><img src="../assets/img/wait.webp" alt=""><figcaption>${t.spaceWait}</figcaption></figure>
          <figure><img src="../assets/img/consult.webp" alt=""><figcaption>${t.spaceConsult}</figcaption></figure>
          <figure><img src="../assets/img/room.webp" alt=""><figcaption>${t.spaceRoom}</figcaption></figure>
          <figure><img src="../assets/img/detail.webp" alt=""><figcaption>${t.spaceDetail}</figcaption></figure>
        </div>
      </div>`;
    el.classList.add("on");
  }

  function renderAssist() {
    const el = document.getElementById("assist");
    const offer = state.offer;
    el.innerHTML = `<div class="grid g2">
      <div class="phone">
        <div class="phone-head"><b>${pack.clinic}</b><span>22:40 · WhatsApp</span></div>
        <div class="chat" id="chat">
          ${state.chat.map((m) => `<div class="msg ${m.who}">${escapeHtml(m.text)}</div>`).join("")}
          ${offer ? `<div class="slot-row">${offer.slots.map((item) => `<button class="btn" type="button" data-chat-slot="${item.day}|${item.slot}">${item.day} · ${item.slot}</button>`).join("")}</div>` : ""}
        </div>
        <div class="chips" id="chips">${pack.prompts.map((p) => `<button class="btn ghost" data-prompt="${p.id}">${escapeHtml(p.q)}</button>`).join("")}</div>
        <form class="composer" id="chat-form"><input id="chat-input" maxlength="240" placeholder="${state.awaitingName ? t.namePlaceholder : t.placeholder}" autocomplete="off"><button class="btn warm" type="submit">${t.send}</button></form>
      </div>
      <div class="card">
        <h2>${t.assistTitle}</h2>
        <p class="muted">${t.assistLead}</p>
        <div id="lead">${state.lastLead ? leadSummary(state.lastLead) : `<p class="muted">${t.leadEmpty}</p>`}</div>
      </div>
    </div>`;
    el.classList.add("on");
    const chat = document.getElementById("chat");
    chat.scrollTop = chat.scrollHeight;
  }

  function leadSummary(lead) {
    return `<article class="lead">
      <b>${escapeHtml(lead.name)}</b>
      <dl>
        <dt>${escapeHtml(t.interestLabel || t.interest)}</dt><dd>${escapeHtml(lead.interest || lead.need)}</dd>
        <dt>${t.stage}</dt><dd>${escapeHtml(stageLabel(lead.stage))}</dd>
        <dt>${t.nextStep}</dt><dd>${escapeHtml(lead.next || t.nextDefault)}</dd>
      </dl>
    </article>`;
  }

  function renderBooking() {
    const el = document.getElementById("booking");
    const days = pack.days;
    if (!draft.day) draft.day = days[0];
    el.innerHTML = `<div class="grid g2">
      <div class="card">
        <h2>${t.bookingTitle}</h2>
        <p class="muted">${t.bookingLead}</p>
        <div class="field"><label for="interest">${t.interest}</label>
          <select id="interest">${pack.interests.map((item) => `<option value="${item.id}" ${item.id === draft.interest ? "selected" : ""}>${item.name}</option>`).join("")}</select>
        </div>
        <div class="field"><label for="patient">${t.patientName}</label>
          <input id="patient" maxlength="60" value="${escapeAttr(draft.name)}" placeholder="${t.patientPlaceholder}" autocomplete="name">
        </div>
        <p class="small muted">${t.pickDay}</p>
        <div class="slots" id="days">${days.map((day) => `<button class="slot ${day === draft.day ? "on" : ""}" type="button" data-day="${day}">${day}</button>`).join("")}</div>
        <p class="small muted" style="margin-top:12px">${t.pickSlot}</p>
        <div class="slots" id="slots">${pack.slots.map((slot) => {
          const busy = taken(draft.day, slot);
          return `<button class="slot ${slot === draft.slot ? "on" : ""}" type="button" data-slot="${slot}" ${busy ? "disabled" : ""}>${slot}${busy ? " · " + t.busy : ""}</button>`;
        }).join("")}</div>
        <button class="btn" id="book" type="button" style="margin-top:14px">${t.bookCta}</button>
        <div class="okbox" id="bookOk">${state.lastBooking ? escapeHtml(state.lastBooking) : ""}</div>
      </div>
      <div class="card">
        <h3>${t.bookingSideTitle}</h3>
        <p class="muted">${t.bookingSide}</p>
      </div>
    </div>`;
    el.classList.add("on");
  }

  function renderQuotes() {
    const el = document.getElementById("quotes");
    el.innerHTML = `<div class="card">
      <h2>${t.quotesTitle}</h2>
      <p class="muted">${t.quotesLead}</p>
      <div class="table-wrap"><table class="quote-table">
        <thead><tr><th>${t.quoteRef}</th><th>${t.patient}</th><th>${t.interest}</th><th>${t.quoteState}</th><th>${t.nextStep}</th><th></th></tr></thead>
        <tbody>${state.quotes.map((quote) => `<tr>
          <td>${escapeHtml(quote.ref)}</td>
          <td>${escapeHtml(quote.name)}</td>
          <td>${escapeHtml(quote.interest)}</td>
          <td><span class="pill ${quote.status === "follow" ? "warn" : quote.status === "accepted" ? "ok" : ""}">${quoteLabel(quote.status)}</span></td>
          <td>${escapeHtml(quote.next)}</td>
          <td><button class="btn ghost" type="button" data-follow="${quote.id}">${t.markFollow}</button></td>
        </tr>`).join("")}</tbody>
      </table></div>
    </div>`;
    el.classList.add("on");
  }

  function renderCrm() {
    const el = document.getElementById("crm");
    const stages = ["new", "consult", "quote", "follow", "closed"];
    el.innerHTML = `<div class="card">
      <div class="row" style="justify-content:space-between"><h2>${t.crmTitle}</h2><button class="btn" data-go="assist">${t.openAssist}</button></div>
      <p class="muted">${t.crmLead}</p>
      <div class="kanban">${stages.map((stage) => `<div class="col"><h3>${stageLabel(stage)}</h3>${state.leads.filter((lead) => lead.stage === stage).map(leadCard).join("") || `<p class="small muted">${t.empty}</p>`}</div>`).join("")}</div>
    </div>`;
    el.classList.add("on");
  }

  function leadCard(lead) {
    return `<article class="lead"><b>${escapeHtml(lead.name)}</b><div class="small muted">${escapeHtml(lead.interest || lead.need)}</div><div class="small">${escapeHtml(lead.next || "")}</div>
      <label class="small">${t.stage}<select data-lead-stage="${lead.id}">${["new", "consult", "quote", "follow", "closed"].map((stage) => `<option value="${stage}" ${lead.stage === stage ? "selected" : ""}>${stageLabel(stage)}</option>`).join("")}</select></label></article>`;
  }

  function renderAgenda() {
    const el = document.getElementById("agenda");
    el.innerHTML = `<div class="card">
      <h2>${t.agendaTitle}</h2>
      <p class="muted">${t.agendaLead}</p>
      <div class="table-wrap"><table>
        <thead><tr><th>${t.day}</th><th>${t.hour}</th><th>${t.patient}</th><th>${t.interest}</th><th>${t.quoteState}</th></tr></thead>
        <tbody>${state.bookings.map((item) => `<tr>
          <td>${escapeHtml(item.day)}</td>
          <td>${escapeHtml(item.slot)}</td>
          <td>${escapeHtml(item.name)}</td>
          <td>${escapeHtml(interestName(item.interest))}</td>
          <td><span class="pill ok">${t.confirmed}</span></td>
        </tr>`).join("")}</tbody>
      </table></div>
    </div>`;
    el.classList.add("on");
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  function escapeAttr(value) {
    return escapeHtml(value);
  }

  function addChat(who, text) {
    state.chat.push({ who, text });
  }

  function upsertLead(lead) {
    const existing = state.leads.find((item) => item.id === lead.id || (item.name === lead.name && item.interest === lead.interest && lead.name !== t.guestName));
    if (existing && lead.name !== t.guestName) {
      Object.assign(existing, lead, { id: existing.id });
      state.lastLead = existing;
      return existing;
    }
    if (state.lastLead && state.lastLead.name === t.guestName && lead.name === t.guestName) {
      Object.assign(state.lastLead, lead, { id: state.lastLead.id });
      return state.lastLead;
    }
    state.leads.unshift(lead);
    state.lastLead = lead;
    return lead;
  }

  function qualify(prompt, trackId) {
    state.offer = null;
    state.awaitingName = null;
    addChat("out", prompt.q);
    addChat("in", prompt.a);
    const lead = upsertLead({
      id: "lead-" + Date.now(),
      name: prompt.leadName,
      need: prompt.need,
      interest: prompt.interest,
      next: prompt.next,
      stage: prompt.stage || "new",
      channel: prompt.channel || "WhatsApp",
    });
    if (prompt.offerSlots) {
      const slots = freeSlots(3);
      if (slots.length) {
        state.offer = { interest: prompt.interestId || "first", slots, leadId: lead.id };
        lead.next = t.nextPickSlot;
        lead.stage = "new";
      }
    }
    if (prompt.handoff) notify(t.handoffNote + " " + lead.name, "crm");
    else notify(t.leadArrived + " " + lead.name, "crm");
    save();
    if (trackId) track("chat/" + trackId);
    render();
  }

  function chooseChatSlot(day, slot) {
    if (!state.offer || taken(day, slot)) return;
    const interest = state.offer.interest;
    state.offer = null;
    state.awaitingName = { day, slot, interest };
    addChat("out", day + " · " + slot);
    addChat("in", t.askName);
    if (state.lastLead) {
      state.lastLead.next = t.nextAskName;
      state.lastLead.interest = interestName(interest);
    }
    save();
    track("chat/slot");
    render();
  }

  function confirmChatName(name) {
    const pending = state.awaitingName;
    if (!pending) return;
    if (taken(pending.day, pending.slot)) {
      addChat("in", t.slotGone);
      state.awaitingName = null;
      state.offer = { interest: pending.interest, slots: freeSlots(3) };
      save();
      render();
      return;
    }
    state.bookings.unshift({
      id: "bk-" + Date.now(),
      name,
      interest: pending.interest,
      day: pending.day,
      slot: pending.slot,
      status: "confirmed",
    });
    const lead = state.lastLead || {};
    lead.name = name;
    lead.interest = interestName(pending.interest);
    lead.need = lead.interest + " · " + pending.day + " " + pending.slot;
    lead.stage = "consult";
    lead.next = fill(t.nextAfterBook, { day: dayInText(pending.day), slot: pending.slot });
    lead.channel = "WhatsApp";
    state.lastLead = lead;
    state.awaitingName = null;
    addChat("out", name);
    addChat("in", fill(t.bookedChat, { name, day: dayInText(pending.day), slot: pending.slot }));
    notify(t.bookingArrived + " " + name, "agenda");
    save();
    track("booking/confirm");
    render();
  }

  function book() {
    const name = (document.getElementById("patient").value || "").trim();
    draft.name = name;
    draft.interest = document.getElementById("interest").value;
    if (!name) { toast(t.needName); return; }
    if (!draft.slot) { toast(t.needSlot); return; }
    if (taken(draft.day, draft.slot)) { toast(t.slotTaken); draft.slot = ""; render(); return; }
    state.bookings.unshift({
      id: "bk-" + Date.now(),
      name,
      interest: draft.interest,
      day: draft.day,
      slot: draft.slot,
      status: "confirmed",
    });
    const lead = {
      id: "lead-" + Date.now(),
      name,
      need: interestName(draft.interest) + " · " + draft.day + " " + draft.slot,
      interest: interestName(draft.interest),
      next: fill(t.nextAfterBook, { day: dayInText(draft.day), slot: draft.slot }),
      stage: "consult",
      channel: t.webChannel,
    };
    state.leads.unshift(lead);
    state.lastLead = lead;
    state.lastBooking = fill(t.bookOk, { name, interest: interestName(draft.interest), day: dayInText(draft.day), slot: draft.slot });
    notify(t.bookingArrived + " " + name, "agenda");
    save();
    track("booking/confirm");
    draft.slot = "";
    render();
  }

  document.body.addEventListener("click", (event) => {
    const goBtn = event.target.closest("[data-go]");
    if (goBtn) { go(goBtn.dataset.go); track(goBtn.dataset.go); }
    const promptBtn = event.target.closest("[data-prompt]");
    if (promptBtn) {
      const prompt = pack.prompts.find((p) => p.id === promptBtn.dataset.prompt);
      if (prompt) qualify(prompt, prompt.id);
    }
    const chatSlot = event.target.closest("[data-chat-slot]");
    if (chatSlot) {
      const [day, slot] = chatSlot.dataset.chatSlot.split("|");
      chooseChatSlot(day, slot);
    }
    const dayBtn = event.target.closest("[data-day]");
    if (dayBtn) { draft.day = dayBtn.dataset.day; draft.slot = ""; render(); }
    const slotBtn = event.target.closest("[data-slot]");
    if (slotBtn && !slotBtn.disabled) { draft.slot = slotBtn.dataset.slot; render(); }
    if (event.target.id === "book") book();
    const follow = event.target.closest("[data-follow]");
    if (follow) {
      const quote = state.quotes.find((item) => item.id === follow.dataset.follow);
      if (quote) {
        quote.status = "follow";
        quote.next = t.followNext;
        const lead = state.leads.find((item) => item.name === quote.name);
        if (lead) { lead.stage = "follow"; lead.next = t.followNext; }
        notify(t.followDone + " " + quote.ref, "quotes");
        save();
        track("quote/follow");
        render();
      }
    }
    if (event.target.id === "noteBtn") {
      drawer.hidden = !drawer.hidden;
      drawer.innerHTML = `<div class="row" style="justify-content:space-between"><b>${t.notifications}</b><button class="btn ghost" id="closeDrawer">${t.close}</button></div>` +
        state.notifications.map((n) => `<p><b>${escapeHtml(n.text)}</b><br><span class="small muted">${escapeHtml(n.at)}</span></p>`).join("");
      state.notifications.forEach((n) => { n.read = true; });
      save();
      paintBadge();
      track("notifications");
    }
    if (event.target.id === "closeDrawer") drawer.hidden = true;
    const tab = event.target.closest(".tabs a");
    if (tab) track(tab.dataset.view);
  });

  document.body.addEventListener("change", (event) => {
    if (event.target.id === "interest") draft.interest = event.target.value;
    if (event.target.id === "patient") draft.name = event.target.value;
    if (event.target.dataset.leadStage) {
      const lead = state.leads.find((item) => item.id === event.target.dataset.leadStage);
      if (lead) { lead.stage = event.target.value; save(); track("crm/stage"); render(); }
    }
  });

  document.body.addEventListener("input", (event) => {
    if (event.target.id === "patient") draft.name = event.target.value;
  });

  document.body.addEventListener("submit", (event) => {
    if (event.target.id !== "chat-form") return;
    event.preventDefault();
    const input = document.getElementById("chat-input");
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    if (state.awaitingName) {
      confirmChatName(text);
      return;
    }
    const lower = text.toLowerCase();
    const prompt = pack.prompts.find((p) => promptMatches(p, lower)) || pack.fallback;
    qualify({ ...prompt, q: text }, "");
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    state = seed();
    draft = { interest: pack.interests[0].id, day: "", slot: "", name: "" };
    save();
    render();
    track("reset");
  });

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("hashchange", render);
  if (!state.chat.length) state.chat = [{ who: "in", text: t.hello }];
  render();
})();
