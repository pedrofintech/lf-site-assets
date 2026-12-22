/* Calculadora de FGTS (educacaofinanceirabrasil.com.br/calculadora-fgts).
   Uso: <div class="lfk" id="ef-fgts"></div> com o lf-kit carregado antes.
   Regras: Lei 8.036/1990 (arts. 13, 15, 18, 20, 20-A, 20-D e Anexo) e art. 484-A da CLT.
   Rendimento: o de 2025, ultimo ano fechado. ATUALIZAR em agosto, depois do Conselho Curador. */
(function () {
  var R = { ano: 2025, basico: 1.03 * 1.0197 - 1, lucro: 0.01868341 };
  var FAIXAS = [[500, .5, 0], [1000, .4, 50], [5000, .3, 150], [10000, .2, 650], [15000, .15, 1150], [20000, .1, 1900], [Infinity, .05, 2900]];

  function dt(s) { var p = String(s || "").split("-"); return p.length === 3 ? new Date(+p[0], +p[1] - 1, +p[2]) : null; }
  function r2(v) { return Math.round((v + 1e-9) * 100) / 100; }
  function saque(saldo) {
    if (saldo <= 0) return 0;
    for (var i = 0; i < FAIXAS.length; i++) if (saldo <= FAIXAS[i][0]) return Math.min(saldo, r2(saldo * FAIXAS[i][1] + FAIXAS[i][2]));
  }

  /* o: {salario, ini, fim, sit: emp|sjc|acordo|ped|jc, aprendiz, rende, aniv, real} */
  function calcular(o) {
    var aliq = o.aprendiz ? .02 : .08, base = 0, lucro = 0, dep = 0, rend = 0, linhas = [], fimAno = 0;
    var mensal = o.rende ? Math.pow(1 + R.basico, 1 / 12) - 1 : 0;
    var y = o.ini.getFullYear(), m = o.ini.getMonth(), fy = o.fim.getFullYear(), fm = o.fim.getMonth();
    var avos = 0, dAno = 0, rAno = 0;
    while (y < fy || (y === fy && m <= fm)) {
      var ult = new Date(y, m + 1, 0).getDate();
      var d1 = (y === o.ini.getFullYear() && m === o.ini.getMonth()) ? o.ini.getDate() : 1;
      var d2 = (y === fy && m === fm) ? o.fim.getDate() : ult;
      var dias = d2 - d1 + 1, frac = dias >= ult ? 1 : Math.min(dias, 30) / 30;
      if (dias >= 15) avos++;
      /* rendimento do mes sobre o saldo anterior */
      var jb = base * mensal, jl = lucro * mensal;
      base += jb; lucro += jl; rAno += jb + jl;
      /* em agosto entra o lucro sobre o saldo de 31 de dezembro do ano anterior */
      if (o.rende && m === 7 && fimAno > 0) { var l = fimAno * R.lucro; lucro += l; rAno += l; }
      var d = o.salario * frac * aliq;
      /* 13o: em dezembro ou na saida (nao ha 13o proporcional na justa causa) */
      var ultimo = y === fy && m === fm;
      if (m === 11 && !(ultimo && o.sit === "jc")) { if (!ultimo || d2 === ult || o.sit !== "emp") d += o.salario * avos / 12 * aliq; }
      else if (ultimo && o.sit !== "emp" && o.sit !== "jc") d += o.salario * avos / 12 * aliq;
      /* 1/3 das ferias: um por cada ano completo de contrato */
      if (m === o.ini.getMonth() && y > o.ini.getFullYear() && !(ultimo && d2 < o.ini.getDate())) d += o.salario / 3 * aliq;
      base += d; dep += d; dAno += d;
      if (m === 11 || ultimo) {
        linhas.push([y, dAno, rAno, base + lucro]);
        rend += rAno; dAno = 0; rAno = 0; avos = 0; fimAno = m === 11 ? base + lucro : fimAno;
      }
      m++; if (m > 11) { m = 0; y++; }
    }
    var est = r2(base + lucro), saldo = o.real > 0 ? o.real : est, bMulta = o.real > 0 ? o.real : base;
    var pct = o.sit === "sjc" ? .4 : o.sit === "acordo" ? .2 : 0, multa = r2(bMulta * pct), libera = 0;
    if (!o.aniv) libera = o.sit === "sjc" ? saldo : o.sit === "acordo" ? r2(saldo * .8) : 0;
    return { deposito: r2(o.salario * aliq), depositos: r2(dep), rendimento: r2(rend), estimado: est, saldo: saldo, baseMulta: r2(bMulta), multa: multa,
      libera: libera, total: r2(libera + multa), aniversario: saque(saldo), linhas: linhas };
  }
  if (typeof document === "undefined") { globalThis.EFTeste = { calcular: calcular, saque: saque, R: R }; return; } /* testes em node */

  var root = document.getElementById("ef-fgts");
  if (!root || !window.LFK) return;
  var hoje = new Date(), iso = function (d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); };
  function ajuda(t) { return ' <span class="lfk-help-wrap"><span class="lfk-help" tabindex="0" aria-label="Ajuda"></span><span class="lfk-help-box">' + t + '</span></span>'; }
  function kv(id, l, t) { return '<div class="lfk-kv' + (t ? ' is-total' : '') + '" id="k-' + id + '"><span id="l-' + id + '">' + l + '</span><span id="r-' + id + '">-</span></div>'; }
  root.innerHTML = '<div class="lfk-calc"><div class="lfk-calc-form"><div class="lfk-calc-inner">' +
    '<div class="lfk-calc-title">Simulador de FGTS</div><form class="lfk-stack" id="ffg" onsubmit="return false">' +
    '<div class="lfk-field"><label class="lfk-label" for="salario">Salário bruto' + ajuda("O salário da carteira, antes dos descontos. Some adicionais fixos e a média das horas extras.") + '</label>' +
    '<div class="lfk-input-wrap"><input class="lfk-input lfk-num" id="salario" name="salario" inputmode="decimal" value="3.000"><span class="lfk-unit">R$</span></div></div>' +
    '<div class="lfk-field"><label class="lfk-label" for="sit">Sua situação</label><select class="lfk-input" id="sit" name="sit">' +
    '<option value="sjc">Demissão sem justa causa</option><option value="acordo">Acordo com a empresa</option><option value="ped">Pedido de demissão</option><option value="jc">Demissão por justa causa</option><option value="emp">Continuo trabalhando</option></select></div>' +
    '<div class="lfk-grid is-2"><div class="lfk-field"><label class="lfk-label" for="ini">Data de admissão</label><input class="lfk-input" type="date" id="ini" name="ini" value="' + iso(new Date(hoje.getFullYear() - 3, hoje.getMonth(), 1)) + '"></div>' +
    '<div class="lfk-field" id="f-fim"><label class="lfk-label" for="fim">Último dia de trabalho</label><input class="lfk-input" type="date" id="fim" name="fim" value="' + iso(hoje) + '"></div></div>' +
    '<button type="button" class="lfk-btn is-secondary is-sm" id="afinar" aria-expanded="false" aria-controls="extra">Afinar a simulação</button>' +
    '<div class="lfk-stack" id="extra" hidden>' +
    '<div class="lfk-field"><label class="lfk-label" for="aniv">Modalidade de saque</label><select class="lfk-input" id="aniv" name="aniv"><option value="0">Saque-rescisão (regra padrão)</option><option value="1">Saque-aniversário</option></select></div>' +
    '<div class="lfk-field"><label class="lfk-label" for="real">Saldo que aparece no app FGTS</label><div class="lfk-input-wrap"><input class="lfk-input lfk-num" id="real" name="real" inputmode="decimal" value="0"><span class="lfk-unit">R$</span></div>' +
    '<p class="lfk-hint">Opcional. Com 0, a calculadora estima o saldo. Com valor, ele substitui a estimativa.</p></div>' +
    '<div class="lfk-field"><label class="lfk-label" for="tipo">Tipo de contrato</label><select class="lfk-input" id="tipo" name="tipo"><option value="clt">CLT (depósito de 8%)</option><option value="apr">Jovem aprendiz (depósito de 2%)</option></select></div>' +
    '<div class="lfk-field"><label class="lfk-label" for="rende">Rendimento</label><select class="lfk-input" id="rende" name="rende"><option value="1">6,90% ao ano (o de 2025)</option><option value="0">Só os depósitos, sem rendimento</option></select></div>' +
    '</div><button type="button" class="lfk-btn is-block" id="calcular">Calcular</button></form></div></div>' +
    '<div class="lfk-calc-results"><div class="lfk-empty" id="vazio"><p>Preencha os dados e clique em <b>Calcular</b> para ver o saldo do seu FGTS.</p></div></div>' +
    '<div class="lfk-calc-results" id="resfg" hidden><div class="lfk-alert is-err" id="r-erro" hidden></div><div id="r-ok" class="lfk-stack">' +
    '<div class="lfk-card"><div class="lfk-card-head"><h2 class="lfk-h-sm">Seu FGTS</h2></div>' +
    kv("total", "Quanto você pode sacar", 1) + kv("saldo", "Saldo do FGTS") + kv("libera", "Parte do saldo liberada") + kv("multa", "Multa paga pela empresa") + kv("preso", "Saldo que continua na conta") +
    '<p class="lfk-summary" id="r-frase"></p></div>' +
    '<div class="lfk-card" id="c-evo"><div class="lfk-chart-head"><h3 class="lfk-h-sm">Como chegamos ao saldo</h3><div class="lfk-menu" data-table="#t-evo" data-file="fgts" data-text-table="Baixar tabela" data-text-menu="Opções"></div></div>' +
    kv("dep", "Depósito mensal") + kv("deps", "Total depositado") + kv("rend", "Rendimento estimado") + '<div id="t-evo"></div></div></div>' +
    '<p class="lfk-table-note">Estimativa com o salário atual em todos os meses, o 13º e 1/3 de férias por ano completo. Não inclui o depósito sobre o aviso prévio indenizado.</p></div></div>';

  var $ = function (i) { return document.getElementById(i); }, set = function (i, v) { $("r-" + i).textContent = v; };
  function campos() { $("f-fim").hidden = $("sit").value === "emp"; }
  $("sit").addEventListener("change", campos);
  $("afinar").addEventListener("click", function () { var x = $("extra"); x.hidden = !x.hidden; this.setAttribute("aria-expanded", String(!x.hidden)); });

  function run() {
    var sit = $("sit").value, sal = LFK.num($("salario").value), ini = dt($("ini").value), fim = sit === "emp" ? hoje : dt($("fim").value), erro = "";
    if (!sal) erro = "Informe o salário bruto.";
    else if (!ini || !fim) erro = "Informe as datas do contrato.";
    else if (fim < ini) erro = "O último dia de trabalho tem de ser depois da admissão.";
    else if (ini.getFullYear() < 1967) erro = "O FGTS começou em 1967. Confira a data de admissão.";
    $("r-erro").hidden = !erro; $("r-erro").textContent = erro; $("r-ok").hidden = !!erro;
    if (erro) return;
    var aniv = $("aniv").value === "1", real = LFK.num($("real").value) || 0, rende = $("rende").value === "1";
    var x = calcular({ salario: sal, ini: ini, fim: fim, sit: sit, aprendiz: $("tipo").value === "apr", rende: rende, aniv: aniv, real: real });
    var f = LFK.fmt, emp = sit === "emp", topo = emp ? (aniv ? x.aniversario : 0) : x.total, preso = Math.max(0, x.saldo - (emp ? topo : x.libera));
    $("l-total").textContent = emp ? (aniv ? "Saque-aniversário deste ano" : "Saldo estimado do FGTS") : "Quanto você pode sacar";
    set("total", f(emp && !aniv ? x.saldo : topo));
    $("k-saldo").hidden = emp && !aniv; $("l-saldo").textContent = real ? "Saldo informado" : "Saldo estimado do FGTS"; set("saldo", f(x.saldo));
    $("k-libera").hidden = emp; set("libera", f(x.libera));
    $("k-multa").hidden = emp || !x.multa; $("l-multa").textContent = "Multa paga pela empresa (" + (sit === "acordo" ? 20 : 40) + "%)"; set("multa", f(x.multa));
    $("k-preso").hidden = emp && !aniv; set("preso", f(preso));
    set("dep", f(x.deposito)); set("deps", f(x.depositos)); set("rend", f(x.rendimento));
    var t;
    if (emp) t = aniv ? "No saque-aniversário você retira " + f(x.aniversario) + " por ano com esse saldo. Se for demitido sem justa causa, recebe só a multa e o restante continua na conta."
      : "Todo mês a empresa deposita " + f(x.deposito) + ". Se você fosse demitido hoje sem justa causa, a multa de 40% seria de cerca de " + f(x.baseMulta * .4) + ".";
    else if (sit === "sjc") t = aniv ? "Com o saque-aniversário você recebe só a multa de 40%. Os " + f(x.saldo) + " do saldo ficam na conta e saem nos saques anuais." : "Na demissão sem justa causa você saca todo o saldo e a multa de 40%.";
    else if (sit === "acordo") t = aniv ? "No acordo a multa é de 20%. Com o saque-aniversário o saldo não é liberado." : "No acordo a multa é de 20% e você saca até 80% do saldo. Os outros 20% ficam na conta.";
    else t = (sit === "ped" ? "Quem pede demissão" : "Quem é demitido por justa causa") + " não recebe a multa e não saca o saldo na saída. O dinheiro continua na conta e segue rendendo.";
    set("frase", t);
    LFK.table($("t-evo"), { head: ["Ano", "Depósitos", "Rendimento", "Saldo"], num: [false, true, true, true], rows: x.linhas.map(function (l) { return [String(l[0]), f(l[1]), f(l[2]), f(l[3])]; }) });
  }
  LFK.calc($("calcular"), { results: "#resfg", empty: "#vazio", run: run });
  if (LFK.selects) LFK.selects(root);
  campos();
})();
