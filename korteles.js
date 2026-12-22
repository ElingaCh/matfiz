// Formulių kortelės: apversti, „Moku“ / „Nemoku“, kartojimas intervalais (naršyklėje).
(function () {
  var S = "matfiz-korteles", DIENA = 864e5, PO = [0, 1, 3, 7, 14];   // dėžutė → po kiek dienų grįžta
  var G = window.KORTELES || [];
  function gauti() { try { return JSON.parse(localStorage.getItem(S) || "{}") || {}; } catch (e) { return {}; } }
  function deti(v) { try { localStorage.setItem(S, JSON.stringify(v)); } catch (e) {} }
  function formules(el) { if (window.EGZU) window.EGZU.formules(el); }
  function vidurnaktis(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function kada(x) { return x.b === 0 ? 0 : vidurnaktis(x.t) + PO[Math.min(x.b, PO.length - 1)] * DIENA; }
  function kartotina(x) { return !x || Date.now() >= kada(x); }

  var visos = [];
  G.forEach(function (g, gi) { g.k.forEach(function (k) { visos.push({ id: k.id, q: k.q, a: k.a, g: gi, pav: g.pav, K: g.K }); }); });

  // Pradinė grupė iš adreso: korteles.html#K9 pažymi tik grupes su K9
  var m = /^#K(\d+)$/.exec(location.hash);
  if (m) document.querySelectorAll("#kor-grupes input").forEach(function (x) {
    x.checked = G[+x.value].K.indexOf(+m[1]) >= 0;
  });

  function atrinktos() {
    var gr = [], tik = document.getElementById("kor-tik").checked, b = gauti();
    document.querySelectorAll("#kor-grupes input:checked").forEach(function (x) { gr.push(+x.value); });
    return visos.filter(function (c) { return gr.indexOf(c.g) >= 0 && (!tik || kartotina(b[c.id])); });
  }
  var dabar = null, eile = [], paskutines = [];
  function kita() {
    var s = atrinktos(), b = gauti(), inf = document.getElementById("kor-info");
    var kart = s.filter(function (c) { return kartotina(b[c.id]); });
    if (inf) inf.textContent = "Atrinkta: " + s.length + " · šiandien kartoti ar naujų: " + kart.length;
    var pr = document.getElementById("kor-priekis"), nu = document.getElementById("kor-nugara"), gp = document.getElementById("kor-grupe");
    nu.hidden = true; document.getElementById("kor-moku").hidden = true; document.getElementById("kor-nemoku").hidden = true;
    document.getElementById("kor-apversti").hidden = false;
    if (!s.length) { dabar = null; gp.textContent = ""; pr.innerHTML = '<p class="sv-tuscia">Kortelių neliko. Pažymėk daugiau grupių arba nuimk „Tik šiandien kartotinos“.</p>'; nu.innerHTML = ""; return; }
    // Pirmiausia „nemokamos“ (dėžutė 0), tada kartotinos, tada kitos; vengiam paskutinių 3
    var baseine = kart.length ? kart : s;
    var nulines = baseine.filter(function (c) { return b[c.id] && b[c.id].b === 0; });
    if (nulines.length && Math.random() < 0.5) baseine = nulines;
    var kandid = baseine.filter(function (c) { return paskutines.indexOf(c.id) < 0; });
    if (!kandid.length) kandid = baseine;
    dabar = kandid[Math.floor(Math.random() * kandid.length)];
    paskutines.push(dabar.id); if (paskutines.length > Math.min(3, s.length - 1)) paskutines.shift();
    var x = b[dabar.id];
    gp.textContent = dabar.pav + " · K" + dabar.K.join(", K") + (x ? (x.b === 0 ? " · nemokėjai" : " · mokėjai " + x.b + " k. iš eilės") : " · nauja");
    pr.innerHTML = dabar.q; nu.innerHTML = dabar.a;
    formules(pr); formules(nu);
  }
  function apversti() {
    if (!dabar) return;
    document.getElementById("kor-nugara").hidden = false;
    document.getElementById("kor-apversti").hidden = true;
    document.getElementById("kor-moku").hidden = false; document.getElementById("kor-nemoku").hidden = false;
  }
  function ivertinti(moku) {
    if (!dabar || document.getElementById("kor-nugara").hidden) return;
    var b = gauti(), x = b[dabar.id] || { b: 0 };
    x.b = moku ? Math.min((x.b || 0) + 1, PO.length - 1) : 0; x.t = Date.now();
    b[dabar.id] = x; deti(b); progresas(); sarasas(); kita();
  }
  function progresas() {
    var b = gauti(), n = 0;
    visos.forEach(function (c) { if (b[c.id] && b[c.id].b > 0) n++; });
    var el = document.getElementById("kor-progresas"); if (el) el.textContent = "Moku " + n + " iš " + visos.length;
  }
  function sarasas() {
    var el = document.getElementById("kor-visos"), b = gauti(); if (!el) return;
    el.innerHTML = "";
    G.forEach(function (g, gi) {
      var d = document.createElement("details"); d.className = "kor-sarasas";
      var mok = g.k.filter(function (k) { return b[k.id] && b[k.id].b > 0; }).length;
      d.innerHTML = "<summary>" + g.pav + ' <span class="egz-meta">K' + g.K.join(", K") + " · moku " + mok + " iš " + g.k.length + "</span></summary>";
      var t = document.createElement("div"); t.className = "kor-lentele";
      g.k.forEach(function (k) {
        var x = b[k.id], r = document.createElement("div");
        r.className = "kor-eilute" + (x ? (x.b === 0 ? " kor-nemoku" : " kor-moku") : "");
        r.innerHTML = '<div class="kor-e-q">' + k.q + '</div><div class="kor-e-a">' + k.a + "</div>";
        t.appendChild(r);
      });
      d.appendChild(t);
      d.addEventListener("toggle", function () { if (d.open) formules(d); });
      el.appendChild(d);
    });
  }
  document.getElementById("kor-apversti").addEventListener("click", apversti);
  document.getElementById("kor-kortele").addEventListener("click", function () { if (document.getElementById("kor-nugara").hidden) apversti(); });
  document.getElementById("kor-moku").addEventListener("click", function () { ivertinti(true); });
  document.getElementById("kor-nemoku").addEventListener("click", function () { ivertinti(false); });
  document.querySelectorAll("#kor-grupes input, #kor-tik").forEach(function (x) { x.addEventListener("change", kita); });
  document.addEventListener("keydown", function (e) {
    if (/INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "")) return;
    if (e.key === " ") { e.preventDefault(); apversti(); }
    else if (e.key === "ArrowRight") ivertinti(true);
    else if (e.key === "ArrowLeft") ivertinti(false);
  });
  progresas(); sarasas(); kita();
})();
