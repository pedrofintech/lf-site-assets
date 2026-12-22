/* Calculadora de seguro-desemprego (educacaofinanceirabrasil.com.br/calculadora-seguro-desemprego).
   Uso: <div class="lfk" id="ef-sd"></div> com o lf-kit carregado antes.
   Regras: Lei 7.998/1990 (arts. 3 e 4), Lei Complementar 150/2015 (art. 26), Resolucao Codefat 957/2022 e tabela do MTE. ATUALIZAR TABELAS todo mes de janeiro (acrescentar uma linha). */
(function () {
  /* vigencia, limite 1, limite 2, parcela no limite 1, teto, salario minimo */
  var TABELAS = [{ de: "2026-01-11", ate: "2027-01-10", l1: 2222.17, l2: 3703.99, p1: 1777.74, teto: 2518.65, min: 1621 }];
  function r2(v) { return Math.round((v + 1e-9) * 100) / 100; }
  function tabela(isoData) {
    for (var i = TABELAS.length - 1; i >= 0; i--) if (isoData >= TABELAS[i].de) return TABELAS[i];
    return TABELAS[0];
  }
  function valor(media, t) {
    var v = media <= t.l1 ? media * .8 : media <= t.l2 ? (media - t.l1) * .5 + t.p1 : t.teto;
    return r2(Math.min(t.teto, Math.max(t.min, v)));
  }
  var CARENCIA = { 1: 12, 2: 9, 3: 6 };
  function parcelas(pedido, meses, carencia) {
    if (carencia < CARENCIA[pedido] || meses < CARENCIA[pedido]) return 0;
    return meses >= 24 ? 5 : meses >= 12 ? 4 : 3;
  }
  /* empregado domestico: 15 meses nos ultimos 24, 3 parcelas de 1 salario minimo, pedido do 7o ao 90o dia */
  function domestico(meses) { return meses >= 15 ? 3 : 0; }
  if (typeof document === "undefined") { globalThis.EFTeste = { tabela: tabela, valor: valor, parcelas: parcelas, domestico: domestico }; return; } /* testes em node */

  var root = document.getElementById("ef-sd");
  if (!root || !window.LFK) return;
  var hoje = new Date(), pad = function (n) { return ("0" + n).slice(-2); };
  var iso = function (d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); };
  var br = function (d) { return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear(); };
  function mais(s, n) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2] + n); }
  function kv(id, l, t) { return '<div class="lfk-kv' + (t ? ' is-total' : '') + '"><span>' + l + '</span><span id="r-' + id + '">-</span></div>'; }
  function sal(id, l) { return '<div class="lfk-field"><label class="lfk-label" for="' + id + '">' + l + '</label><div class="lfk-input-wrap"><input class="lfk-input lfk-num" id="' + id + '" name="' + id + '" inputmode="decimal" value="3.000"><span class="lfk-unit">R$</span></div></div>'; }
  root.innerHTML = '<div class="lfk-calc"><div class="lfk-calc-form"><div class="lfk-calc-inner"><div class="lfk-calc-title">Simulador de seguro-desemprego</div>' +
    '<form class="lfk-stack" id="fsd" onsubmit="return false">' +
    '<div class="lfk-field"><label class="lfk-label" for="tipo">Tipo de trabalhador</label><select class="lfk-input" id="tipo" name="tipo"><option value="clt">Empregado com carteira (CLT)</option><option value="dom">Empregado doméstico</option></select></div>' +
    '<div class="lfk-field"><label class="lfk-label" for="motivo">Motivo da saída</label><select class="lfk-input" id="motivo" name="motivo"><option value="sjc">Demissão sem justa causa</option><option value="ind">Rescisão indireta</option><option value="acordo">Acordo com a empresa</option><option value="ped">Pedido de demissão</option><option value="jc">Demissão por justa causa</option></select></div>' +
    '<div class="lfk-field"><label class="lfk-label" for="data">Data da demissão</label><input class="lfk-input" type="date" id="data" name="data" value="' + iso(hoje) + '"></div>' +
    '<div class="lfk-field" id="f-dom" hidden><label class="lfk-label" for="mdom">Meses como doméstico nos últimos 24 meses</label><div class="lfk-input-wrap"><input class="lfk-input lfk-num" id="mdom" name="mdom" inputmode="numeric" data-max="24" value="24"><span class="lfk-unit">meses</span></div><p class="lfk-hint">Com carteira assinada, antes da demissão.</p></div>' +
    '<div class="lfk-stack" id="f-clt">' + sal("s1", "Último salário bruto") + '<div class="lfk-grid is-2">' + sal("s2", "Penúltimo salário") + sal("s3", "Antepenúltimo salário") + '</div>' +
    '<p class="lfk-hint">Use meses completos de trabalho. Se você recebeu só 1 ou 2 salários, deixe os outros em 0.</p>' +
    '<div class="lfk-field"><label class="lfk-label" for="pedido">Quantas vezes você já recebeu o seguro?</label><select class="lfk-input" id="pedido" name="pedido"><option value="1">Nenhuma, este é o 1º pedido</option><option value="2">Uma vez, este é o 2º pedido</option><option value="3">Duas vezes ou mais</option></select></div>' +
    '<div class="lfk-field"><label class="lfk-label" for="meses">Meses trabalhados nos últimos 36 meses</label><div class="lfk-input-wrap"><input class="lfk-input lfk-num" id="meses" name="meses" inputmode="numeric" data-max="36" value="24"><span class="lfk-unit">meses</span></div><p class="lfk-hint">Some todos os empregos com carteira. Uma fração de 15 dias ou mais conta como 1 mês.</p></div>' +
    '<div class="lfk-field"><label class="lfk-label" for="car" id="l-car"></label><div class="lfk-input-wrap"><input class="lfk-input lfk-num" id="car" name="car" inputmode="numeric" data-max="18" value="18"><span class="lfk-unit">meses</span></div></div></div>' +
    '<button type="button" class="lfk-btn is-block" id="calcular">Calcular</button></form></div></div>' +
    '<div class="lfk-calc-results"><div class="lfk-empty" id="vazio"><p>Preencha os dados e clique em <b>Calcular</b> para ver o valor e o número de parcelas.</p></div></div>' +
    '<div class="lfk-calc-results" id="ressd" hidden><div class="lfk-alert is-err" id="r-erro" hidden></div><div class="lfk-alert is-warn" id="r-nao" hidden></div><div class="lfk-alert is-warn" id="r-tab" hidden></div>' +
    '<div class="lfk-card" id="r-card"><div class="lfk-card-head"><h2 class="lfk-h-sm">Seu seguro-desemprego</h2></div>' +
    kv("valor", "Valor de cada parcela", 1) + kv("n", "Número de parcelas") + kv("total", "Total a receber") + '<div id="k-media">' + kv("media", "Salário médio usado") + '</div>' + kv("ini", "Pode pedir a partir de") + kv("fim", "Último dia para pedir") + kv("prim", "1ª parcela, se pedir no primeiro dia") +
    '<p class="lfk-summary" id="r-frase"></p></div><p class="lfk-table-note">Tabela do Ministério do Trabalho e Emprego em vigor desde 11 de janeiro de 2026. Se a conta der centavos, a lei manda pagar o real inteiro acima. A decisão final é do ministério, com os dados da sua carteira.</p></div></div>';

  var $ = function (i) { return document.getElementById(i); }, set = function (i, v) { $("r-" + i).textContent = v; };
  var ROT = { 1: ["Meses com salário nos 18 meses antes da demissão", 18], 2: ["Meses com salário nos 12 meses antes da demissão", 12], 3: ["Meses seguidos com salário antes da demissão", 36] };
  function campos() {
    var r = ROT[$("pedido").value], c = $("car");
    $("l-car").textContent = r[0]; c.setAttribute("data-max", r[1]);
    if (LFK.num(c.value) > r[1]) c.value = String(r[1]);
  }
  function tipo() { var d = $("tipo").value === "dom"; $("f-dom").hidden = !d; $("f-clt").hidden = d; }
  $("pedido").addEventListener("change", campos);
  $("tipo").addEventListener("change", tipo);

  function run() {
    var s = ["s1", "s2", "s3"].map(function (i) { return LFK.num($(i).value) || 0; }), v = s.filter(function (x) { return x > 0; });
    var d = $("data").value, m = LFK.num($("meses").value) || 0, c = LFK.num($("car").value) || 0, p = +$("pedido").value, erro = "", nao = "";
    var dom = $("tipo").value === "dom", md = LFK.num($("mdom").value) || 0;
    if (!dom && !s[0]) erro = "Informe o último salário bruto.";
    else if (!d) erro = "Informe a data da demissão.";
    else if (!dom && c > m) erro = "Os meses antes da demissão não podem ser mais do que os meses trabalhados nos últimos 36.";
    var mot = $("motivo").value;
    if (!erro) {
      if (mot === "ped") nao = "Quem pede demissão não tem direito ao seguro-desemprego.";
      else if (mot === "jc") nao = "Na demissão por justa causa não há seguro-desemprego.";
      else if (mot === "acordo") nao = "Na demissão por acordo não há seguro-desemprego. Você saca até 80% do FGTS e recebe metade da multa.";
      else if (dom && mot === "ind") nao = "Para o empregado doméstico, a norma só fala em dispensa sem justa causa. Na rescisão indireta, confirme o direito no Ministério do Trabalho, pelo telefone 158.";
      else if (dom && !domestico(md)) nao = "O empregado doméstico precisa de pelo menos 15 meses de trabalho nos 24 meses antes da demissão.";
      else if (!dom && !parcelas(p, m, c)) nao = "Pelos dados informados você ainda não cumpre a carência do " + p + "º pedido" + (p === 3 ? " ou seguintes" : "") + ": " +
        (p === 1 ? "12 salários nos 18 meses antes da demissão." : p === 2 ? "9 salários nos 12 meses antes da demissão." : "salário em cada um dos 6 meses antes da demissão.");
    }
    $("r-erro").hidden = !erro; $("r-erro").textContent = erro;
    $("r-nao").hidden = !nao; $("r-nao").textContent = nao;
    $("r-card").hidden = !!(erro || nao);
    var t = tabela(d || "9999"), novo = !erro && !nao && d > t.ate;
    $("r-tab").hidden = !novo; $("r-tab").textContent = "O governo ainda não publicou a tabela para essa data. O resultado usa a tabela de 2026 e o valor final pode mudar.";
    if (erro || nao) return;
    var media = dom ? 0 : r2(v.reduce(function (a, b) { return a + b; }, 0) / v.length), x = dom ? t.min : valor(media, t), n = dom ? domestico(md) : parcelas(p, m, c), f = LFK.fmt;
    $("k-media").hidden = dom;
    set("valor", f(x)); set("n", String(n)); set("total", f(x * n)); set("media", f(media));
    set("ini", br(mais(d, 7))); set("fim", br(mais(d, dom ? 90 : 120))); set("prim", br(mais(d, 37)));
    set("frase", dom ? "O empregado doméstico recebe até 3 parcelas de um salário mínimo, seja qual for o salário."
      : x === t.min ? "O cálculo ficaria abaixo do salário mínimo, por isso a parcela é igual ao mínimo de " + f(t.min) + "."
      : x === t.teto ? "Com esse salário médio você recebe o teto do benefício." : media <= t.l1 ? "A parcela é 80% do seu salário médio."
      : "A parcela é " + f(t.p1) + " mais metade do que passa de " + f(t.l1) + ".");
  }
  LFK.calc($("calcular"), { results: "#ressd", empty: "#vazio", run: run });
  campos();
  tipo();
  if (LFK.selects) LFK.selects(root);
})();
