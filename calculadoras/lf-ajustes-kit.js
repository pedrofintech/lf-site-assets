/*! Literacia Financeira: ajustes das calculadoras ao UI Kit (dez 2026).
    Correções de comportamento, sem mexer nas fórmulas:
    1. Campos inteiros: escrever ou colar "1500,50" deixa de dar 150.050. Fica 1.500, com uma nota.
    2. Etiquetas: liga cada campo ao texto que já tem por cima, para leitores de ecrã.
    3. Pílulas em div/span: passam a funcionar com Tab, Enter e Espaço, com aria-pressed.
    4. Resultado antigo: ao mudar um dado, o resultado sai e volta a indicação para clicar em Calcular.
    5. Rádios e caixas dos formulários do kit passam ao tamanho da Literacia (is-sm).
    6. Formato dos números: "2500 €" e "34.0%" passam a "2.500€" e "34,0%" nas três ferramentas onde falhava.
    7. Salto para os resultados: um utm_source no endereço deixa de fazer a página calcular e descer sozinha. */
(function () {
  'use strict';
  if (window.__LFA) return;
  window.__LFA = 1;
  var D = document, W = window;
  var INT = '[data-format="currency"],[data-format="positive-integer-number"]';
  var PILL = '.lfc-iuc-pill,.lfc-imi-pill,.lfc-mv-pill,.lfc-ref-pill,.lfc-cva-pill,.lfc-ca-pill,.lfc-ep-pill,.lfc-poup-mode-pill,.lfc-poup-pill,[class*="lfc-imt-pill"]';
  var n = 0;
  function all(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function match(el, s) { return el && el.matches && el.matches(s); }

  /* ---- 7. salto para os resultados ----
     Está em primeiro lugar para apanhar o clique antes dos outros ouvintes.
     Sete ferramentas calculam sozinhas e descem até aos resultados quando o endereço traz qualquer parâmetro. Serve
     para abrir as ligações partilhadas, mas um utm_source da newsletter tem o mesmo efeito. O clique automático só
     passa quando há parâmetros da simulação. */
  var CAMPANHA = /^(utm_\w+|gclid|gclsrc|gbraid|wbraid|gad_\w+|dclid|srsltid|fbclid|msclkid|ttclid|twclid|igshid|mc_[ce]id|_ga|_gl|lfv2)$/i;
  if (location.search.length > 1 && location.search.slice(1).split('&').every(function (p) { return !p || CAMPANHA.test(p.split('=')[0]); })) {
    var tocou = false;
    ['pointerdown', 'touchstart', 'keydown'].forEach(function (t) { W.addEventListener(t, function (e) { if (e.isTrusted) tocou = true; }, true); });
    W.addEventListener('click', function (e) {
      if (tocou || e.isTrusted || !e.target.closest || !e.target.closest('#calcular')) return;
      e.stopImmediatePropagation(); e.preventDefault();
    }, true);
  }

  /* ---- 1. campos inteiros ---- */
  /* os dois formatos do calculadora-inputs.js, os campos inteiros do kit e os que só pedem o teclado numérico
     (tabelas de IRS, comparador de depósitos, idade e anos na reforma) */
  function field(el) { return match(el, INT) || match(el, 'input[inputmode="numeric"]') || (match(el, '.lfk-num') && el.inputMode === 'numeric'); }
  function box(el) { return el.closest('.form_field-wrapper,.lfk-field') || (el.closest('.dp-input-wrap') || el).parentElement; }
  function note(el, text) {
    var b = box(el), p = b.querySelector('.lfa-nota');
    if (!text) { if (p) p.remove(); return; }
    if (!p) { p = D.createElement('span'); p.className = 'lfa-nota'; p.setAttribute('role', 'status'); b.appendChild(p); }
    p.textContent = text;
  }
  function euros(el) {
    if (el.getAttribute('data-format') === 'currency') return true;
    var u = box(el).querySelector('.lfk-unit') || el.parentElement;
    return u.textContent.indexOf('€') > -1;
  }
  function msg(el) { return euros(el) ? 'Este campo só aceita euros inteiros: ficou ' + el.value + '€.' : 'Este campo só aceita números inteiros: ficou ' + el.value + '.'; }
  /* devolve a parte inteira se o texto tiver casas decimais, false se for negativo, null se não houver nada a corrigir */
  function whole(t) {
    t = String(t).replace(/[\s\u00a0\u202f€]/g, '');
    if (/^[-\u2212]\d/.test(t)) return false;
    var m = /^(\d{1,3}(?:\.\d{3})+|\d+),\d*$/.exec(t) || /^(\d{1,3}(?:,\d{3})+|\d+)\.\d{1,2}$/.exec(t);
    return m ? m[1].replace(/[.,]/g, '') : null;
  }
  /* O estado fica por id e não no elemento: o comparador de depósitos volta a desenhar o campo enquanto se escreve. */
  var estados = {};
  function st(el) { return el.id ? (estados[el.id] || (estados[el.id] = {})) : (el.__lfaEst || (el.__lfaEst = {})); }
  function avisa(el) {
    var v = el.value, agora = function () { var x = (el.id && D.getElementById(el.id)) || el; if (x.value === v) note(x, msg(x)); };
    setTimeout(agora, 0); setTimeout(agora, 500);
  }
  /* s.r guarda o que foi mesmo escrito, para distinguir 1.500 (milhares) de 345.67 (cêntimos) ao sair do campo */
  function segue(el, k) {
    var s = st(el), i = el.selectionStart, f = el.selectionEnd, tudo = i === 0 && f === el.value.length;
    s.r = tudo ? k : (i === f && f === el.value.length && s.r != null ? s.r + k : null);
  }
  D.addEventListener('beforeinput', function (e) {
    var el = e.target; if (!field(el)) return;
    var t = e.data, s = st(el);
    if (s.u && e.inputType === 'insertText' && /^[\d.,]$/.test(t)) { s.t = Date.now(); segue(el, t); } /* teclado do Android: não diz a tecla no keydown */
    if (e.inputType === 'insertText' && t === ',') { e.preventDefault(); if (el.value) { s.c = 2; avisa(el); } return; }
    if (e.inputType === 'insertText' && s.c > 0 && /^\d$/.test(t)) { e.preventDefault(); s.c--; return; }
    if (e.inputType === 'insertText' && /^\d$/.test(t)) note(el, ''); /* valor novo: a nota do anterior sai */
    if (e.inputType !== 'insertFromPaste' && e.inputType !== 'insertFromDrop') s.c = 0;
  }, true);
  function put(el, v) { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); avisa(el); }
  /* o calculadora-inputs.js bloqueia a vírgula e o ponto no keypress, antes do beforeinput: apanha-os no keydown */
  D.addEventListener('keydown', function (e) {
    var el = e.target; if (!field(el) || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key === 'Decimal' ? ',' : e.key, s = st(el);
    if (k === 'Enter') { settle(el); return; }
    s.u = k === 'Unidentified' || k === 'Process'; if (s.u) return;
    s.t = Date.now();
    if (k.length === 1 && /[\d.,]/.test(k)) segue(el, k);
    else if (k !== 'Tab' && k !== 'Shift') s.r = null;
    if (k === ',') { if (el.value) { s.c = 2; avisa(el); } }
    else if (!/^\d$/.test(k)) { s.c = 0; if (k === 'Backspace' || k === 'Delete') note(el, ''); }
  }, true);
  function settle(el) {
    var s = st(el), m = /^(\d+)\.\d{1,2}$/.exec(s.r || ''); s.r = null;
    if (m) put(el, m[1]);
  }
  /* quando a página troca o campo a meio da escrita, o foco sai e volta logo: não conta */
  D.addEventListener('focusout', function (e) { if (field(e.target) && e.target.isConnected) settle(e.target); }, true);
  D.addEventListener('paste', function (e) {
    var el = e.target; if (!field(el)) return;
    var t = (e.clipboardData || window.clipboardData); t = t && t.getData('text'); if (!t) return;
    var w = whole(t); if (w === null) { note(el, ''); return; }
    e.preventDefault(); e.stopPropagation();
    if (w === false) { note(el, 'Indica um valor positivo.'); return; }
    el.setSelectionRange && el.setSelectionRange(0, el.value.length);
    put(el, w);
  }, true);
  D.addEventListener('focusin', function (e) {
    if (!field(e.target)) return;
    var s = st(e.target); if (Date.now() - (s.t || 0) < 800) return;
    s.c = 0; s.r = e.target.value ? null : '';
  });

  /* ---- 2. etiquetas ---- */
  function rotulo(el) {
    for (var b = el.parentElement, i = 0; b && i < 6 && !match(b, 'form,.main-wrapper'); b = b.parentElement, i++) {
      var l = b.querySelector('.form_label,label,.field-label,.group-label,.dp-label'), t = l && l.textContent.trim();
      if (t && !l.contains(el)) return b.querySelectorAll('input:not([type=hidden]),select,textarea').length <= 3 || match(b, '.form_field-wrapper,.field-row') ? l : null;
    }
    return null;
  }
  function labels(root) {
    all('input,select,textarea', root).forEach(function (el) {
      if (/^(hidden|submit|button)$/.test(el.type) || el.closest('.footer,.lfk,.lfv2-footer,.lfn-hp')) return;
      if (el.placeholder === 'Example text') el.removeAttribute('placeholder'); /* texto de origem do Webflow */
      if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.closest('label')) return;
      if (el.id && D.querySelector('label[for="' + el.id.replace(/(["\\])/g, '\\$1') + '"]')) return;
      var l = rotulo(el);
      if (l) { if (!l.id) l.id = 'lfa-l' + (++n); el.setAttribute('aria-labelledby', l.id); }
      else if (el.type === 'file') el.setAttribute('aria-label', 'Escolher ficheiro');
      else if (el.placeholder && !/^[\d.,\s€%]+$/.test(el.placeholder)) el.setAttribute('aria-label', el.placeholder);
      else if (match(el, '.is-disabled') && box(el).textContent.trim() === '%') el.setAttribute('aria-label', 'Taxa usada no cálculo, em percentagem'); /* calculadora do S&P 500 */
      else if (el.type === 'number' || el.inputMode === 'decimal' || field(el)) el.setAttribute('aria-label', 'Valor em euros');
    });
  }

  /* ---- 3. pílulas ---- */
  function pills(root) {
    all(PILL, root).forEach(function (el) {
      if (el.hasAttribute('data-lfa-pill') || /^(BUTTON|A|INPUT|LABEL)$/.test(el.tagName)) return;
      el.setAttribute('data-lfa-pill', '');
      if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
      if (!el.hasAttribute('tabindex')) el.tabIndex = 0;
      function sync() { var on = el.classList.contains('is-active') ? 'true' : 'false'; if (el.getAttribute('role') === 'button' && el.getAttribute('aria-pressed') !== on) el.setAttribute('aria-pressed', on); }
      sync(); new MutationObserver(sync).observe(el, { attributes: true, attributeFilter: ['class'] });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); el.click(); } });
    });
  }
  /* ---- 4. resultado antigo ----
     Regra do kit: ao mudar um dado, o resultado anterior deixa de estar à vista.
     Compara os dados com os do último cálculo, por isso repor o valor traz o resultado de volta.
     Ouve o pointerup e o teclado do botão porque há ferramentas que param o clique antes de ele chegar aqui. */
  var BTN = '#calcular,button[id$="-calcular"]', atual = null;
  function visivel(el) { return !!el && el.getClientRects().length > 0; }
  function mostra(el, d) {
    if (d === undefined) { var g = el.__lfa; if (!g) return; el.__lfa = null; el.style.removeProperty('display'); if (g[0]) el.style.setProperty('display', g[0], g[1]); return; }
    if (!el.__lfa) el.__lfa = [el.style.getPropertyValue('display'), el.style.getPropertyPriority('display')];
    el.style.setProperty('display', d, 'important');
  }
  function partes(b) {
    var f = b && b.closest('form'), p = b && /^(.+)-calcular$/.exec(b.id); if (!f) return null;
    var r = p ? D.getElementById(p[1] + '-resultados') : D.querySelector('.all-results_wrapper');
    return r ? { b: b, f: f, r: r, v: p ? D.getElementById(p[1] + '-placeholder') : D.querySelector('.placeholder-results_wrapper'), modo: '', base: null } : null;
  }
  function dados(f) {
    return all('input,select,textarea', f).map(function (i) { return /^(checkbox|radio)$/.test(i.type) ? (i.checked ? 1 : 0) : String(i.value).replace(/[.\s\u00a0]/g, ''); })
      .concat(all('.w-dropdown-toggle', f).map(function (t) { return t.textContent.trim(); }), all(PILL + ',[class*="-seg-btn"]', f).map(function (x) { return x.classList.contains('is-active') ? 1 : 0; })).join('|');
  }
  function repoe(a) {
    if (!a || !a.fora) return;
    a.fora = false; if (a.obs) a.obs.disconnect();
    mostra(a.r); if (a.aviso) { a.aviso.remove(); a.aviso = null; } else if (a.v) mostra(a.v);
  }
  function tira(a) {
    if (a.fora || !visivel(a.r)) return;
    a.fora = true; mostra(a.r, 'none');
    if (a.v && a.modo) mostra(a.v, a.modo);
    else {
      a.aviso = D.createElement('p'); a.aviso.className = 'lfa-pede'; a.aviso.setAttribute('role', 'status');
      a.aviso.textContent = 'Mudaste os dados. Clica em Calcular para veres o resultado novo.'; a.r.parentNode.insertBefore(a.aviso, a.r);
    }
    /* se a ferramenta calcular sem passar pelo botão, o conteúdo muda e o resultado volta.
       O anúncio não conta: o site muda-o de sítio quando o resultado aparece ou sai */
    a.obs = new MutationObserver(function (ms) {
      if (!ms.some(function (m) { var t = m.target.nodeType === 1 ? m.target : m.target.parentElement; return t && t !== a.r && !t.closest('.is-pub,[class*="-ad_"],.lfk-partner'); })) return;
      repoe(a); a.base = dados(a.f);
    });
    a.obs.observe(a.r, { childList: true, characterData: true, subtree: true });
  }
  function prepara(b) {
    var a = partes(b);
    if (!a) { setTimeout(function () { var x = partes(b); if (x && visivel(x.r)) { x.base = dados(x.f); atual = x; } }, 400); return; } /* há resultados que só nascem com o clique */
    if (atual && atual.r === a.r && atual.fora) return; /* já está fora: volta quando o conteúdo mudar */
    a.modo = visivel(a.v) ? getComputedStyle(a.v).display : (atual && atual.r === a.r ? atual.modo : '');
    atual = a;
    setTimeout(function () { if (atual === a && !a.fora) a.base = dados(a.f); }, 400);
  }
  function confere() { if (!atual || atual.base === null) return; if (dados(atual.f) === atual.base) repoe(atual); else tira(atual); }
  function mudou(e) {
    var f = e.target.closest && e.target.closest('form'); if (!f) return;
    if (!atual || atual.f !== f) {
      /* resultado aberto por uma ligação partilhada: não houve clique, qualquer mudança conta */
      if (!e.isTrusted) return;
      var a = partes(f.querySelector(BTN)); if (!a || !visivel(a.r)) return;
      a.base = ''; atual = a;
    }
    setTimeout(confere, 60);
  }
  ['pointerup', 'keyup', 'click'].forEach(function (t) { W.addEventListener(t, function (e) {
    var el = e.target, b = el.closest && el.closest(BTN);
    if (b) { if (t !== 'keyup' || e.key === 'Enter' || e.key === ' ') prepara(b); }
    else if (t === 'click' && atual && atual.f.contains(el)) setTimeout(confere, 60); /* listas e pílulas */
  }, true); });
  ['input', 'change'].forEach(function (t) { W.addEventListener(t, mudou, true); });

  /* ---- 6. formato dos números ---- */
  var NUM = 'main.tool .result-value,main.tool .status,main.tool .amount-wrap > span,#sankey-svg text,.lfc-amort-kpi-delta-txt,.table-content td';
  function formato(t) {
    return t.replace(/^EUR$/, '€').replace(/(\d)[ \u00a0\u202f]+€/g, '$1€')
      .replace(/(^|[^\d.,])(\d{4,})(?=(?:,\d+)?€)/g, function (m, a, d) { return a + d.replace(/\B(?=(\d{3})+$)/g, '.'); })
      .replace(/(^|[^\d.,])(\d+)\.(\d{1,2})(?=%)/g, '$1$2,$3');
  }
  function numeros(root) {
    all(NUM, root).forEach(function (el) {
      var w = D.createTreeWalker(el, 4), t, f;
      while ((t = w.nextNode())) { f = formato(t.nodeValue); if (f !== t.nodeValue) t.nodeValue = f; }
    });
  }

  function raiz() { return D.querySelector('.main-wrapper') || D.body; }
  function run() {
    var r = raiz(); labels(r); pills(r); numeros(r);
    /* ---- 5. rádios e caixas do kit ---- */
    all('.lfk form :is(.lfk-radio,.lfk-check):not(.is-sm)', r).forEach(function (el) { el.classList.add('is-sm'); });
  }
  function start() {
    run();
    var t = 0; new MutationObserver(function () { numeros(raiz()); clearTimeout(t); t = setTimeout(run, 250); }).observe(raiz(), { childList: true, subtree: true });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
