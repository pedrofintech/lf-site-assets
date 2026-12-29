/*! Literacia Financeira: correções das calculadoras (dez 2026). Não mexe nas fórmulas nem nos formatos.
    Carrega-se por página, como script registado no Webflow ("Correcoes das calculadoras").
    1. Campos inteiros: escrever ou colar "1500,50" dava 150.050. Fica 1.500 e uma nota por baixo diz o valor que ficou.
       Vale para data-format="currency" e "positive-integer-number" (calculadora-inputs.js) e para os campos com
       inputmode="numeric" (lf-kit sem data-lfk-integer, tabelas de IRS, comparador de depósitos).
    2. Campos com cêntimos do calculadora-inputs.js (data-format="decimal-number-with-dot"): "1.500" dava 1,50.
       Um ponto seguido de três dígitos passa a contar como ponto dos milhares, a mesma regra do lf-kit.
       Colar "1500.50" ou "1,500.50" dava 150.050: fica 1.500,50.
    3. Resultado anterior: nas calculadoras sem o lf-kit, mudar um dado depois de calcular mostra o aviso
       "Resultado anterior" e o botão passa a "Calcular novamente", como faz o LFK.calc. Repor os valores ou
       calcular outra vez tira o aviso.
    4. Teclados de telemóvel que não enviam o keypress (Chrome no Android): o calculadora-inputs.js só guarda a
       vírgula no keypress, por isso "3,5" dava 35 e "1500,50" dava 150.050 nos campos com decimais. A vírgula
       passa a ficar. Sem efeito onde o keypress existe (computador, iPhone).
    É um remendo por cima do código de cada ferramenta: cada parte sai daqui quando a origem for corrigida. */
(function () {
  'use strict';
  if (window.__LFCC || window.__LFA) return;
  window.__LFCC = 1;
  var D = document, W = window;
  var INT = '[data-format="currency"],[data-format="positive-integer-number"]';
  var DEC = '[data-format="decimal-number-with-dot"]';
  var PILL = '.lfc-iuc-pill,.lfc-imi-pill,.lfc-mv-pill,.lfc-ref-pill,.lfc-cva-pill,.lfc-ca-pill,.lfc-ep-pill,.lfc-poup-mode-pill,.lfc-poup-pill,[class*="lfc-imt-pill"]';
  function all(s, c) { return Array.prototype.slice.call((c || D).querySelectorAll(s)); }
  function match(el, s) { return el && el.matches && el.matches(s); }

  var css = D.createElement('style');
  css.id = 'lfcc-css';
  css.textContent =
    '.lfcc-nota{display:block;margin-top:.375rem;font-family:var(--font--primary-family,Inter,Arial,sans-serif);font-size:.875rem;line-height:1.25rem;letter-spacing:-.2px;font-weight:400;text-align:left;color:var(--colors--text-tertiary,#4f5969)}' +
    '.lfcc-aviso{display:block;box-sizing:border-box;width:100%;margin:0;padding:.75rem;border:1px solid var(--colors--border-warning,#fef0c7);border-radius:.75rem;background:var(--colors--bg-warning,#fffaeb);font-family:var(--font--primary-family,Inter,Arial,sans-serif);font-size:.875rem;line-height:1.25rem;letter-spacing:-.2px;font-weight:400;text-align:left;color:var(--colors--text-warning-700,#93370d)}';
  (D.head || D.documentElement).appendChild(css);

  /* ---- 1. campos inteiros ---- */
  function field(el) {
    if (!el || el.tagName !== 'INPUT' || el.hasAttribute('data-lfk-integer')) return false; /* esses valida-os o lf-kit */
    return match(el, INT) || el.getAttribute('inputmode') === 'numeric';
  }
  function box(el) { return el.closest('.form_field-wrapper,.lfk-field') || (el.closest('.dp-input-wrap') || el).parentElement; }
  function note(el, text) {
    var b = box(el), p = b.querySelector('.lfcc-nota');
    if (!text) { if (p) p.remove(); return; }
    if (!p) { p = D.createElement('span'); p.className = 'lfcc-nota'; p.setAttribute('role', 'status'); b.appendChild(p); }
    p.textContent = text;
  }
  function dinheiro(el) { return /[€$]/.test(box(el).textContent); }
  function msg(el) { return (dinheiro(el) ? 'Este campo não aceita cêntimos.' : 'Este campo só aceita números inteiros.') + ' Ficou ' + el.value + '.'; }
  /* devolve a parte inteira se o texto tiver casas decimais, false se for negativo, null se não houver nada a corrigir */
  function whole(t) {
    t = String(t).replace(/[\s\u00a0\u202f€$]/g, '');
    if (/^[-\u2212]\d/.test(t)) return false;
    var m = /^(\d{1,3}(?:\.\d{3})+|\d+),\d*$/.exec(t) || /^(\d{1,3}(?:,\d{3})+|\d+)\.\d{1,2}$/.exec(t);
    return m ? m[1].replace(/[.,]/g, '') : null;
  }
  /* O estado fica por id e não no elemento: o comparador de depósitos volta a desenhar o campo enquanto se escreve. */
  var estados = {};
  function st(el) { return el.id ? (estados[el.id] || (estados[el.id] = {})) : (el.__lfcc || (el.__lfcc = {})); }
  function avisa(el) {
    var v = el.value, agora = function () { var x = (el.id && D.getElementById(el.id)) || el; if (x.value === v && x.value) note(x, msg(x)); };
    setTimeout(agora, 0); setTimeout(agora, 500);
  }
  /* o mesmo aviso, mas só depois de a ferramenta formatar o valor */
  function logo(el) { setTimeout(function () { avisa((el.id && D.getElementById(el.id)) || el); }, 0); }
  /* s.r guarda o que foi mesmo escrito, para distinguir 1.500 (milhares) de 345.67 (cêntimos) ao sair do campo */
  function segue(el, k) {
    var s = st(el), i = el.selectionStart, f = el.selectionEnd, tudo = i === 0 && f === el.value.length;
    s.r = tudo ? k : (i === f && f === el.value.length && s.r != null ? s.r + k : null);
  }
  D.addEventListener('beforeinput', function (e) {
    var el = e.target; if (!field(el)) return;
    var t = e.data, s = st(el), tipo = e.inputType;
    s.b = el.value;
    if (tipo === 'insertCompositionText') { s.r = null; return; } /* o teclado está a compor: não dá para travar, resolve-se no input */
    if (s.u && tipo === 'insertText' && /^[\d.,]$/.test(t)) { s.t = Date.now(); segue(el, t); } /* teclado do Android: não diz a tecla no keydown */
    if (tipo === 'insertText' && t === ',') { if (e.cancelable) { e.preventDefault(); if (el.value) { s.c = 2; avisa(el); } } return; }
    if (tipo === 'insertText' && s.c > 0 && /^\d$/.test(t)) { if (e.cancelable) { e.preventDefault(); s.c--; } return; }
    if (tipo === 'insertText' && /^\d$/.test(t)) note(el, ''); /* valor novo: a nota do anterior sai */
    if (tipo !== 'insertFromPaste' && tipo !== 'insertFromDrop') s.c = 0;
  }, true);
  /* O que o beforeinput não conseguiu travar: teclados que compõem os números e valores escritos de uma vez
     (colar pela barra do teclado, ditado). Corre na janela, antes de a ferramenta e o lf-kit formatarem o campo. */
  W.addEventListener('input', function (e) {
    var el = e.target; if (!field(el) || !e.isTrusted) return;
    var s = st(el), v = el.value, t = e.data, b = s.b, i, w;
    s.b = null;
    if (!/^insert(Text|CompositionText|ReplacementText)$/.test(e.inputType || '')) return;
    if (typeof t === 'string' && t.length > 1 && e.inputType !== 'insertCompositionText') {
      note(el, ''); s.c = 0;
      if (t === v && (w = whole(t))) { el.value = w; logo(el); return; }
    }
    i = v.indexOf(',');
    if (i >= 0) {
      el.value = v.slice(0, i);
      if (el.value) { s.c = Math.max(0, 2 - v.slice(i + 1).replace(/\D/g, '').length); logo(el); }
      return;
    }
    if (s.c > 0) {
      if (b != null && v.length > b.length && v.slice(0, b.length) === b && /^\d+$/.test(v.slice(b.length))) { el.value = b; s.c--; return; }
      s.c = 0;
    }
    if (e.inputType === 'insertCompositionText') note(el, '');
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

  /* ---- 2. campos com cêntimos: o ponto dos milhares ----
     O calculadora-inputs.js troca o ponto escrito por uma vírgula, por isso "1.500" ficava "1,50".
     Depois de um ponto escrito no fim do campo, o terceiro dígito seguido mostra que era o ponto dos milhares
     e os três dígitos passam para a parte inteira. Com um ou dois dígitos continua a ser a vírgula. */
  D.addEventListener('keydown', function (e) {
    var el = e.target; if (!match(el, DEC) || e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key === 'Decimal' ? '.' : e.key, s = st(el);
    if (k === 'Shift') return;
    s.ime = k === 'Unidentified' || k === 'Process'; if (s.ime) return; /* teclado de telemóvel: ver a parte 4 */
    var fim = el.selectionStart === el.selectionEnd && el.selectionEnd === el.value.length;
    if (k === '.' && fim && /\d/.test(el.value) && el.value.indexOf(',') < 0) { s.p = 0; return; }
    if (s.p != null && fim && /^\d$/.test(k)) {
      if (s.p < 2) { s.p++; return; }
      e.preventDefault();
      s.p = null;
      el.value = el.value.replace(/\D/g, '') + k;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      return;
    }
    s.p = null;
  }, true);
  D.addEventListener('focusout', function (e) { if (match(e.target, DEC)) st(e.target).p = null; }, true);
  /* Texto com o ponto a fazer de vírgula ("1500.50", "1,500.50"): devolve "1500,50". Com três dígitos depois do
     ponto ("1.500") devolve null, porque aí o ponto é o dos milhares e o calculadora-inputs.js já o trata. */
  function centimos(t) {
    var m = /^[\s€$]*(\d+|\d{1,3}(?:[,\s]\d{3})+)\.(\d{1,2})[\s€$]*$/.exec(String(t));
    return m ? m[1].replace(/\D/g, '') + ',' + m[2] : null;
  }
  D.addEventListener('paste', function (e) {
    var el = e.target; if (!match(el, DEC)) return;
    var t = (e.clipboardData || W.clipboardData); t = t && t.getData('text');
    var c = t && centimos(t); if (!c) return;
    e.preventDefault(); e.stopPropagation();
    st(el).p = null;
    el.value = c; el.dispatchEvent(new Event('input', { bubbles: true }));
  }, true);

  /* ---- 4. vírgula sem keypress ----
     No computador e no iPhone o calculadora-inputs.js põe a vírgula no keypress. O Chrome no Android não envia esse
     evento para o teclado do ecrã: a vírgula chegava ao input no fim do valor ("3,") e o formatador deitava-a fora.
     Aqui fica guardada, como faz o keypress. Nos campos com cêntimos o ponto segue a regra da parte 2. */
  var VIRG = DEC + ',[data-format="decimal-number"]';
  W.addEventListener('input', function (e) {
    var el = e.target; if (!e.isTrusted || !match(el, VIRG)) return;
    var s = st(el), v = el.value, t = e.data, tipo = e.inputType || '', c, m;
    s.q = 0;
    if (!/^insert(Text|CompositionText|ReplacementText)$/.test(tipo)) { if (s.ime) s.p = null; return; }
    if (typeof t === 'string' && t.length > 1 && tipo !== 'insertCompositionText') { /* valor escrito de uma vez */
      s.p = null;
      if (t === v && match(el, DEC) && (c = centimos(t))) el.value = c;
      return;
    }
    if (s.p != null && (s.ime || tipo === 'insertCompositionText')) { /* depois de um ponto: o terceiro dígito mostra que era o dos milhares */
      m = /^[\d.]*\d,(\d*)$/.exec(v);
      if (m && m[1].length > 2) { s.p = null; el.value = v.replace(/\D/g, ''); return; }
      if (m) return;
      s.p = null;
    }
    t = typeof t === 'string' ? t.slice(-1) : ''; /* numa composição o data traz a palavra toda */
    if ((t !== ',' && t !== '.') || v.slice(-1) !== t || !/\d/.test(v)) return;
    if (el.selectionStart !== v.length || el.selectionEnd !== v.length) return;
    s.q = t === '.' && match(el, DEC) && v.indexOf(',') < 0 ? 2 : 1;
  }, true);
  D.addEventListener('input', function (e) {
    var el = e.target, s; if (!e.isTrusted || !match(el, VIRG)) return;
    s = st(el);
    /* só quando o formatador deitou mesmo fora o separador que foi escrito */
    if (s.q && el.value && !/[.,]/.test(el.value.replace(/\.(?=\d)/g, ''))) { el.value += ','; if (s.q === 2) s.p = 0; }
    s.q = 0;
  });

  /* ---- 3. resultado anterior ----
     Compara os dados com os do último cálculo, como o LFK.calc: repor o valor tira o aviso.
     Ouve o pointerup e o teclado do botão porque há ferramentas que param o clique antes de ele chegar aqui. */
  var BTN = '#calcular', AVISO = 'Resultado anterior. Volta a calcular para atualizares os valores.', atual = null, espera = 0, tempo = 0;
  function visivel(el) { return !!el && el.getClientRects().length > 0; }
  function partes(b) {
    var f = b && !b.closest('.lfk') && b.closest('form'); /* as ferramentas do lf-kit têm o aviso do LFK.calc */
    var r = f && D.querySelector('.all-results_wrapper');
    return r ? { b: b, f: f, r: r, base: null, aviso: null } : null;
  }
  function dados(f) {
    /* os campos escondidos ficam de fora: o do Turnstile do formulário muda sozinho */
    return all('input,select,textarea', f).filter(function (i) { return !/^(hidden|submit|button)$/.test(i.type); })
      .map(function (i) { return /^(checkbox|radio)$/.test(i.type) ? (i.checked ? 1 : 0) : String(i.value).replace(/[.\s\u00a0]/g, ''); })
      .concat(all('.w-dropdown-toggle', f).map(function (t) { return t.textContent.trim(); }), all(PILL + ',[class*="-seg-btn"]', f).map(function (x) { return x.classList.contains('is-active') ? 1 : 0; })).join('|');
  }
  function marca(a, on) {
    if (!a) return;
    if (a.aviso && !a.aviso.isConnected) a.aviso = null; /* a ferramenta voltou a desenhar os resultados */
    var mudou = false;
    if (on && !a.aviso) {
      if (!visivel(a.r)) return;
      a.aviso = D.createElement('div'); a.aviso.className = 'lfcc-aviso'; a.aviso.setAttribute('role', 'status');
      a.aviso.textContent = AVISO;
      a.r.insertBefore(a.aviso, a.r.firstChild);
      var cs = getComputedStyle(a.r); /* sem o espaço do flex (reforma, impacto da Euribor) o aviso colava aos resultados */
      if (!/flex|grid/.test(cs.display) || !(parseFloat(cs.rowGap) > 0)) a.aviso.style.marginBottom = '1rem';
      mudou = true;
    } else if (!on && a.aviso) { a.aviso.remove(); a.aviso = null; mudou = true; }
    if (on && !a.novo && a.b.textContent.trim() === 'Calcular') { a.b.textContent = 'Calcular novamente'; a.novo = true; }
    else if (!on && a.novo) { if (a.b.textContent.trim() === 'Calcular novamente') a.b.textContent = 'Calcular'; a.novo = false; }
    if (mudou && W.ScrollTrigger && W.ScrollTrigger.refresh) W.ScrollTrigger.refresh();
  }
  function prepara(b) {
    marca(atual, false);
    clearTimeout(espera);
    /* espera pelo cálculo: há resultados que só nascem com o clique e ferramentas que voltam a desenhar o formulário (tabelas de IRS) */
    espera = setTimeout(function () {
      espera = 0;
      var x = partes(b.isConnected ? b : D.querySelector(BTN));
      atual = x && visivel(x.r) ? x : null;
      if (atual) atual.base = dados(atual.f);
    }, 400);
  }
  /* o que está à vista nos resultados: o texto e quantos blocos aparecem */
  function foto(a) {
    var n = 0, c = a.r.children, i;
    for (i = 0; i < c.length; i++) if (c[i] !== a.aviso && c[i].offsetHeight > 0) n++;
    return { t: a.r.innerText, n: n };
  }
  function confere() {
    tempo = 0;
    if (espera || !atual || atual.base === null) return;
    if (atual.auto) { atual.auto = false; atual.base = dados(atual.f); } /* resultados em dia: estes dados passam a ser a base */
    marca(atual, dados(atual.f) !== atual.base);
  }
  /* o evento mexe no formulário que está a ser seguido? */
  function meu(e) {
    var el = e.target, f = el.closest && el.closest('form');
    if (!f || espera) return false;
    if (atual && atual.f === f) return !atual.r.contains(el);
    if (e.type === 'click' || !e.isTrusted) return false;
    /* resultado aberto por uma ligação partilhada: não houve clique no botão, qualquer mudança conta */
    var a = partes(f.querySelector(BTN)); if (!a || !visivel(a.r) || a.r.contains(el)) return false;
    marca(atual, false);
    a.base = ''; atual = a;
    return true;
  }
  /* Fase de captura, antes de a ferramenta reagir: fotografa os resultados. Várias teclas seguidas contam como uma. */
  function antes(e) {
    if (!meu(e)) return;
    if (atual.r.isConnected) e.__lfcc = foto(atual);
    clearTimeout(tempo); tempo = setTimeout(confere, 60);
  }
  /* Fase de bolha do mesmo evento, depois de a ferramenta reagir. Se o texto à vista mudou e nenhum bloco desapareceu,
     a ferramenta recalculou sozinha (amortização: trocar o objetivo) e os resultados estão em dia. Se escondeu blocos
     (certificados de aforro, poupança, comprar ou arrendar), o gráfico que fica é do cálculo anterior e o aviso aparece. */
  function depois(e) {
    var f0 = e.__lfcc, f1;
    if (!f0 || !atual || !atual.r.isConnected) return;
    f1 = foto(atual);
    if (f1.t !== f0.t && f1.n >= f0.n) atual.auto = true;
  }
  ['pointerup', 'keyup', 'click'].forEach(function (t) { W.addEventListener(t, function (e) {
    var el = e.target, b = el.closest && el.closest(BTN);
    if (b) { if (t !== 'keyup' || e.key === 'Enter' || e.key === ' ') prepara(b); }
    else if (t === 'click') antes(e); /* listas e pílulas */
  }, true); });
  ['input', 'change'].forEach(function (t) { W.addEventListener(t, antes, true); });
  ['click', 'input', 'change'].forEach(function (t) { W.addEventListener(t, depois, false); });
})();
