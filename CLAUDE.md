# CLAUDE.md — Dashboard de Bitcoin

Este arquivo orienta o Claude Code sobre como trabalhar neste projeto. Veja também [plan.md](plan.md) para o contexto completo.

## Sobre o projeto

Dashboard estático (sem backend) que mostra preço e histórico do Bitcoin, usando a API pública e gratuita da CoinGecko. Público-alvo do código: também deve ser legível por uma pessoa não-técnica que quer entender o que está acontecendo.

## Stack fixada — não trocar sem pedido explícito do usuário

- HTML + CSS + JavaScript puro (vanilla).
- Chart.js via CDN para os gráficos.
- Zero build tools (sem npm, Webpack, Vite), zero framework (sem React/Vue), zero backend.

Se em algum momento parecer necessário adicionar um framework, bundler ou backend, **pergunte ao usuário antes** — isso muda a complexidade do projeto e vai contra o objetivo de simplicidade.

## Regra técnica importante

**Não usar `<script type="module">`, `import` ou `export`** entre os arquivos JS locais (`api.js`, `charts.js`, `ui.js`, `app.js`). Módulos ES quebram quando a página é aberta direto do disco (`file://`) no Chrome, e um dos objetivos do projeto é poder abrir o `index.html` com duplo clique, sem servidor.

Em vez disso, usar `<script>` normais, carregados nesta ordem no final do `<body>`:
```html
<script src="js/api.js"></script>
<script src="js/charts.js"></script>
<script src="js/ui.js"></script>
<script src="js/app.js"></script>
```

## Convenções de código

- **Comentários em português**, explicando o *porquê* de decisões não óbvias (não o *o quê* — o código já mostra isso).
- Priorizar clareza sobre "código esperto"/otimização prematura — quem vai ler pode não ser programador.
- Nomes de variáveis e funções descritivos, evitar abreviações obscuras.

## Regras de acesso à API

- Toda chamada à CoinGecko fica **exclusivamente em `js/api.js`** — nunca fazer `fetch` direto em `ui.js`, `charts.js` ou `app.js`.
- Antes de qualquer chamada de rede, checar o cache em `localStorage`; só buscar de novo se o cache estiver expirado ou ausente.
- Tratar erro HTTP 429 (limite de requisições excedido) com uma mensagem amigável na tela, sem quebrar o resto do dashboard.
- Sem chaves de API pagas. Se uma Demo API Key gratuita da CoinGecko for adicionada no futuro, ela deve ficar isolada em uma constante clara e documentada — nunca escondida no meio da lógica.

## Ao adicionar novas funcionalidades

- Manter o `plan.md` atualizado (seção de funcionalidades e o checklist de verificação).
- Seguir o padrão de responsabilidade única dos arquivos JS: dados em `api.js`, gráficos em `charts.js`, interface/DOM em `ui.js`, orquestração em `app.js`.

## Como rodar e testar localmente

Abrir `index.html` direto (duplo clique) já funciona, porque o projeto não usa módulos ES.

Se preferir um servidor local:
```
python -m http.server 8000
```
(requer Python instalado — neste ambiente de desenvolvimento não estava disponível). Alternativa usando Node.js (já usado neste projeto para checar sintaxe):
```
npx serve .
```
Depois acessar o endereço que o comando mostrar (`http://localhost:3000` por padrão).

Teste manual mínimo após qualquer mudança: recarregar a página, checar console sem erros, checar aba Network para confirmar que as chamadas à API retornam 200, e testar os botões de período.
