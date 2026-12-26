(function () {
  var pack = JSON.parse(document.getElementById("pack").textContent);
  var t = pack.t;
  function track(path) { if (window.bsTrack) window.bsTrack(path, "example"); }
  function money(n) {
    var v = Math.round(n);
    return pack.currency === "CHF" ? "CHF " + v.toLocaleString("de-CH") : v.toLocaleString(pack.locale) + " €";
  }
  function clientById(id) {
    return pack.clients.find(function (c) { return c.id === id; }) || pack.clients[0];
  }

  var chat = document.getElementById("chat");
  function add(text, cls) {
    var el = document.createElement("div");
    el.className = "msg " + cls;
    el.textContent = text;
    chat.appendChild(el);
    chat.scrollTop = chat.scrollHeight;
  }
  function showLead(item) {
    document.getElementById("lead").textContent = item.lead;
    document.getElementById("q-intent").textContent = item.intent;
    document.getElementById("q-score").textContent = item.score;
    document.getElementById("q-next").textContent = item.next;
    document.getElementById("q-capture").textContent = item.capture;
  }
  function replyFromText(text) {
    var s = String(text || "").toLowerCase();
    var hit = pack.prompts.find(function (p) { return s && p.q.toLowerCase() === s; });
    if (hit) return hit;
    if (/kpi|report|informe|bericht|zahlen|risultat|rendiconto|metric/.test(s)) return pack.replies.kpi;
    if (/urgent|urgente|dringend|paus|stopp|änder|aender|cambiar|cambiare|budget|kampagne|campaña|campagna/.test(s)) return pack.replies.urgent;
    if (/meta|ads|social|preis|precio|preventivo|presupuesto|offerte|kostet|cuesta|costa|quanto|wie viel/.test(s)) return pack.replies.quote;
    return pack.replies.fallback;
  }
  function ask(text, sourceId) {
    var q = String(text || "").trim();
    if (!q) return;
    add(q, "out");
    var item = replyFromText(q);
    setTimeout(function () {
      add(item.a, "in");
      showLead(item);
      track("/chat/" + (sourceId || item.id || "typed"));
    }, 380);
  }
  add(t.hello, "in");
  pack.prompts.forEach(function (p) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = p.q;
    b.onclick = function () { ask(p.q, p.id); };
    document.getElementById("chips").appendChild(b);
  });
  document.getElementById("chat-send").onclick = function () {
    var input = document.getElementById("chat-input");
    ask(input.value, "typed");
    input.value = "";
  };
  document.getElementById("chat-input").addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      document.getElementById("chat-send").click();
    }
  });

  var state = { clientId: pack.clients[0].id, channel: "ig", generated: false, scheduled: [] };
  var clientSel = document.getElementById("client");
  var reportSel = document.getElementById("report-client");
  pack.clients.forEach(function (c) {
    [clientSel, reportSel].forEach(function (sel) {
      var o = document.createElement("option");
      o.value = c.id;
      o.textContent = c.name + " · " + c.sector;
      sel.appendChild(o);
    });
  });
  function setClient(id) {
    state.clientId = id;
    clientSel.value = id;
    reportSel.value = id;
    state.generated = false;
    renderPreview();
    renderReport();
    track("/client/" + state.clientId);
  }
  function currentPosts() {
    return clientById(state.clientId).posts;
  }
  function renderPreview() {
    var posts = currentPosts();
    var post = posts[state.channel];
    document.getElementById("post-net").textContent = t.channels[state.channel];
    document.getElementById("post-copy").textContent = state.generated ? post : t.previewEmpty;
    document.querySelectorAll("[data-channel]").forEach(function (b) {
      b.classList.toggle("on", b.getAttribute("data-channel") === state.channel);
    });
  }
  function renderCalendar() {
    var box = document.getElementById("calendar");
    box.innerHTML = "";
    pack.days.forEach(function (day, i) {
      var col = document.createElement("div");
      col.className = "day";
      col.innerHTML = "<b>" + day + "</b>";
      var base = pack.seed[i] || [];
      base.forEach(function (slot) {
        var el = document.createElement("div");
        el.className = "slot";
        el.textContent = slot;
        col.appendChild(el);
      });
      state.scheduled.filter(function (s) { return s.day === i; }).forEach(function (s) {
        var el = document.createElement("div");
        el.className = "slot live";
        el.textContent = s.label;
        col.appendChild(el);
      });
      box.appendChild(col);
    });
  }
  function renderReport() {
    var c = clientById(state.clientId);
    document.getElementById("r-client").textContent = c.name;
    document.getElementById("r-reach").textContent = c.kpis.reach;
    document.getElementById("r-leads").textContent = String(c.kpis.leads);
    document.getElementById("r-cpl").textContent = money(c.kpis.cpl);
    document.getElementById("r-roas").textContent = c.kpis.roas;
    var channel = document.querySelector("[data-report].on");
    var kind = channel ? channel.getAttribute("data-report") : "wa";
    document.getElementById("r-body").textContent = kind === "email" ? c.reportEmail : c.reportWa;
  }
  clientSel.onchange = function (e) { setClient(e.target.value); };
  reportSel.onchange = function (e) { setClient(e.target.value); };
  document.querySelectorAll("[data-channel]").forEach(function (b) {
    b.onclick = function () {
      state.channel = b.getAttribute("data-channel");
      renderPreview();
    };
  });
  document.getElementById("generate").onclick = function () {
    state.generated = true;
    renderPreview();
    track("/publish/generate");
  };
  document.getElementById("schedule").onclick = function () {
    var box = document.getElementById("schedOk");
    box.style.display = "block";
    if (!state.generated) {
      box.textContent = t.needGenerate;
      return;
    }
    var c = clientById(state.clientId);
    var day = state.scheduled.length % pack.days.length;
    state.scheduled.push({
      day: day,
      label: t.channels[state.channel] + " · " + c.name
    });
    renderCalendar();
    box.textContent = t.schedOk.replace("{client}", c.name).replace("{channel}", t.channels[state.channel]).replace("{day}", pack.days[day]);
    track("/publish/schedule");
  };
  document.querySelectorAll("[data-report]").forEach(function (b) {
    b.onclick = function () {
      document.querySelectorAll("[data-report]").forEach(function (x) { x.classList.toggle("on", x === b); });
      renderReport();
      track("/report/" + b.getAttribute("data-report"));
    };
  });
  renderPreview();
  renderCalendar();
  renderReport();
})();
