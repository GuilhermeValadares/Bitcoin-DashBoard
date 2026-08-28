// ui.js
// Cuida da tela: estados de carregando/erro, tabela histórica e o seletor
// de período. Não faz chamadas à API diretamente (isso é papel do api.js).

const UI = (function () {
  const PRIMEIRA_DATA_BITCOIN = new Date("2013-04-28");

  function mostrarCarregando(idElemento) {
    const el = document.getElementById(idElemento);
    el.textContent = "Carregando...";
    el.classList.remove("erro");
    el.classList.add("carregando");
  }

  function mostrarErro(idElemento, mensagem) {
    const el = document.getElementById(idElemento);
    el.textContent = mensagem;
    el.classList.remove("carregando");
    el.classList.add("erro");
  }

  function limparEstado(idElemento) {
    const el = document.getElementById(idElemento);
    el.textContent = "";
    el.classList.remove("erro", "carregando");
  }

  // Preenche o card de preço atual + variação nas últimas 24h.
  function renderizarPrecoAtual(dadosPrice) {
    const bitcoin = dadosPrice.bitcoin;
    const preco = bitcoin.usd;
    const variacao = bitcoin.usd_24h_change;

    document.getElementById("preco-atual").textContent =
      "US$ " + preco.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const elVariacao = document.getElementById("variacao-24h");
    const sinal = variacao >= 0 ? "+" : "";
    elVariacao.textContent = sinal + variacao.toFixed(2) + "% (24h)";
    elVariacao.classList.toggle("positivo", variacao >= 0);
    elVariacao.classList.toggle("negativo", variacao < 0);
  }

  // Monta a tabela de referência (hoje, min, max, primeiro dia do período).
  function renderizarTabelaHistorico(marketChartData) {
    const pontos = marketChartData.prices || [];
    if (pontos.length === 0) return;

    const primeiro = pontos[0];
    const ultimo = pontos[pontos.length - 1];
    let minimo = pontos[0];
    let maximo = pontos[0];
    for (const ponto of pontos) {
      if (ponto[1] < minimo[1]) minimo = ponto;
      if (ponto[1] > maximo[1]) maximo = ponto;
    }

    const linhas = [
      { rotulo: "Início do período", ponto: primeiro },
      { rotulo: "Mais recente", ponto: ultimo },
      { rotulo: "Mínimo no período", ponto: minimo },
      { rotulo: "Máximo no período", ponto: maximo },
    ];

    const corpoTabela = document.getElementById("tabela-historico-corpo");
    corpoTabela.innerHTML = "";
    for (const linha of linhas) {
      const tr = document.createElement("tr");

      const tdRotulo = document.createElement("td");
      tdRotulo.textContent = linha.rotulo;

      const tdData = document.createElement("td");
      tdData.textContent = new Date(linha.ponto[0]).toLocaleDateString("pt-BR");

      const tdPreco = document.createElement("td");
      tdPreco.textContent = "US$ " + linha.ponto[1].toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

      tr.appendChild(tdRotulo);
      tr.appendChild(tdData);
      tr.appendChild(tdPreco);
      corpoTabela.appendChild(tr);
    }
  }

  // Marca visualmente qual botão de atalho (7D/30D/90D/1A) está ativo,
  // e desmarca o "modo intervalo customizado".
  function marcarAtalhoAtivo(dias) {
    document.querySelectorAll(".botao-periodo").forEach((botao) => {
      botao.classList.toggle("active", Number(botao.dataset.dias) === dias);
    });
  }

  // Confere se o intervalo de datas escolhido pelo usuário faz sentido.
  // Retorna uma mensagem de erro (texto) ou null se estiver tudo certo.
  function validarIntervaloCustomizado(dataDe, dataAte) {
    const hoje = new Date();
    if (!dataDe || !dataAte) return "Escolha as duas datas (De e Até).";
    if (dataDe > dataAte) return "A data 'De' precisa ser antes da data 'Até'.";
    if (dataAte > hoje) return "A data 'Até' não pode ser no futuro.";
    if (dataDe < PRIMEIRA_DATA_BITCOIN) {
      return "Não há dados de Bitcoin antes de 28/04/2013.";
    }
    // O plano gratuito da CoinGecko só permite consultar datas customizadas
    // dentro dos últimos 365 dias (restrição da própria API, não nossa).
    const limiteHistorico = new Date(hoje);
    limiteHistorico.setDate(limiteHistorico.getDate() - 365);
    if (dataDe < limiteHistorico) {
      return "A CoinGecko gratuita só permite intervalo customizado dentro dos últimos 365 dias. Para períodos mais antigos, use o gráfico 'Último ano' acima.";
    }
    return null;
  }

  // Liga os cliques dos botões de período às funções que o app.js vai passar.
  function iniciarSeletorPeriodo(callbacks) {
    document.querySelectorAll(".botao-periodo").forEach((botao) => {
      botao.addEventListener("click", () => {
        const dias = Number(botao.dataset.dias);
        marcarAtalhoAtivo(dias);
        limparEstado("erro-periodo-customizado");
        callbacks.onAtalhoSelecionado(dias);
      });
    });

    document.getElementById("botao-aplicar-intervalo").addEventListener("click", () => {
      const inputDe = document.getElementById("input-data-de").value;
      const inputAte = document.getElementById("input-data-ate").value;
      const dataDe = inputDe ? new Date(inputDe) : null;
      const dataAte = inputAte ? new Date(inputAte) : null;

      const erro = validarIntervaloCustomizado(dataDe, dataAte);
      if (erro) {
        mostrarErro("erro-periodo-customizado", erro);
        return;
      }
      limparEstado("erro-periodo-customizado");
      // Nenhum botão de atalho fica marcado quando um intervalo customizado é usado.
      document.querySelectorAll(".botao-periodo").forEach((b) => b.classList.remove("active"));

      const fromUnix = Math.floor(dataDe.getTime() / 1000);
      const toUnix = Math.floor(dataAte.getTime() / 1000);
      callbacks.onIntervaloCustomizado(fromUnix, toUnix);
    });
  }

  return {
    mostrarCarregando,
    mostrarErro,
    limparEstado,
    renderizarPrecoAtual,
    renderizarTabelaHistorico,
    iniciarSeletorPeriodo,
  };
})();
