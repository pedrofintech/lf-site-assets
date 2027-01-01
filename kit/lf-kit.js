/* LF kit: JavaScript das pecas que precisam dele, igual as calculadoras live.
   - LFK.selects(root)       transforma <select class="lfk-input"> no dropdown das calculadoras (corre sozinho ao carregar)
   - LFK.menus(root)         menu do grafico (Descarregar grafico / Descarregar tabela / Partilhar resultados) (corre sozinho)
   - LFK.restore(form)       preenche o formulario a partir de um link partilhado; devolve true se havia valores
   - LFK.zones(el, valor)    barra com zonas (taxa de esforco); le data-max e data-zones do elemento
   - LFK.steps(el)           questionario por passos (perfil de investidor); evento "lfk:done" com as respostas
   - LFK.meter(el, valor)    medidor em segmentos
   - [data-lfk-desc]         radios com data-desc mostram o texto do escolhido no elemento indicado (corre sozinho)
   Graficos (Chart.js 4.5.1):
   - LFK.bar(canvas, opts)   barras empilhadas (juros compostos, credito, S&P 500, FIRE)
   - LFK.line(canvas, opts)  linha (S&P 500 historico, evolucao de saldo)
   - LFK.donut(canvas, opts) donut com valor ao centro (depositos a prazo)
   - LFK.views(card)         separadores "Grafico / Tabela" dentro de um cartao
   - LFK.table(el, opts)     tabela com "Mostrar mais" (30 linhas, como no site)
   - LFK.fmt(valor)          valor no formato do pais da pagina (10.182,50€ na Literacia, 102 806,57 zl na EUPF PL...)
   - LFK.num(texto)          le um numero escrito no formato do pais ("10.000" -> 10000)
   - LFK.locale(el)          formato em uso: data-lfk-locale, ou o site e a lingua da pagina
   - .lfk-num                campos de numero com os milhares a aparecer enquanto se escreve (corre sozinho);
                             data-decimals, data-max; LFK.numInputs(root) volta a formatar os valores atuais
   - LFK.toc(nav)             indice do artigo: marca a seccao no ecra (corre sozinho em .lfk-toc[data-lfk-spy])
   - LFK.calc(botao, opts)   comportamento das calculadoras: so calcula no clique, esconde o placeholder, mostra os resultados e faz scroll suave
   Cores e letras vem das variaveis do kit (--lfk-c1..c5, --lfk-font), por isso seguem cada site.
   Se a pagina ainda nao tiver Chart.js, este ficheiro carrega a mesma versao que o site usa. */
(function () {
  var CHART_SRC = "https://cdn.jsdelivr.net/npm/chart.js@4.5.1/dist/chart.umd.min.js";
  /* pasta deste ficheiro: serve para ir buscar a marca de agua das imagens descarregadas (img/marca-agua-lf.svg) */
  var KIT_BASE = document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/[^\/]*$/, "") : "";
  var loading = null;
  function ready() {
    if (window.Chart) return Promise.resolve(window.Chart);
    if (!loading) loading = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = CHART_SRC; s.onload = function () { res(window.Chart); }; s.onerror = rej;
      document.head.appendChild(s);
    });
    return loading;
  }
  function css(el, name, fallback) {
    var root = (el && el.closest && el.closest(".lfk")) || document.documentElement;
    var v = getComputedStyle(root).getPropertyValue(name).trim();
    return v || fallback;
  }
  function fontFamily(el) { return (css(el, "--lfk-font", "Inter").split(",")[0] || "Inter").replace(/["']/g, "").trim(); }
  function palette(el) {
    return [css(el, "--lfk-c1", "#FD8D2B"), css(el, "--lfk-c2", "#2970FF"), css(el, "--lfk-c3", "#31AF89"), css(el, "--lfk-c4", "#FEC84B"), css(el, "--lfk-c5", "#9B8AFB")];
  }

  /* Formato de cada pais. g = separador de milhares, d = decimal, c = moeda,
     p = moeda antes do numero. Os espacos sao inseparaveis para nao partirem a linha. */
  var NBSP = "\u00a0";
  var LOCALES = {
    "pt-PT": { g: ".", d: ",", c: "€", p: false, sp: "" },      /* Literacia: 10.182,50€ */
    "pt-BR": { g: ".", d: ",", c: "R$", p: true, sp: NBSP },    /* Educacao Financeira: R$ 10.182,50 */
    "en-EU": { g: ",", d: ".", c: "€", p: true, sp: "" },       /* EUPF ingles: €10,182.50 */
    "nl-NL": { g: ".", d: ",", c: "€", p: true, sp: "" },       /* EUPF holandes: €10.182,50 */
    "pl-PL": { g: NBSP, d: ",", c: "zł", p: false, sp: NBSP },  /* EUPF polaco: 10 182,50 zł */
    "et-EE": { g: NBSP, d: ",", c: "€", p: false, sp: NBSP },   /* Rahatarkus: 10 182,50 € */
    "en-AE": { g: ",", d: ".", c: "AED", p: true, sp: NBSP },   /* BrokerMatch (ingles e arabe): AED 10,182.50 */
    "ar-AE": { g: ",", d: ".", c: "AED", p: true, sp: NBSP }
  };
  function locale(el) {
    var tagged = el && el.closest && el.closest("[data-lfk-locale]");
    if (!tagged) tagged = document.querySelector("[data-lfk-locale]");
    if (tagged && LOCALES[tagged.getAttribute("data-lfk-locale")]) return tagged.getAttribute("data-lfk-locale");
    var host = location.hostname, lang = (document.documentElement.lang || "").toLowerCase();
    if (/educacaofinanceira/.test(host)) return "pt-BR";
    if (/rahatarkus/.test(host)) return "et-EE";
    if (/brokermatch/.test(host)) return lang.indexOf("ar") === 0 ? "ar-AE" : "en-AE";
    if (/eupersonalfinance/.test(host)) return lang.indexOf("pl") === 0 ? "pl-PL" : lang.indexOf("nl") === 0 ? "nl-NL" : "en-EU";
    if (LOCALES[document.documentElement.lang]) return document.documentElement.lang;
    return "pt-PT";
  }
  function group(intPart, g) { return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, g); }
  /* 10182.5 -> "10.182,50€" (Literacia), "€10,182.50" (EUPF EN)...
     opcoes: {decimals:2, locale:"pl-PL", currency:false (so o numero), el (elemento para detetar o formato)}
     Compatibilidade: {suffix, prefix} continuam a funcionar e substituem a moeda. */
  function fmt(v, o) {
    o = o || {};
    var L = LOCALES[o.locale] || LOCALES[locale(o.el)];
    var d = o.decimals == null ? 2 : o.decimals;
    var n = Number(v) || 0, neg = n < 0;
    var parts = Math.abs(n).toFixed(d).split(".");
    var num = group(parts[0], L.g) + (parts[1] ? L.d + parts[1] : "");
    var out;
    if (o.suffix != null || o.prefix != null) out = (o.prefix || "") + num + (o.suffix || "");
    else if (o.currency === false) out = num;
    else out = L.p ? L.c + L.sp + num : num + L.sp + L.c;
    return (neg ? "-" : "") + out;
  }
  /* "10.000" -> 10000 ; "2,5" -> 2.5 ; "5,000" na EUPF EN -> 5000 */
  function num(text, o) {
    o = o || {};
    var L = LOCALES[o.locale] || LOCALES[locale(o.el)];
    var s = String(text == null ? "" : text).replace(/[^\d.,\-]/g, "");
    s = s.split(L.g === NBSP ? " " : L.g).join("");
    if (L.d === ",") s = s.replace(/\./g, "").replace(",", ".");
    else s = s.replace(/,/g, "");
    var n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }
  /* Campos de numero (<input class="lfk-input lfk-num">): os milhares aparecem enquanto se escreve,
     como no calculadora-inputs.js das calculadoras live (1600 -> 1.600 na Literacia, 1,600 na EUPF EN).
     - casas decimais: data-decimals="2"; sem o atributo, 2 com inputmode="decimal" e 0 nos outros
     - maximo: data-max (ou max-value / max, como nas calculadoras live)
     - nos sites com virgula decimal, "." e "," escritos pelo utilizador viram a virgula, como no site
     Corre sozinho em todos os .lfk-num, tambem nos que forem acrescentados depois. */
  function inputDecimals(el) {
    var d = el.getAttribute("data-decimals");
    if (d != null && d !== "") return Math.max(0, parseInt(d, 10) || 0);
    return el.getAttribute("inputmode") === "decimal" ? 2 : 0;
  }
  function inputMax(el) {
    var m = el.getAttribute("data-max") || el.getAttribute("max-value") || el.getAttribute("max");
    var n = m == null || m === "" ? NaN : parseFloat(m);
    return isNaN(n) ? null : n;
  }
  // Opcional nos campos inteiros. Nunca elimines um sinal ou decimal para obter um inteiro.
  function integerDigits(text, lang) {
    var value = text.trim(), separator = LOCALES[lang].g;
    if (/^\d+$/.test(value)) return value;
    if (separator === NBSP) value = value.replace(/[ \u202f]/g, NBSP);
    var parts = value.split(separator);
    if (parts.length < 2 || !/^\d{1,3}$/.test(parts[0]) ||
        !parts.slice(1).every(function (part) { return /^\d{3}$/.test(part); })) return null;
    return parts.join("");
  }
  function positiveInteger(el) {
    if (el.__lfkRejected === el.value) return null;
    var n = Number(integerDigits(el.value, locale(el)));
    return Number.isSafeInteger(n) && n > 0 ? n : null;
  }
  function integerEdit(el, e) {
    var lang = locale(el), prev = el.__lfkPrev || "";
    if (!el.value || integerDigits(el.value, lang) !== null) return true;
    // Os grupos automáticos ficam incompletos ao inserir ou apagar dígitos no meio.
    if (!prev || prev === el.__lfkRejected || integerDigits(prev, lang) === null) return false;
    var insertingDigits = e.inputType === "insertText" && /^\d+$/.test(e.data);
    return (insertingDigits || /^delete/.test(e.inputType)) &&
      el.value.replace(/\d/g, "") === prev.replace(/\d/g, "");
  }
  /* Formata o texto v do campo el. typed = caracter acabado de escrever, pos = cursor.
     Devolve o texto formatado e onde fica o cursor. */
  function formatField(el, v, typed, pos) {
    var L = LOCALES[locale(el)], dec = inputDecimals(el), mark = -1;
    var decChars = L.d === "," ? ",." : ".";
    if (dec > 0) {
      if (typed && typed.length === 1 && decChars.indexOf(typed) >= 0 && pos > 0 && v.charAt(pos - 1) === typed) mark = pos - 1;
      else mark = v.indexOf(L.d);
    }
    /* posicao do cursor contada em digitos (mais 1 se o separador decimal estiver antes dele) */
    var key = 0;
    for (var k = 0; k < pos && k < v.length; k++) if (/\d/.test(v.charAt(k)) || k === mark) key++;
    var intPart = "", decPart = null;
    for (k = 0; k < v.length; k++) {
      var ch = v.charAt(k);
      if (k === mark) { if (decPart == null) decPart = ""; continue; }
      if (!/\d/.test(ch)) continue;
      if (decPart == null) intPart += ch; else if (decPart.length < dec) decPart += ch;
    }
    intPart = intPart.replace(/^0+(?=\d)/, "");
    var max = inputMax(el);
    if (max != null && intPart !== "" && parseFloat(intPart + (decPart ? "." + decPart : "")) > max) {
      intPart = String(Math.floor(max)); decPart = null;
    }
    if (intPart === "" && decPart != null) intPart = "0";
    var out = group(intPart, L.g) + (decPart != null ? L.d + decPart : "");
    var c = 0, at = 0;
    if (key > 0) for (at = 0; at < out.length; at++) { if (/\d/.test(out.charAt(at)) || out.charAt(at) === L.d) c++; if (c >= key) { at++; break; } }
    return { text: out, caret: Math.min(at, out.length) };
  }
  function onNumInput(e) {
    var el = e.target;
    if (!el || !el.matches || !el.matches(".lfk input.lfk-num") || e.isComposing) return;
    if (el.hasAttribute("data-lfk-integer")) {
      if (!integerEdit(el, e)) {
        el.__lfkRejected = el.__lfkPrev = el.value;
        return;
      }
      el.__lfkRejected = null;
    }
    var pos = el.selectionStart == null ? el.value.length : el.selectionStart;
    var v = el.value, r = formatField(el, v, e.data, pos);
    /* backspace/delete em cima de um separador de milhares: apaga tambem o digito ao lado */
    if (/^delete/.test(e.inputType || "") && r.text === el.__lfkPrev) {
      var back = e.inputType === "deleteContentBackward";
      var k = back ? pos - 1 : pos;
      while (k >= 0 && k < v.length && !/\d/.test(v.charAt(k))) k += back ? -1 : 1;
      if (k >= 0 && k < v.length) { v = v.slice(0, k) + v.slice(k + 1); pos = back ? k : pos; r = formatField(el, v, null, pos); }
    }
    el.__lfkPrev = r.text;
    if (r.text === el.value) return;
    el.value = r.text;
    if (document.activeElement === el && el.setSelectionRange) { try { el.setSelectionRange(r.caret, r.caret); } catch (err) {} }
  }
  function numInputs(root) {
    (root || document).querySelectorAll(".lfk input.lfk-num").forEach(function (el) {
      if (el.value && (!el.hasAttribute("data-lfk-integer") || positiveInteger(el) !== null)) el.value = formatField(el, el.value, null, el.value.length).text;
      el.__lfkPrev = el.value;
    });
  }
  document.addEventListener("input", onNumInput, true);
  document.addEventListener("focusin", function (e) { if (e.target && e.target.matches && e.target.matches(".lfk input.lfk-num")) e.target.__lfkPrev = e.target.value; }, true);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { numInputs(); });
  else numInputs();

  /* eixo: 12500 -> "12,5k", 1200000 -> "1,2M" (decimal do pais) */
  function short(v, o) {
    var L = LOCALES[(o && o.locale) || locale(o && o.el)];
    function f(x) { return x.toFixed(1).replace(".0", "").replace(".", L.d); }
    if (v >= 1e6) return f(v / 1e6) + "M";
    if (v >= 1e3) return f(v / 1e3) + "k";
    return String(v);
  }

  function tooltip(el, extra) {
    var f = fontFamily(el);
    var t = {
      backgroundColor: css(el, "--lfk-tooltip", "#121721"),
      cornerRadius: 8, padding: 12, displayColors: true, usePointStyle: true, bodySpacing: 5, boxPadding: 3,
      titleColor: css(el, "--lfk-tooltip-text", "#CED5DF"),
      bodyColor: "#E6E6E6",
      titleFont: { family: f, size: 11, weight: "500" },
      bodyFont: { family: f, size: 11, weight: "500" },
      callbacks: {
        labelColor: function (c) {
          var bg = c.element && c.element.options ? c.element.options.backgroundColor : c.dataset.backgroundColor;
          return { backgroundColor: bg, borderColor: bg, borderWidth: 0, borderRadius: 50 };
        }
      }
    };
    return Object.assign(t, extra || {});
  }
  function make(canvas, cfg) {
    return ready().then(function (Chart) {
      if (canvas.__lfkChart) canvas.__lfkChart.destroy();
      var chart = new Chart(canvas.getContext("2d"), cfg);
      canvas.__lfkChart = chart;
      /* redesenhar quando a Inter acabar de carregar, para nao ficar com a letra de reserva */
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {
        if (canvas.__lfkChart === chart && chart.canvas) chart.update("none");
      });
      return chart;
    });
  }

  /* opts: {labels, datasets:[{label, data, color?}], title?, xTitle?, money?, tooltipTitle?(i,label)} */
  function bar(canvas, o) {
    var f = fontFamily(canvas), pal = palette(canvas), money = o.money || fmt;
    var axisFont = { family: f, size: 10, weight: "500", letterSpacing: "-0.0125em" };
    var labelFont = { family: f, size: 13, weight: "500", letterSpacing: "-0.0125em" };
    var text2 = css(canvas, "--lfk-text-2", "#3A4454"), text3 = css(canvas, "--lfk-text-3", "#4F5969");
    return make(canvas, {
      type: "bar",
      data: {
        labels: o.labels,
        datasets: o.datasets.map(function (d, i) {
          return { label: d.label, data: d.data, backgroundColor: d.color || pal[i % pal.length], stack: "Stack 0", borderSkipped: false };
        })
      },
      options: {
        responsive: true, maintainAspectRatio: false, animation: false,
        layout: { padding: { top: 20 } },
        interaction: { mode: "index", intersect: false },
        plugins: {
          title: { display: !!o.title, text: o.title || "", align: "start", color: text2, font: labelFont, padding: { top: 0, bottom: 25 } },
          legend: {
            position: "bottom",
            labels: { usePointStyle: true, pointStyle: "circle", padding: 20, color: text2, font: { family: f, size: 12, weight: "500", letterSpacing: "-0.0125em" } },
            onHover: function (e) { e.chart.canvas.style.cursor = "pointer"; },
            onLeave: function (e) { e.chart.canvas.style.cursor = "default"; }
          },
          tooltip: tooltip(canvas, {
            position: "nearest",
            callbacks: Object.assign(tooltip(canvas).callbacks, {
              title: function (t) { return o.tooltipTitle ? o.tooltipTitle(t[0].dataIndex, t[0].label) : t[0].label; },
              label: function (c) { return c.dataset.label + ": " + money(c.raw); }
            })
          })
        },
        scales: {
          x: {
            stacked: true, grid: { drawOnChartArea: false },
            ticks: { color: text3, font: axisFont },
            title: { display: !!o.xTitle, text: o.xTitle || "", align: "end", color: text2, font: labelFont, padding: { top: 10 } }
          },
          y: {
            stacked: true, beginAtZero: true,
            ticks: { color: text3, font: axisFont, callback: function (v) { return short(v); } }
          }
        }
      }
    });
  }

  /* opts: {labels, datasets:[{label, data, color?}], title?, money?, maxTicks?} */
  function line(canvas, o) {
    var f = fontFamily(canvas), pal = palette(canvas), money = o.money || fmt;
    var titleFont = { family: f, size: 13, weight: "500", letterSpacing: "-0.0125em" };
    var tick = { color: css(canvas, "--lfk-text-3", "#4F5969"), font: { family: f, size: 11 } };
    return make(canvas, {
      type: "line",
      data: {
        labels: o.labels,
        datasets: o.datasets.map(function (d, i) {
          var c = d.color || pal[(i + 1) % pal.length];
          return { label: d.label, data: d.data, borderColor: c, backgroundColor: c, borderWidth: 2, pointRadius: 0, pointHoverRadius: 4, tension: 0.1, fill: false };
        })
      },
      options: {
        responsive: true, maintainAspectRatio: false, animation: false,
        interaction: { mode: "index", intersect: false },
        layout: { padding: { top: o.title ? 20 : 0 } },
        plugins: {
          title: { display: !!o.title, text: o.title || "", align: "start", color: css(canvas, "--lfk-text-2", "#3A4454"), font: titleFont, padding: { top: 0, bottom: 25 } },
          legend: { display: o.datasets.length > 1, position: "bottom", labels: { usePointStyle: true, pointStyle: "circle", padding: 20, color: css(canvas, "--lfk-text-2", "#3A4454"), font: { family: f, size: 12, weight: "500" } } },
          tooltip: tooltip(canvas, {
            padding: 10, boxWidth: 8, boxHeight: 8, boxPadding: 6,
            titleFont: { family: f, size: 11, weight: "600" },
            callbacks: Object.assign(tooltip(canvas).callbacks, {
              label: function (c) { return c.dataset.label + ": " + money(c.raw); }
            })
          })
        },
        scales: {
          x: { grid: { display: false }, ticks: Object.assign({ maxTicksLimit: o.maxTicks || 20 }, tick) },
          y: { grid: { color: css(canvas, "--lfk-border-2", "#E9ECF1") }, ticks: Object.assign({ callback: function (v) { return short(v); } }, tick) }
        }
      }
    });
  }

  /* opts: {labels, data, colors?, money?} ; o valor do centro e a legenda sao HTML (lfk-donut-center, lfk-legend) */
  function donut(canvas, o) {
    var pal = palette(canvas), money = o.money || fmt;
    var colors = o.colors || ["#F79009", pal[1], pal[2], pal[0], pal[4]];
    return make(canvas, {
      type: "doughnut",
      data: { labels: o.labels, datasets: [{ data: o.data, backgroundColor: colors.slice(0, o.data.length), borderWidth: 0, cutout: "80%" }] },
      options: {
        responsive: true, maintainAspectRatio: true, animation: false,
        plugins: {
          legend: { display: false },
          tooltip: tooltip(canvas, { callbacks: Object.assign(tooltip(canvas).callbacks, { label: function (c) { return c.label + ": " + money(c.raw); } }) })
        }
      }
    });
  }

  /* Separadores dentro de um cartao: botoes [data-lfk-tab="x"] mostram [data-lfk-view="x"] */
  function ensureId(node) {
    if (!node.id) node.id = "lfk-ui-" + (++uid);
    return node.id;
  }
  function views(card) {
    var tabs = Array.from(card.querySelectorAll("[data-lfk-tab]"));
    if (!tabs.length || card.__lfkViews) return;
    card.__lfkViews = true;
    var list = tabs[0].parentElement, title = card.querySelector("h2,h3,h4");
    list.setAttribute("role", "tablist");
    if (title) list.setAttribute("aria-labelledby", ensureId(title));
    var panels = Array.from(card.querySelectorAll("[data-lfk-view]"));
    function activate(tab) {
      tabs.forEach(function (b) {
        b.classList.toggle("is-active", b === tab);
        b.setAttribute("aria-selected", String(b === tab));
        b.tabIndex = b === tab ? 0 : -1;
      });
      panels.forEach(function (p) { p.hidden = p.dataset.lfkView !== tab.dataset.lfkTab; });
      if (window.Chart) card.querySelectorAll("canvas").forEach(function (c) { if (c.__lfkChart) c.__lfkChart.resize(); });
    }
    tabs.forEach(function (tab, i) {
      var panel = panels.find(function (p) { return p.dataset.lfkView === tab.dataset.lfkTab; });
      if (!panel) return;
      tab.setAttribute("role", "tab");
      tab.setAttribute("aria-controls", ensureId(panel));
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", ensureId(tab));
      if (!panel.hasAttribute("tabindex")) panel.tabIndex = 0;
      tab.addEventListener("click", function () { activate(tab); });
      tab.addEventListener("keydown", function (e) {
        var index = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (index == null) return;
        e.preventDefault();
        var target = tabs[(index + tabs.length) % tabs.length];
        activate(target);
        target.focus();
      });
    });
    activate(tabs.find(function (b) { return b.classList.contains("is-active"); }) || tabs[0]);
  }

  /* Tabela: opts {head:["Ano", ...], rows:[[...], ...], num:[false,true,...], limit:30, more:"Mostrar mais", less:"Mostrar menos"} */
  function table(el, o) {
    var limit = o.limit || 30, open = false;
    function cell(tag, v, i) { return "<" + tag + (o.num && o.num[i] ? ' class="is-num"' : "") + ">" + v + "</" + tag + ">"; }
    var ARROW_DOWN = '<span class="lfk-btn-icon"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 7.5L10 12.5L15 7.5" stroke="currentColor" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
    var ARROW_UP = '<span class="lfk-btn-icon"><svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 12.5L10 7.5L5 12.5" stroke="currentColor" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
    var header = o.head.map(function (v, i) { return cell("th", v, i); }).join("");
    el.innerHTML = '<div class="lfk-table-wrap" tabindex="0"><table class="lfk-table"><thead><tr>' + header + '</tr></thead><tbody></tbody></table></div>';
    var body = el.querySelector("tbody"), btn;
    function draw() {
      var rows = open ? o.rows : o.rows.slice(0, limit);
      body.innerHTML = rows.map(function (r) {
        return "<tr>" + r.map(function (v, i) { return cell("td", v, i); }).join("") + "</tr>";
      }).join("");
      if (!btn) return;
      btn.setAttribute("aria-expanded", String(open));
      btn.textContent = open ? (o.less || "Mostrar menos") : (o.more || "Mostrar mais");
      btn.insertAdjacentHTML("beforeend", open ? ARROW_UP : ARROW_DOWN);
    }
    if (o.rows.length > limit) {
      var more = document.createElement("div");
      more.className = "lfk-table-more";
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lfk-btn is-secondary is-sm";
      more.appendChild(btn);
      el.appendChild(more);
      btn.onclick = function (event) {
        var before = btn.getBoundingClientRect().top;
        open = !open;
        draw();
        /* Ao recolher com o rato ou o dedo, a pagina encolhe. O botao fica no mesmo sitio do ecra, num so passo e
           pelo Lenis quando o site o usa: sem saltar para o fundo da pagina nem percorrer a lista toda a animar. */
        if (!open && event.detail) {
          var top = Math.max(0, window.pageYOffset + btn.getBoundingClientRect().top - before);
          if (window.lenis && typeof window.lenis.scrollTo === "function") {
            if (typeof window.lenis.resize === "function") window.lenis.resize();
            window.lenis.scrollTo(top, { immediate: true, force: true });
          } else window.scrollTo(0, top);
        }
        if (window.ScrollTrigger && window.ScrollTrigger.refresh) window.ScrollTrigger.refresh();
        if (!event.detail) {
          requestAnimationFrame(function () {
            if (document.activeElement !== btn) return;
            var bounds = btn.getBoundingClientRect();
            if (bounds.top < 0 || bounds.bottom > window.innerHeight) btn.scrollIntoView({ block: "nearest" });
          });
        }
      };
    }
    draw();
  }

  /* ---------- Dropdown das calculadoras (dropdown-general-calculadora) ----------
     O <select> fica escondido e sincronizado (valor e evento "change"), por isso o resto do codigo le-o como sempre. */
  var ARROW = '<svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5 7.5L10 12.5L15 7.5" stroke="#697386" stroke-width="1.67" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
  var uid = 0;
  function closeAll(except) {
    document.querySelectorAll(".lfk-dd.is-open").forEach(function (d) { if (d !== except) d.__lfkClose(); });
  }
  function select(sel) {
    if (sel.__lfkDd) return sel.__lfkDd;
    var id = "lfk-dd-" + (++uid);
    var dd = document.createElement("div");
    dd.className = "lfk-dd" + (sel.classList.contains("is-sm") ? " is-sm" : "");
    var t = document.createElement("div");
    t.className = "lfk-dd-toggle"; t.tabIndex = sel.disabled ? -1 : 0;
    t.setAttribute("role", "combobox"); t.setAttribute("aria-haspopup", "listbox"); t.setAttribute("aria-expanded", "false"); t.setAttribute("aria-controls", id);
    if (sel.id) { var lab = document.querySelector('label[for="' + sel.id + '"]'); if (lab) { lab.id = lab.id || sel.id + "-label"; t.setAttribute("aria-labelledby", lab.id); lab.addEventListener("click", function (e) { e.preventDefault(); t.focus(); }); } }
    var txt = document.createElement("div");
    var arrow = document.createElement("div"); arrow.className = "lfk-dd-arrow"; arrow.innerHTML = ARROW;
    t.appendChild(txt); t.appendChild(arrow);
    var list = document.createElement("nav");
    list.className = "lfk-dd-list"; list.id = id; list.setAttribute("role", "listbox");
    /* O site usa o Lenis (scroll suave), que apanha a roda do rato: sem isto nao da para fazer scroll dentro da lista aberta */
    list.setAttribute("data-lenis-prevent", "");
    var active = -1;
    function items() { return Array.prototype.slice.call(list.querySelectorAll(".lfk-dd-item")); }
    function available(i) {
      var option = sel.options[i];
      return !!option && !sel.matches(":disabled") && !option.matches(":disabled");
    }
    function render() {
      list.innerHTML = "";
      Array.prototype.forEach.call(sel.options, function (o, i) {
        var a = document.createElement("a");
        a.href = "#"; a.className = "lfk-dd-item"; a.tabIndex = -1; a.textContent = o.text;
        a.setAttribute("role", "option"); a.setAttribute("aria-selected", i === sel.selectedIndex ? "true" : "false");
        if (i === sel.selectedIndex) a.classList.add("is-current");
        a.id = id + "-option-" + i;
        if (!available(i)) a.setAttribute("aria-disabled", "true");
        a.addEventListener("click", function (e) { e.preventDefault(); pick(i); });
        list.appendChild(a);
      });
      txt.textContent = sel.selectedIndex >= 0 ? sel.options[sel.selectedIndex].text : "";
    }
    function setActive(i, direction) {
      var all = items();
      active = -1;
      for (var n = 0; n < all.length; n++, i += direction) {
        i = (i + all.length) % all.length;
        if (available(i)) { active = i; break; }
      }
      all.forEach(function (a, k) { a.classList.toggle("is-focus", k === active); });
      if (active < 0) { close(); return; }
      t.setAttribute("aria-activedescendant", all[active].id);
      all[active].scrollIntoView({ block: "nearest" });
    }
    function open() {
      if (sel.matches(":disabled")) return;
      render();
      closeAll(dd); dd.classList.add("is-open"); t.setAttribute("aria-expanded", "true");
      setActive(Math.max(0, sel.selectedIndex), 1);
    }
    function close() {
      active = -1;
      dd.classList.remove("is-open");
      t.setAttribute("aria-expanded", "false");
      t.removeAttribute("aria-activedescendant");
      items().forEach(function (a) { a.classList.remove("is-focus"); });
    }
    function pick(i) {
      if (!available(i)) return;
      if (i !== sel.selectedIndex) {
        sel.selectedIndex = i;
        sel.dispatchEvent(new Event("input", { bubbles: true }));
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      }
      render(); close(); t.focus();
    }
    /* Escrever com a lista em foco salta para a primeira opcao que comeca por essas letras, como num <select>
       nativo (sem acentos nem maiusculas). Faz falta em listas longas, por exemplo de concelhos. */
    var typed = "", typedTimer = null;
    function plain(v) { return String(v).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
    function search(ch) {
      clearTimeout(typedTimer);
      typed += plain(ch);
      typedTimer = setTimeout(function () { typed = ""; }, 800);
      for (var i = 0; i < sel.options.length; i++) {
        if (available(i) && plain(sel.options[i].text).indexOf(typed) === 0) {
          if (!dd.classList.contains("is-open")) open();
          setActive(i, 1);
          return;
        }
      }
    }
    dd.__lfkClose = close;
    dd.addEventListener("focusout", function (e) {
      if (e.relatedTarget && !dd.contains(e.relatedTarget)) close();
    });
    t.addEventListener("click", function () { dd.classList.contains("is-open") ? close() : open(); });
    t.addEventListener("keydown", function (e) {
      var isOpen = dd.classList.contains("is-open");
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        var direction = e.key === "ArrowDown" ? 1 : -1;
        if (!isOpen) open(); else setActive(active + direction, direction);
      }
      else if (e.key === "Enter" || (e.key === " " && !typed)) { e.preventDefault(); if (isOpen && active >= 0) pick(active); else open(); }
      else if (e.key === "Escape" || e.key === "Tab") { if (isOpen) close(); }
      else if (e.key === "Home" && isOpen) { e.preventDefault(); setActive(0, 1); }
      else if (e.key === "End" && isOpen) { e.preventDefault(); setActive(-1, -1); }
      else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) { e.preventDefault(); search(e.key); }
    });
    sel.addEventListener("change", render);
    sel.classList.add("lfk-dd-native");
    sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
    sel.parentNode.insertBefore(dd, sel);
    dd.appendChild(t); dd.appendChild(list); dd.appendChild(sel);
    if (sel.matches(":disabled")) { dd.classList.add("is-disabled"); t.setAttribute("aria-disabled", "true"); t.tabIndex = -1; }
    render();
    sel.__lfkDd = dd;
    return dd;
  }
  function selects(root) {
    (root || document).querySelectorAll(".lfk select.lfk-input:not([multiple]):not([size]):not(.lfk-native)").forEach(select);
  }
  document.addEventListener("click", function (e) { if (!e.target.closest(".lfk-dd")) closeAll(null); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { selects(); });
  else selects();


  /* ---------- Menu do grafico (graph-settings-dropdown), icones do site ---------- */
  var ICON = {
    dots: '<svg viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M9.99996 10.8333C10.4602 10.8333 10.8333 10.4602 10.8333 9.99999C10.8333 9.53976 10.4602 9.16666 9.99996 9.16666C9.53972 9.16666 9.16663 9.53976 9.16663 9.99999C9.16663 10.4602 9.53972 10.8333 9.99996 10.8333Z" stroke="currentColor" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.99996 4.99999C10.4602 4.99999 10.8333 4.6269 10.8333 4.16666C10.8333 3.70642 10.4602 3.33333 9.99996 3.33333C9.53972 3.33333 9.16663 3.70642 9.16663 4.16666C9.16663 4.6269 9.53972 4.99999 9.99996 4.99999Z" stroke="currentColor" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/><path d="M9.99996 16.6667C10.4602 16.6667 10.8333 16.2936 10.8333 15.8333C10.8333 15.3731 10.4602 15 9.99996 15C9.53972 15 9.16663 15.3731 9.16663 15.8333C9.16663 16.2936 9.53972 16.6667 9.99996 16.6667Z" stroke="currentColor" stroke-width="1.66667" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chart: '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M5.33333 10V11.3333M8 7.33333V11.3333M10.6667 4.66667V11.3333M5.2 14H10.8C11.9201 14 12.4802 14 12.908 13.782C13.2843 13.5903 13.5903 13.2843 13.782 12.908C14 12.4802 14 11.9201 14 10.8V5.2C14 4.0799 14 3.51984 13.782 3.09202C13.5903 2.71569 13.2843 2.40973 12.908 2.21799C12.4802 2 11.9201 2 10.8 2H5.2C4.0799 2 3.51984 2 3.09202 2.21799C2.71569 2.40973 2.40973 2.71569 2.21799 3.09202C2 3.51984 2 4.0799 2 5.2V10.8C2 11.9201 2 12.4802 2.21799 12.908C2.40973 13.2843 2.71569 13.5903 3.09202 13.782C3.51984 14 4.0799 14 5.2 14Z" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    table: '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 6L14 6M6 2L6 14M5.2 2H10.8C11.9201 2 12.4802 2 12.908 2.21799C13.2843 2.40973 13.5903 2.71569 13.782 3.09202C14 3.51984 14 4.0799 14 5.2V10.8C14 11.9201 14 12.4802 13.782 12.908C13.5903 13.2843 13.2843 13.5903 12.908 13.782C12.4802 14 11.9201 14 10.8 14H5.2C4.07989 14 3.51984 14 3.09202 13.782C2.71569 13.5903 2.40973 13.2843 2.21799 12.908C2 12.4802 2 11.9201 2 10.8V5.2C2 4.07989 2 3.51984 2.21799 3.09202C2.40973 2.71569 2.71569 2.40973 3.09202 2.21799C3.51984 2 4.0799 2 5.2 2Z" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    share: '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 8V10.8C14 11.9201 14 12.4802 13.782 12.908C13.5903 13.2843 13.2843 13.5903 12.908 13.782C12.4802 14 11.9201 14 10.8 14H5.2C4.07989 14 3.51984 14 3.09202 13.782C2.71569 13.5903 2.40973 13.2843 2.21799 12.908C2 12.4802 2 11.9201 2 10.8V8M10.6667 4.66667L8 2M8 2L5.33333 4.66667M8 2V10" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    done: '<svg viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M13.3327 4L5.99935 11.3333L2.66602 8" stroke="currentColor" stroke-width="1.33" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  var TEXT = { chart: "Descarregar gráfico", table: "Descarregar tabela", share: "Partilhar resultados", copied: "Link copiado", menu: "Opções" };

  function q(sel, from) { return !sel ? null : (typeof sel === "string" ? (from || document).querySelector(sel) : sel); }
  function slug(s) { return String(s || "resultados").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }
  /* O download tem de arrancar no mesmo toque (iPhone), por isso tudo e sincrono: toDataURL e nao toBlob */
  function save(canvas, name) {
    var a = document.createElement("a");
    a.href = canvas.toDataURL("image/png"); a.download = slug(name) + ".png";
    document.body.appendChild(a); a.click(); a.remove();
  }
  /* Marca de agua das imagens descarregadas, igual a das calculadoras antigas (logotipo cinzento, 158 x 13).
     So existe na Literacia Financeira. E carregada antes do clique, porque o download tem de ser sincrono. */
  var MARK = { w: 158, h: 13, img: null, asked: false };
  function watermark(el) {
    if (MARK.asked || !KIT_BASE || !el || !el.closest || !el.closest(".lfk-literacia")) return;
    MARK.asked = true;
    fetch(KIT_BASE + "img/marca-agua-lf.svg").then(function (r) { return r.ok ? r.text() : Promise.reject(); }).then(function (svg) {
      var img = new Image();
      img.onload = function () { MARK.img = img; };
      img.src = URL.createObjectURL(new Blob([svg.replace("<svg ", '<svg width="' + MARK.w + '" height="' + MARK.h + '" ')], { type: "image/svg+xml;charset=utf-8" }));
    }).catch(function () {});
  }
  function chartImage(canvas) {
    var ratio = canvas.clientWidth ? canvas.width / canvas.clientWidth : 2;
    var chart = canvas.__lfkChart, mark = MARK.img && canvas.closest(".lfk-literacia") ? MARK.img : null;
    /* como nas calculadoras antigas, a marca fica no canto superior direito, ao lado do titulo do grafico;
       num grafico sem espaco livre no topo, ganha uma faixa propria por cima */
    var free = chart && chart.chartArea ? chart.chartArea.top : 0;
    var mw = Math.min(MARK.w, Math.round((canvas.clientWidth || MARK.w * 2) * 0.42)), mh = mw * MARK.h / MARK.w;
    var pad = 24 * 2, out = document.createElement("canvas"), c = out.getContext("2d");
    var title = chart && chart.options.plugins.title && chart.options.plugins.title.display ? String(chart.options.plugins.title.text) : "", tw = 0;
    if (title) { c.font = "500 13px " + fontFamily(canvas); tw = c.measureText(title).width; }
    var band = mark && (free < mh + 6 || tw + mw + 16 > canvas.clientWidth) ? Math.round((mh + 12) * ratio) : 0;
    out.width = canvas.width + pad * 2; out.height = canvas.height + pad * 2 + band;
    c = out.getContext("2d");
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, out.width, out.height);
    c.drawImage(canvas, pad, pad + band);
    if (mark) c.drawImage(mark, pad + canvas.width - mw * ratio, pad, mw * ratio, mh * ratio);
    return out;
  }
  /* Desenha a tabela numa imagem com o estilo do kit (cabecalho cinzento, linhas #e9ecf1, Inter 14px) */
  function tableImage(table) {
    var el = table.tagName === "TABLE" ? table : table.querySelector("table");
    var rows = Array.prototype.map.call(el.rows, function (r) { return Array.prototype.map.call(r.cells, function (c) { return c.textContent.trim(); }); });
    /* linhas a negrito na pagina (totais) saem a negrito na imagem */
    var strong = Array.prototype.map.call(el.rows, function (r) {
      var cell = r.cells[0]; if (!cell) return false;
      return parseInt(getComputedStyle(cell.querySelector("b,strong") || cell).fontWeight, 10) >= 600;
    });
    var head = el.tHead ? el.tHead.rows.length : 1;
    var f = fontFamily(el), S = 2, P = 12, LH = 20, pad = 24, RH = LH + P * 2;
    var mark = MARK.img && el.closest(".lfk-literacia") ? MARK.img : null, gap = mark ? 24 + MARK.h : 0;
    var probe = document.createElement("canvas").getContext("2d");
    var widths = [];
    function font(ri) { return (ri < head ? "500 " : strong[ri] ? "600 " : "400 ") + "14px " + f; }
    rows.forEach(function (r, ri) {
      probe.font = font(ri);
      r.forEach(function (v, i) { widths[i] = Math.max(widths[i] || 0, Math.ceil(probe.measureText(v).width) + P * 2); });
    });
    var inner = widths.reduce(function (a, b) { return a + b; }, 0);
    /* a tabela nunca fica mais estreita do que a marca de agua */
    if (mark && inner < MARK.w + P * 2) { widths[widths.length - 1] += MARK.w + P * 2 - inner; inner = MARK.w + P * 2; }
    var W = inner + pad * 2, H = rows.length * RH + pad * 2 + gap;
    var out = document.createElement("canvas"); out.width = W * S; out.height = H * S;
    var c = out.getContext("2d"); c.scale(S, S);
    c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H);
    c.textBaseline = "middle";
    var y = pad, line = css(el, "--lfk-border-2", "#e9ecf1");
    rows.forEach(function (r, ri) {
      var x = pad;
      c.font = font(ri);
      c.fillStyle = ri < head ? css(el, "--lfk-text-3", "#4f5969") : css(el, "--lfk-text", "#202432");
      r.forEach(function (v, i) { c.fillText(v, x + P, y + RH / 2); x += widths[i]; });
      if (ri >= head && ri < rows.length - 1) { c.fillStyle = line; c.fillRect(pad, y + RH - 1, inner, 1); }
      y += RH;
    });
    /* moldura arredondada a volta do corpo, como na tabela da pagina */
    var bodyRows = rows.length - head;
    if (bodyRows > 0) {
      var bx = pad + 0.5, by = pad + head * RH + 0.5, bw = inner - 1, bh = bodyRows * RH - 1, rad = 8;
      c.strokeStyle = line; c.lineWidth = 1; c.beginPath();
      c.moveTo(bx + rad, by); c.arcTo(bx + bw, by, bx + bw, by + bh, rad); c.arcTo(bx + bw, by + bh, bx, by + bh, rad);
      c.arcTo(bx, by + bh, bx, by, rad); c.arcTo(bx, by, bx + bw, by, rad); c.closePath(); c.stroke();
    }
    if (mark) c.drawImage(mark, Math.round((W - MARK.w) / 2), y + 24, MARK.w, MARK.h);
    return out;
  }
  function formFields(form) {
    return Array.prototype.filter.call(form.elements, function (e) {
      return (e.name || e.id || e.getAttribute("data-type")) && !/^(button|submit|reset|file|password)$/.test(e.type);
    });
  }
  function key(e) { return e.getAttribute("data-type") || e.name || e.id; }
  function shareUrl(form) {
    if (!form || !/^https?:$/.test(location.protocol)) return null;
    var p = new URLSearchParams();
    formFields(form).forEach(function (e) {
      if ((e.type === "radio" || e.type === "checkbox") && !e.checked) return;
      if (e.value !== "") p.set(key(e), e.value);
    });
    return location.origin + location.pathname + "?" + p.toString();
  }
  function restore(form) {
    form = q(form); if (!form) return false;
    var p = new URLSearchParams(location.search), any = false;
    formFields(form).forEach(function (e) {
      var v = p.get(key(e)); if (v === null) return;
      if (e.type === "radio" || e.type === "checkbox") e.checked = e.value === v || (e.type === "checkbox" && v === "on");
      else e.value = v;
      e.dispatchEvent(new Event("change", { bubbles: true }));
      any = true;
    });
    return any;
  }
  function copy(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try { return navigator.clipboard.writeText(text); }
      catch (error) { return Promise.reject(error); }
    }
    var t = document.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
    var origin = document.activeElement;
    document.body.appendChild(t);
    try {
      t.select();
      return document.execCommand("copy") ? Promise.resolve() : Promise.reject(new Error("copy"));
    } catch (error) { return Promise.reject(error); }
    finally { t.remove(); if (origin) origin.focus({ preventScroll: true }); }
  }
  function item(action, icon, text) {
    return '<button type="button" class="lfk-menu-item" data-lfk-action="' + action + '"><span class="lfk-menu-icon">' + ICON[icon] + '</span><span>' + text + "</span></button>";
  }
  /* <div class="lfk-menu" data-chart="#canvas" data-table="#tabela" data-form="#formulario" data-file="nome"></div>
     Cada data-* e opcional: so aparecem as acoes que tiverem alvo. Textos: data-text-chart, data-text-table, data-text-share, data-text-copied. */
  function menu(m) {
    if (m.__lfkMenu) return m;
    var d = m.dataset, T = {
      chart: d.textChart || TEXT.chart, table: d.textTable || TEXT.table, share: d.textShare || TEXT.share, copied: d.textCopied || TEXT.copied
    };
    if (!m.querySelector(".lfk-menu-list")) {
      var h = '<button type="button" class="lfk-menu-toggle" aria-haspopup="menu" aria-expanded="false" aria-label="' + (d.textMenu || TEXT.menu) + '">' + ICON.dots + '</button><div class="lfk-menu-list" role="menu">';
      if (d.chart) h += item("download-chart", "chart", T.chart);
      if (d.table) h += item("download-table", "table", T.table);
      if (d.form || m.hasAttribute("data-share-unavailable")) {
        if (d.chart || d.table) h += '<hr class="lfk-menu-line">';
        h += item("share", "share", T.share);
      }
      m.innerHTML = h + "</div>";
    }
    var tog = m.querySelector(".lfk-menu-toggle"), list = m.querySelector(".lfk-menu-list");
    var items = Array.from(list.querySelectorAll("[data-lfk-action]"));
    if (d.chart || d.table) { watermark(m); tog.addEventListener("pointerenter", function () { watermark(m); }); tog.addEventListener("focus", function () { watermark(m); }); }
    tog.setAttribute("aria-controls", ensureId(list));
    list.setAttribute("role", "menu");
    list.setAttribute("aria-labelledby", ensureId(tog));
    items.forEach(function (entry) {
      entry.setAttribute("role", "menuitem");
      entry.tabIndex = -1;
      if (entry.dataset.lfkAction !== "share") return;
      var label = entry.querySelector("span:last-child");
      label.setAttribute("aria-live", "polite");
      if (m.hasAttribute("data-share-unavailable") || !d.form || !/^https?:$/.test(location.protocol)) {
        entry.setAttribute("aria-disabled", "true");
        label.textContent = d.textUnavailable || "Partilha indisponível";
      }
    });
    function close() { m.classList.remove("is-open"); tog.setAttribute("aria-expanded", "false"); }
    function open(index) {
      document.querySelectorAll(".lfk-menu.is-open").forEach(function (o) { if (o !== m) o.__lfkClose(); });
      m.classList.add("is-open");
      tog.setAttribute("aria-expanded", "true");
      if (items[index]) items[index].focus();
    }
    m.__lfkClose = close;
    tog.addEventListener("click", function () { if (m.classList.contains("is-open")) close(); else open(0); });
    m.addEventListener("focusout", function (e) {
      if (e.relatedTarget && !m.contains(e.relatedTarget)) close();
    });
    m.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { close(); tog.focus(); return; }
      if (e.key === "Tab") { close(); tog.focus(); return; }
      var i = items.indexOf(e.target), n = items.length;
      if (!n) return;
      var index = { ArrowDown: i + 1, ArrowUp: i < 0 ? n - 1 : i - 1, Home: 0, End: n - 1 }[e.key];
      if (index == null) return;
      e.preventDefault();
      open((index + n) % n);
    });
    m.addEventListener("click", function (e) {
      var b = e.target.closest("[data-lfk-action]"); if (!b) return;
      if (b.getAttribute("aria-disabled") === "true") return;
      var a = b.getAttribute("data-lfk-action"), name = d.file || document.title;
      if (a === "download-chart") { var cv = q(d.chart); if (cv) save(chartImage(cv), name + "-grafico"); close(); }
      else if (a === "download-table") { var tb = q(d.table); if (tb && tb.querySelector ? (tb.tagName === "TABLE" || tb.querySelector("table")) : false) save(tableImage(tb), name + "-tabela"); close(); }
      else if (a === "share") {
        var url = shareUrl(q(d.form)), ic = b.querySelector(".lfk-menu-icon"), tx = b.querySelector("span:last-child");
        function feedback(ok) {
          clearTimeout(b.__lfkFeedback);
          b.classList.toggle("is-done", ok);
          ic.innerHTML = ok ? ICON.done : ICON.share;
          tx.textContent = ok ? T.copied : (d.textFailed || "Não foi possível copiar");
          b.__lfkFeedback = setTimeout(function () {
            b.classList.remove("is-done"); ic.innerHTML = ICON.share; tx.textContent = T.share;
          }, 2000);
        }
        if (!url) { feedback(false); return; }
        copy(url).then(function () { feedback(true); }, function () { feedback(false); });
        return;
      }
      tog.focus();
    });
    m.__lfkMenu = true;
    return m;
  }
  function menus(root) { (root || document).querySelectorAll(".lfk .lfk-menu").forEach(menu); }
  document.addEventListener("click", function (e) { if (!e.target.closest(".lfk-menu")) document.querySelectorAll(".lfk-menu.is-open").forEach(function (o) { o.__lfkClose(); }); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { menus(); });
  else menus();

  /* ---------- Barra com zonas ----------
     <div class="lfk-zones" data-max="100" data-zones="35:Saudável:ok,45:Aceitável:warn,100:Preocupante:err" data-format="%"></div>
     LFK.zones(el, 60) desenha e devolve a zona {label, tone}. */
  function zones(el, value) {
    el = q(el); if (!el) return null;
    var max = parseFloat(el.dataset.max) || 100, unit = el.dataset.format == null ? "%" : el.dataset.format;
    var list = (el.dataset.zones || "").split(",").map(function (z) { var p = z.split(":"); return { to: parseFloat(p[0]), label: p[1] || "", tone: p[2] || "ok" }; });
    if (!el.__lfkZones) {
      var from = 0, bar = '<div class="lfk-zones-bar">';
      list.forEach(function (z) { bar += '<div class="lfk-zones-seg is-' + z.tone + '" style="flex:' + Math.max(0, z.to - from) + ' 1 0"></div>'; from = z.to; });
      el.innerHTML = '<div class="lfk-zones-tip"></div><div class="lfk-zones-dot"></div>' + bar + "</div>";
      el.__lfkZones = true;
    }
    var v = Math.max(0, Math.min(max, Number(value) || 0)), pct = v / max * 100;
    var zone = list.filter(function (z) { return v <= z.to; })[0] || list[list.length - 1];
    var dot = el.querySelector(".lfk-zones-dot"), tip = el.querySelector(".lfk-zones-tip");
    /* nao deixar a etiqueta sair da barra nas pontas */
    dot.style.left = "clamp(11px, " + pct + "%, calc(100% - 11px))";
    tip.style.left = "clamp(32px, " + pct + "%, calc(100% - 32px))";
    dot.className = "lfk-zones-dot is-" + zone.tone;
    tip.textContent = String(Math.round(v)).replace(".", ",") + unit;
    return zone;
  }

  /* ---------- Medidor em segmentos ---------- */
  function meter(el, value) {
    el = q(el); if (!el) return;
    var max = parseInt(el.dataset.max, 10) || 5, v = value == null ? parseInt(el.dataset.value, 10) || 0 : value;
    var h = ""; for (var i = 1; i <= max; i++) h += '<span class="' + (i <= v ? "is-on" : "") + '"></span>';
    el.innerHTML = h;
  }

  /* ---------- Questionario por passos ----------
     Cada .lfk-step tem um titulo e .lfk-option com data-value. Escolher uma opcao avanca sozinho.
     As respostas ficam em el.__lfkAnswers e no evento "lfk:done" (detail = respostas). Textos: data-text-of, data-text-back, data-text-next. */
  function steps(el) {
    el = q(el); if (!el || el.__lfkSteps) return el;
    var all = Array.prototype.slice.call(el.querySelectorAll(".lfk-step"));
    if (!all.length) return el;
    var d = el.dataset, cur = 0, answers = {};
    var stage = document.createElement("div"); stage.className = "lfk-steps-stage";
    all[0].parentNode.insertBefore(stage, all[0]); all.forEach(function (s) { stage.appendChild(s); });
    var top = document.createElement("div"); top.className = "lfk-steps-top";
    var bar = document.createElement("div"); bar.className = "lfk-steps-bar"; bar.innerHTML = '<div class="lfk-steps-fill"></div>';
    var nav = document.createElement("div"); nav.className = "lfk-steps-nav";
    nav.innerHTML = '<button type="button" class="is-back">' + (d.textBack || "← Anterior") + '</button><button type="button" class="is-next">' + (d.textNext || "Seguinte →") + "</button>";
    el.insertBefore(bar, stage); el.insertBefore(top, bar); el.appendChild(nav);
    var back = nav.querySelector(".is-back"), next = nav.querySelector(".is-next");
    function key(i) { return all[i].dataset.name || "p" + (i + 1); }
    var pending;
    function cancelAdvance() { clearTimeout(pending); }
    el.addEventListener("lfk:leave", cancelAdvance);
    top.setAttribute("aria-live", "polite");
    all.forEach(function (step) {
      var prompt = step.querySelector(".lfk-label") || step;
      prompt.tabIndex = -1;
      step.querySelectorAll(".lfk-option").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
    });
    function show(i) {
      cancelAdvance();
      var changed = cur !== i;
      cur = Math.max(0, Math.min(all.length - 1, i));
      var current = all[cur];
      current.classList.add("is-current");
      current.inert = false;
      current.setAttribute("aria-hidden", "false");
      if (changed && el.contains(document.activeElement)) {
        (current.querySelector(".lfk-label") || current).focus();
      }
      all.forEach(function (step) {
        if (step === current) return;
        step.inert = true;
        step.classList.remove("is-current");
        step.setAttribute("aria-hidden", "true");
      });
      top.innerHTML = "<span>" + (d.textStep || "Pergunta") + " <strong>" + (cur + 1) + "</strong> " + (d.textOf || "de") + " " + all.length + "</span><span>" + Math.round(Object.keys(answers).length / all.length * 100) + "%</span>";
      bar.firstChild.style.width = (Object.keys(answers).length / all.length * 100) + "%";
      back.hidden = cur === 0;
      next.hidden = !(key(cur) in answers) || cur === all.length - 1;
    }
    el.addEventListener("click", function (e) {
      var o = e.target.closest(".lfk-option"); if (!o || !el.contains(o)) return;
      var step = o.closest(".lfk-step"), i = all.indexOf(step);
      if (i !== cur) return;
      cancelAdvance();
      step.querySelectorAll(".lfk-option").forEach(function (x) { var on = x === o; x.classList.toggle("is-active", on); x.setAttribute("aria-pressed", on ? "true" : "false"); });
      answers[key(i)] = o.dataset.value != null ? o.dataset.value : o.textContent.trim();
      el.__lfkAnswers = answers;
      // Guardar logo a progressão. Só a mudança de pergunta tem atraso.
      show(i);
      if (Object.keys(answers).length === all.length && i === all.length - 1) {
        el.dispatchEvent(new CustomEvent("lfk:done", { bubbles: true, detail: Object.assign({}, answers) }));
      } else pending = setTimeout(function () { show(i + 1); }, 250);
    });
    back.addEventListener("click", function () { show(cur - 1); });
    next.addEventListener("click", function () { show(cur + 1); });
    el.classList.add("is-ready");
    show(0);
    el.__lfkSteps = true;
    return el;
  }

  /* ---------- Texto por baixo das opcoes: <div class="lfk-radios" data-lfk-desc="#descricao"> e cada input com data-desc ---------- */
  function descs(root) {
    (root || document).querySelectorAll(".lfk [data-lfk-desc]").forEach(function (g) {
      if (g.__lfkDesc) return; g.__lfkDesc = true;
      var out = q(g.getAttribute("data-lfk-desc"));
      function upd() { var c = g.querySelector("input:checked"); if (out) out.textContent = c && c.dataset.desc ? c.dataset.desc : ""; }
      g.addEventListener("change", upd); upd();
    });
  }
  function describe(control, message) {
    var ids = (control.getAttribute("aria-describedby") || "").split(/\s+/).filter(Boolean);
    var id = ensureId(message);
    if (!ids.includes(id)) ids.push(id);
    control.setAttribute("aria-describedby", ids.join(" "));
  }
  /* Liga notas, erros e ajudas aos campos. O LFK.calc volta a chamar para as ferramentas montadas por script. */
  function notes(root) {
    root.querySelectorAll(".lfk-field").forEach(function (field) {
      var input = field.querySelector(".lfk-dd-toggle, input.lfk-input, textarea.lfk-input");
      if (input) field.querySelectorAll(".lfk-hint,.lfk-error").forEach(function (note) { describe(input, note); });
    });
    root.querySelectorAll(".lfk-help-wrap").forEach(helpWrap);
  }
  function helpWrap(wrap) {
    var trigger = wrap.querySelector(".lfk-help"), box = wrap.querySelector(".lfk-help-box");
    if (!trigger || !box) return;
    box.setAttribute("role", "tooltip");
    describe(trigger, box);
  }
  function autoInit() {
    document.querySelectorAll(".lfk .lfk-segment > button").forEach(function (b) {
      if (!b.hasAttribute("aria-pressed")) b.setAttribute("aria-pressed", String(b.classList.contains("is-on")));
    });
    document.querySelectorAll(".lfk").forEach(notes);
    document.querySelectorAll(".lfk .lfk-steps").forEach(steps);
    document.querySelectorAll(".lfk .lfk-meter[data-value]").forEach(function (m) { meter(m); });
    document.querySelectorAll(".lfk .lfk-zones[data-value]").forEach(function (z) { zones(z, z.dataset.value); });
    descs();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", autoInit);
  else autoInit();
  /* ---------- Calcular: comportamento igual ao das calculadoras do site ----------
     LFK.calc(document.getElementById("calcular"), {
       results: "#resultados",      // bloco dos resultados (fica hidden ate ao primeiro calculo)
       empty: ".lfk-empty",         // placeholder "Preenche os campos..." (some depois do clique)
       run: function () { ... }     // faz as contas e preenche os resultados; devolve false se os dados forem invalidos
     });
     - So calcula ao clicar em Calcular. Mudar um campo ou uma lista NUNCA recalcula.
     - Editar um campo depois de calcular mantem os resultados visiveis, com o aviso "Resultado anterior" por cima, e o
       botao passa a "Calcular novamente". Repor os valores do ultimo calculo, ou calcular outra vez, tira o aviso.
     - Se run devolver false (dados invalidos) depois de um calculo, o resultado anterior fica com o mesmo aviso.
     - inputs limita o aviso aos campos relevantes. Limpar o formulario (reset) esconde os resultados e chama onInvalidate.
     - Textos: segue a lingua do site; para mudar, textStale e textAgain.
     - Scroll suave ate aos resultados (100px acima), pelo Lenis em desktop e nativo em telemovel.
     - No fim chama ScrollTrigger.refresh() porque a altura da pagina mudou. */
  /* [texto do botao, aviso, texto do botao com dados alterados] */
  var STALE = {
    "pt-PT": ["Calcular", "Resultado anterior. Clica em \"Calcular novamente\" para atualizares os valores.", "Calcular novamente"],
    "pt-BR": ["Calcular", "Resultado anterior. Calcule novamente para atualizar os valores.", "Calcular novamente"],
    "en-EU": ["Calculate", "Previous result. Calculate again to update the values.", "Calculate again"],
    "nl-NL": ["Berekenen", "Vorig resultaat. Bereken opnieuw om de waarden bij te werken.", "Opnieuw berekenen"],
    "pl-PL": ["Oblicz", "Poprzedni wynik. Oblicz ponownie, aby zaktualizować wartości.", "Oblicz ponownie"],
    "et-EE": ["Arvuta", "Eelmine tulemus. Väärtuste uuendamiseks arvuta uuesti.", "Arvuta uuesti"],
    "en-AE": ["Calculate", "Previous result. Calculate again to update the values.", "Calculate again"],
    "ar-AE": ["احسب", "نتيجة سابقة. أعد الحساب لتحديث القيم.", "أعد الحساب"]
  };
  function calc(button, o) {
    if (!button) return;
    o = o || {};
    function el(x) { return typeof x === "string" ? document.querySelector(x) : x; }
    var form = button.form || button.closest("form");
    var words = STALE[locale(button)], label = button.innerHTML, last = null, warning = null;
    if (form) notes(form);
    /* Valores dos campos, para saber se os dados voltaram aos do ultimo calculo. */
    function snapshot() {
      if (!form) return "";
      return Array.from(form.elements).filter(function (f) {
        return /^(INPUT|SELECT|TEXTAREA)$/.test(f.tagName) && (!o.inputs || f.matches(o.inputs));
      }).map(function (f) {
        if (f.type === "checkbox" || f.type === "radio") return f.checked;
        var n = f.classList.contains("lfk-num") ? num(f.value) : null; /* o formato da moeda nao conta como edicao */
        return n === null ? f.value : n;
      }).join("\u0001");
    }
    function stale(on) {
      var res = el(o.results);
      if (!res || res.hidden) on = false;
      if (on && !warning) {
        warning = document.createElement("div");
        warning.className = "lfk-alert is-warn lfk-stale";
        warning.setAttribute("role", "status");
      }
      if (on && !warning.isConnected) {
        res.insertBefore(warning, res.firstChild);
        warning.textContent = o.textStale || words[1];
        if (o.textAgain || button.textContent.trim() === words[0]) button.textContent = o.textAgain || words[2];
      } else if (!on && warning && warning.isConnected) {
        warning.remove();
        button.innerHTML = label;
      } else return;
      if (window.ScrollTrigger && window.ScrollTrigger.refresh) window.ScrollTrigger.refresh();
    }
    function edited(e) {
      if (last === null || (o.inputs && !e.target.matches(o.inputs))) return;
      stale(snapshot() !== last);
    }
    function reset() {
      var res = el(o.results), empty = el(o.empty);
      stale(false);
      last = null;
      if (res) res.hidden = true;
      if (empty) empty.hidden = false;
      if (o.onInvalidate) o.onInvalidate();
      if (window.ScrollTrigger && window.ScrollTrigger.refresh) window.ScrollTrigger.refresh();
    }
    if (form) {
      form.addEventListener("input", edited);
      form.addEventListener("change", edited);
      form.addEventListener("reset", reset);
    }
    button.addEventListener("click", function (e) {
      e.preventDefault();
      if (o.run && o.run() === false) { stale(last !== null); return; }
      var res = el(o.results), empty = el(o.empty);
      stale(false);
      last = snapshot();
      if (empty) empty.hidden = true;
      if (res) res.hidden = false;
      setTimeout(function () {
        if (res && res.hidden) return;
        if (window.ScrollTrigger && window.ScrollTrigger.refresh) window.ScrollTrigger.refresh();
        if (!res || o.scroll === false) return;
        var top = Math.max(0, res.getBoundingClientRect().top + window.pageYOffset - headerOffset());
        if (window.lenis && typeof window.lenis.scrollTo === "function") window.lenis.scrollTo(top);
        else if (document.documentElement.classList.contains("lenis")) window.scrollTo(0, top);
        else { try { window.scrollTo({ top: top, behavior: "smooth" }); } catch (err) { window.scrollTo(0, top); } }
      }, 0);
    });
  }

  /* ---------- Espaco para o cabecalho fixo: os resultados param 12px abaixo dele. Os cartoes tem 24px entre si,
     por isso o cartao anterior fica todo escondido atras do cabecalho. Sem cabecalho fixo, ficam os 100px de antes. ---------- */
  function headerOffset() {
    var node = document.elementFromPoint(window.innerWidth / 2, 4);
    while (node && node !== document.body && node !== document.documentElement) {
      var pos = getComputedStyle(node).position;
      if (pos === "fixed" || pos === "sticky") {
        var box = node.getBoundingClientRect();
        if (box.top <= 4 && box.bottom > 0 && box.bottom < 200) return Math.round(box.bottom) + 12;
      }
      node = node.parentElement;
    }
    return 100;
  }

  /* ---------- Hover do botao principal: se sair igual ao botao (EUPF), usa o cinzento do site, como no "Calcular" live ---------- */
  function theme(root) {
    (root ? [root] : document.querySelectorAll(".lfk")).forEach(function (el) {
      if (/(^|\.)literaciafinanceira\.pt$|^literacia-financeira[\w-]*\.webflow\.io$/.test(location.hostname)) el.classList.add("lfk-literacia");
      el.style.removeProperty("--lfk-brand-hover");
      var cs = getComputedStyle(el);
      var probe = document.createElement("span");
      probe.style.cssText = "position:absolute;visibility:hidden;color:var(--lfk-brand);background:var(--lfk-brand-hover)";
      el.appendChild(probe);
      var p = getComputedStyle(probe), same = p.color === p.backgroundColor;
      el.removeChild(probe);
      if (same) el.style.setProperty("--lfk-brand-hover", "var(--colors--grey-700, #3a4454)");
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { theme(); });
  else theme();

  /* ---------- Escolha em segmentos: <div class="lfk-segment"> so um botao carregado; evento "change" no grupo ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest && e.target.closest(".lfk .lfk-segment > button");
    if (!b) return;
    var g = b.parentElement;
    g.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); x.classList.remove("is-on"); });
    g.dispatchEvent(new CustomEvent("change", { bubbles: true, detail: { value: b.value || b.textContent.trim() } }));
  });

  /* ---------- Tooltip: nao sair do ecra (a seta continua a apontar para o icone) ---------- */
  function tipFit(wrap) {
    var box = wrap.querySelector(".lfk-help-box");
    if (!box || wrap.matches(".is-left,.is-right")) return;
    box.style.setProperty("--lfk-tip-dx", "0px");
    var r = box.getBoundingClientRect(), m = 8, dx = 0;
    if (r.left < m) dx = m - r.left;
    else if (r.right > window.innerWidth - m) dx = window.innerWidth - m - r.right;
    if (dx) box.style.setProperty("--lfk-tip-dx", Math.round(dx) + "px");
  }
  /* Delegado no documento: muitas ferramentas so criam as ajudas depois de o kit arrancar. */
  ["mouseover", "focusin"].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      var wrap = e.target && e.target.closest && e.target.closest(".lfk .lfk-help-wrap");
      if (!wrap || (ev === "mouseover" && e.relatedTarget && wrap.contains(e.relatedTarget))) return;
      wrap.removeAttribute("data-dismissed");
      helpWrap(wrap);
      tipFit(wrap);
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    document.querySelectorAll(".lfk .lfk-help-wrap:is(:hover,:focus-within)").forEach(function (wrap) {
      wrap.setAttribute("data-dismissed", "");
    });
  });
  function leave() {
    closeAll(null);
    document.querySelectorAll(".lfk-menu.is-open").forEach(function (m) { m.__lfkClose(); });
    document.querySelectorAll(".lfk-steps").forEach(function (el) { el.dispatchEvent(new Event("lfk:leave")); });
  }

  /* ---------- Indice do artigo: <nav class="lfk-toc" data-lfk-spy> marca a seccao que esta no ecra ---------- */
  function toc(nav) {
    var items = Array.prototype.slice.call(nav.querySelectorAll(".lfk-toc-item[href^='#']"));
    var secs = items.map(function (a) { return document.getElementById(decodeURIComponent(a.getAttribute("href").slice(1))); });
    var offset = parseInt(nav.getAttribute("data-lfk-spy"), 10) || 120, last = -1;
    function spy() {
      var cur = 0;
      secs.forEach(function (sec, i) { if (sec && sec.getBoundingClientRect().top <= offset) cur = i; });
      if (cur === last) return; last = cur;
      items.forEach(function (a, i) {
        a.classList.toggle("is-current", i === cur);
        if (i === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
      var list = items[cur] && items[cur].parentElement;
      if (list && list.scrollWidth > list.clientWidth) list.scrollTo({ left: items[cur].offsetLeft - 16, behavior: "smooth" });
    }
    window.addEventListener("scroll", spy, { passive: true }); spy();
  }
  function tocs(root) { (root || document).querySelectorAll(".lfk .lfk-toc[data-lfk-spy]").forEach(toc); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { tocs(); });
  else tocs();

  window.LFK = Object.assign(window.LFK || {}, { ready: ready, leave: leave, bar: bar, line: line, donut: donut, views: views, table: table, fmt: fmt, num: num, positiveInteger: positiveInteger, locale: locale, calc: calc, numInputs: numInputs, toc: toc, tocs: tocs, theme: theme, short: short, select: select, selects: selects, menu: menu, menus: menus, restore: restore, shareUrl: shareUrl, zones: zones, steps: steps, meter: meter, descs: descs });
})();
