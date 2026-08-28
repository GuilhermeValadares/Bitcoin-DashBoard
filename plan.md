# Dashboard de Bitcoin

## Objetivo

Um dashboard web simples, que roda direto no navegador, mostrando o preço do Bitcoin em tempo real e sua variação histórica, usando a API pública e gratuita da [CoinGecko](https://www.coingecko.com/en/api) — sem necessidade de cadastro, chave de API ou custo.

## Funcionalidades

1. **Preço atual do Bitcoin** e variação nas últimas 24h (card no topo da página).
2. **Gráfico de variação semanal** — preço dos últimos 7 dias.
3. **Gráfico de variação anual** — preço do último ano.
4. **Tabela de dados históricos** — valores de referência (hoje, -7d, -30d, -90d, -365d, mínimo e máximo do período) para complementar os gráficos.
5. **Seletor de período interativo** — botões rápidos (7D / 30D / 90D / 1A) e um seletor de datas customizado ("De" / "Até") que atualiza os gráficos e a tabela.

## Stack escolhida (e por quê)

- **HTML + CSS + JavaScript puro**, sem framework (React, Vue, etc.) e sem ferramentas de build (Webpack, Vite, npm).
- **Chart.js**, carregado via CDN, para os gráficos. É a biblioteca de gráficos mais simples de aprender, com ótima documentação para gráficos de série temporal (preço ao longo do tempo).
- **Sem backend**: o navegador chama a API da CoinGecko diretamente. A CoinGecko libera isso (CORS habilitado), então não precisamos de servidor próprio.

Essa combinação foi escolhida porque é a mais fácil de abrir, ler e entender para quem está começando — basta um navegador, sem instalar nada.

## Estrutura de pastas

```
claude/
├── index.html       # a página do dashboard
├── css/
│   └── style.css    # visual: cores, layout, responsividade
├── js/
│   ├── api.js        # busca os dados na CoinGecko (com cache)
│   ├── charts.js      # desenha os gráficos com Chart.js
│   ├── ui.js            # controla a tela: seletor de período, tabela, loading/erro
│   └── app.js             # ponto de partida: liga tudo junto
├── plan.md           # este arquivo
└── CLAUDE.md          # regras do projeto para o Claude Code
```

## Como rodar o projeto

**Opção 1 — mais simples:** dar duplo clique no arquivo `index.html`. Ele abre direto no navegador.

**Opção 2 — servidor local (recomendado se algo não funcionar na Opção 1):**
```
python -m http.server 8000
```
Depois acessar `http://localhost:8000` no navegador. Se não tiver Python instalado, com Node.js dá pra usar `npx serve .` no lugar.

## Fluxo de dados (resumo)

1. A página carrega e busca: preço atual, dados dos últimos 7 dias, dados do último ano.
2. Os gráficos e a tabela histórica são desenhados a partir desses dados.
3. Quando o usuário troca o período (botão ou datas customizadas), o app primeiro olha se já tem esse dado guardado recentemente no navegador (`localStorage`); se sim, reusa; se não, busca de novo na CoinGecko e guarda.
4. Isso evita bater na API repetidamente e evita o limite de requisições (rate limit) da versão gratuita.

## Limitações conhecidas

- Depende de internet e de a API da CoinGecko estar no ar.
- A versão gratuita da API tem um limite de requisições por minuto — por isso existe o cache local.
- O **intervalo de datas customizado** só funciona para os últimos 365 dias — é uma restrição da própria CoinGecko no plano gratuito, não do nosso código. Datas mais antigas mostram um aviso pedindo para usar o gráfico "Último ano" em vez disso.
- O cache fica salvo apenas no navegador de quem está usando (não é compartilhado entre pessoas/dispositivos).
- Não é um sistema de "tempo real" com atualização automática constante — os dados são atualizados quando a página carrega ou quando o período é trocado.

## Roadmap futuro (ideias, não obrigatórias)

- Usar uma **Demo API Key gratuita** da CoinGecko (exige cadastro simples) para aumentar o limite de requisições.
- Adicionar outras criptomoedas além do Bitcoin.
- Modo escuro.
- Exportar os dados históricos em CSV.
- Funcionar offline (PWA).

## Checklist de verificação

- [ ] Abrir `index.html` direto (duplo clique) e também via `python -m http.server` — os dois devem funcionar.
- [ ] Console do navegador sem erros.
- [ ] Aba Network mostra chamadas à `api.coingecko.com` retornando sucesso (200).
- [ ] Gráfico semanal mostra ~7 dias de dados.
- [ ] Gráfico anual mostra ~365 dias de dados, com eixo legível.
- [ ] Tabela histórica bate com os valores dos gráficos.
- [ ] Botões de período (7D/30D/90D/1A) funcionam e atualizam gráfico + tabela.
- [ ] Seletor de datas customizado funciona, e rejeita datas inválidas (futuras, ou "De" depois de "Até") com uma mensagem clara.
- [ ] Recarregar a página duas vezes seguidas não repete as mesmas chamadas de rede (cache funcionando).
- [ ] Layout funciona bem em tela de celular (~375px de largura).
- [ ] Testado em pelo menos dois navegadores diferentes.
