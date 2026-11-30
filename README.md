# Detetive de Tendências

**Site:** https://monica1602.github.io/Detetive-de-Tendencias/

Site educativo e interativo, em português, para o desafio **NASA Space Apps Challenge 2026 – “Seja um Detetive de Tendências do Sistema Terrestre!”**.

Você escolhe um lugar no mapa e uma variável ambiental (temperatura, chuva, umidade do solo...). O site busca os dados mensais da **API NASA POWER** (1981–2025), calcula a tendência, testa se ela é estatisticamente significativa e explica o resultado em linguagem simples, mostrando incerteza e limitações. Não precisa de login nem de instalação.

![Página inicial](docs/img/inicio.png)

## Sumário

- [O desafio e a solução escolhida](#o-desafio-e-a-solução-escolhida)
- [Como usar o site](#como-usar-o-site)
- [Páginas do site](#páginas-do-site)
- [Dados: variáveis e regiões](#dados-variáveis-e-regiões)
- [Método estatístico](#método-estatístico)
- [Como ler um resultado](#como-ler-um-resultado)
- [Estudos de caso](#estudos-de-caso)
- [Assistente do Detetive](#assistente-do-detetive)
- [Limitações](#limitações)
- [Arquitetura](#arquitetura)
- [Rodar localmente](#rodar-localmente)
- [Testes](#testes)
- [Atualizar os dados salvos](#atualizar-os-dados-salvos)
- [Publicação](#publicação)
- [Próximos passos](#próximos-passos)
- [Fontes e créditos](#fontes-e-créditos)

## O desafio e a solução escolhida

O desafio pede uma ferramenta que ajude a responder, com dados científicos da NASA, **o que está mudando no Sistema Terrestre, onde, quanto, desde quando e com que certeza**.

O prompt do projeto avaliou dez ideias (Earth Trend Detective, Climate Change Explorer, Amazon Rainforest Monitor, Ocean Trend Analyzer, Urban Climate Detective, Water Cycle Investigator, Earth AI Scientist, Planetary Change Atlas, Environmental Trend Classroom e Earth System Connections). A recomendação foi combinar:

- **Earth Trend Detective**: escolher região e variável e receber tendência com teste estatístico;
- **Earth AI Scientist**: um assistente que transforma perguntas em análises e explica o resultado.

Todo resultado do site responde às perguntas do desafio:

| Pergunta | Onde aparece |
|---|---|
| O que está mudando? | Variável escolhida e unidade |
| Onde? | Ponto ou área no mapa, com coordenadas |
| Há quanto tempo? | Período analisado e número de anos |
| Em que direção? | Aumento, diminuição ou sem evidência |
| Com que intensidade? | Taxa por década com intervalo de confiança |
| É estatisticamente significativo? | Valor-p do Mann-Kendall e nível α |
| Quais são as limitações? | Qualidade dos dados, autocorrelação, resolução |

## Como usar o site

A página **Investigar** segue sete etapas:

1. **Pergunta** (opcional): escreva o que quer descobrir, por exemplo “A temperatura na Amazônia central está aumentando?”.
2. **Localização**: clique no mapa, busque um lugar pelo nome ou escolha uma região pronta.
   - **Ponto**: a célula de grade da NASA POWER (cerca de 50 km) que contém o local.
   - **Área**: um quadrado de 2° a 10° de lado (cerca de 220 a 1.100 km); o site calcula a média ponderada pela latitude.
   - Marque **Comparar com uma segunda região** para analisar duas regiões lado a lado.
3. **Variável**: escolha entre as 13 variáveis da NASA POWER; o site mostra definição, unidade, fonte e por que ela importa.
4. **Período e escala**:
   - anos inicial e final (mínimo de 10 anos);
   - **escala anual** (médias anuais) ou **mensal** (anomalias mensais e teste sazonal);
   - nível de significância α (0,10, 0,05 ou 0,01).
5. **Análise**: painel com direção, taxa por década, valor-p, intervalo de confiança e todos os testes.
6. **Interpretação**: texto acessível explicando o que o resultado quer dizer e o que ele não quer dizer.
7. **Descobertas**: relatório para impressão/PDF, download em CSV, link compartilhável e sugestões de próximas perguntas.

![Resultado de uma investigação](docs/img/resultado.png)

## Páginas do site

| Página | Conteúdo |
|---|---|
| **Início** | Explicação do desafio, fluxo em cinco passos e as perguntas que todo resultado responde |
| **Investigar** | Mapa, formulário, gráficos, painel estatístico, interpretação, comparação e exportação |
| **Casos** | Cinco estudos de caso prontos, com dados salvos |
| **Assistente** | Perguntas em português convertidas em investigações |
| **Método** | Passo a passo da análise, testes usados, fontes NASA e cuidados científicos |
| **Proposta** | Proposta completa do MVP: 10 soluções, matriz de priorização com pesos ajustáveis, arquitetura, cronograma de 48 h, equipe, riscos e pitch |
| **Glossário** | Termos como tendência, anomalia, valor-p, autocorrelação, reanálise e Theil-Sen |

## Dados: variáveis e regiões

Os dados vêm da API mensal da **NASA POWER** (`https://power.larc.nasa.gov/api/temporal/monthly/`), que reúne a reanálise MERRA-2 e produtos de satélite (CERES/SYN1deg, GEWEX/SRB) numa grade de cerca de 0,5°.

| Código | Variável | Unidade | Desde |
|---|---|---|---|
| `T2M` | Temperatura do ar a 2 m | °C | 1981 |
| `T2M_MAX` | Temperatura máxima a 2 m (maior valor diário do mês) | °C | 1981 |
| `T2M_MIN` | Temperatura mínima a 2 m (menor valor diário do mês) | °C | 1981 |
| `PRECTOTCORR` | Precipitação corrigida | mm/dia | 1981 |
| `RH2M` | Umidade relativa a 2 m | % | 1981 |
| `QV2M` | Umidade específica a 2 m | g/kg | 1981 |
| `TS` | Temperatura da superfície (terra ou mar) | °C | 1981 |
| `GWETROOT` | Umidade do solo na zona das raízes | 0 a 1 | 1981 |
| `GWETTOP` | Umidade do solo superficial | 0 a 1 | 1981 |
| `EVPTRNS` | Evapotranspiração (fluxo de energia) | MJ/m²/dia | 1981 |
| `WS2M` | Velocidade do vento a 2 m | m/s | 1981 |
| `ALLSKY_SFC_SW_DWN` | Radiação solar na superfície | MJ/m²/dia | 1984 |
| `CLOUD_AMT` | Cobertura de nuvens | % | 1984 |

Regiões prontas (é possível escolher qualquer outro lugar do planeta no mapa):

| Região | Tipo |
|---|---|
| Amazônia central (Manaus) | Área de 4° × 4° |
| Sertão nordestino | Área |
| Cerrado (MATOPIBA) | Área |
| Pantanal | Área |
| Pampa gaúcho | Área |
| São Paulo, Rio de Janeiro, Brasília, Recife | Ponto |
| Oceano Atlântico Sul (ao largo de SP e RJ) | Ponto |

Valores `-999` da API são tratados como ausentes. Na escala anual, só entram anos com os 12 meses completos.

## Método estatístico

Todos os cálculos rodam no navegador, em [`js/estatistica.js`](js/estatistica.js), sem bibliotecas externas, e foram validados contra `scipy` e `pymannkendall`.

| Etapa | Método | Para quê |
|---|---|---|
| Teste principal | **Mann-Kendall** (com correção de empates) | Decide se há tendência monotônica; não supõe distribuição normal e é robusto a valores extremos |
| Magnitude | **Theil-Sen** (mediana das inclinações) | Taxa de mudança robusta |
| Segunda opinião | **Regressão linear** (mínimos quadrados), IC 95%, R² | Taxa, intervalo de confiança e comparação com o Theil-Sen |
| Autocorrelação | r₁ dos resíduos; se \|r₁\| > 1,96/√n, usa **Mann-Kendall com pré-branqueamento (TFPW, Yue & Wang 2002)** e regressão com tamanho amostral efetivo | Evita falsos positivos quando um ano depende do anterior |
| Escala mensal | Anomalias em relação a 1991–2020 + **Mann-Kendall sazonal** (Hirsch et al., 1982) | Usa os 12 meses sem confundir ciclo sazonal com tendência |
| Variabilidade | Mudança total ÷ desvio padrão dos anos | Separa “significativo” de “grande na prática” |

Regras de decisão:

- A tendência só é declarada se o valor-p do Mann-Kendall (ou do TFPW, quando há autocorrelação) for menor que α **e** a inclinação estimada tiver o mesmo sinal. Se os dois discordarem, o site avisa e não afirma tendência.
- Séries com menos de 10 anos não são analisadas.
- Se o período analisado não cobre pelo menos 10 anos da referência 1991–2020, as anomalias usam a média do próprio período, com aviso.
- O site avisa quando regressão e Mann-Kendall discordam, quando há muitos dados ausentes e quando a comparação de várias regiões aumenta a chance de falsos positivos.

## Como ler um resultado

Exemplo real (Amazônia central, temperatura do ar, 1981–2025, escala anual):

> **Tendência de aumento estatisticamente significativa.** Taxa estimada: **+0,31 °C por década** (intervalo de confiança de 95%: +0,18 a +0,47). Valor-p < 0,0001 (menor que α = 0,05).

- **Direção**: aumento, diminuição ou “sem evidência estatística suficiente”. “Sem evidência” não prova que nada mudou: a mudança pode ser pequena diante da variabilidade natural ou o período pode ser curto.
- **Taxa por década**: quanto a variável muda, em média, a cada 10 anos.
- **Intervalo de confiança**: faixa de valores plausíveis para a taxa.
- **Valor-p**: probabilidade de ver uma tendência tão forte se, na verdade, não houvesse tendência. Não mede o tamanho da mudança.
- **Mudança total vs. variabilidade**: indica se a mudança é pequena ou grande comparada às diferenças naturais entre um ano e outro.
- **Causa**: o site mostra o que mudou e quanto, **não por que mudou**. Associação estatística não é causa.

## Estudos de caso

Calculados com os dados salvos em `dados/casos.json` (1981–2025, escala anual, α = 0,05):

| Caso | Variável | Taxa por década (IC 95%) | Valor-p | Conclusão |
|---|---|---|---|---|
| Temperatura na Amazônia central | `T2M` | +0,31 °C (+0,18 a +0,47) | < 0,0001 | Aumento |
| Chuva no Sertão nordestino | `PRECTOTCORR` | −0,04 mm/dia (−0,18 a +0,11) | 0,62 | Sem evidência suficiente |
| Temperatura em São Paulo | `T2M` | +0,39 °C (+0,26 a +0,50) | < 0,0001 | Aumento |
| Água no solo do Cerrado (MATOPIBA) | `GWETROOT` | −0,013 (−0,018 a −0,009) | < 0,0001 | Diminuição |
| Superfície do Atlântico Sul | `TS` | +0,21 °C (+0,14 a +0,27) | < 0,0001 | Aumento |

Cada caso traz a pergunta, por que ela importa, o que observar no gráfico e possíveis fatores relacionados (sem afirmar causa).

## Assistente do Detetive

O assistente funciona **por regras, sem IA generativa**. Ele só traduz a pergunta em uma consulta; todos os números vêm do módulo estatístico e dos dados da NASA. Se não entender, pede ajuda em vez de adivinhar.

![Assistente](docs/img/assistente.png)

Ele reconhece:

- **variáveis**: temperatura, calor, máxima, mínima, chuva, seca, umidade, umidade do solo, oceano, vento, radiação solar, nuvens...;
- **lugares**: as regiões prontas (Nordeste, Amazônia, Cerrado, Rio...) ou qualquer nome de cidade, buscado no OpenStreetMap;
- **períodos**: “desde 1990”, “a partir de 2000”, “até 2010”, “antes de 2000”, “entre 1990 e 2020”, “últimos 20 anos”;
- **conceitos**: “O que é valor-p?”, “O que é autocorrelação?”, “O que é Mann-Kendall?”.

Exemplos de perguntas:

- “Está chovendo menos no Nordeste desde 1990?”
- “Curitiba está ficando mais quente?”
- “O oceano Atlântico está aquecendo?”
- “Brasília está esquentando entre 1990 e 2020?”

## Limitações

- **Não é medição de estação.** NASA POWER combina reanálise (modelo + observações) e satélite; cada célula representa uma média de cerca de 50 km × 50 km. Cidades, morros e litoral podem ter valores locais bem diferentes.
- **Reanálise pode mudar com o tempo** quando entram novos satélites; parte da tendência pode refletir mudanças no sistema de observação.
- **Tendência não é previsão.** O site descreve o passado; não diz que a mudança vai continuar.
- **Significância não é importância.** Uma tendência pequena pode ser significativa com muitos anos de dados.
- **Comparações múltiplas.** Testar muitas regiões ou variáveis aumenta a chance de achar uma “tendência” por acaso.
- **Associação não é causa.** Duas variáveis mudarem juntas não prova que uma causa a outra.
- **Dependência da API.** Investigações novas precisam da NASA POWER no ar; os cinco estudos de caso funcionam mesmo sem ela, com os dados salvos.

## Arquitetura

Site estático, sem servidor próprio e sem etapa de build. Tudo roda no navegador.

```text
Navegador
 ├─ index.html + css/style.css        páginas e estilo
 ├─ js/dados.js                       variáveis, regiões, casos, glossário e conteúdo da proposta
 ├─ js/nasa.js        ──► API NASA POWER (mensal, point/regional)
 │                     └► dados/casos.json (plano B)
 ├─ js/estatistica.js                 Mann-Kendall, Theil-Sen, regressão, TFPW, sazonal
 ├─ js/interpretacao.js               texto acessível a partir dos números
 ├─ js/assistente.js                  perguntas → consultas (regras)
 └─ js/app.js         ──► Leaflet (mapa) + Plotly (gráficos) + Nominatim/OpenStreetMap (busca de lugares)
```

| Caminho | Conteúdo |
|---|---|
| `index.html` | Todas as páginas (navegação por `#hash`) |
| `css/style.css` | Estilo responsivo, impressão e acessibilidade |
| `img/` | Ilustrações e ícones dos casos (SVG) |
| `js/dados.js` | Conteúdo e configurações |
| `js/estatistica.js` | Métodos estatísticos (navegador e Node) |
| `js/interpretacao.js` | Interpretação em português |
| `js/nasa.js` | Consulta à NASA POWER, média espacial e plano B |
| `js/assistente.js` | Assistente por regras |
| `js/app.js` | Interface, mapa, gráficos, CSV, link compartilhável |
| `dados/casos.json` | Séries mensais dos cinco casos, com URL de origem e data de obtenção |
| `scripts/baixar_casos.py` | Baixa e atualiza `dados/casos.json` |
| `tests/` | Testes do módulo estatístico e valores de referência |

Bibliotecas externas, carregadas por CDN: [Leaflet 1.9.4](https://leafletjs.com/) e [Plotly.js 2.35 (basic)](https://plotly.com/javascript/).

## Rodar localmente

Precisa só de um servidor estático (abrir o `index.html` direto pelo arquivo bloqueia o carregamento de `dados/casos.json`).

```bash
git clone https://github.com/monica1602/Detetive-de-Tendencias.git
cd Detetive-de-Tendencias
python3 -m http.server 8080
```

Abra http://localhost:8080 no navegador.

## Testes

Os testes comparam o módulo estatístico com valores de referência gerados por `scipy` e `pymannkendall` (distribuições normal e t, regressão, Mann-Kendall, Theil-Sen, TFPW, Mann-Kendall sazonal, empates, médias anuais, anomalias e dados ausentes). Precisam de Node.js 18 ou mais novo:

```bash
node --test tests/*.test.mjs
```

## Atualizar os dados salvos

Para baixar de novo as séries dos estudos de caso direto da NASA POWER (precisa de Python 3 e internet):

```bash
python3 scripts/baixar_casos.py
```

O script regrava `dados/casos.json` com a data de obtenção, a URL de cada consulta e as fontes. Para mudar o último ano, altere `INICIO, FIM` no script e `DT.ANO_MAX` em `js/dados.js`.

## Publicação

O site é publicado pelo **GitHub Pages** a partir da branch `main`, pasta raiz (o arquivo `.nojekyll` evita o processamento do Jekyll). Cada merge na `main` atualiza o site em poucos minutos.

## Próximos passos

- Incluir outras fontes NASA: GPM IMERG (chuva por satélite), MODIS (vegetação e temperatura de superfície) e GLDAS (água no solo).
- Mapas de tendência por célula de grade (Planetary Change Atlas).
- Correlação entre variáveis com aviso de causalidade (Earth System Connections).
- Roteiros de aula para professores (Environmental Trend Classroom).

## Fontes e créditos

- [NASA POWER](https://power.larc.nasa.gov/) – NASA Langley Research Center
- [MERRA-2](https://gmao.gsfc.nasa.gov/reanalysis/MERRA-2/) – NASA GMAO
- [NASA Earthdata](https://www.earthdata.nasa.gov/)
- Mapa: © colaboradores do [OpenStreetMap](https://www.openstreetmap.org/copyright)
- Mann, H. B. (1945); Kendall, M. G. (1975); Sen, P. K. (1968); Theil, H. (1950); Hirsch, R. M., Slack, J. R. & Smith, R. A. (1982); Yue, S. & Wang, C. (2002).

Projeto educativo para o NASA Space Apps Challenge 2026. Não é um produto oficial da NASA.
