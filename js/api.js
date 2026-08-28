// api.js
// Único arquivo que conversa com a CoinGecko. Nenhum outro arquivo deve
// fazer fetch() diretamente — assim fica fácil saber onde mexer se a API mudar.

const API = (function () {
  const BASE_URL = "https://api.coingecko.com/api/v3";
  const COIN_ID = "bitcoin";
  const CURRENCY = "usd";
  const CACHE_PREFIX = "cg_cache:";

  // Tempo (em milissegundos) que cada tipo de dado pode ficar "confiável" no cache
  // antes de irmos buscar de novo na API. Dados que mudam pouco (ano) podem
  // ficar guardados por mais tempo do que dados que mudam rápido (preço atual).
  const TTL = {
    price: 60 * 1000, // 1 minuto
    week: 5 * 60 * 1000, // 5 minutos
    default: 15 * 60 * 1000, // 15 minutos (30/90 dias)
    year: 60 * 60 * 1000, // 1 hora
  };

  // Lê algo do cache do navegador, se ainda estiver dentro do prazo de validade.
  function getFromCache(key, ttlMs) {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + key);
      if (!raw) return null;
      const entry = JSON.parse(raw);
      const idade = Date.now() - entry.timestamp;
      if (idade > ttlMs) return null; // expirou, precisa buscar de novo
      return entry.data;
    } catch (erro) {
      // Se o cache estiver corrompido ou o navegador bloquear localStorage,
      // simplesmente ignoramos o cache em vez de quebrar o app.
      return null;
    }
  }

  function saveToCache(key, data) {
    try {
      localStorage.setItem(
        CACHE_PREFIX + key,
        JSON.stringify({ timestamp: Date.now(), data })
      );
    } catch (erro) {
      // Se o localStorage estiver cheio ou indisponível, seguimos sem cache.
    }
  }

  // Busca uma URL, tratando o erro 429 (limite de requisições) de forma amigável.
  async function fetchJson(url) {
    let resposta;
    try {
      resposta = await fetch(url);
    } catch (erro) {
      throw new Error("Não foi possível conectar à internet ou à CoinGecko.");
    }

    if (resposta.status === 429) {
      throw new Error(
        "Muitas requisições em pouco tempo. Aguarde alguns segundos e tente novamente."
      );
    }
    if (!resposta.ok) {
      // Tentamos mostrar a mensagem específica que a CoinGecko manda no corpo
      // da resposta (ex.: "intervalo excede 365 dias"), que é mais útil ao
      // usuário do que só um número de status genérico.
      let mensagem = "A CoinGecko respondeu com um erro (status " + resposta.status + ").";
      try {
        const corpo = await resposta.json();
        const detalhe =
          (corpo.error && corpo.error.status && corpo.error.status.error_message) ||
          (corpo.status && corpo.status.error_message);
        if (detalhe) mensagem = detalhe;
      } catch (erroDeParse) {
        // Corpo não veio em JSON; mantemos a mensagem genérica acima.
      }
      throw new Error(mensagem);
    }
    return resposta.json();
  }

  // Preço atual do Bitcoin + variação nas últimas 24h.
  async function getCurrentPrice() {
    const cacheKey = "price";
    const cache = getFromCache(cacheKey, TTL.price);
    if (cache) return cache;

    const url =
      BASE_URL +
      "/simple/price?ids=" +
      COIN_ID +
      "&vs_currencies=" +
      CURRENCY +
      "&include_24hr_change=true";
    const dados = await fetchJson(url);
    saveToCache(cacheKey, dados);
    return dados;
  }

  // Histórico de preços para um número de dias (7, 30, 90, 365...).
  async function getMarketChart(days) {
    const cacheKey = "market_chart:" + days;
    const ttl = days <= 7 ? TTL.week : days >= 365 ? TTL.year : TTL.default;
    const cache = getFromCache(cacheKey, ttl);
    if (cache) return cache;

    const url =
      BASE_URL +
      "/coins/" +
      COIN_ID +
      "/market_chart?vs_currency=" +
      CURRENCY +
      "&days=" +
      days;
    const dados = await fetchJson(url);
    saveToCache(cacheKey, dados);
    return dados;
  }

  // Histórico de preços entre duas datas específicas (usado pelo seletor customizado).
  // fromUnix e toUnix são timestamps em segundos (padrão Unix).
  async function getMarketChartRange(fromUnix, toUnix) {
    const cacheKey = "market_chart_range:" + fromUnix + ":" + toUnix;
    const cache = getFromCache(cacheKey, TTL.default);
    if (cache) return cache;

    const url =
      BASE_URL +
      "/coins/" +
      COIN_ID +
      "/market_chart/range?vs_currency=" +
      CURRENCY +
      "&from=" +
      fromUnix +
      "&to=" +
      toUnix;
    const dados = await fetchJson(url);
    saveToCache(cacheKey, dados);
    return dados;
  }

  // Só o que os outros arquivos podem usar (o resto fica "escondido" aqui dentro).
  return {
    getCurrentPrice,
    getMarketChart,
    getMarketChartRange,
  };
})();
