# Detetive de Tendências

Site educativo para o desafio **NASA Space Apps Challenge 2026 – “Seja um Detetive de Tendências do Sistema Terrestre!”**.

Escolha um lugar no mapa e uma variável ambiental. O site busca dados mensais da **API NASA POWER** (1981–2025), calcula a tendência, testa se ela é estatisticamente significativa e explica o resultado em português simples, com incerteza e limitações.

## Funcionalidades

- Investigação em 5 etapas: pergunta, local (ponto ou área), variável, período e escala (anual ou mensal).
- 13 variáveis NASA POWER: temperatura, chuva, umidade, umidade do solo, evapotranspiração, vento, radiação solar e nuvens.
- Estatística: regressão linear com IC, Mann-Kendall, Theil-Sen, Mann-Kendall sazonal e pré-branqueamento (TFPW) quando há autocorrelação.
- Gráficos: série com tendência e faixa de confiança, anomalias e ciclo sazonal.
- Comparação entre duas regiões, CSV, relatório para impressão/PDF e link compartilhável.
- 5 estudos de caso com dados salvos em `dados/casos.json` (plano B se a API estiver fora do ar).
- Assistente por regras (sem IA generativa): traduz perguntas como “Está chovendo menos no Nordeste desde 1990?” em uma consulta.
- Páginas de método, fontes, glossário e a proposta completa do MVP (10 soluções, matriz de priorização, cronograma de 48 h, riscos e pitch).

## Como rodar

Site estático, sem build:

```bash
python3 -m http.server 8080
# abra http://localhost:8080
```

Para publicar no GitHub Pages: Settings → Pages → Branch `main`, pasta `/ (root)`.

## Estrutura

| Caminho | Conteúdo |
|---|---|
| `index.html`, `css/style.css` | Páginas e estilo |
| `js/dados.js` | Variáveis, regiões, casos, glossário e conteúdo da proposta |
| `js/estatistica.js` | Métodos estatísticos (navegador e Node) |
| `js/interpretacao.js` | Texto acessível a partir dos números |
| `js/nasa.js` | Consulta à NASA POWER e plano B |
| `js/assistente.js` | Assistente por regras |
| `js/app.js` | Interface, mapa (Leaflet) e gráficos (Plotly) |
| `scripts/baixar_casos.py` | Atualiza `dados/casos.json` |
| `tests/` | Testes contra `scipy` e `pymannkendall` |

## Testes

```bash
node --test tests/*.test.mjs
```

## Limitações

- NASA POWER combina reanálise (MERRA-2) e produtos de satélite com resolução de ~50 km; não é medição de estação.
- Significância estatística não é importância prática, e associação não é causa.
- Testar muitas regiões/variáveis aumenta a chance de falsos positivos.

Projeto educativo; não é um produto oficial da NASA.
