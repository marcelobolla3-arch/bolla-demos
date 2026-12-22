(function () {
  var pack = JSON.parse(document.getElementById("pack").textContent);
  var t = pack.t;
  var state = {
    mode: "stock",
    carId: pack.cars[0].id,
    price: pack.cars[0].price,
    down: 20,
    term: 48,
    rate: pack.defaultRate,
    warranty: 0,
    ups: { maintain: false, winter: false, papers: false, delivery: false, insurance: false },
    trade: false,
    tradeBrand: "vw",
    tradeModel: "Golf",
    tradeYear: 2018,
    tradeKm: 80000,
    tradeCond: "good",
    customBrand: "bmw",
    customModel: "X5 xDrive40d",
    customYear: 2022,
    customKm: 45000,
    customBudget: 62000,
    slot: "",
    day: ""
  };
  function money(n) {
    var v = Math.round(n);
    return pack.currency === "CHF" ? "CHF " + v.toLocaleString("de-CH") : v.toLocaleString(pack.locale) + " €";
  }
  function car() { return pack.cars.find(function (c) { return c.id === state.carId; }) || pack.cars[0]; }
  function brandBase(id) {
    return { vw: 29000, bmw: 46000, mercedes: 49000, audi: 44000, porsche: 98000, tesla: 48000, toyota: 32000, other: 20000 }[id] || 20000;
  }
  function modelBump(model) {
    return /x5|x6|gle|gls|q7|q8|macan|cayenne|911|taycan|model y|model s/i.test(String(model || "")) ? 1.38 : 1;
  }
  function marketValue(brand, year, km, cond, model) {
    var age = Math.max(0, 2026 - Number(year));
    var expected = age * 15000;
    var val = brandBase(brand) * modelBump(model) * Math.pow(0.89, age);
    val -= Math.max(0, Number(km) - expected) * 0.045;
    val += Math.max(0, expected - Number(km)) * 0.012;
    val *= { excellent: 1.08, good: 1, fair: 0.86, poor: 0.68 }[cond] || 1;
    if (pack.currency === "CHF") val *= 0.97;
    return Math.max(900, val);
  }
  function customPrice() {
    var market = marketValue(state.customBrand, state.customYear, state.customKm, "good", state.customModel) * 1.12;
    var budget = Number(state.customBudget) || market;
    return Math.round(Math.min(market, budget > 0 ? Math.max(market * 0.92, Math.min(budget, market * 1.05)) : market));
  }
  function vehiclePrice() {
    return state.mode === "custom" ? customPrice() : Number(state.price);
  }
  function vehicleName() {
    if (state.mode === "custom") {
      var brand = (pack.tradeBrands.find(function (b) { return b.id === state.customBrand; }) || {}).name || state.customBrand;
      return brand + " " + state.customModel + " · " + state.customYear;
    }
    return car().name;
  }
  function upsellTotal() {
    var sum = 0;
    if (state.warranty) sum += pack.upsells.warranty[String(state.warranty)] || 0;
    pack.upsellIds.forEach(function (id) {
      if (state.ups[id]) sum += pack.upsells[id];
    });
    return sum;
  }
  function tradeValue() {
    if (!state.trade) return 0;
    return marketValue(state.tradeBrand, state.tradeYear, state.tradeKm, state.tradeCond, state.tradeModel);
  }
  function calc() {
    var extras = upsellTotal();
    var trade = tradeValue();
    var price = vehiclePrice();
    var gross = price + extras;
    var net = Math.max(0, gross - trade);
    var downAmt = net * (state.down / 100);
    var financed = Math.max(0, net - downAmt);
    var r = state.rate / 100 / 12;
    var n = state.term;
    var monthly = financed === 0 ? 0 : (r === 0 ? financed / n : financed * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1));
    return { extras: extras, trade: trade, price: price, gross: gross, net: net, downAmt: downAmt, financed: financed, monthly: monthly, total: monthly * n + downAmt };
  }
  function track(path) { if (window.bsTrack) window.bsTrack(path, "example"); }

  var stock = document.getElementById("stock");
  var filter = "all";
  function renderStock() {
    stock.innerHTML = "";
    pack.cars.filter(function (c) {
      if (filter === "all") return true;
      if (filter === "new") return c.stock === "new";
      if (filter === "used") return c.stock === "used";
      if (filter === "hybrid") return c.fuel === "hybrid" || c.fuel === "ev";
      return c.cat === filter;
    }).forEach(function (c) {
      var el = document.createElement("article");
      el.className = "car";
      el.innerHTML = '<img src="' + c.img + '" alt="" onerror="this.style.display=\'none\'"><div class="body"><h3>' + c.name + "</h3>" +
        '<div class="meta"><span>' + t.stockKind[c.stock] + "</span><span>" + t.cats[c.cat] + "</span><span>" + c.year + "</span><span>" + c.km.toLocaleString(pack.locale) + " km</span></div>" +
        '<p class="spec">' + c.engine + " · " + c.power + " · " + c.gear + " · " + t.fuels[c.fuel] + "</p>" +
        '<div class="price">' + money(c.price) + '</div><button class="btn btn-gold" type="button">' + t.quoteThis + "</button></div>";
      el.querySelector("button").onclick = function () {
        state.mode = "stock";
        state.carId = c.id;
        state.price = c.price;
        document.getElementById("car").value = c.id;
        document.getElementById("price").value = c.price;
        setMode("stock");
        render();
        document.getElementById("calculator").scrollIntoView({ behavior: "smooth" });
        track("/stock/" + c.id);
      };
      stock.appendChild(el);
    });
  }
  function fill() {
    pack.cars.forEach(function (c) {
      var o = document.createElement("option");
      o.value = c.id; o.textContent = c.name + " · " + t.stockKind[c.stock];
      document.getElementById("car").appendChild(o);
    });
    ["tradeBrand", "customBrand"].forEach(function (id) {
      pack.tradeBrands.forEach(function (b) {
        var o = document.createElement("option");
        o.value = b.id; o.textContent = b.name;
        document.getElementById(id).appendChild(o);
      });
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
  }
  function setMode(mode) {
    state.mode = mode;
    document.getElementById("stockMode").style.display = mode === "stock" ? "block" : "none";
    document.getElementById("customMode").style.display = mode === "custom" ? "block" : "none";
    document.querySelectorAll("[data-mode]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-mode") === mode); });
    if (mode === "custom") state.price = customPrice();
    else state.price = car().price;
    document.getElementById("price").value = state.price;
  }
  function render() {
    var c = calc();
    document.getElementById("q-name").textContent = vehicleName();
    document.getElementById("q-price").textContent = money(c.price);
    document.getElementById("q-ups").textContent = money(c.extras);
    document.getElementById("q-trade").textContent = money(c.trade);
    document.getElementById("q-net").textContent = money(c.net);
    document.getElementById("q-down").textContent = money(c.downAmt);
    document.getElementById("q-fin").textContent = money(c.financed);
    document.getElementById("q-month").textContent = money(c.monthly);
    document.getElementById("q-total").textContent = money(c.total);
    document.getElementById("downLabel").textContent = state.down + "%";
    document.getElementById("rateLabel").textContent = state.rate.toFixed(1) + "%";
    document.getElementById("tradeValue").textContent = state.trade ? money(c.trade) : "—";
    if (state.mode === "custom") document.getElementById("customPrice").textContent = money(c.price);
  }
  fill();
  renderStock();
  document.getElementById("price").value = state.price;
  document.getElementById("tradeBrand").value = state.tradeBrand;
  document.getElementById("customBrand").value = state.customBrand;
  render();

  document.querySelectorAll("[data-filter]").forEach(function (btn) {
    btn.onclick = function () {
      filter = btn.getAttribute("data-filter");
      document.querySelectorAll("[data-filter]").forEach(function (x) { x.classList.toggle("on", x === btn); });
      renderStock();
    };
  });
  document.querySelectorAll("[data-mode]").forEach(function (btn) {
    btn.onclick = function () { setMode(btn.getAttribute("data-mode")); render(); track("/quote/mode"); };
  });
  document.getElementById("car").onchange = function (e) {
    state.carId = e.target.value;
    state.price = car().price;
    document.getElementById("price").value = state.price;
    render();
  };
  document.getElementById("price").oninput = function (e) { state.price = Number(e.target.value || 0); render(); };
  document.getElementById("down").oninput = function (e) { state.down = Number(e.target.value); render(); };
  document.getElementById("term").onchange = function (e) { state.term = Number(e.target.value); render(); };
  document.getElementById("rate").oninput = function (e) { state.rate = Number(e.target.value); render(); };
  document.getElementById("warranty").onchange = function (e) { state.warranty = Number(e.target.value); render(); };
  ["maintain", "winter", "papers", "delivery", "insurance"].forEach(function (id) {
    document.getElementById(id).onchange = function (e) { state.ups[id] = e.target.checked; render(); };
  });
  document.getElementById("trade").onchange = function (e) {
    state.trade = e.target.checked;
    document.getElementById("tradeBox").style.display = state.trade ? "block" : "none";
    render();
    track("/trade/toggle");
  };
  document.getElementById("tradeBrand").onchange = function (e) { state.tradeBrand = e.target.value; render(); };
  document.getElementById("tradeModel").oninput = function (e) { state.tradeModel = e.target.value; render(); };
  document.getElementById("tradeYear").oninput = function (e) { state.tradeYear = Number(e.target.value); render(); };
  document.getElementById("tradeKm").oninput = function (e) { state.tradeKm = Number(e.target.value); render(); };
  document.getElementById("tradeCond").onchange = function (e) { state.tradeCond = e.target.value; render(); };
  ["customBrand", "customModel", "customYear", "customKm", "customBudget"].forEach(function (id) {
    document.getElementById(id).oninput = document.getElementById(id).onchange = function (e) {
      var key = id;
      state[key] = id === "customBrand" || id === "customModel" ? e.target.value : Number(e.target.value || 0);
      if (state.mode === "custom") {
        state.price = customPrice();
        document.getElementById("price").value = state.price;
      }
      render();
    };
  });
  document.getElementById("book").onclick = function () {
    var box = document.getElementById("bookOk");
    box.style.display = "block";
    if (!state.day || !state.slot) { box.textContent = t.pickSlot; return; }
    var c = calc();
    box.textContent = t.bookOk
      .replace("{car}", vehicleName())
      .replace("{day}", state.day)
      .replace("{slot}", state.slot)
      .replace("{month}", money(c.monthly))
      .replace("{net}", money(c.net));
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
