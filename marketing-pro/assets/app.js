(function () {
  const pack = JSON.parse(document.getElementById("pack").textContent);
  const t = pack.t;
  const KEY = "bolla-marketing-pro-v2-" + pack.lang;
  const app = document.getElementById("app");
  const drawer = document.getElementById("drawer");
  const toastEl = document.getElementById("toast");

  const seed = () => JSON.parse(JSON.stringify(pack.seed));
  let state = load();

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.clients && parsed.posts && parsed.leads) return parsed;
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
  function clientById(id) {
    return state.clients.find((c) => c.id === id) || state.clients[0];
  }
  function logoSvg(client) {
    const bg = client.colors[0];
    const fg = client.colors[1] || "#1c1915";
    return `<svg class="logo-mark" viewBox="0 0 64 64" role="img" aria-label="${client.name}"><rect width="64" height="64" rx="16" fill="${bg}"></rect><text x="32" y="40" text-anchor="middle" font-size="20" font-family="Palatino, Georgia, serif" fill="${fg}">${client.mark}</text></svg>`;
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

  const views = ["home", "clients", "client", "pipeline", "assist", "calendar", "approvals", "studio", "report", "onboarding", "hours", "tasks"];

  function route() {
    const hash = (location.hash || "#home").slice(1);
    const [view, id] = hash.split("/");
    return { view: views.includes(view) ? view : "home", id };
  }

  function go(view, id) {
    location.hash = id ? view + "/" + id : view;
  }

  function render() {
    const { view, id } = route();
    document.querySelectorAll(".tabs a").forEach((a) => a.classList.toggle("on", a.dataset.view === view || (view === "client" && a.dataset.view === "clients")));
    app.querySelectorAll(".view").forEach((node) => node.classList.remove("on"));
    const map = {
      home: renderHome,
      clients: renderClients,
      client: () => renderClient(id),
      pipeline: renderPipeline,
      assist: renderAssist,
      calendar: renderCalendar,
      approvals: renderApprovals,
      studio: renderStudio,
      report: renderReport,
      onboarding: renderOnboarding,
      hours: renderHours,
      tasks: renderTasks,
    };
    map[view]();
    paintBadge();
    setTimeout(() => window.scrollTo(0, 0), 40);
  }

  function renderHome() {
    const el = document.getElementById("home");
    const pending = state.posts.filter((p) => p.status === "review").length;
    const openLeads = state.leads.filter((l) => l.stage !== "won" && l.stage !== "lost").length;
    el.innerHTML = `
      <section class="hero">
        <img src="../assets/img/hero.webp" alt="">
        <div class="in">
          <div class="kicker">${t.kicker}</div>
          <h1>${t.heroTitle}</h1>
          <p>${t.heroLead}</p>
          <div class="row">
            <button class="btn warm" data-go="assist">${t.openAssist}</button>
            <button class="btn ghost" data-go="calendar">${t.openCalendar}</button>
          </div>
        </div>
      </section>
      <div class="grid g4">
        <div class="card kpi"><b>${state.clients.length}</b><span>${t.kpiClients}</span></div>
        <div class="card kpi"><b>${openLeads}</b><span>${t.kpiLeads}</span></div>
        <div class="card kpi"><b>${pending}</b><span>${t.kpiApprovals}</span></div>
        <div class="card kpi"><b>${state.tasks.filter((x) => !x.done).length}</b><span>${t.kpiTasks}</span></div>
      </div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h2>${t.today}</h2>${state.tasks.slice(0, 4).map(taskRow).join("")}</div>
        <div class="card"><h2>${t.demoNoteTitle}</h2><p class="muted">${t.demoNote}</p></div>
      </div>`;
    el.classList.add("on");
  }

  function taskRow(task) {
    return `<div class="check"><input type="checkbox" data-task="${task.id}" ${task.done ? "checked" : ""}><div><b>${task.title}</b><div class="small muted">${task.when} · ${task.kind}</div></div></div>`;
  }

  function renderClients() {
    const el = document.getElementById("clients");
    el.innerHTML = `<div class="card"><h2>${t.clientsTitle}</h2><p class="muted">${t.clientsLead}</p>
      <div class="grid g2">${state.clients.map((c) => `
        <a class="card client-card" href="#client/${c.id}">
          <img src="../assets/img/${c.image}" alt="">
          <div><b>${c.name}</b><div class="small muted">${c.sector}</div><div class="row" style="margin-top:8px">${logoSvg(c)}${c.colors.map((color) => `<i class="swatch" style="background:${color}"></i>`).join("")}</div><p class="small">${c.tone}</p></div>
        </a>`).join("")}</div></div>`;
    el.classList.add("on");
  }

  function renderClient(id) {
    const c = clientById(id);
    const el = document.getElementById("client");
    const posts = state.posts.filter((p) => p.clientId === c.id);
    el.innerHTML = `
      <div class="card">
        <div class="row"><img class="thumb" src="../assets/img/${c.image}" alt=""><div><h2>${c.name}</h2><div class="muted">${c.sector} · ${c.contact}</div></div>
        ${logoSvg(c)}</div>
        <div class="grid g3" style="margin-top:14px">
          <div><b>${t.channels}</b><p>${c.channels.join(" · ")}</p></div>
          <div><b>${t.tone}</b><p>${c.tone}</p></div>
          <div><b>${t.fonts}</b><p>${c.fonts}</p></div>
        </div>
        <div class="row">${c.colors.map((color) => `<i class="swatch" style="background:${color}"></i>`).join("")}<span class="small muted">${t.brandKit}</span></div>
      </div>
      <div class="grid g2" style="margin-top:12px">
        <div class="card"><h3>${t.kpis}</h3><p>${t.reach} ${c.kpis.reach} · ${t.leads} ${c.kpis.leads} · CPL ${c.kpis.cpl} · ROAS ${c.kpis.roas}</p><p class="small muted">${t.demoData}</p></div>
        <div class="card"><h3>${t.notes}</h3><p>${c.notes}</p><h3>${t.history}</h3>${c.history.map((h) => `<p class="small">${h}</p>`).join("")}</div>
      </div>
        <div class="card" style="margin-top:12px"><h3>${t.clientPosts}</h3>${posts.map((p) => `<p><span class="pill">${statusLabel(p.status)}</span> ${p.channel} · ${p.date} · ${p.caption}</p>`).join("")}</div>`;
    el.classList.add("on");
  }

  function renderPipeline() {
    const el = document.getElementById("pipeline");
    const stages = ["new", "qualified", "proposal", "won", "lost"];
    el.innerHTML = `
      <div class="card"><div class="row" style="justify-content:space-between"><h2>${t.pipelineTitle}</h2><button class="btn" data-go="assist">${t.openAssist}</button></div>
      <p class="muted">${t.pipelineLead}</p>
      <div class="kanban">${stages.map((stage) => `<div class="col"><h3>${t.stages[stage]}</h3>${state.leads.filter((l) => l.stage === stage).map(leadCard).join("") || `<p class="small muted">${t.empty}</p>`}</div>`).join("")}</div></div>
      <div class="card" style="margin-top:12px"><h2>${t.bizTitle}</h2><p class="muted">${t.bizLead}</p>
        <div class="kanban">${["qualified", "proposal", "followup", "won", "lost"].map((stage) => `<div class="col"><h3>${(t.bizStages && t.bizStages[stage]) || t.stages[stage]}</h3>${state.prospects.filter((p) => p.stage === stage).map((p) => `<article class="lead"><b>${p.name}</b><div class="small muted">${p.note}</div><div class="small">${p.next}</div><button class="btn ghost" data-follow="${p.id}">${t.followUp}</button></article>`).join("") || `<p class="small muted">${t.empty}</p>`}</div>`).join("")}</div>
      </div>`;
    el.classList.add("on");
  }

  function statusLabel(status) {
    return (t.status && t.status[status]) || status;
  }

  function leadCard(lead) {
    const client = lead.clientId ? clientById(lead.clientId).name : t.unassigned;
    return `<article class="lead"><b>${lead.name}</b><div class="small muted">${lead.need}</div><div class="small">${client}</div>
      <label class="small">${t.stage}<select data-lead-stage="${lead.id}">${["new", "qualified", "proposal", "won", "lost"].map((stage) => `<option value="${stage}" ${lead.stage === stage ? "selected" : ""}>${t.stages[stage]}</option>`).join("")}</select></label></article>`;
  }

  function renderAssist() {
    const el = document.getElementById("assist");
    el.innerHTML = `<div class="grid g2">
      <div class="phone">
        <div class="row" style="justify-content:space-between"><b>${pack.agency}</b><span>22:30 · WhatsApp</span></div>
        <div class="chat" id="chat">${state.chat.map((m) => `<div class="msg ${m.who}">${m.text}</div>`).join("")}</div>
        <div class="row" id="chips">${pack.prompts.map((p) => `<button class="btn ghost" data-prompt="${p.id}">${p.q}</button>`).join("")}</div>
        <form class="composer" id="chat-form"><input id="chat-input" maxlength="240" placeholder="${t.placeholder}" autocomplete="off"><button class="btn warm" type="submit">${t.send}</button></form>
      </div>
      <div class="card"><h2>${t.assistTitle}</h2><p class="muted">${t.assistLead}</p>
        <div id="lead" class="lead">${state.lastLead ? leadSummary(state.lastLead) : t.leadEmpty}</div>
        <button class="btn" id="play-night" type="button">${t.playNight}</button>
      </div></div>`;
    el.classList.add("on");
    const chat = document.getElementById("chat");
    chat.scrollTop = chat.scrollHeight;
  }

  function leadSummary(lead) {
    return `<b>${lead.name}</b><p>${lead.need}</p><p class="small">${t.stages[lead.stage]}</p>`;
  }

  function renderCalendar() {
    const el = document.getElementById("calendar");
    const clientId = state.calendarClient || state.clients[0].id;
    const posts = state.posts.filter((p) => p.clientId === clientId);
    const week = state.calendarView === "week";
    const open = state.openPost ? state.posts.find((p) => p.id === state.openPost) : null;
    el.innerHTML = `<div class="card"><div class="row" style="justify-content:space-between"><h2>${t.calendarTitle}</h2>
      <select id="calendar-client">${state.clients.map((c) => `<option value="${c.id}" ${c.id === clientId ? "selected" : ""}>${c.name}</option>`).join("")}</select></div>
      <p class="muted">${t.calendarLead}</p>
      <div class="row no-print"><button class="btn ghost ${week ? "" : "on"}" data-cal-view="month">${t.monthView}</button><button class="btn ghost ${week ? "on" : ""}" data-cal-view="week">${t.weekView}</button><button class="btn" id="generate" type="button">${t.generate}</button><button class="btn ghost" id="schedule" type="button">${t.schedule}</button></div>
      <div class="cal ${week ? "week" : ""}" id="calendar-grid">${week ? weekCells(posts) : monthCells(posts)}</div></div>
      ${open ? `<div class="card" style="margin-top:12px">${postPreview(open)}<p class="small">${(open.comments || []).map((c) => `<b>${c.who}</b>: ${c.text}`).join("<br>")}</p><div class="row"><button class="btn" data-approve="${open.id}">${t.approve}</button><button class="btn ghost" data-changes="${open.id}">${t.requestChanges}</button></div></div>` : ""}
      <div class="grid g3" style="margin-top:12px">${posts.slice(0, 3).map(postPreview).join("")}</div>`;
    el.classList.add("on");
  }

  function weekCells(posts) {
    const days = pack.weekdays;
    return days.map((label, i) => {
      const day = i + 1;
      const dayPosts = posts.filter((p) => p.day === day);
      return `<div class="day"><b>${label} ${day}</b>${dayPosts.map((p) => `<button class="slot" data-post="${p.id}">${p.channel} · ${statusLabel(p.status)}</button>`).join("")}</div>`;
    }).join("");
  }

  function monthCells(posts) {
    const days = pack.weekdays;
    const cells = [];
    for (let i = 0; i < 28; i++) {
      const dayPosts = posts.filter((p) => p.day === i + 1);
      cells.push(`<div class="day"><b>${days[i % 7]} ${i + 1}</b>${dayPosts.map((p) => `<button class="slot" data-post="${p.id}">${p.channel} · ${statusLabel(p.status)}</button>`).join("")}</div>`);
    }
    return cells.join("");
  }

  function postPreview(post) {
    const c = clientById(post.clientId);
    return `<article class="preview"><img src="../assets/img/${c.image}" alt=""><div class="body"><span class="pill">${post.channel}</span> <span class="pill">${statusLabel(post.status)}</span><p>${post.caption}</p><p class="small muted">${c.name} · v${post.version}</p></div></article>`;
  }

  function renderApprovals() {
    const el = document.getElementById("approvals");
    const queue = state.posts.filter((p) => p.status === "review" || p.status === "changes");
    el.innerHTML = `<div class="card"><h2>${t.approvalsTitle}</h2><p class="muted">${t.approvalsLead}</p>
      ${queue.map((p) => `<article class="card" style="margin-top:10px">${postPreview(p)}
        <p class="small">${(p.comments || []).map((c) => `<b>${c.who}</b>: ${c.text}`).join("<br>")}</p>
        <div class="row"><button class="btn" data-approve="${p.id}">${t.approve}</button><button class="btn ghost" data-changes="${p.id}">${t.requestChanges}</button></div>
      </article>`).join("") || `<p class="muted">${t.empty}</p>`}</div>`;
    el.classList.add("on");
  }

  function renderStudio() {
    const el = document.getElementById("studio");
    const moda = "https://bollastudio.com/" + pack.lang + "/moda-ia";
    el.innerHTML = `<div class="card"><h2>${t.studioTitle}</h2><p class="muted">${t.studioLead}</p>
      <div class="row"><select id="studio-client">${state.clients.map((c) => `<option value="${c.id}">${c.name}</option>`).join("")}</select>
      <button class="btn" id="make-creative">${t.makeCreative}</button>
      <button class="btn ghost" id="make-video">${t.makeVideo}</button>
      <a class="btn ghost" href="${moda}" target="_blank" rel="noreferrer">${t.modaLink}</a></div>
      <div class="grid g3" style="margin-top:12px">${state.creatives.map((item) => {
        const c = clientById(item.clientId);
        return `<article class="preview ${item.video ? "video" : ""}"><img src="../assets/img/${c.image}" alt="">${item.video ? `<span class="play">▶ 0:12</span>` : ""}<div class="body"><span class="pill">${item.kind}</span><p>${item.title}</p><p class="small muted">${c.name}</p></div></article>`;
      }).join("")}</div></div>`;
    el.classList.add("on");
  }

  function renderReport() {
    const el = document.getElementById("report");
    const id = state.reportClient || state.clients[0].id;
    const c = clientById(id);
    el.innerHTML = `<div class="card" id="report-sheet"><div class="row" style="justify-content:space-between"><h2>${t.reportTitle}</h2>
      <select id="report-client">${state.clients.map((item) => `<option value="${item.id}" ${item.id === id ? "selected" : ""}>${item.name}</option>`).join("")}</select></div>
      <p class="muted">${t.reportLead} ${t.demoData}</p>
      <div class="grid g4">
        <div class="kpi"><b>${c.kpis.reach}</b><span>${t.reach}</span></div>
        <div class="kpi"><b>${c.kpis.leads}</b><span>${t.leads}</span></div>
        <div class="kpi"><b>${c.kpis.cpl}</b><span>CPL</span></div>
        <div class="kpi"><b>${c.kpis.roas}</b><span>ROAS</span></div>
      </div>
      <svg class="chart" viewBox="0 0 640 180" role="img" aria-label="${t.reportTitle}">${chartBars(c.series)}</svg>
      <p>${c.reportLine}</p>
      <div class="row no-print"><button class="btn" id="print-report">${t.exportPdf}</button></div></div>`;
    el.classList.add("on");
  }

  function chartBars(series) {
    const max = Math.max(...series);
    return series.map((value, i) => {
      const h = Math.round((value / max) * 130);
      const x = 24 + i * 76;
      return `<rect x="${x}" y="${150 - h}" width="42" height="${h}" rx="8" fill="#1f4d45"></rect><text x="${x + 8}" y="170" font-size="12" fill="#6d655c">${pack.weekdays[i]}</text>`;
    }).join("");
  }

  function renderOnboarding() {
    const el = document.getElementById("onboarding");
    el.innerHTML = `<div class="grid g2">${state.clients.map((c) => `<article class="card"><h3>${c.name}</h3><p class="muted">${c.brief}</p>
      ${c.onboarding.map((item, idx) => `<label class="check"><input type="checkbox" data-onboard="${c.id}" data-idx="${idx}" ${item.done ? "checked" : ""}>${item.label}</label>`).join("")}</article>`).join("")}</div>`;
    el.classList.add("on");
  }

  function renderHours() {
    const el = document.getElementById("hours");
    el.innerHTML = `<div class="card"><h2>${t.hoursTitle}</h2><p class="muted">${t.hoursLead}</p>
      <table><thead><tr><th>${t.client}</th><th>${t.used}</th><th>${t.deliverables}</th></tr></thead><tbody>
      ${state.clients.map((c) => `<tr><td>${c.name}</td><td>${c.hoursUsed} / ${c.hoursTotal}<div class="bar"><i style="width:${Math.round((c.hoursUsed / c.hoursTotal) * 100)}%"></i></div></td><td>${c.deliverables}</td></tr>`).join("")}
      </tbody></table></div>`;
    el.classList.add("on");
  }

  function renderTasks() {
    const el = document.getElementById("tasks");
    el.innerHTML = `<div class="card"><h2>${t.tasksTitle}</h2>${state.tasks.map(taskRow).join("")}</div>`;
    el.classList.add("on");
  }

  function addChat(who, text) {
    state.chat.push({ who, text });
    save();
  }

  function qualify(prompt) {
    addChat("out", prompt.q);
    addChat("in", prompt.a);
    const lead = {
      id: "lead-" + Date.now(),
      name: prompt.leadName,
      need: prompt.need,
      score: prompt.score,
      stage: "qualified",
      clientId: prompt.clientId || "",
    };
    const existing = state.leads.find((item) => item.name === lead.name);
    if (existing) {
      existing.stage = lead.stage;
      existing.need = lead.need;
      state.lastLead = existing;
    } else {
      state.leads.unshift(lead);
      state.lastLead = lead;
    }
    notify(t.leadArrived + " " + lead.name, "pipeline");
    save();
    track("lead");
    render();
  }

  document.body.addEventListener("click", (event) => {
    const goBtn = event.target.closest("[data-go]");
    if (goBtn) { go(goBtn.dataset.go); track(goBtn.dataset.go); }
    const promptBtn = event.target.closest("[data-prompt]");
    if (promptBtn) {
      const prompt = pack.prompts.find((p) => p.id === promptBtn.dataset.prompt);
      if (prompt) qualify(prompt);
    }
    const stageBtn = event.target.closest("[data-stage]");
    if (stageBtn) {
      const lead = state.leads.find((l) => l.id === stageBtn.dataset.lead);
      if (lead) { lead.stage = stageBtn.dataset.stage; save(); track("pipeline"); render(); }
    }
    const approve = event.target.closest("[data-approve]");
    if (approve) {
      const post = state.posts.find((p) => p.id === approve.dataset.approve);
      if (post) { post.status = "approved"; post.comments.push({ who: t.clientRole, text: t.approvedNote }); save(); notify(t.approvedNote, "approvals"); render(); }
    }
    const changes = event.target.closest("[data-changes]");
    if (changes) {
      const post = state.posts.find((p) => p.id === changes.dataset.changes);
      if (post) {
        post.status = "changes";
        post.version += 1;
        post.comments.push({ who: t.clientRole, text: t.changeNote });
        save();
        notify(t.changeNote, "approvals");
        render();
      }
    }
  });

  document.body.addEventListener("change", (event) => {
    if (event.target.id === "calendar-client") { state.calendarClient = event.target.value; save(); render(); }
    if (event.target.id === "report-client") { state.reportClient = event.target.value; save(); track("report"); render(); }
    if (event.target.dataset.leadStage) {
      const lead = state.leads.find((item) => item.id === event.target.dataset.leadStage);
      if (lead) { lead.stage = event.target.value; save(); track("pipeline"); render(); }
    }
    if (event.target.dataset.task) {
      const task = state.tasks.find((item) => item.id === event.target.dataset.task);
      if (task) { task.done = event.target.checked; save(); }
    }
    if (event.target.dataset.onboard) {
      const client = clientById(event.target.dataset.onboard);
      client.onboarding[Number(event.target.dataset.idx)].done = event.target.checked;
      save();
    }
  });

  document.body.addEventListener("submit", (event) => {
    if (event.target.id !== "chat-form") return;
    event.preventDefault();
    const input = document.getElementById("chat-input");
    const text = input.value.trim();
    if (!text) return;
    input.value = "";
    const lower = text.toLowerCase();
    const prompt = pack.prompts.find((p) => lower.includes(p.match)) || pack.fallback;
    qualify({ ...prompt, q: text });
  });

  document.getElementById("play-night")?.addEventListener("click", () => {});
  document.body.addEventListener("click", (event) => {
    if (event.target.id === "play-night") qualify(pack.prompts[0]);
    const calView = event.target.closest("[data-cal-view]");
    if (calView) { state.calendarView = calView.dataset.calView; save(); render(); }
    const postBtn = event.target.closest("[data-post]");
    if (postBtn) { state.openPost = postBtn.dataset.post; save(); render(); }
    const follow = event.target.closest("[data-follow]");
    if (follow) {
      const prospect = state.prospects.find((p) => p.id === follow.dataset.follow);
      if (prospect) {
        prospect.stage = "followup";
        state.tasks.unshift({ id: "task-" + Date.now(), title: prospect.name, when: prospect.next, kind: t.followUp, done: false });
        notify(t.followUp + ": " + prospect.name, "tasks");
        save();
        render();
      }
    }
    if (event.target.id === "generate") {
      const clientId = state.calendarClient || state.clients[0].id;
      const c = clientById(clientId);
      state.posts.unshift({
        id: "post-" + Date.now(),
        clientId,
        channel: "IG",
        day: 12,
        date: "12",
        status: "draft",
        version: 1,
        caption: c.captions.ig,
        comments: [],
      });
      save();
      track("publish");
      toast(t.generated);
      render();
    }
    if (event.target.id === "schedule") {
      const draft = state.posts.find((p) => p.status === "draft");
      if (!draft) { toast(t.needGenerate); return; }
      draft.status = "review";
      save();
      notify(t.sentApproval, "approvals");
      render();
    }
    if (event.target.id === "make-creative" || event.target.id === "make-video") {
      const clientId = document.getElementById("studio-client").value;
      const c = clientById(clientId);
      state.creatives.unshift({
        id: "cr-" + Date.now(),
        clientId,
        kind: event.target.id === "make-video" ? t.video : t.creative,
        title: event.target.id === "make-video" ? c.videoTitle : c.captions.ig,
        video: event.target.id === "make-video",
      });
      save();
      track("studio");
      render();
    }
    if (event.target.id === "print-report") { track("export"); window.print(); }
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

  document.getElementById("resetBtn").addEventListener("click", () => {
    state = seed();
    save();
    render();
    toast(t.resetDone);
  });

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.addEventListener("hashchange", render);
  if (!state.chat.length) state.chat = [{ who: "in", text: t.hello }];
  render();
})();
