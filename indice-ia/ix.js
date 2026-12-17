/* Índice de visibilidade IA do Literacia Financeira: logótipos, separadores, tabela por plataforma e ficha de cada marca.
   Dados em window.IX; logótipos em window.IX_LOGOS (endereço por domínio) e window.IX_CC (chave do LF_CC_LOGOS das corretoras). */
(function () {
  var D = window.IX, L = window.IX_LOGOS || {}, CC = window.IX_CC || {};
  var SRC = document.currentScript && document.currentScript.src ? document.currentScript.src : "", BASE = SRC.replace(/[^\/]*$/, "");
  if (!D) return;
  function pc(v) { return (window.LFK && LFK.fmt ? LFK.fmt(v, { currency: false, decimals: 1 }) : v.toFixed(1).replace(".", ",")) + "%"; }
  D.B.forEach(function (b) { if (!b.s) b.s = b.sp.map(pc); if (!b.a) b.a = pc(b.ap); if (!b.kN) b.kN = D.B.filter(function (x) { return x.c === b.c; }).length; });
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var PFX = { "g:": "https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&size=128&url=", "j:": "https://cdn.jsdelivr.net/gh/pedrofintech/lf-site-assets@ac6af023e35b3bb543e281a3fffeec6a59f3b544/comparador-contas/logos/", "w:": "https://cdn.prod.website-files.com/67922c46c9da6bf5d9bfdf09/", "i:": BASE + "logos/" };
  function expand(u) { var p = PFX[u.slice(0, 2)]; return p ? p + u.slice(2) : u; }
  function logoUrl(d) { if (L[d]) return expand(L[d]); var k = CC[d], g = window.LF_CC_LOGOS; return k && g && g[k] ? g[k] : ""; }
  function logos(root) {
    (root || document).querySelectorAll(".ix-logo[data-d]:not([data-done])").forEach(function (m) {
      m.setAttribute("data-done", "1");
      var u = logoUrl(m.getAttribute("data-d")); if (!u) return;
      var img = new Image(); img.alt = ""; img.onload = function () { m.classList.add("has-img"); if (img.naturalHeight && img.naturalWidth / img.naturalHeight > 2.2) m.classList.add("is-wide"); m.appendChild(img); }; img.src = u;
    });
  }
  function tabs(root) {
    root.querySelectorAll("[data-ix-tabs]").forEach(function (card) {
      if (card.getAttribute("data-ix-on")) return; card.setAttribute("data-ix-on", "1");
      card.addEventListener("click", function (e) {
        var b = e.target.closest("[data-ix-tab]"); if (!b || !card.contains(b)) return;
        var v = b.getAttribute("data-ix-tab");
        card.querySelectorAll("[data-ix-tab]").forEach(function (x) { var on = x === b; x.classList.toggle("is-active", on); x.setAttribute("aria-selected", on ? "true" : "false"); });
        card.querySelectorAll("[data-ix-view]").forEach(function (p) { p.hidden = p.getAttribute("data-ix-view") !== v; });
      });
    });
  }
  function mark(d, i, cls) { return '<span class="ix-logo' + (cls ? " " + cls : "") + '" data-d="' + esc(d) + '"><span>' + esc(i) + "</span></span>"; }
  function brand(b) { return '<span class="ix-brand">' + mark(b.d, b.i) + "<span><b>" + esc(b.n) + "</b><small>" + esc(b.d) + "</small></span></span>"; }
  function cat(id) { for (var i = 0; i < D.C.length; i++) if (D.C[i][0] === id) return D.C[i]; return [id, id, ""]; }
  function heatCell(v, s, avg) { var p = Math.min(60, Math.round(v * 2)); return '<td class="ix-h' + (avg ? " is-avg" : "") + '" style="--ix-p:' + p + '%">' + esc(s) + "</td>"; }

  var heat = document.getElementById("ix-heat");
  if (heat) {
    var h = '<div class="lfk-toggle" role="tablist">';
    D.C.forEach(function (c, i) { h += '<button type="button" class="lfk-tab' + (i ? "" : " is-active") + '" role="tab" aria-selected="' + (i ? "false" : "true") + '" data-ix-tab="' + c[0] + '">' + esc(c[1]) + "</button>"; });
    h += "</div>";
    D.C.forEach(function (c, i) {
      var rows = D.B.filter(function (b) { return b.c === c[0]; }).sort(function (a, b) { return a.k - b.k; });
      h += '<div data-ix-view="' + c[0] + '"' + (i ? " hidden" : "") + '><div class="lfk-table-wrap"><table class="lfk-table is-dark ix-table ix-heat"><thead><tr><th>Marca</th>';
      D.P.forEach(function (p) { h += "<th>" + esc(p[1]) + "</th>"; });
      h += "<th>Média</th></tr></thead><tbody>";
      rows.forEach(function (b) { h += "<tr><td>" + brand(b) + "</td>" + b.sp.map(function (v, j) { return heatCell(v, b.s[j]); }).join("") + heatCell(b.ap, b.a, 1) + "</tr>"; });
      h += '</tbody></table></div><p class="lfk-table-note">' + esc(c[2]) + "</p></div>";
    });
    heat.setAttribute("data-ix-tabs", ""); heat.innerHTML = h; tabs(heat.parentNode); logos(heat);
  }

  var ex = document.getElementById("ix-ex");
  if (ex) {
    var opts = D.B.slice().sort(function (a, b) { return a.n.localeCompare(b.n, "pt"); });
    var norm = function (t) { return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); };
    ex.innerHTML = '<div class="lfk-field"><label class="lfk-label" for="ix-q">Escolhe a marca</label><div class="ix-cb">' +
      '<input class="lfk-input ix-cb-in" id="ix-q" type="text" role="combobox" aria-expanded="false" aria-controls="ix-cb-list" aria-autocomplete="list" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Escreve o nome da marca">' +
      '<span class="ix-cb-arrow" aria-hidden="true"><svg viewBox="0 0 20 20" fill="none"><path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round"/></svg></span>' +
      '<div class="ix-cb-list" id="ix-cb-list" role="listbox" data-lenis-prevent hidden></div></div></div><div id="ix-ex-out" class="lfk-stack"></div>';
    var q = document.getElementById("ix-q"), cb = q.parentNode, list = document.getElementById("ix-cb-list"), out = document.getElementById("ix-ex-out");
    var cur = D.def, hits = [], act = -1;
    var nameOf = function (d) { for (var i = 0; i < opts.length; i++) if (opts[i].d === d) return opts[i].n; return ""; };
    var paint = function () {
      list.innerHTML = hits.length ? hits.map(function (b, i) {
        return '<div class="ix-cb-opt' + (i === act ? " is-focus" : "") + '" role="option" id="ix-cb-' + i + '" data-d="' + esc(b.d) + '" aria-selected="' + (b.d === cur ? "true" : "false") + '">' + mark(b.d, b.i, "is-sm") + "<span>" + esc(b.n) + "</span><small>" + esc(cat(b.c)[1]) + "</small></div>";
      }).join("") : '<div class="ix-cb-empty">Nenhuma marca com esse nome.</div>';
      logos(list);
      if (act >= 0) q.setAttribute("aria-activedescendant", "ix-cb-" + act); else q.removeAttribute("aria-activedescendant");
    };
    /* Mantém a opção ativa à vista dentro da lista, sem mexer no scroll da página */
    var keep = function () {
      var el = list.children[act]; if (!el) return;
      if (el.offsetTop < list.scrollTop) list.scrollTop = el.offsetTop - 6;
      else if (el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight + 6;
    };
    var filter = function (t) { var n = norm(t).trim(); hits = n ? opts.filter(function (b) { return norm(b.n).indexOf(n) >= 0 || b.d.indexOf(n) >= 0; }) : opts.slice(); };
    var open = function () { list.hidden = false; cb.classList.add("is-open"); q.setAttribute("aria-expanded", "true"); };
    var close = function () { list.hidden = true; cb.classList.remove("is-open"); q.setAttribute("aria-expanded", "false"); q.removeAttribute("aria-activedescendant"); act = -1; q.value = nameOf(cur); };
    var all = function () { filter(""); act = Math.max(0, hits.map(function (b) { return b.d; }).indexOf(cur)); paint(); open(); list.scrollTop = 0; keep(); };
    var pick = function (d) { cur = d; close(); q.blur(); show(d); };
    q.addEventListener("focus", function () { q.select(); all(); });
    q.addEventListener("click", function () { if (list.hidden) all(); });
    q.addEventListener("input", function () { filter(q.value); act = hits.length ? 0 : -1; paint(); open(); list.scrollTop = 0; });
    q.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (list.hidden) { all(); return; } if (!hits.length) return; act = (act + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length; paint(); keep(); }
      else if (e.key === "Enter") { e.preventDefault(); if (!list.hidden && hits[act]) pick(hits[act].d); }
      else if (e.key === "Escape" && !list.hidden) { e.preventDefault(); close(); }
    });
    list.addEventListener("mousedown", function (e) { e.preventDefault(); });
    list.addEventListener("click", function (e) { var o = e.target.closest(".ix-cb-opt"); if (o) pick(o.getAttribute("data-d")); });
    q.addEventListener("blur", function () { setTimeout(function () { if (document.activeElement !== q && !list.hidden) close(); }, 0); });
    var show = function (d) {
      var b = D.B.filter(function (x) { return x.d === d; })[0]; if (!b) return;
      var c = cat(b.c), areas = 0, best = -1, zero = 0;
      b.v.forEach(function (x, j) { if (x) areas++; else zero++; if (x && (best < 0 || x / D.V[j][2] > b.v[best] / D.V[best][2] || (x / D.V[j][2] === b.v[best] / D.V[best][2] && x > b.v[best]))) best = j; });
      var txt = b.q ? "Aparece mais em " + D.V[best][1].toLowerCase() + " (" + b.v[best] + " de " + D.V[best][2] + " respostas). " + (zero ? "Não aparece em " + zero + " das 12 áreas." : "Aparece nas 12 áreas.")
                    : "O site não aparece em nenhuma das " + D.N + " respostas de IA do Google que analisámos.";
      var mx = Math.max.apply(null, b.sp) || 1;
      var o = '<div class="ix-ex-head">' + mark(b.d, b.i) + '<div><div class="lfk-h">' + esc(b.n) + '</div><div class="lfk-small lfk-muted">' + esc(b.d) + " · " + esc(c[1]) + "</div></div></div>";
      o += '<div class="lfk-kpis ix-kpis is-3"><div class="lfk-stat"><div class="lfk-stat-v">' + b.q + " de " + D.N + '</div><div class="lfk-stat-l">respostas de IA do Google com o site</div><div class="lfk-stat-s">em ' + areas + " das 12 áreas</div></div>";
      o += '<div class="lfk-stat"><div class="lfk-stat-v">' + b.k + ".º de " + b.kN + '</div><div class="lfk-stat-l">posição em ' + esc(c[1].toLowerCase()) + ', nas seis plataformas de IA</div><div class="lfk-stat-s">quota média de ' + esc(b.a) + "</div></div>";
      o += '<div class="lfk-stat"><div class="lfk-stat-v">' + esc(b.t) + '</div><div class="lfk-stat-l">citações nas plataformas de IA</div><div class="lfk-stat-s">soma das seis plataformas</div></div></div>';
      o += '<p class="lfk-text">' + esc(txt) + "</p>";
      o += '<div><div class="lfk-subtitle">Presença nas respostas de IA do Google, por área</div>';
      D.V.forEach(function (v, j) { var x = b.v[j]; o += '<div class="ix-row' + (x ? "" : " is-zero") + '"><span>' + esc(v[1]) + '</span><span class="ix-bar"><i style="width:' + Math.round(100 * x / v[2]) + '%"></i></span><b>' + (x ? x + " de " + v[2] : "0 de " + v[2]) + "</b></div>"; });
      o += '</div><div><div class="lfk-subtitle">Quota nas citações de ' + esc(c[1].toLowerCase()) + ", por plataforma</div>";
      D.P.forEach(function (p, j) { o += '<div class="ix-row"><span>' + esc(p[1]) + '</span><span class="ix-bar is-c2"><i style="width:' + Math.round(100 * b.sp[j] / mx) + '%"></i></span><b>' + esc(b.s[j]) + "</b></div>"; });
      out.innerHTML = o + "</div>"; logos(out);
    };
    q.value = nameOf(cur);
    show(cur);
  }
  tabs(document); logos(document);
})();
