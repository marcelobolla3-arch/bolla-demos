(function () {
  var pack = JSON.parse(document.getElementById("pack").textContent);
  var t = pack.t;
  var selected = { implant: true };
  var extras = { cbct: false, sedation: false, hygienePack: false };
  var teeth = 2;
  var months = 24;
  var state = { reason: pack.reasons[0].id, spec: pack.specs[0].id, day: "", slot: "" };
  function money(n) {
    var v = Math.round(n);
    return pack.currency === "CHF" ? "CHF " + v.toLocaleString("de-CH") : v.toLocaleString(pack.locale) + " €";
  }
  function range() {
    var min = 0, max = 0, visits = 0;
    pack.treatments.forEach(function (tr) {
      if (!selected[tr.id]) return;
      var mul = tr.perTooth ? teeth : 1;
      min += tr.min * mul;
      max += tr.max * mul;
      visits += tr.visits;
    });
    pack.dentalExtras.forEach(function (ex) {
      if (!extras[ex.id]) return;
      min += ex.min;
      max += ex.max;
      visits += ex.visits;
    });
    var count = pack.treatments.filter(function (tr) { return selected[tr.id]; }).length;
    if (count >= 2) {
      min *= 0.94;
      max *= 0.94;
    }
    return { min: min, max: max, visits: visits, mid: (min + max) / 2, bundle: count >= 2 };
  }
  function track(path) { if (window.bsTrack) window.bsTrack(path, "example"); }
  function renderTreats() {
    var box = document.getElementById("treats");
    box.innerHTML = "";
    pack.treatments.forEach(function (tr) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "treat" + (selected[tr.id] ? " on" : "");
      b.innerHTML = "<b>" + tr.name + "</b><span>" + tr.material + "</span><span>" + money(tr.min) + " – " + money(tr.max) + (tr.perTooth ? " / " + t.tooth : "") + " · " + tr.visits + " " + t.visits + "</span>";
      b.onclick = function () {
        selected[tr.id] = !selected[tr.id];
        renderTreats();
        renderQuote();
        track("/treat/" + tr.id);
      };
      box.appendChild(b);
    });
  }
  function renderQuote() {
    var r = range();
    var monthly = months ? r.mid / months : r.mid;
    document.getElementById("q-range").textContent = money(r.min) + " – " + money(r.max);
    document.getElementById("q-visits").textContent = String(r.visits || 0);
    document.getElementById("q-month").textContent = money(monthly);
    document.getElementById("q-plan").textContent = months === 0 ? t.payOnce : months + " " + t.months + " · 0%";
    document.getElementById("q-bundle").textContent = r.bundle ? t.bundleOn : t.bundleOff;
  }
  renderTreats();
  pack.dentalExtras.forEach(function (ex) {
    var lab = document.createElement("label");
    lab.className = "check";
    lab.innerHTML = '<input type="checkbox" data-dx="' + ex.id + '"> ' + ex.name + " · " + money(ex.min) + "–" + money(ex.max);
    document.getElementById("dentalExtras").appendChild(lab);
  });
  document.getElementById("dentalExtras").onchange = function (e) {
    if (e.target.matches("input[data-dx]")) {
      extras[e.target.getAttribute("data-dx")] = e.target.checked;
      renderQuote();
    }
  };
  renderQuote();
  document.getElementById("teeth").oninput = function (e) { teeth = Number(e.target.value || 1); renderQuote(); };
  document.getElementById("months").onchange = function (e) { months = Number(e.target.value); renderQuote(); };

  pack.reasons.forEach(function (r) {
    var o = document.createElement("option");
    o.value = r.id; o.textContent = r.name;
    document.getElementById("reason").appendChild(o);
  });
  pack.specs.forEach(function (s) {
    var o = document.createElement("option");
    o.value = s.id; o.textContent = s.name;
    document.getElementById("spec").appendChild(o);
  });
  pack.days.forEach(function (d) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = d;
    b.onclick = function () {
      state.day = d;
      document.querySelectorAll("#days button").forEach(function (x) { x.classList.toggle("on", x === b); });
    };
    document.getElementById("days").appendChild(b);
  });
  pack.slots.forEach(function (s) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = s;
    b.onclick = function () {
      state.slot = s;
      document.querySelectorAll("#slots button").forEach(function (x) { x.classList.toggle("on", x === b); });
    };
    document.getElementById("slots").appendChild(b);
  });
  document.getElementById("reason").onchange = function (e) { state.reason = e.target.value; };
  document.getElementById("spec").onchange = function (e) { state.spec = e.target.value; };
  document.getElementById("book").onclick = function () {
    var box = document.getElementById("bookOk");
    box.style.display = "block";
    if (!state.day || !state.slot) { box.textContent = t.pickSlot; return; }
    var reason = pack.reasons.find(function (r) { return r.id === state.reason; }).name;
    var spec = pack.specs.find(function (s) { return s.id === state.spec; }).name;
    box.textContent = t.bookOk.replace("{reason}", reason).replace("{spec}", spec).replace("{day}", state.day).replace("{slot}", state.slot);
    track("/request/confirm");
  };

  var chat = document.getElementById("chat");
  function add(text, cls) {
    var el = document.createElement("div");
    el.className = "msg " + cls;
    el.textContent = text;
    chat.appendChild(el);
    chat.scrollTop = chat.scrollHeight;
  }
  add(t.hello, "in");
  pack.prompts.forEach(function (p) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = p.q;
    b.onclick = function () {
      add(p.q, "out");
      setTimeout(function () {
        add(p.a, "in");
        document.getElementById("lead").textContent = p.lead;
        track("/chat/" + p.id);
      }, 420);
    };
    document.getElementById("chips").appendChild(b);
  });
})();
