// app.js
// Ponto de entrada do dashboard. Orquestra api.js, charts.js e ui.js,
// mas não implementa a lógica de nenhum deles.

document.addEventListener("DOMContentLoaded", () => {
  carregarPrecoAtual();
  carregarGraficoFixo(7, "chart-semanal", Charts.renderizarSemanal, "erro-semanal");
  carregarGraficoFixo(365, "chart-anual", Charts.renderizarAnual, "erro-anual");

  // O explorador de período começa mostrando os últimos 7 dias por padrão.
  carregarExplorador(7);

  UI.iniciarSeletorPeriodo({
    onAtalhoSelecionado: (dias) => carregarExplorador(dias),
    onIntervaloCustomizado: (fromUnix, toUnix) => carregarExploradorPorIntervalo(fromUnix, toUnix),
  });
});

async function carregarPrecoAtual() {
  try {
    const dados = await API.getCurrentPrice();
    UI.renderizarPrecoAtual(dados);
  } catch (erro) {
    document.getElementById("preco-atual").textContent = "Indisponível";
    document.getElementById("variacao-24h").textContent = erro.message;
  }
}

// Usado pelos dois gráficos fixos (semanal e anual), que sempre mostram
// o mesmo período e não reagem ao seletor.
async function carregarGraficoFixo(dias, idCanvas, funcaoRenderizar, idErro) {
  UI.mostrarCarregando(idErro);
  try {
    const dados = await API.getMarketChart(dias);
    UI.limparEstado(idErro);
    funcaoRenderizar(dados);
  } catch (erro) {
    UI.mostrarErro(idErro, erro.message);
  }
}

// Usado pelo explorador de período quando o usuário clica em um atalho (7D/30D/90D/1A).
async function carregarExplorador(dias) {
  UI.mostrarCarregando("erro-periodo");
  try {
    const dados = await API.getMarketChart(dias);
    UI.limparEstado("erro-periodo");
    Charts.renderizarPeriodo(dados, dias);
    UI.renderizarTabelaHistorico(dados);
  } catch (erro) {
    UI.mostrarErro("erro-periodo", erro.message);
  }
}

// Usado pelo explorador de período quando o usuário aplica um intervalo de datas customizado.
async function carregarExploradorPorIntervalo(fromUnix, toUnix) {
  UI.mostrarCarregando("erro-periodo");
  try {
    const dados = await API.getMarketChartRange(fromUnix, toUnix);
    UI.limparEstado("erro-periodo");
    const diasNoPeriodo = Math.ceil((toUnix - fromUnix) / (60 * 60 * 24));
    Charts.renderizarPeriodo(dados, diasNoPeriodo);
    UI.renderizarTabelaHistorico(dados);
  } catch (erro) {
    UI.mostrarErro("erro-periodo", erro.message);
  }
}
