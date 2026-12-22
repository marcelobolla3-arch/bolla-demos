(function () {
  var pack = JSON.parse(document.getElementById("pack").textContent);
  var t = pack.t;
  var state = {
    boatId: pack.boats[0].id,
    type: "full",
    season: "mid",
    guests: 6,
    extras: {},
    custom: false
  };
  pack.extras.forEach(function (ex) { state.extras[ex.id] = false; });

  function money(n) {
    var v = Math.round(n);
    return pack.currency === "CHF"
      ? "CHF " + v.toLocaleString("de-CH")
      : v.toLocaleString(pack.locale) + " €";
  }
  function boat() {
    return pack.boats.find(function (b) { return b.id === state.boatId; }) || pack.boats[0];
  }
  function days() {
    return { half: 0.5, full: 1, multi: 3, week: 7 }[state.type];
  }
  function seasonMul() {
    return { low: 0.86, mid: 1, high: 1.28 }[state.season];
  }
  function quote() {
    var b = boat();
    var d = days();
    var baseDay = state.type === "half" ? b.half : state.type === "week" ? b.week / 7 : b.full;
    if (state.type === "multi") baseDay = b.full * 0.92;
    var base = baseDay * (state.type === "week" ? 7 : d) * seasonMul();
    if (state.type === "week") base = b.week * seasonMul();
    var skipper = 0;
    if (b.skipper === "included") skipper = 0;
    else if (state.extras.skipper || b.skipper === "required") skipper = b.skipperFee * Math.max(1, Math.ceil(d));
    var extras = 0;
    pack.extras.forEach(function (ex) {
      if (ex.id === "skipper" || ex.id === "fuel") return;
      if (state.extras[ex.id]) extras += ex.price * (ex.perDay ? Math.max(1, Math.ceil(d)) : 1) * (ex.perGuest ? state.guests : 1);
    });
    var hours = state.type === "half" ? 4 : Math.max(1, d) * 6;
    var fuel = b.fuelLh * hours * pack.fuelPrice * (state.season === "high" ? 1.08 : 1);
    var total = base + skipper + extras + fuel;
    return { base: base, skipper: skipper, extras: extras, fuel: fuel, total: total, deposit: total * 0.3, over: state.guests > b.pax };
  }
  function track(path, title) {
    if (window.bsTrack) window.bsTrack(path, title || "example");
  }
  function specs(b) {
    return b.lengthM.toFixed(2) + " m / " + b.lengthFt.toFixed(1) + " ft · " + b.pax + " " + t.guests + " · " + b.cabins + " cab. · " + b.engines + " · " + b.cruise + " · " + b.fuelLh + " L/h";
  }

  var fleetEl = document.getElementById("fleet");
  var filter = "all";
  function renderFleet() {
    fleetEl.innerHTML = "";
    pack.boats.filter(function (b) { return filter === "all" || b.type === filter; }).forEach(function (b) {
      var card = document.createElement("article");
      card.className = "boat";
      card.innerHTML = '<img src="' + b.img + '" alt="" onerror="this.style.display=\'none\'">' +
        '<div class="body"><h3>' + b.name + "</h3>" +
        '<div class="meta"><span>' + t.types[b.type] + "</span><span>" + t.skipperMap[b.skipper] + "</span></div>" +
        '<p class="spec">' + specs(b) + "</p>" +
        '<div class="price">' + t.from + " " + money(pack.currency === "CHF" ? b.fullChf : b.full) + " / " + t.fullDay + "</div>" +
        '<button class="btn btn-navy" type="button">' + t.quoteThis + "</button></div>";
      card.querySelector("button").onclick = function () {
        state.boatId = b.id;
        document.getElementById("boat").value = b.id;
        if (state.guests > b.pax) state.guests = b.pax;
        document.getElementById("guests").value = state.guests;
        renderQuote();
        document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
        track("/fleet/" + b.id, "example");
      };
      fleetEl.appendChild(card);
    });
  }

  function fillSelects() {
    var boatSel = document.getElementById("boat");
    pack.boats.forEach(function (b) {
      var o = document.createElement("option");
      o.value = b.id;
      o.textContent = b.name;
      boatSel.appendChild(o);
    });
    var extraBox = document.getElementById("extras");
    pack.extras.forEach(function (ex) {
      if (ex.id === "fuel") return;
      var lab = document.createElement("label");
      lab.innerHTML = '<input type="checkbox" data-ex="' + ex.id + '"> ' + t.extras[ex.id];
      extraBox.appendChild(lab);
    });
  }

  function renderQuote() {
    var b = boat();
    var q = quote();
    document.getElementById("q-base").textContent = money(q.base);
    document.getElementById("q-skipper").textContent = b.skipper === "included" ? t.included : money(q.skipper);
    document.getElementById("q-extras").textContent = money(q.extras);
    document.getElementById("q-fuel").textContent = money(q.fuel);
    document.getElementById("q-total").textContent = money(q.total);
    document.getElementById("q-deposit").textContent = money(q.deposit);
    document.getElementById("q-boat").textContent = b.name + " · " + specs(b);
    var warn = document.getElementById("warn");
    warn.style.display = q.over ? "block" : "none";
    warn.textContent = t.overCap.replace("{n}", b.pax);
  }

  function summaryText() {
    var b = boat();
    var q = quote();
    var chosen = pack.extras.filter(function (ex) { return ex.id !== "fuel" && state.extras[ex.id]; }).map(function (ex) { return t.extras[ex.id]; });
    return [
      pack.brand + " · " + t.simQuote,
      b.name,
      specs(b),
      t.charterType + ": " + t.typesDur[state.type],
      t.season + ": " + t.seasons[state.season],
      t.guestsLabel + ": " + state.guests,
      t.base + ": " + money(q.base),
      t.skipper + ": " + (b.skipper === "included" ? t.included : money(q.skipper)),
      t.extrasLabel + ": " + money(q.extras) + (chosen.length ? " (" + chosen.join(", ") + ")" : ""),
      t.fuel + ": " + money(q.fuel),
      t.total + ": " + money(q.total),
      t.deposit + ": " + money(q.deposit),
      t.simNote
    ].join("\n");
  }

  fillSelects();
  renderFleet();
  renderQuote();

  document.querySelectorAll("[data-filter]").forEach(function (btn) {
    btn.onclick = function () {
      filter = btn.getAttribute("data-filter");
      document.querySelectorAll("[data-filter]").forEach(function (x) { x.classList.toggle("on", x === btn); });
      renderFleet();
    };
  });
  document.getElementById("boat").onchange = function (e) { state.boatId = e.target.value; renderQuote(); };
  document.getElementById("ctype").onchange = function (e) { state.type = e.target.value; renderQuote(); };
  document.getElementById("season").onchange = function (e) { state.season = e.target.value; renderQuote(); };
  document.getElementById("guests").oninput = function (e) { state.guests = Number(e.target.value || 1); renderQuote(); };
  document.getElementById("extras").onchange = function (e) {
    if (e.target.matches("input[data-ex]")) {
      state.extras[e.target.getAttribute("data-ex")] = e.target.checked;
      renderQuote();
    }
  };
  document.getElementById("make-quote").onclick = function () {
    document.getElementById("modal-text").textContent = summaryText();
    document.getElementById("modal").classList.add("on");
    track("/quote/summary", "example");
  };
  document.getElementById("close-modal").onclick = function () {
    document.getElementById("modal").classList.remove("on");
  };
  document.getElementById("copy-quote").onclick = function () {
    var text = summaryText();
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text);
    track("/quote/copy", "example");
  };
  document.getElementById("custom-quote").onclick = function () {
    var kind = document.getElementById("customKind").value;
    var guests = Number(document.getElementById("customGuests").value || 8);
    var eventName = document.getElementById("customEvent").value;
    var base = kind === "event" ? 4200 : kind === "motor" ? 3100 : kind === "cat" ? 2400 : 1600;
    if (pack.currency === "CHF") base *= 0.97;
    var total = base * seasonMul() + guests * 45;
    document.getElementById("customOut").textContent = t.customOut
      .replace("{kind}", t.customKinds[kind])
      .replace("{event}", eventName)
      .replace("{guests}", guests)
      .replace("{total}", money(total));
    track("/quote/custom", "example");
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
    b.type = "button";
    b.textContent = p.q;
    b.onclick = function () {
      add(p.q, "out");
      var typing = document.createElement("div");
      typing.className = "msg in";
      typing.textContent = "…";
      chat.appendChild(typing);
      setTimeout(function () {
        typing.remove();
        add(p.a, "in");
        document.getElementById("lead").textContent = p.lead;
        track("/chat/" + p.id, "example");
      }, 450);
    };
    document.getElementById("chips").appendChild(b);
  });
})();
