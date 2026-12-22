// Oficialus sąrašas K1–K19: spalvos (tuščio lapo testas), kartojimas, egzamino simuliacija, pokalbis.
(function () {
  var S = "matfiz-egz-k";                       // { K: { s: "z"|"g"|"r", t: ms, n: testų skaičius } }
  var DIENA = 864e5, PO = { r: 2, g: 4, z: 7 };
  var SPALVA = { z: "🟢", g: "🟡", r: "🔴" }, PAV = { z: "žalia", g: "geltona", r: "raudona" };
  var EGZ_DATA = new Date(2027, 0, 18);
  var BILIETO_MIN = 120;                         // egzaminas trunka 2 val. (galima gauti daugiau)
  var MEN = ["sausio", "vasario", "kovo", "balandžio", "gegužės", "birželio", "liepos", "rugpjūčio", "rugsėjo", "spalio", "lapkričio", "gruodžio"];
  function gauti(r) { try { return JSON.parse(localStorage.getItem(r) || "{}") || {}; } catch (e) { return {}; } }
  function deti(r, v) { try { localStorage.setItem(r, JSON.stringify(v)); } catch (e) {} }
  function E() { return window.EGZ || { K: {}, pokalbis: [], uzduotys: {}, bilietoUzd: [] }; }
  function nr2(k) { return (k < 10 ? "0" : "") + k; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function formules(el) { if (window.EGZU) window.EGZU.formules(el); }
  function atsitiktinis(a) { return a[Math.floor(Math.random() * a.length)]; }
  function vidurnaktis(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function data(t) { var d = new Date(t); return MEN[d.getMonth()] + " " + d.getDate() + " d."; }

  function zymeti(K, s) {
    var b = gauti(S), x = b[K] || { n: 0 };
    x.s = s; x.t = Date.now(); x.n = (x.n || 0) + 1; b[K] = x; deti(S, b);
  }
  function kada(x) { return vidurnaktis(x.t) + PO[x.s] * DIENA; }   // grįžta tos dienos rytą
  // Būsena: {K, x, kada, kartoti}
  function busenos() {
    var b = gauti(S), K = E().K, now = Date.now();
    return Object.keys(K).map(function (k) {
      var x = b[k]; return { K: +k, x: x, kada: x ? kada(x) : 0, kartoti: !!x && now >= kada(x) };
    });
  }
  function prRang(p) { return { A: 0, B: 1, C: 2 }[p] || 3; }
  function siandien() {
    var K = E().K, all = busenos();
    var kart = all.filter(function (b) { return b.kartoti; }).sort(function (a, c) {
      var o = { r: 0, g: 1, z: 2 }; return o[a.x.s] - o[c.x.s] || prRang(K[a.K].pr) - prRang(K[c.K].pr) || a.K - c.K;
    });
    var nauji = all.filter(function (b) { return !b.x; }).sort(function (a, c) { return prRang(K[a.K].pr) - prRang(K[c.K].pr) || a.K - c.K; });
    return { kart: kart, nauji: nauji, all: all };
  }
  window.EGZK = { gauti: function () { return gauti(S); }, zymeti: zymeti, siandien: siandien };

  function kEilute(b, su) {
    var K = E().K[b.K], li = document.createElement("li");
    li.innerHTML = '<a href="k-' + nr2(b.K) + '.html"><strong>K' + b.K + ".</strong> " + esc(K.nr) + "</a> " +
      '<span class="k-pr k-pr-' + K.pr + '">' + K.pr + "</span>" +
      '<span class="sv-meta">' + (b.x ? SPALVA[b.x.s] + " " + PAV[b.x.s] + " · paskutinis testas " + data(b.x.t) : "dar neišbandyta") + "</span>" +
      (su ? '<a class="egz-kitas egzk-testo-mygt" href="k-' + nr2(b.K) + '.html#testas">📝 Tuščio lapo testas</a>' : "");
    return li;
  }
  function rodytiSiandien(el, skEl) {
    if (!el) return;
    var s = siandien();
    if (skEl) skEl.textContent = s.kart.length;
    el.innerHTML = "";
    if (s.kart.length) {
      var ul = document.createElement("ul"); ul.className = "sv-sarasas";
      s.kart.forEach(function (b) { ul.appendChild(kEilute(b, true)); });
      el.appendChild(ul);
    } else {
      var p = document.createElement("p"); p.className = "sv-tuscia";
      p.textContent = "Šiandien kartoti nereikia nė vieno išbandyto klausimo.";
      el.appendChild(p);
    }
    if (s.nauji.length) {
      var d = document.createElement("details"); d.className = "egzk-nauji";
      d.innerHTML = "<summary>Dar neišbandyti tuščio lapo testu: " + s.nauji.length + "</summary>";
      var ul2 = document.createElement("ul"); ul2.className = "sv-sarasas sv-glaustas";
      s.nauji.forEach(function (b) { ul2.appendChild(kEilute(b, false)); });
      d.appendChild(ul2); el.appendChild(d);
    }
    var plan = s.all.filter(function (b) { return b.x && !b.kartoti; }).sort(function (a, c) { return a.kada - c.kada; });
    if (plan.length) {
      var pp = document.createElement("p"); pp.className = "sv-planas";
      pp.textContent = "Artimiausi kartojimai: " + plan.slice(0, 8).map(function (b) { return "K" + b.K + " " + SPALVA[b.x.s] + " (" + data(b.kada) + ")"; }).join(", ") + ".";
      el.appendChild(pp);
    }
  }

  // ---------- Silpnų vietų puslapis ----------
  if (document.getElementById("silpnos-vietos")) rodytiSiandien(document.getElementById("egzk-siandien"), document.getElementById("egzk-siandien-sk"));

  // ---------- Laikmatis ----------
  function laikmatis(el, min, baigus, virsLaiko) {
    var pab = Date.now() + min * 6e4, id, pranesta = false;
    function mmss(ms) { var m = Math.floor(ms / 6e4), s = Math.floor(ms / 1e3) % 60; return m + ":" + (s < 10 ? "0" : "") + s; }
    function tik() {
      var l = pab - Date.now();
      if (l > 0) {
        el.textContent = mmss(l);
        el.classList.toggle("k-laikmatis-baigiasi", l < Math.min(5, min / 6) * 6e4);
        return;
      }
      el.classList.add("k-laikmatis-baigta");
      if (!pranesta) { pranesta = true; if (baigus) baigus(); }
      if (virsLaiko) el.textContent = "Laikas baigėsi · papildomas laikas +" + mmss(-l);
      else { clearInterval(id); el.textContent = "Laikas baigėsi"; }
    }
    tik(); id = setInterval(tik, 1000);
    return { stop: function () { clearInterval(id); } };
  }

  // ---------- K puslapis ----------
  var kp = document.querySelector(".k-puslapis");
  if (kp) (function () {
    var K = kp.dataset.kn, laik = null;
    var pradeti = document.getElementById("k-testas-pradeti"), atid = document.getElementById("k-testas-atidengti"),
        lm = document.getElementById("k-laikmatis"), juosta = document.getElementById("k-spalva-juosta"),
        kitas = document.getElementById("k-kitas-kartas");
    function busena() {
      var x = gauti(S)[K];
      document.querySelectorAll(".k-sp").forEach(function (b) { b.setAttribute("aria-pressed", x && x.s === b.dataset.s ? "true" : "false"); });
      if (juosta) juosta.innerHTML = x ? '<span class="k-busena k-busena-' + x.s + '">' + SPALVA[x.s] + " " + PAV[x.s] + "</span> · testų: " + (x.n || 1) + " · paskutinis " + data(x.t)
                                        : '<span class="k-busena">dar neišbandyta tuščio lapo testu</span>';
      if (kitas) kitas.textContent = x ? "Kitas kartojimas: " + data(kada(x)) + (Date.now() >= kada(x) ? " (jau laikas!)" : "") + "." : "";
    }
    function atidengti() {
      if (laik) { laik.stop(); laik = null; }
      document.body.classList.remove("k-testo-rezimas");
      atid.hidden = true; pradeti.hidden = false; pradeti.textContent = "▶ Dar kartą (10 min)";
      document.getElementById("k-vertinimas").classList.add("k-vertinimas-aktyvus");
      var sk = document.getElementById("skeletas"); if (sk) sk.scrollIntoView({ behavior: "smooth" });
    }
    pradeti.onclick = function () {
      document.body.classList.add("k-testo-rezimas");
      pradeti.hidden = true; atid.hidden = false; lm.hidden = false;
      lm.classList.remove("k-laikmatis-baigta");
      laik = laikmatis(lm, 10, function () { atid.textContent = "Laikas! Atidengti skeletą"; });
      window.scrollTo({ top: document.getElementById("testas").offsetTop - 80, behavior: "smooth" });
    };
    atid.onclick = atidengti;
    document.querySelectorAll(".k-sp").forEach(function (b) {
      b.onclick = function () { zymeti(K, b.dataset.s); busena(); };
    });
    if (location.hash === "#testas") setTimeout(function () { pradeti.focus(); }, 300);
    busena();
  })();

  // ---------- Egzamino puslapis ----------
  var sar = document.querySelectorAll(".egzk");
  if (!sar.length) return;
  function suvestine() {
    var b = gauti(S), c = { z: 0, g: 0, r: 0 }, n = 0, now = Date.now();
    sar.forEach(function (li) {
      var x = b[li.dataset.k];
      li.classList.remove("egzk-z", "egzk-g", "egzk-r", "egzk-kartoti");
      var bus = li.querySelector(".egzk-busena");
      if (x) {
        c[x.s]++; n++; li.classList.add("egzk-" + x.s);
        var due = now >= kada(x); if (due) li.classList.add("egzk-kartoti");
        if (bus) bus.textContent = "· " + SPALVA[x.s] + " " + (due ? "kartoti šiandien" : "kitas kartas " + data(kada(x)));
      } else if (bus) bus.textContent = "· dar neišbandyta";
    });
    var el = document.getElementById("egzk-suvestine");
    if (el) el.innerHTML = '<span class="k-busena k-busena-z">🟢 ' + c.z + '</span> <span class="k-busena k-busena-g">🟡 ' + c.g +
      '</span> <span class="k-busena k-busena-r">🔴 ' + c.r + '</span> <span class="k-busena">neišbandyta ' + (sar.length - n) + "</span>";
    var p = document.getElementById("egz-progresas"); if (p) p.textContent = "🟢 " + c.z + " iš " + sar.length;
    var liko = Math.ceil((vidurnaktis(EGZ_DATA.getTime()) - vidurnaktis(Date.now())) / DIENA);
    var lk = document.getElementById("egz-liko"); if (lk && liko >= 0) lk.textContent = "· liko " + liko + " d.";
    rodytiSiandien(document.getElementById("egzk-siandien"), document.getElementById("egzk-siandien-sk"));
  }

  // Egzamino simuliacija: 2 K + 1 uždavinys, laikmatis, po to pokalbis apie tuos pačius K
  var bilLaik = null;
  function bilietas() {
    if (bilLaik) { bilLaik.stop(); bilLaik = null; }
    var Ks = Object.keys(E().K).map(Number), a = atsitiktinis(Ks), c;
    do { c = atsitiktinis(Ks); } while (c === a);
    var pora = [a, c].sort(function (x, y) { return x - y; }), KK = E().K;
    var h = '<p class="egz-pastaba">Sąlygos atsiras paspaudus „Pradėti“. Rašyk ant popieriaus, be konspekto. Trukmė 2 val. Jei reikia, gali tęsti: laikmatis rodys papildomą laiką.</p>' +
      '<p class="k-testas-valdymas"><button type="button" class="egz-kitas" id="bil-pradeti">▶ Pradėti (2 val.)</button>' +
      '<span class="k-laikmatis" id="bil-laikmatis" hidden></span>' +
      '<button type="button" class="k-testas-atidengti" id="bil-baigti" hidden>Baigiau, pateikti</button></p>' +
      '<div id="bil-salyga" hidden><ol class="bil-klausimai">' + pora.map(function (k) {
        return "<li><strong>K" + k + ".</strong> " + KK[k].txt + "</li>";
      }).join("") + "</ol>";
    var uz = E().bilietoUzd || [], U = E().uzduotys;
    if (uz.length) {
      var key = atsitiktinis(uz), u = U[key];
      h += '<div class="bil-uzd"><p><strong>3. Uždavinys</strong> <span class="egz-meta">(' + esc(u.a) + " · " + esc(u.p) + ")</span></p>" + u.t +
           '<p class="egz-meta bil-po" hidden><a href="' + u.h + '">Sprendimas →</a></p></div>';
    }
    h += "</div>" +
      '<div id="bil-po" hidden><h3>Po pateikimo</h3><p>1. Pasitikrink pagal skeletus ir pažymėk spalvas K puslapiuose: ' +
      pora.map(function (k) { return '<a href="k-' + nr2(k) + '.html#testas">K' + k + " " + esc(KK[k].nr) + "</a>"; }).join(", ") +
      '.</p><p>2. <strong>Pokalbis su dėstytoju.</strong> Atsakyk garsiai, tada atidenk.</p><div id="bil-pokalbis"></div></div>' +
      '<p><button type="button" class="egz-kitas egz-kitas-antras" id="egz-kitas-bilietas">🎲 Kitas bilietas</button></p>';
    var t = document.getElementById("egz-bilieto-turinys");
    t.innerHTML = h; formules(t);
    document.getElementById("egz-kitas-bilietas").onclick = bilietas;
    var pr = document.getElementById("bil-pradeti"), bg = document.getElementById("bil-baigti"), lm = document.getElementById("bil-laikmatis");
    pr.onclick = function () {
      pr.hidden = true; bg.hidden = false; lm.hidden = false;
      document.getElementById("bil-salyga").hidden = false;
      bilLaik = laikmatis(lm, BILIETO_MIN, null, true);
    };
    bg.onclick = function () {
      if (bilLaik) { bilLaik.stop(); bilLaik = null; }
      bg.hidden = true;
      document.querySelectorAll(".bil-po").forEach(function (x) { x.hidden = false; });
      document.getElementById("bil-po").hidden = false;
      var pk = (E().pokalbis || []).filter(function (it) { return it.K && it.K.some(function (k) { return pora.indexOf(k) >= 0; }); });
      var vieta = document.getElementById("bil-pokalbis"), imti = [];
      pora.forEach(function (k) {
        var s = pk.filter(function (it) { return it.K.indexOf(k) >= 0 && imti.indexOf(it) < 0; });
        for (var i = 0; i < 2 && s.length; i++) { var it = s.splice(Math.floor(Math.random() * s.length), 1)[0]; imti.push(it); }
      });
      if (!imti.length) vieta.innerHTML = '<p class="sv-tuscia">Šiems klausimams pokalbio klausimų dar nėra.</p>';
      imti.forEach(function (it) { vieta.appendChild(window.EGZU.pokKortele(it)); });
    };
  }

  // Pokalbio treniruoklis pagal prioritetus
  var paskutinis = null;
  function pokSarasas() {
    var pr = [];
    document.querySelectorAll("#egz-pok-pr input:checked").forEach(function (x) { pr.push(x.value); });
    var tik = document.getElementById("egz-pok-tik"), p = window.EGZU ? window.EGZU.gauti(window.EGZU.P) : {}, KK = E().K;
    return (E().pokalbis || []).filter(function (it) {
      return it.K && it.K.some(function (k) { return pr.indexOf(KK[k].pr) >= 0; }) && (!tik || !tik.checked || p[it.k] !== "a");
    });
  }
  function pokKitas() {
    var s = pokSarasas(), vieta = document.getElementById("egz-pok-kortele"), inf = document.getElementById("egz-pok-info");
    if (inf) inf.textContent = "Atrinkta klausimų: " + s.length;
    vieta.innerHTML = "";
    if (!s.length) { vieta.innerHTML = '<p class="sv-tuscia">Pagal pasirinkimą klausimų neliko.</p>'; return; }
    var it; do { it = atsitiktinis(s); } while (s.length > 1 && it === paskutinis);
    paskutinis = it;
    vieta.appendChild(window.EGZU.pokKortele(it, function () { if (inf) inf.textContent = "Atrinkta klausimų: " + pokSarasas().length; }));
  }
  document.getElementById("egz-pok-kitas").onclick = pokKitas;
  document.querySelectorAll("#egz-pok-pr input, #egz-pok-tik").forEach(function (x) { x.onchange = pokKitas; });

  var mygt = document.querySelectorAll(".egz-filtras button"), bil = document.getElementById("egz-bilietas"), pok = document.getElementById("egz-pokalbis");
  mygt.forEach(function (m) {
    m.onclick = function () {
      var f = m.dataset.f;
      mygt.forEach(function (x) { x.setAttribute("aria-pressed", x === m ? "true" : "false"); });
      sar.forEach(function (li) {
        li.hidden = (/^[ABC]$/.test(f) && li.dataset.pr !== f) || (f === "kartoti" && !li.classList.contains("egzk-kartoti"));
      });
      bil.hidden = f !== "bilietas"; pok.hidden = f !== "pokalbis";
      if (f === "bilietas") bilietas();
      if (f === "pokalbis") pokKitas();
    };
  });
  suvestine();
})();
