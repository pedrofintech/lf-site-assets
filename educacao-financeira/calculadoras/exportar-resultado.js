/* Copiar, compartilhar e salvar em PDF o resultado das calculadoras feitas com o lf-kit (Educacao Financeira).
   Nao precisa de nada na pagina: procura .lfk-calc-results e poe os botoes depois do ultimo cartao. Le o que esta na tela no momento do clique. */
(function () {
  function limpo(e) { var c = e.cloneNode(true); c.querySelectorAll(".lfk-help-wrap,[hidden],.lfk-menu,script").forEach(function (x) { x.remove(); }); return c.textContent.replace(/\s+/g, " ").trim(); }
  function visivel(e) { return !!(e.offsetWidth || e.offsetHeight); }
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function dados(calc, res) {
    var b = [], ent = [];
    calc.querySelectorAll(".lfk-calc-form .lfk-field").forEach(function (f) {
      var l = f.querySelector(".lfk-label"), i = f.querySelector("select,input:not([type=radio]):not([type=checkbox])"), r = f.querySelector("input[type=radio]:checked"), v = "";
      if (!l || !visivel(f)) return;
      if (r) v = r.closest("label") ? limpo(r.closest("label")) : r.value;
      else if (i && i.tagName === "SELECT") v = i.options[i.selectedIndex] ? i.options[i.selectedIndex].text : "";
      else if (i && i.type === "date") v = i.value.split("-").reverse().join("/");
      else if (i) { var u = f.querySelector(".lfk-unit"); u = u ? limpo(u) : ""; v = u === "R$" ? "R$ " + i.value : (i.value + (u.charAt(0) === "%" ? u : u ? " " + u : "")); }
      if (v) ent.push([limpo(l), v]);
    });
    if (ent.length) b.push({ t: "Dados informados", l: ent, n: [] });
    res.querySelectorAll(".lfk-card").forEach(function (c) {
      if (!visivel(c)) return;
      var h = c.querySelector("h2,h3,.lfk-h-sm"), l = [], n = [];
      c.querySelectorAll(".lfk-kv,.lfk-line-main").forEach(function (k) { if (visivel(k) && k.children.length > 1) l.push([limpo(k.children[0]), limpo(k.children[k.children.length - 1])]); });
      c.querySelectorAll(".lfk-stat").forEach(function (k) { var a = k.querySelector(".lfk-stat-l"), v = k.querySelector(".lfk-stat-v"); if (a && v && visivel(k)) l.push([limpo(a), limpo(v)]); });
      c.querySelectorAll(".lfk-summary").forEach(function (k) { if (visivel(k) && limpo(k)) n.push(limpo(k)); });
      var tab = c.querySelector("table");
      if (l.length || n.length || tab) b.push({ t: h ? limpo(h) : "Resultado", l: l, n: n, tab: tab && visivel(tab) ? tab : null });
    });
    return b;
  }
  function titulo() { var h = document.querySelector("h1"); return h ? limpo(h) : document.title; }
  function link() { var c = document.querySelector("link[rel=canonical]"); return c && c.href ? c.href : location.origin + location.pathname; }
  function texto(b) {
    return titulo() + "\n\n" + b.map(function (s) { return s.t + "\n" + s.l.map(function (x) { return x[0] + ": " + x[1]; }).concat(s.n).join("\n"); }).join("\n\n") + "\n\n" + link();
  }
  function pdf(b) {
    var f = document.createElement("iframe"); f.setAttribute("aria-hidden", "true"); f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    document.body.appendChild(f);
    var d = f.contentDocument;
    d.open();
    d.write('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>' + esc(titulo()) + '</title><style>body{font:12pt/1.45 Arial,sans-serif;margin:0;color:#111}@page{margin:18mm}h1{font-size:18pt;margin:0 0 4pt}h2{font-size:13pt;margin:16pt 0 4pt}table{width:100%;border-collapse:collapse}td,th{padding:4pt 0;border-bottom:1px solid #ccc;text-align:left;font-weight:400}th{font-weight:700}td:last-child{text-align:right}.t td:not(:first-child),.t th:not(:first-child){text-align:right}tr{break-inside:avoid}p{margin:6pt 0}small{color:#444}</style></head><body><h1>' + esc(titulo()) + '</h1><small>Educação Financeira, ' + new Date().toLocaleDateString("pt-BR") + '. ' + esc(link()) + '</small>' +
      b.map(function (s) {
        return '<h2>' + esc(s.t) + '</h2>' + (s.l.length ? '<table>' + s.l.map(function (x) { return '<tr><td>' + esc(x[0]) + '</td><td>' + esc(x[1]) + '</td></tr>'; }).join("") + '</table>' : '') + s.n.map(function (x) { return '<p>' + esc(x) + '</p>'; }).join("") +
          (s.tab ? '<br><table class="t">' + [].map.call(s.tab.rows, function (r) { return '<tr>' + [].map.call(r.cells, function (c) { var t = c.tagName.toLowerCase(); return '<' + t + '>' + esc(limpo(c)) + '</' + t + '>'; }).join("") + '</tr>'; }).join("") + '</table>' : '');
      }).join("") + '<p><small>Simulação informativa. Confirme os valores antes de tomar decisões.</small></p></body></html>');
    d.close();
    f.contentWindow.onafterprint = function () { setTimeout(function () { f.remove(); }, 500); };
    setTimeout(function () { f.contentWindow.focus(); f.contentWindow.print(); }, 100);
  }
  function botao(t, fn) { var b = document.createElement("button"); b.type = "button"; b.className = "lfk-btn is-secondary is-sm"; b.textContent = t; b.addEventListener("click", function () { fn(b, t); }); return b; }
  function copiar(t) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t);
    var a = document.createElement("textarea"); a.value = t; document.body.appendChild(a); a.select(); document.execCommand("copy"); a.remove(); return Promise.resolve();
  }
  function montar() {
    document.querySelectorAll(".lfk .lfk-calc").forEach(function (calc) {
      calc.querySelectorAll(".lfk-calc-results").forEach(function (res) {
        var cards = res.querySelectorAll(".lfk-card"); if (!cards.length || res.querySelector(".ef-exportar")) return;
        var ult = cards[cards.length - 1]; while (ult.parentElement !== res) ult = ult.parentElement;
        var row = document.createElement("div"); row.className = "lfk-row ef-exportar";
        row.appendChild(botao("Copiar resultado", function (b, t) { copiar(texto(dados(calc, res))).then(function () { b.textContent = "Copiado"; setTimeout(function () { b.textContent = t; }, 2000); }); }));
        if (navigator.share && /Android|iPhone|iPad/i.test(navigator.userAgent)) row.appendChild(botao("Compartilhar", function () { navigator.share({ title: titulo(), text: texto(dados(calc, res)) }).catch(function () {}); }));
        row.appendChild(botao("Salvar em PDF", function () { pdf(dados(calc, res)); }));
        ult.insertAdjacentElement("afterend", row);
        /* sem resultado na tela (erro ou sem direito) nao ha o que exportar */
        var ver = function () { var on = [].some.call(cards, function (c) { for (var e = c; e && e !== res; e = e.parentElement) if (e.hidden) return false; return true; }); if (row.hidden === on) row.hidden = !on; };
        new MutationObserver(ver).observe(res, { attributes: true, attributeFilter: ["hidden"], subtree: true }); ver();
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", montar); else montar();
  window.addEventListener("load", montar);
})();
