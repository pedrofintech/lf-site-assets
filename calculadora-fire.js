// INP (7 set 2026): o clique em Calcular pinta primeiro os resultados (valor
// FIRE, idade, ano, texto) e so depois do paint seguinte cria ou atualiza o
// grafico. Os calculos sao os da versao 56a2874 (com o limite de 100 anos do
// QA 11b7020), sem alteracoes - mudou apenas a ordem em que o DOM e
// atualizado. Animacao do grafico desligada como nas outras calculadoras.
//
// Inflacao (dez 2026): campo opcional #Inflacao. O Valor FIRE passa a ser a
// despesa anual a dividir pela rentabilidade real depois de imposto e a
// acumulacao usa a rentabilidade real, tudo em euros de hoje. Texto do tempo
// ate a reforma corrigido para 0 anos e 1 ano.

// Corre fn depois do proximo paint. Um clique novo antes de fn correr cancela
// o anterior, para nunca desenhar resultados desatualizados.
var lfFireRenderToken = 0;
function lfFireAfterPaint(fn) {
  var token = ++lfFireRenderToken;
  requestAnimationFrame(function () {
    setTimeout(function () {
      if (token !== lfFireRenderToken) return;
      fn();
    }, 0);
  });
}

$(document).ready(function () {
  $("#calcular").on("click", function (e) {
    e.preventDefault();

    // Mostrar secção de resultados
    $(".all-results_wrapper").css("display", "flex");

    const parseFormattedNumber = (value) => {
      if (!value) return 0;
      return parseFloat(value.replace(/\./g, "").replace(",", "."));
    };

    const formatCurrency = (value) => {
      return value
        .toFixed(2) // Fix to 2 decimal places
        .replace(".", ",") // Replace the decimal dot with a comma
        .replace(/\B(?=(\d{3})+(?!\d))/g, "."); // Add dots as thousand separators
    };

    const idadeAtual = parseInt($("#Investimento-Inicial").val());
    const investimentoInicial = parseFormattedNumber(
      $("#Investimento-Mensal").val()
    );
    const investimentoMensal = parseFormattedNumber($("#Anos").val());
    const taxaNominalAnual =
      parseFloat($("#Anos-2").val().replace(",", ".")) / 100;
    const taxaImposto = parseFloat($("#Taxa").val().replace(",", ".")) / 100; // Taxa de imposto

    // Inflacao (campo #Inflacao). Sem o campo na pagina, ou com 0, os
    // resultados sao exatamente os da versao anterior. Com inflacao, todos os
    // valores passam a estar em euros de hoje (poder de compra atual).
    const campoInflacao = $("#Inflacao");
    const taxaInflacao = campoInflacao.length
      ? (parseFloat(String(campoInflacao.val()).replace(",", ".")) || 0) / 100
      : 0;
    // Rentabilidade real (acima da inflacao), usada na fase de acumulacao.
    const taxaRentabilidadeAnual =
      taxaInflacao > 0
        ? (1 + taxaNominalAnual) / (1 + taxaInflacao) - 1
        : taxaNominalAnual;
    // Rentabilidade real depois de imposto: o imposto incide sobre o ganho
    // nominal e so depois se desconta a inflacao.
    const taxaLiquidaReal =
      taxaInflacao > 0
        ? (1 + taxaNominalAnual * (1 - taxaImposto)) / (1 + taxaInflacao) - 1
        : taxaNominalAnual * (1 - taxaImposto);
    const taxaMensal = taxaRentabilidadeAnual / 12;

    if (taxaInflacao > 0 && !(taxaLiquidaReal > 0)) {
      alert("Com estes valores, a rentabilidade depois de imposto não supera a inflação. Aumenta a rentabilidade esperada ou reduz a inflação.");
      return;
    }

    // Calcular valor FIRE
    const valorMensalDesejado = parseFormattedNumber($("#Taxa-2").val());
    const valorFire = (valorMensalDesejado * 12) / taxaLiquidaReal;

    let idade = idadeAtual;
    let montanteInicial = investimentoInicial;
    let montanteTotal = investimentoInicial;
    let totalJurosAcumulados = 0;

    const historico = [];
    const years = [];
    const interestData = [];
    const adjustedTotalData = [];
    const realTotalData = [];

    var anosSimulados = 0;
    while (montanteTotal < valorFire) {
      anosSimulados++;
      if (anosSimulados > 100) {
        alert("Com estes valores não chegas ao objetivo em 100 anos. Aumenta o reforço mensal ou a rentabilidade esperada.");
        return;
      }
      // Calcular juros do capital inicial
      const jurosCapitalInicial = montanteInicial * taxaRentabilidadeAnual;

      // Calcular juros dos reforços corretamente (excluindo reforços)
      let jurosReforcos = 0;
      for (let i = 0; i < 12; i++) {
        const reforcoMensal = investimentoMensal; // Valor fixo do reforço mensal
        jurosReforcos +=
          reforcoMensal * Math.pow(1 + taxaMensal, 11 - i) - reforcoMensal;
      }

      // Calcular montante total
      const reforcosAno = investimentoMensal * 12;
      const jurosAno = jurosCapitalInicial + jurosReforcos;
      montanteTotal = montanteInicial + jurosAno + reforcosAno;

      // Atualizar total de juros acumulados
      totalJurosAcumulados += jurosAno;

      // Calcular valor líquido mensal
      const valorLiquidoMensal = (montanteTotal * taxaLiquidaReal) / 12;

      // Guardar histórico
      historico.push({
        ano: historico.length + 1,
        idade: idade,
        jurosCapitalInicial: formatCurrency(jurosCapitalInicial),
        jurosReforcos: formatCurrency(jurosReforcos),
        reforcosAno: formatCurrency(reforcosAno),
        totalJuros: formatCurrency(totalJurosAcumulados),
        montanteTotal: formatCurrency(montanteTotal),
        valorLiquidoMensal: formatCurrency(valorLiquidoMensal),
      });

      // Dados para o gráfico
      years.push(historico.length);
      interestData.push(totalJurosAcumulados);
      adjustedTotalData.push(montanteTotal - totalJurosAcumulados);
      realTotalData.push(montanteTotal);

      // Atualizar montante inicial
      montanteInicial = montanteTotal;
      idade++;
    }

    // ---------------------------------------------------------------------
    // Fase 1 (frame do clique): valores no HTML.
    // ---------------------------------------------------------------------
    const retirementAge = idade;
    const retirementYear =
      new Date().getFullYear() + (retirementAge - idadeAtual);
    const yearsToRetirement = retirementAge - idadeAtual;

    $("[fire-value]").text(formatCurrency(valorFire) + "€");
    $("[retirement-age]").text(`${retirementAge} anos`);
    $("[retirement-year]").text(`${retirementYear}`);
    $("[retirement-time-left]").text(
      yearsToRetirement === 0
        ? `Já tens o património necessário para a tua reforma antecipada, aos ${retirementAge} anos.`
        : `Estás a ${yearsToRetirement} ${
            yearsToRetirement === 1 ? "ano" : "anos"
          } da tua reforma antecipada, aos ${retirementAge} anos.`
    );

    // ---------------------------------------------------------------------
    // Fase 2 (depois do paint seguinte): criar ou atualizar o grafico. E aqui
    // que esta o trabalho pesado (Chart.js), por isso sai do frame que o INP
    // mede.
    // ---------------------------------------------------------------------
    lfFireAfterPaint(function () {
      const ctx = document.getElementById("resultsChart").getContext("2d");

      if (window.chartInstance) {
        window.chartInstance.data.labels = years;
        window.chartInstance.data.datasets[0].data = interestData;
        window.chartInstance.data.datasets[1].data = adjustedTotalData;
        window.chartInstance.update();
      } else {
        window.chartInstance = new Chart(ctx, {
          type: "bar",
          data: {
            labels: years,
            datasets: [
              {
                label: "Juros Acumulados",
                data: interestData,
                backgroundColor: "#2970FF",
                stack: "Stack 0",
              },
              {
                label: "Total de Investimentos",
                data: adjustedTotalData,
                backgroundColor: "#FD8D2B",
                stack: "Stack 0",
              },
            ],
          },
          options: {
            // Sem animacao, como nas outras calculadoras (INP).
            animation: false,
            responsive: true,
            maintainAspectRatio: false,
            // Telemoveis a 3x desenhavam 2,25x mais pixels sem ganho visivel.
            devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2),
            // Nao redesenhar o grafico dentro do frame de um resize (teclado,
            // rotacao, troca de aba).
            resizeDelay: 200,
            layout: { padding: { top: window.innerWidth < 768 ? 20 : 10 } },
            plugins: {
              legend: {
                position: "bottom",
                labels: {
                  usePointStyle: true,
                  pointStyle: "circle",
                  padding: 20,
                  color: "#3A4454",
                  font: {
                    family: "Inter",
                    size: 12,
                    weight: "500",
                    letterSpacing: "-0.0125em",
                  },
                  generateLabels: function (chart) {
                    return chart.data.datasets.map((dataset, index) => {
                      const meta = chart.getDatasetMeta(index);
                      return {
                        text: dataset.label,
                        fillStyle: dataset.backgroundColor,
                        strokeStyle: dataset.backgroundColor,
                        lineWidth: 0,
                        hidden: meta.hidden,
                        datasetIndex: index,
                        fontColor: meta.hidden
                          ? "rgba(58, 68, 84, 0.5)"
                          : "#3A4454",
                        textDecoration: "none",
                        opacity: meta.hidden ? 0.5 : 1,
                      };
                    });
                  },
                },
                onClick: function (e, legendItem, legend) {
                  const datasetIndex = legendItem.datasetIndex;
                  const meta = legend.chart.getDatasetMeta(datasetIndex);
                  meta.hidden = meta.hidden === null ? true : !meta.hidden;
                  legend.chart.update();
                },
                onHover: (event) => {
                  event.chart.canvas.style.cursor = "pointer";
                },
                onLeave: (event) => {
                  event.chart.canvas.style.cursor = "default";
                },
              },
              tooltip: {
                displayColors: true,
                position: "nearest",
                backgroundColor: "#121721",
                cornerRadius: 8,
                padding: 12,
                titleFont: {
                  family: "Inter",
                  size: 11,
                  weight: "500",
                  color: "#CED5DF",
                },
                bodyFont: {
                  family: "Inter",
                  size: 11,
                  weight: "500",
                  color: "#E6E6E6",
                },
                callbacks: {
                  title: (t) =>
                    t[0].dataIndex + 1 === 1
                      ? "1 ano"
                      : `${t[0].dataIndex + 1} anos`,
                  label: (c) => formatCurrency(c.raw),
                  labelColor: function (context) {
                    return {
                      backgroundColor: context.dataset.backgroundColor,
                      borderColor: context.dataset.backgroundColor,
                      borderWidth: 0,
                      borderRadius: 50,
                    };
                  },
                },
                usePointStyle: true,
                bodySpacing: 5,
                boxPadding: 3,
              },
              title: {
                display: true,
                text: "Capital total",
                align: "start",
                color: "#3A4454",
                font: {
                  family: "Inter",
                  size: 13,
                  weight: "500",
                  letterSpacing: "-0.0125em",
                },
                padding: { top: 0, bottom: 25 },
              },
            },
            scales: {
              x: {
                stacked: true,
                title: {
                  display: true,
                  text: "Anos",
                  align: "end",
                  color: "#3A4454",
                  font: {
                    family: "Inter",
                    size: 13, // Matched size from first chart
                    weight: "500",
                    letterSpacing: "-0.0125em",
                  },
                  padding: { top: 10 },
                },
                ticks: {
                  color: "#4F5969",
                  font: {
                    family: "Inter",
                    size: 10, // Matched size from first chart
                    weight: "500",
                    letterSpacing: "-0.0125em",
                  },
                },
                grid: { drawOnChartArea: false },
              },
              y: {
                stacked: true,
                title: {
                  display: false, // Removed the vertical title (Montante €) just like "Capital total" in first chart
                },
                ticks: {
                  color: "#4F5969",
                  font: {
                    family: "Inter",
                    size: 10, // Matched size from first chart
                    weight: "500",
                    letterSpacing: "-0.0125em",
                  },
                  callback: (v) =>
                    v >= 1_000_000
                      ? `${(v / 1_000_000).toFixed(1).replace(".0", "")}M`
                      : v >= 1_000
                      ? `${(v / 1_000).toFixed(1).replace(".0", "")}m`
                      : v,
                },
              },
            },
          },
        });
      }
    });
  });
});
