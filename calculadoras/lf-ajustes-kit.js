/*! Literacia Financeira: ajustes das calculadoras ao UI Kit (dez 2026).
    Três correções de comportamento, sem mexer nas fórmulas nem no desenho:
    1. Campos inteiros: escrever ou colar "1500,50" deixa de dar 150.050. Fica 1.500, com uma nota.
    2. Etiquetas: liga cada campo ao texto que já tem por cima, para leitores de ecrã.
    3. Pílulas em div/span: passam a funcionar com Tab, Enter e Espaço, com aria-pressed. */
(function () {
  'use strict';
  if (window.__LFA) return;
  window.__LFA = 1;
  var D = document;
  var INT = '[data-format="currency"],[data-format="positive-integer-number"]';
  var PILL = '.lfc-iuc-pill,.lfc-imi-pill,.lfc-mv-pill,.lfc-ref-pill,.lfc-cva-pill,.lfc-ca-pill,.lfc-ep-pill,.lfc-poup-mode-pill,.lfc-poup-pill,[class*="lfc-imt-pill"]';
  var n = 0;
  function all(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function match(el, s) { return el && el.matches && el.matches(s); }

  /* ---- 1. campos inteiros ---- */
  function field(el) { return match(el, INT) || (match(el, '.lfk-num') && el.inputMode === 'numeric'); }
  function box(el) { return el.closest('.form_field-wrapper,.lfk-field') || el.parentElement; }
  function note(el, text) {
    var b = box(el), p = b.querySelector('.lfa-nota');
    if (!text) { if (p) p.remove(); return; }
    if (!p) { p = D.createElement('span'); p.className = 'lfa-nota'; p.setAttribute('role', 'status'); b.appendChild(p); }
    p.textContent = text;
  }
  function euros(el) {
    if (el.getAttribute('data-format') === 'currency') return true;
    var u = box(el).querySelector('.lfk-unit');
    return !!u && u.textContent.indexOf('€') > -1;
  }
  function msg(el) { return euros(el) ? 'Este campo só aceita euros inteiros: ficou ' + el.value + '€.' : 'Este campo só aceita números inteiros: ficou ' + el.value + '.'; }
  /* devolve a parte inteira se o texto tiver casas decimais, false se for negativo, null se não houver nada a corrigir */
  function whole(t) {
    t = String(t).replace(/[\s\u00a0\u202f€]/g, '');
    if (/^[-\u2212]\d/.test(t)) return false;
    var m = /^(\d{1,3}(?:\.\d{3})+|\d+),\d*$/.exec(t) || /^(\d{1,3}(?:,\d{3})+|\d+)\.\d{1,2}$/.exec(t);
    return m ? m[1].replace(/[.,]/g, '') : null;
  }
  D.addEventListener('beforeinput', function (e) {
    var el = e.target; if (!field(el)) return;
    var t = e.data;
    if (e.inputType === 'insertText' && t === ',') { e.preventDefault(); if (el.value) { el.__cents = 2; note(el, msg(el)); } return; }
    if (e.inputType === 'insertText' && el.__cents > 0 && /^\d$/.test(t)) { e.preventDefault(); el.__cents--; return; }
    if (e.inputType !== 'insertFromPaste' && e.inputType !== 'insertFromDrop') el.__cents = 0;
  }, true);
  function put(el, v) { el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); note(el, msg(el)); }
  /* o calculadora-inputs.js bloqueia a vírgula no keypress, antes do beforeinput: apanha-a no keydown.
     __raw guarda o que foi mesmo escrito, para distinguir 1.500 (milhares) de 345.67 (cêntimos) ao sair do campo. */
  D.addEventListener('keydown', function (e) {
    var el = e.target; if (!field(el) || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key === 'Decimal' ? ',' : e.key;
    if (k === 'Enter') { settle(el); return; }
    if (k.length === 1 && /[\d.,]/.test(k)) {
      var s = el.selectionStart, f = el.selectionEnd, tudo = s === 0 && f === el.value.length;
      el.__raw = tudo ? k : (s === f && f === el.value.length && el.__raw != null ? el.__raw + k : null);
    } else if (k !== 'Tab' && k !== 'Shift') el.__raw = null;
    if (k === ',') { if (el.value) { el.__cents = 2; setTimeout(function () { note(el, msg(el)); }, 0); } }
    else if (!/^\d$/.test(k)) { el.__cents = 0; if (k === 'Backspace' || k === 'Delete') note(el, ''); }
  }, true);
  function settle(el) {
    var m = /^(\d+)\.\d{1,2}$/.exec(el.__raw || ''); el.__raw = null;
    if (m) put(el, m[1]);
  }
  D.addEventListener('focusout', function (e) { if (field(e.target)) settle(e.target); }, true);
  D.addEventListener('paste', function (e) {
    var el = e.target; if (!field(el)) return;
    var t = (e.clipboardData || window.clipboardData); t = t && t.getData('text'); if (!t) return;
    var w = whole(t); if (w === null) { note(el, ''); return; }
    e.preventDefault(); e.stopPropagation();
    if (w === false) { note(el, 'Indica um valor positivo.'); return; }
    el.setSelectionRange && el.setSelectionRange(0, el.value.length);
    put(el, w);
  }, true);
  D.addEventListener('focusin', function (e) { if (field(e.target)) { e.target.__cents = 0; e.target.__raw = e.target.value ? null : ''; } });

  /* ---- 2. etiquetas ---- */
  function labels(root) {
    all('input,select,textarea', root).forEach(function (el) {
      if (/^(hidden|submit|button)$/.test(el.type) || el.closest('.footer,.lfk,.lfv2-footer')) return;
      if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.closest('label')) return;
      if (el.id && D.querySelector('label[for="' + el.id.replace(/(["\\])/g, '\\$1') + '"]')) return;
      var w = el.closest('.form_field-wrapper,.field-row,.line-item'), l = w && w.querySelector('.form_label,label,.field-label');
      if (l && w.querySelectorAll('input:not([type=hidden]),select,textarea').length <= 2) {
        if (!l.id) l.id = 'lfa-l' + (++n);
        el.setAttribute('aria-labelledby', l.id);
      } else if (el.placeholder) el.setAttribute('aria-label', el.placeholder);
      else if (el.type === 'number' || el.inputMode === 'decimal') el.setAttribute('aria-label', 'Valor em euros');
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
  function run() { var r = D.querySelector('.main-wrapper') || D.body; labels(r); pills(r); }
  function start() {
    run();
    var t = 0; new MutationObserver(function () { clearTimeout(t); t = setTimeout(run, 250); }).observe(D.querySelector('.main-wrapper') || D.body, { childList: true, subtree: true });
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
