// Egzamino teorija: „Moku“ žymės, pokalbio treniruoklis, kartojimas intervalais.
(function () {
  var M = "matfiz-egz-klausimai", R = "matfiz-egz-kartojimas", P = "matfiz-egz-pokalbis";
  function gauti(r) { try { return JSON.parse(localStorage.getItem(r) || "{}") || {}; } catch (e) { return {}; } }
  function deti(r, v) { try { localStorage.setItem(r, JSON.stringify(v)); } catch (e) {} }
  function formules(el) {
    if (!window.katex) return;
    el.querySelectorAll("span.math").forEach(function (s) {
      if (s.querySelector(".katex")) return;
      try { katex.render(s.textContent, s, { displayMode: s.classList.contains("display"), throwOnError: false }); } catch (e) {}
    });
  }
  // Pažymėti / atžymėti „Moku“ (bendra visiems puslapiams)
  function moku(k, on) {
    var m = gauti(M), r = gauti(R);
    if (on) { m[k] = Date.now(); r[k] = { t: Date.now(), l: 0 }; }
    else { delete m[k]; delete r[k]; }
    deti(M, m); deti(R, r);
  }
  var DIENA = 864e5, INTERVALAI = [3, 7, 14];
  var MEN = ["sausio", "vasario", "kovo", "balandžio", "gegužės", "birželio", "liepos", "rugpjūčio", "rugsėjo", "spalio", "lapkričio", "gruodžio"];
  // Klausimai, kuriuos laikas pasikartoti
  function kartotini() {
    var m = gauti(M), r = gauti(R), out = [], now = Date.now();
    Object.keys(m).forEach(function (k) {
      if (!m[k]) return;
      var x = r[k] || { t: typeof m[k] === "number" ? m[k] : now - 4 * DIENA, l: 0 };
      if (x.l >= INTERVALAI.length) return;
      if (now - x.t >= INTERVALAI[x.l] * DIENA) out.push({ k: +k, l: x.l, dienos: Math.floor((now - x.t) / DIENA) });
    });
    return out.sort(function (a, b) { return a.k - b.k; });
  }
  function pasikartojau(k, mokejau) {
    var r = gauti(R), x = r[k] || { t: Date.now(), l: 0 };
    if (mokejau) { x.l += 1; x.t = Date.now(); r[k] = x; deti(R, r); }
    else { moku(k, false); }
  }
  window.EGZU = { gauti: gauti, deti: deti, formules: formules, moku: moku, kartotini: kartotini, pasikartojau: pasikartojau, M: M, R: R, P: P };

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function nr2(k) { return (k < 10 ? "0" : "") + k; }
  function E() { return window.EGZ || { pokalbis: [], klausimai: {}, uzduotys: {}, dalys: {} }; }
  function atsitiktinis(a) { return a[Math.floor(Math.random() * a.length)]; }
  // Pratybų uždaviniai (P...), išskyrus be sąlygos
  function pratybuUzd() {
    var u = E().uzduotys;
    return Object.keys(u).filter(function (k) { return /^P\d+\.\d+$/.test(k) && u[k].t; });
  }
  function rikiuoti(a, b) {
    function rakt(k) {
      var m = /^(P|ps1-)?(\d+)[.]?([A-Z]?)(\d*)/.exec(k) || [];
      var g = k.charAt(0) === "P" ? 1 : k.indexOf("ps1") === 0 ? 2 : 0;
      return [g, +m[2] || 0, m[3] || "", +m[4] || 0];
    }
    var x = rakt(a), y = rakt(b);
    for (var i = 0; i < 4; i++) { if (x[i] < y[i]) return -1; if (x[i] > y[i]) return 1; }
    return 0;
  }
  // Pokalbio kortelė (bendra egzamino ir silpnų vietų puslapiams)
  function pokKortele(it, poKeitimo) {
    var d = document.createElement("div"), v = gauti(P)[it.k];
    d.className = "pok-k" + (v === "a" ? " pok-mokejau" : v === "n" ? " pok-nezinojau" : "");
    d.innerHTML = '<p class="pok-q"><span class="pok-nr">' + it.k + "</span> " + it.q + "</p>" +
      '<div class="pok-valdymas"><button type="button" class="pok-rodyti">Rodyti atsakymą</button>' +
      '<button type="button" class="pok-ats" data-v="a">✓ Atsakiau</button><button type="button" class="pok-nez" data-v="n">✗ Nežinojau</button>' +
      (it.K && it.K.length ? '<a class="pok-nuoroda" href="k-' + nr2(it.K[0]) + '.html">K' + it.K[0] + " →</a></div>" : '<a class="pok-nuoroda" href="klausimas-' + nr2(it.n) + '.html">' + it.n + " klausimas →</a></div>") +
      '<div class="pok-a" hidden>' + it.a + "</div>";
    var ats = d.querySelector(".pok-a");
    d.querySelector(".pok-rodyti").onclick = function () { ats.hidden = !ats.hidden; this.textContent = ats.hidden ? "Rodyti atsakymą" : "Slėpti atsakymą"; };
    d.querySelectorAll("[data-v]").forEach(function (b) {
      b.onclick = function () {
        var p = gauti(P);
        if (p[it.k] === b.dataset.v) delete p[it.k]; else p[it.k] = b.dataset.v;
        deti(P, p);
        d.classList.toggle("pok-mokejau", p[it.k] === "a");
        d.classList.toggle("pok-nezinojau", p[it.k] === "n");
        ats.hidden = false;
        if (poKeitimo) poKeitimo();
      };
    });
    formules(d);
    return d;
  }
  window.EGZU.pokKortele = pokKortele;

  // ---------- Egzamino puslapis ----------
  var egzSarasas = document.querySelectorAll(".egz-klausimas");
  if (egzSarasas.length) (function () {
    var viso = egzSarasas.length;
    function atnaujinti() {
      var m = gauti(M), n = 0;
      egzSarasas.forEach(function (li) { var on = !!m[li.dataset.k]; li.classList.toggle("moku", on); if (on) n++; });
      var p = document.getElementById("egz-progresas"); if (p) p.textContent = "Moku " + n + " iš " + viso;
      var j = document.getElementById("egz-juosta"); if (j) j.style.width = Math.round(100 * n / viso) + "%";
    }
    document.querySelectorAll(".egz-klausimas input").forEach(function (cb) {
      cb.checked = !!gauti(M)[cb.dataset.k];
      cb.onchange = function () { moku(cb.dataset.k, cb.checked); atnaujinti(); };
    });
    var mygt = document.querySelectorAll(".egz-filtras button"), bil = document.getElementById("egz-bilietas"),
        pok = document.getElementById("egz-pokalbis");
    function bilietas() {
      var a = Math.floor(Math.random() * viso), c;
      do { c = Math.floor(Math.random() * viso); } while (c === a);
      var pora = [a, c].sort(function (x, y) { return x - y; }).map(function (i) { return egzSarasas[i]; });
      var h = pora.map(function (li) {
        var k = +li.dataset.k;
        return "<p><strong>" + k + ".</strong> " + li.querySelector(".egz-tekstas").innerHTML +
          ' <a class="egz-atsakymas-nuoroda" href="klausimas-' + nr2(k) + '.html">Atsakymas →</a></p>';
      }).join("");
      var uz = pratybuUzd();
      if (uz.length) {
        var key = atsitiktinis(uz), u = E().uzduotys[key];
        h += '<div class="bil-uzd"><p><strong>Uždavinys</strong> <span class="egz-meta">(' + esc(u.a) + ")</span></p>" + u.t +
          '<p><a href="' + u.h + '">Sprendimas →</a> <span class="egz-meta">Pirmiausia išspręsk pati, tik tada atsiversk.</span></p></div>';
      }
      h += '<p><button type="button" class="egz-kitas" id="egz-kitas-bilietas">🎲 Kitas bilietas</button></p>';
      var t = document.getElementById("egz-bilieto-turinys");
      t.innerHTML = h; formules(t);
      document.getElementById("egz-kitas-bilietas").onclick = bilietas;
    }
    // Pokalbio režimas
    function pokSarasas() {
      var dalys = [];
      document.querySelectorAll("#egz-pok-dalys input:checked").forEach(function (x) { dalys.push(x.value); });
      var tik = document.getElementById("egz-pok-tik"), p = gauti(P), D = E().dalys;
      return (E().pokalbis || []).filter(function (it) {
        var ok = dalys.some(function (dn) { var r = D[dn]; return r && it.n >= r[0] && it.n <= r[1]; });
        return ok && (!tik || !tik.checked || p[it.k] !== "a");
      });
    }
    var paskutinis = null;
    function pokKitas() {
      var s = pokSarasas(), vieta = document.getElementById("egz-pok-kortele"), inf = document.getElementById("egz-pok-info");
      if (inf) inf.textContent = "Atrinkta klausimų: " + s.length;
      vieta.innerHTML = "";
      if (!s.length) { vieta.innerHTML = '<p class="sv-tuscia">Pagal pasirinkimą klausimų neliko. Pažymėk daugiau dalių arba nuimk varnelę.</p>'; return; }
      var it; do { it = atsitiktinis(s); } while (s.length > 1 && it === paskutinis);
      paskutinis = it;
      vieta.appendChild(pokKortele(it, function () { if (inf) inf.textContent = "Atrinkta klausimų: " + pokSarasas().length; }));
    }
    if (pok) {
      document.getElementById("egz-pok-kitas").onclick = pokKitas;
      document.querySelectorAll("#egz-pok-dalys input, #egz-pok-tik").forEach(function (x) { x.onchange = pokKitas; });
    }
    mygt.forEach(function (m) {
      m.onclick = function () {
        var f = m.dataset.f;
        mygt.forEach(function (x) { x.setAttribute("aria-pressed", x === m ? "true" : "false"); });
        egzSarasas.forEach(function (li) { li.hidden = f === "nemoku" && li.classList.contains("moku"); });
        bil.hidden = f !== "atsitiktinis";
        if (pok) pok.hidden = f !== "pokalbis";
        if (f === "atsitiktinis") bilietas();
        if (f === "pokalbis") pokKitas();
      };
    });
    atnaujinti();
  })();

  // ---------- Silpnų vietų puslapis ----------
  var sv = document.getElementById("silpnos-vietos");
  if (sv) (function () {
    function kiekis(id, n) { var e = document.getElementById(id); if (e) e.textContent = n; }
    function tuscia(el, t) { el.innerHTML = '<p class="sv-tuscia">' + t + "</p>"; }
    function kartoti() {
      var el = document.getElementById("sv-kartoti"), s = kartotini(), K = E().klausimai;
      if (!el) return;
      kiekis("sv-kartoti-sk", s.length);
      if (!s.length) { tuscia(el, "Šiandien kartoti nieko nereikia. Klausimai čia grįžta praėjus 3, 7 ir 14 dienų po to, kai pažymi „Moku“."); }
      else {
        var ul = document.createElement("ul"); ul.className = "sv-sarasas";
        s.forEach(function (x) {
          var li = document.createElement("li");
          li.innerHTML = '<a href="klausimas-' + nr2(x.k) + '.html"><strong>' + x.k + ".</strong> " + esc((K[x.k] || {}).nr || "") + "</a>" +
            '<span class="sv-meta">' + (x.l + 1) + "-asis kartojimas · paskutinė žymė prieš " + x.dienos + " d. Pabandyk papasakoti neatsivertusi, tada pasitikrink.</span>" +
            '<button type="button" data-m="1">✓ Mokėjau</button><button type="button" data-m="0">✗ Nebemoku</button>';
          li.querySelectorAll("button").forEach(function (b) {
            b.onclick = function () { pasikartojau(x.k, b.dataset.m === "1"); visa(); };
          });
          ul.appendChild(li);
        });
        el.innerHTML = ""; el.appendChild(ul);
      }
      // Artimiausi kartojimai
      var r = gauti(R), m = gauti(M), now = Date.now(), plan = [];
      Object.keys(m).forEach(function (k) {
        var x = r[k]; if (!m[k] || !x || x.l >= INTERVALAI.length) return;
        var kada = x.t + INTERVALAI[x.l] * DIENA; if (kada > now) plan.push([kada, +k]);
      });
      plan.sort(function (a, b) { return a[0] - b[0]; });
      var pl = document.getElementById("sv-planas");
      if (pl) pl.textContent = plan.length ? "Artimiausi kartojimai: " + plan.slice(0, 6).map(function (x) {
        var d = new Date(x[0]); return x[1] + " kl. (" + MEN[d.getMonth()] + " " + d.getDate() + " d.)";
      }).join(", ") + (plan.length > 6 ? " ir dar " + (plan.length - 6) : "") + "." : "";
    }
    function uzdaviniai() {
      var el = document.getElementById("sv-uzd"), nep = gauti("matfiz-nepavyko"), isp = gauti("matfiz-isspresta"), U = E().uzduotys;
      var ks = Object.keys(nep).filter(function (k) { return nep[k] && !isp[k]; }).sort(rikiuoti);
      kiekis("sv-uzd-sk", ks.length);
      if (!ks.length) { tuscia(el, "Nepavykusių uždavinių nėra. Uždavinį čia pateiksi pažymėjusi „Nepavyko“ prie jo temos ar pratybų puslapyje."); return; }
      var ul = document.createElement("ul"); ul.className = "sv-sarasas";
      ks.forEach(function (k) {
        var u = U[k], li = document.createElement("li");
        li.innerHTML = u ? '<a href="' + u.h + '"><strong>' + esc(u.a) + "</strong></a>" + '<span class="sv-meta">' + esc(u.p) + "</span>" + (u.t ? '<div class="sv-salyga">' + u.t + "</div>" : "")
                         : "<strong>" + esc(k) + "</strong>";
        ul.appendChild(li);
      });
      el.innerHTML = ""; el.appendChild(ul); formules(el);
    }
    function pokalbis() {
      var el = document.getElementById("sv-pok"), p = gauti(P);
      var s = (E().pokalbis || []).filter(function (it) { return p[it.k] === "n" && (!it.K || it.K.length); });
      kiekis("sv-pok-sk", s.length);
      if (!s.length) { tuscia(el, "Čia pateks pokalbio klausimai, prie kurių paspausi „✗ Nežinojau“."); return; }
      el.innerHTML = "";
      s.forEach(function (it) { el.appendChild(pokKortele(it, function () { setTimeout(visa, 900); })); });
    }
    function nemoku() {
      var el = document.getElementById("sv-nemoku"), m = gauti(M), K = E().klausimai;
      if (!el) return;
      var ks = Object.keys(K).map(Number).filter(function (k) { return !m[k]; }).sort(function (a, b) { return a - b; });
      kiekis("sv-nemoku-sk", ks.length);
      if (!ks.length) { tuscia(el, "Visi 28 klausimai pažymėti „Moku“. Puiku!"); return; }
      var ul = document.createElement("ul"); ul.className = "sv-sarasas sv-glaustas";
      ks.forEach(function (k) {
        var li = document.createElement("li");
        li.innerHTML = '<a href="klausimas-' + nr2(k) + '.html"><strong>' + k + ".</strong> " + esc(K[k].nr) + "</a>";
        ul.appendChild(li);
      });
      el.innerHTML = ""; el.appendChild(ul);
    }
    function visa() { kartoti(); uzdaviniai(); pokalbis(); nemoku(); }
    visa();
  })();

  // ---------- Klausimo puslapis ----------
  var main = document.querySelector(".egz-klausimo-puslapis");
  if (!main) return;
  var k = main.dataset.k, cb = document.getElementById("egz-moku");
  if (cb) {
    cb.checked = !!gauti(M)[k];
    cb.onchange = function () { moku(k, cb.checked); };
  }
  var korteles = document.querySelectorAll(".pok-k");
  function progresas() {
    var p = gauti(P), a = 0, n = 0;
    korteles.forEach(function (c) { var v = p[c.dataset.pk]; if (v === "a") a++; if (v === "n") n++; });
    var el = document.getElementById("pok-progresas");
    if (el) el.textContent = "Pokalbis: ✓ " + a + " · ✗ " + n + " iš " + korteles.length;
  }
  korteles.forEach(function (c) {
    var key = c.dataset.pk, ats = c.querySelector(".pok-a");
    function rodyti(v) {
      c.classList.toggle("pok-mokejau", v === "a");
      c.classList.toggle("pok-nezinojau", v === "n");
    }
    rodyti(gauti(P)[key]);
    c.querySelector(".pok-rodyti").onclick = function () { ats.hidden = !ats.hidden; this.textContent = ats.hidden ? "Rodyti atsakymą" : "Slėpti atsakymą"; };
    c.querySelectorAll("[data-v]").forEach(function (b) {
      b.onclick = function () {
        var p = gauti(P);
        p[key] = p[key] === b.dataset.v ? undefined : b.dataset.v;
        if (!p[key]) delete p[key];
        deti(P, p); rodyti(p[key]); progresas();
        ats.hidden = false;
      };
    });
  });
  progresas();
})();
