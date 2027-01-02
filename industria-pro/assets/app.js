(function () {
  const pack = JSON.parse(document.getElementById("pack").textContent);
  const t = pack.t;
  const KEY = "bolla-industria-pro-v2-" + pack.lang;
  const drawer = document.getElementById("drawer");
  const toastEl = document.getElementById("toast");
  const seed = () => JSON.parse(JSON.stringify(pack.seed));
  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.quotes && parsed.leads && parsed.orders) return parsed;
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
  function esc(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  }
  function money(value) {
    const n = Number(value);
    if (pack.currency === "CHF") return "CHF " + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, "'");
    return n.toFixed(2).replace(".", ",") + " €";
  }
  function productBySku(sku) {
    return pack.products.find((p) => p.sku.toLowerCase() === String(sku).toLowerCase());
  }
  function notify(text, view) {
    state.notifications.unshift({ id: "n" + Date.now(), text, view: view || "home", read: false, at: nowLabel() });
    save();
    paintBadge();
  }
  function nowLabel() {
    return new Date().toLocaleString(pack.locale, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
  }
  function paintBadge() {
    const n = state.notifications.filter((item) => !item.read).length;
    document.getElementById("noteCount").textContent = n ? String(n) : "";
  }

  const views = ["home", "stock", "quotes", "orders", "crm", "assist"];

  function route() {
    const hash = (location.hash || "#home").slice(1);
    const [view] = hash.split("/");
    return views.includes(view) ? view : "home";
  }
  function go(view) {
    location.hash = view;
  }

  function render() {
    const view = route();
    document.querySelectorAll(".tabs a").forEach((a) => a.classList.toggle("on", a.dataset.view === view));
    document.querySelectorAll(".view").forEach((node) => node.classList.remove("on"));
    ({ home: renderHome, stock: renderStock, quotes: renderQuotes, orders: renderOrders, crm: renderCrm, assist: renderAssist })[view]();
    paintBadge();
    window.scrollTo(0, 0);
    document.documentElement.scrollLeft = 0;
    document.body.scrollLeft = 0;
  }

  function renderHome() {
    const el = document.getElementById("home");
    const low = pack.products.filter((p) => p.stock < 20).length;
    el.innerHTML = `
      <section class="hero">
        <img src="../assets/img/hero.webp" alt="">
        <div class="in">
          <div class="kicker">${t.kicker}</div>
          <h1>${t.heroTitle}</h1>
          <p>${t.heroLead}</p>
          <div class="row">
            <button class="btn warm" data-go="stock">${t.openStock}</button>
            <button class="btn ghost" data-go="assist">${t.openAssist}</button>
          </div>
        </div>
      </section>
      <div class="grid g4">
        <div class="card kpi"><b>${pack.products.length}</b><span>${t.kpiSku}</span></div>
        <div class="card kpi"><b>${low}</b><span>${t.kpiLow}</span></div>
        <div class="card kpi"><b>${state.quotes.length}</b><span>${t.kpiQuotes}</span></div>
        <div class="card kpi"><b>${state.orders.filter((o) => o.status !== "delivered").length}</b><span>${t.kpiOrders}</span></div>
      </div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h2>${t.today}</h2>
          ${state.tasks.map((task) => `<div class="check"><input type="checkbox" data-task="${task.id}" ${task.done ? "checked" : ""}><div><b>${task.title}</b><div class="small muted">${task.when}</div></div></div>`).join("")}
        </div>
        <div class="card"><h2>${t.openOrdersTitle}</h2>
          ${state.orders.filter((o) => o.status !== "delivered").map((o) => `<article class="lead"><b>${o.id}</b><div class="small">${o.account} · ${o.dest}</div><span class="pill">${t.orderStatus[o.status]}</span></article>`).join("")}
          <p class="small muted">${t.demoNote}</p>
        </div>
      </div>`;
    el.classList.add("on");
  }

  function renderStock() {
    const el = document.getElementById("stock");
    const q = (state.stockQuery || "").toLowerCase();
    const rows = pack.products.filter((p) => !q || p.sku.toLowerCase().includes(q) || p.name.toLowerCase().includes(q));
    el.innerHTML = `<div class="card"><h2>${t.stockTitle}</h2><p class="muted">${t.stockLead}</p>
      <input class="search" id="stock-search" value="${state.stockQuery || ""}" placeholder="${t.stockPlaceholder}">
      <div class="grid g2" style="margin-top:12px">${rows.map((p) => `
        <article class="card product">
          <img src="../assets/img/${p.image}" alt="">
          <div>
            <b>${p.name}</b>
            <div class="small muted">${p.sku} · ${p.warehouse}</div>
            <p><span class="pill ${p.stock < 20 ? "warn" : "ok"}">${t.stock}: ${p.stock} ${p.unit}</span> <span class="pill">${money(p.price)} / ${p.unit}</span></p>
            <button class="btn" data-inquire="${p.sku}">${t.inquire}</button>
          </div>
        </article>`).join("") || `<p class="muted">${t.empty}</p>`}</div>
      <p class="small muted">${t.samplePrices}</p></div>`;
    el.classList.add("on");
  }

  function renderQuotes() {
    const el = document.getElementById("quotes");
    const draft = state.draft || [];
    const total = draft.reduce((sum, line) => {
      const p = productBySku(line.sku);
      return sum + (p ? p.price * line.qty : 0);
    }, 0);
    el.innerHTML = `<div class="grid g2">
      <div class="card"><h2>${t.quoteTitle}</h2><p class="muted">${t.quoteLead}</p>
        <label class="small">${t.product}</label>
        <select id="quote-sku">${pack.products.map((p) => `<option value="${p.sku}">${p.sku} · ${p.name}</option>`).join("")}</select>
        <label class="small">${t.qty}</label>
        <input id="quote-qty" type="number" min="1" value="10">
        <div class="row" style="margin-top:10px"><button class="btn" id="add-line" type="button">${t.addLine}</button>
        <button class="btn warm" id="make-quote" type="button">${t.makeQuote}</button></div>
        <div style="margin-top:12px">${draft.map((line, i) => {
          const p = productBySku(line.sku);
          return `<div class="lead"><b>${p.name}</b><div class="small">${line.qty} ${p.unit} · ${money(p.price * line.qty)}</div>
            <button class="btn ghost" data-drop="${i}">${t.remove}</button></div>`;
        }).join("") || `<p class="muted">${t.draftEmpty}</p>`}</div>
        <p><b>${t.total}: ${money(total)}</b></p>
        <p class="small muted">${t.samplePrices}</p>
      </div>
      <div class="card"><h2>${t.quoteList}</h2>
        ${state.quotes.map((q) => `<article class="lead"><b>${q.id}</b><div class="small muted">${q.account}</div>
          <div>${q.lines.map((l) => l.sku + " × " + l.qty).join(", ")}</div>
          <div class="small">${money(q.total)} · ${t.stages[q.stage]}</div></article>`).join("") || `<p class="muted">${t.quoteLead}</p>`}
        <img class="shot" src="../assets/img/counter.webp" alt="" style="margin-top:12px">
      </div></div>`;
    el.classList.add("on");
  }

  function renderOrders() {
    const el = document.getElementById("orders");
    const found = state.orderHit ? state.orders.find((o) => o.id === state.orderHit) : null;
    const steps = ["confirmed", "picking", "shipped", "delivered"];
    el.innerHTML = `<div class="grid g2">
      <div class="card"><h2>${t.orderTitle}</h2><p class="muted">${t.orderLead}</p>
        <input class="search" id="order-id" value="${state.orderQuery || ""}" placeholder="${t.orderPlaceholder}">
        <div class="row" style="margin-top:10px"><button class="btn" id="lookup-order" type="button">${t.lookup}</button></div>
        ${found ? `<div class="lead" style="margin-top:12px"><b>${found.id}</b><div class="small muted">${found.account} · ${found.dest}</div>
          <div class="timeline" style="margin-top:10px">${steps.map((step) => `<div class="step"><i class="dot ${steps.indexOf(found.status) >= steps.indexOf(step) ? "on" : ""}"></i><div><b>${t.orderStatus[step]}</b></div></div>`).join("")}</div>
          <p class="small">${found.note}</p></div>` : `<p class="muted" style="margin-top:12px">${state.orderMiss ? t.orderMiss : t.orderLead}</p>`}
      </div>
      <div class="card"><h2>${t.orderList}</h2>
        ${state.orders.map((o) => `<article class="lead"><b>${o.id}</b><div class="small">${o.account}</div>
          <span class="pill">${t.orderStatus[o.status]}</span>
          <button class="btn ghost" data-order="${o.id}">${t.lookup}</button></article>`).join("")}
        <img class="shot" src="../assets/img/factory.webp" alt="" style="margin-top:12px">
      </div></div>`;
    el.classList.add("on");
  }

  function renderCrm() {
    const el = document.getElementById("crm");
    const stages = ["new", "quoted", "ordered", "closed"];
    el.innerHTML = `<div class="card"><h2>${t.crmTitle}</h2><p class="muted">${t.crmLead}</p>
      <div class="kanban">${stages.map((stage) => `<div class="col"><h3>${t.stages[stage]}</h3>
        ${state.leads.filter((l) => l.stage === stage).map((l) => `<article class="lead"><b>${l.name}</b>
          <div class="small muted">${l.need}</div>
          <label class="small">${t.stage}<select data-lead-stage="${l.id}">${stages.map((s) => `<option value="${s}" ${l.stage === s ? "selected" : ""}>${t.stages[s]}</option>`).join("")}</select></label>
        </article>`).join("") || `<p class="small muted">${t.empty}</p>`}</div>`).join("")}</div></div>
      <div class="card" style="margin-top:12px"><h2>${t.accountsTitle}</h2>
        <div class="table-wrap"><table><thead><tr><th>${t.account}</th><th>${t.contact}</th><th>${t.city}</th><th>${t.lastOrder}</th></tr></thead>
        <tbody>${pack.accounts.map((a) => `<tr><td>${a.name}</td><td>${a.contact}</td><td>${a.city}</td><td>${a.last}</td></tr>`).join("")}</tbody></table></div>
        <p class="small muted">${t.demoData}</p></div>`;
    el.classList.add("on");
  }

  function renderAssist() {
    const el = document.getElementById("assist");
    el.innerHTML = `<div class="grid g2">
      <div class="phone">
        <div class="phone-head"><b>${pack.company}</b><span>21:40 · WhatsApp</span></div>
        <div class="chat" id="chat">${state.chat.map((m) => `<div class="msg ${m.who}">${esc(m.text)}</div>`).join("")}</div>
        <div class="chips" id="chips">${pack.prompts.map((p) => `<button class="btn ghost" data-prompt="${p.id}">${esc(p.q)}</button>`).join("")}</div>
        <form class="composer" id="chat-form"><input id="chat-input" maxlength="240" placeholder="${t.placeholder}" autocomplete="off"><button class="btn warm" type="submit">${t.send}</button></form>
      </div>
      <div class="card"><h2>${t.liveTitle}</h2><p class="muted">${t.liveLead}</p>
        <div class="live-step"><span class="small muted">${t.liveAsk}</span><b>${state.lastChat ? esc(state.lastChat.question) : t.liveWait}</b></div>
        <div class="live-step"><span class="small muted">${t.liveReply}</span><p>${state.lastChat ? esc(state.lastChat.reply) : t.liveWait}</p></div>
        <div class="live-step"><span class="small muted">${t.liveNext}</span><b>${state.lastChat ? esc(state.lastChat.lead) : t.leadEmpty}</b>${state.lastChat ? `<div class="small muted">${esc(state.lastChat.need)}</div>` : ""}</div>
      </div></div>`;
    el.classList.add("on");
    const chat = document.getElementById("chat");
    if (chat) chat.scrollTop = chat.scrollHeight;
  }

  function addChat(who, text) {
    state.chat.push({ who, text });
    save();
  }

  function answer(text) {
    const lower = text.toLowerCase();
    const prompt = pack.prompts.find((p) => lower.includes(p.match)) || pack.fallback;
    addChat("out", text);
    addChat("in", prompt.a);
    const lead = { id: "lead-" + Date.now(), name: prompt.leadName, need: prompt.need, stage: "new" };
    const existing = state.leads.find((item) => item.name === lead.name);
    state.lastLead = existing || lead;
    state.lastChat = { question: text, reply: prompt.a, lead: state.lastLead.name, need: state.lastLead.need };
    if (!existing) state.leads.unshift(lead);
    notify(t.leadArrived + " " + lead.name, "crm");
    save();
    track("assist-reply");
    render();
  }

  document.body.addEventListener("click", (event) => {
    const goBtn = event.target.closest("[data-go]");
    if (goBtn) { go(goBtn.dataset.go); track(goBtn.dataset.go); }
    const promptBtn = event.target.closest("[data-prompt]");
    if (promptBtn) {
      const prompt = pack.prompts.find((p) => p.id === promptBtn.dataset.prompt);
      if (prompt) answer(prompt.q);
    }
    const inquire = event.target.closest("[data-inquire]");
    if (inquire) {
      const p = productBySku(inquire.dataset.inquire);
      if (p) {
        state.leads.unshift({ id: "lead-" + Date.now(), name: t.inquiryName + " " + p.sku, need: t.stock + " " + p.name, stage: "new" });
        notify(t.inquirySaved + " " + p.sku, "crm");
        save();
        track("stock-inquire");
        toast(t.inquirySaved);
        render();
      }
    }
    if (event.target.id === "add-line") {
      const sku = document.getElementById("quote-sku").value;
      const qty = Math.max(1, Number(document.getElementById("quote-qty").value) || 1);
      state.draft = state.draft || [];
      state.draft.push({ sku, qty });
      save();
      track("quote-line");
      render();
    }
    if (event.target.id === "make-quote") {
      const draft = state.draft || [];
      if (!draft.length) { toast(t.draftEmpty); return; }
      const total = draft.reduce((sum, line) => sum + productBySku(line.sku).price * line.qty, 0);
      const quote = { id: pack.quotePrefix + "-" + (1000 + state.quotes.length + 1), account: t.walkIn, lines: draft.slice(), total, stage: "quoted" };
      state.quotes.unshift(quote);
      state.leads.unshift({ id: "lead-" + Date.now(), name: quote.account, need: quote.id, stage: "quoted" });
      state.draft = [];
      notify(t.quoteSaved + " " + quote.id, "quotes");
      save();
      track("quote-create");
      toast(t.quoteSaved);
      render();
    }
    const drop = event.target.closest("[data-drop]");
    if (drop) {
      state.draft.splice(Number(drop.dataset.drop), 1);
      save();
      render();
    }
    if (event.target.id === "lookup-order") lookupOrder(document.getElementById("order-id").value);
    const orderBtn = event.target.closest("[data-order]");
    if (orderBtn) lookupOrder(orderBtn.dataset.order);
    if (event.target.id === "noteBtn") {
      drawer.hidden = !drawer.hidden;
      drawer.innerHTML = `<div class="row" style="justify-content:space-between"><b>${t.notifications}</b><button class="btn ghost" id="closeDrawer">${t.close}</button></div>` +
        state.notifications.map((n) => `<p><b>${n.text}</b><br><span class="small muted">${n.at}</span></p>`).join("");
      state.notifications.forEach((n) => { n.read = true; });
      save();
      paintBadge();
      track("notifications");
    }
    if (event.target.id === "closeDrawer") drawer.hidden = true;
    const tab = event.target.closest(".tabs a");
    if (tab) track(tab.dataset.view);
  });

  function lookupOrder(raw) {
    const id = String(raw || "").trim().toUpperCase();
    state.orderQuery = id;
    const found = state.orders.find((o) => o.id === id);
    state.orderHit = found ? found.id : "";
    state.orderMiss = !found;
    save();
    track("order-lookup");
    render();
  }

  document.body.addEventListener("change", (event) => {
    if (event.target.dataset.leadStage) {
      const lead = state.leads.find((item) => item.id === event.target.dataset.leadStage);
      if (lead) { lead.stage = event.target.value; save(); track("crm-stage"); render(); }
    }
    if (event.target.dataset.task) {
      const task = state.tasks.find((item) => item.id === event.target.dataset.task);
      if (task) { task.done = event.target.checked; save(); }
    }
  });

  document.body.addEventListener("input", (event) => {
    if (event.target.id === "stock-search") {
      state.stockQuery = event.target.value;
      save();
      renderStock();
      const input = document.getElementById("stock-search");
      if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); }
    }
  });

  document.body.addEventListener("submit", (event) => {
    if (event.target.id === "stock-search") return;
    if (event.target.id !== "chat-form") return;
    event.preventDefault();
    const input = document.getElementById("chat-input");
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    answer(text);
  });

  document.getElementById("resetBtn").addEventListener("click", () => {
    state = seed();
    save();
    render();
    toast(t.resetDone);
    track("reset");
  });

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("hashchange", render);
  if (!state.chat.length) state.chat = [{ who: "in", text: t.hello }];
  render();
})();
