// charts.js
// Responsável só por desenhar gráficos com Chart.js a partir dos dados da API.
// Não sabe nada sobre botões, loading ou erros — isso é papel do ui.js.

const Charts = (function () {
  // Guarda as instâncias dos gráficos já criados, para poder atualizá-las
  // depois com .update() em vez de destruir e recriar o gráfico do zero.
  const instancias = {};

  const COR_LINHA = "#f7931a"; // laranja, cor tradicional do Bitcoin
  const COR_LINHA_FUNDO = "rgba(247, 147, 26, 0.12)";

  // Formata um timestamp (em milissegundos) em um texto curto de data,
  // ajustando o formato conforme o período for curto (com hora) ou longo (só data).
  function formatarRotulo(timestampMs, comHora) {
    const data = new Date(timestampMs);
    const dataFormatada = data.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: comHora ? undefined : "2-digit",
    });
    if (!comHora) return dataFormatada;
    const horaFormatada = data.toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    return dataFormatada + " " + horaFormatada;
  }

  // Transforma a resposta da CoinGecko (array de [timestamp, preco])
  // em duas listas separadas: rótulos (eixo X) e valores (eixo Y).
  function prepararDados(marketChartData, comHora) {
    const pontos = marketChartData.prices || [];
    const rotulos = pontos.map((p) => formatarRotulo(p[0], comHora));
    const valores = pontos.map((p) => p[1]);
    return { rotulos, valores };
  }

  function criarOuAtualizarGrafico(idCanvas, marketChartData, comHora) {
    const { rotulos, valores } = prepararDados(marketChartData, comHora);
    const existente = instancias[idCanvas];

    if (existente) {
      existente.data.labels = rotulos;
      existente.data.datasets[0].data = valores;
      existente.update();
      return existente;
    }

    const ctx = document.getElementById(idCanvas).getContext("2d");
    const grafico = new Chart(ctx, {
      type: "line",
      data: {
        labels: rotulos,
        datasets: [
          {
            label: "Preço (USD)",
            data: valores,
            borderColor: COR_LINHA,
            backgroundColor: COR_LINHA_FUNDO,
            fill: true,
            borderWidth: 2,
            pointRadius: 0, // com muitos pontos, bolinhas só poluem o gráfico
            tension: 0.15,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        // Sem animação: ao trocar de período, o gráfico é redesenhado na hora.
        // Evita um efeito visual estranho de "transição" quando a quantidade
        // de pontos muda bastante entre um período e outro (ex.: 7D -> 1A).
        animation: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: function (item) {
                return "US$ " + item.parsed.y.toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                });
              },
            },
          },
        },
        scales: {
          x: {
            ticks: {
              maxTicksLimit: 8, // evita amontoar dezenas de datas ilegíveis no eixo
              autoSkip: true,
            },
          },
          y: {
            ticks: {
              callback: function (valor) {
                return "US$ " + Number(valor).toLocaleString("pt-BR");
              },
            },
          },
        },
      },
    });

    instancias[idCanvas] = grafico;
    return grafico;
  }

  // Gráfico fixo dos últimos 7 dias (pontos por hora).
  function renderizarSemanal(marketChartData) {
    criarOuAtualizarGrafico("chart-semanal", marketChartData, true);
  }

  // Gráfico fixo do último ano (pontos por dia).
  function renderizarAnual(marketChartData) {
    criarOuAtualizarGrafico("chart-anual", marketChartData, false);
  }

  // Gráfico do explorador de período (a granularidade com/sem hora
  // depende de o período escolhido ser curto ou longo).
  function renderizarPeriodo(marketChartData, diasNoPeriodo) {
    const comHora = diasNoPeriodo <= 7;
    criarOuAtualizarGrafico("chart-periodo", marketChartData, comHora);
  }

  return {
    renderizarSemanal,
    renderizarAnual,
    renderizarPeriodo,
  };
})();
