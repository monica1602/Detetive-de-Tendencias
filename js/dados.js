/* Detetive de Tendências — conteúdo do site: variáveis, regiões, casos,
   fontes de dados, glossário e a proposta para o desafio. */
(function (raiz) {
  var DT = raiz.DT = raiz.DT || {};

  /* Variáveis da API NASA POWER (mensal). Unidades conforme a API. */
  DT.VARIAVEIS = {
    T2M: { nome: 'Temperatura do ar (2 m)', unidade: '°C', grupo: 'Atmosfera', inicio: 1981,
      definicao: 'Temperatura média do ar a 2 metros do solo.',
      importancia: 'É o indicador mais direto de aquecimento ou resfriamento sentido pelas pessoas, plantas e animais.',
      origem: 'Reanálise MERRA-2 (GMAO/NASA), via NASA POWER.' },
    T2M_MAX: { nome: 'Temperatura máxima (2 m)', unidade: '°C', grupo: 'Atmosfera', inicio: 1981,
      definicao: 'Maior temperatura diária registrada no mês a 2 m (máxima absoluta do mês).',
      importancia: 'Ajuda a investigar calor extremo durante o dia.', origem: 'Reanálise MERRA-2, via NASA POWER.' },
    T2M_MIN: { nome: 'Temperatura mínima (2 m)', unidade: '°C', grupo: 'Atmosfera', inicio: 1981,
      definicao: 'Menor temperatura diária registrada no mês a 2 m (mínima absoluta do mês).',
      importancia: 'Noites mais quentes afetam saúde, agricultura e consumo de energia.', origem: 'Reanálise MERRA-2, via NASA POWER.' },
    PRECTOTCORR: { nome: 'Precipitação (chuva)', unidade: 'mm/dia', grupo: 'Recursos hídricos', inicio: 1981,
      definicao: 'Precipitação média diária no mês, já corrigida pela NASA POWER com observações.',
      importancia: 'Mostra mudanças no regime de chuvas, ligadas a secas, enchentes e abastecimento de água. Multiplique por 365 para ter uma ideia em mm/ano.',
      origem: 'MERRA-2 com correção de viés, via NASA POWER.' },
    RH2M: { nome: 'Umidade relativa do ar (2 m)', unidade: '%', grupo: 'Atmosfera', inicio: 1981,
      definicao: 'Quanto vapor de água o ar tem em relação ao máximo possível naquela temperatura.',
      importancia: 'Afeta conforto térmico, risco de incêndios e evaporação.', origem: 'Reanálise MERRA-2, via NASA POWER.' },
    QV2M: { nome: 'Umidade específica (2 m)', unidade: 'g/kg', grupo: 'Atmosfera', inicio: 1981,
      definicao: 'Massa de vapor de água por quilograma de ar.',
      importancia: 'Mede a quantidade real de vapor de água, sem depender da temperatura como a umidade relativa.', origem: 'Reanálise MERRA-2, via NASA POWER.' },
    TS: { nome: 'Temperatura da superfície', unidade: '°C', grupo: 'Superfície e oceanos', inicio: 1981,
      definicao: 'Temperatura da "pele" da superfície (solo, vegetação ou água).',
      importancia: 'Sobre o oceano, aproxima a temperatura da superfície do mar usada pela reanálise.', origem: 'Reanálise MERRA-2, via NASA POWER.' },
    GWETROOT: { nome: 'Umidade do solo na zona das raízes', unidade: '0 a 1', grupo: 'Superfície e oceanos', inicio: 1981,
      definicao: 'Fração de água no solo até a profundidade das raízes (0 = seco, 1 = saturado).',
      importancia: 'Indica a água disponível para a vegetação e as lavouras.', origem: 'Modelo de superfície do MERRA-2, via NASA POWER.' },
    GWETTOP: { nome: 'Umidade do solo superficial', unidade: '0 a 1', grupo: 'Superfície e oceanos', inicio: 1981,
      definicao: 'Fração de água nos primeiros centímetros do solo.',
      importancia: 'Responde rápido à chuva e à seca.', origem: 'Modelo de superfície do MERRA-2, via NASA POWER.' },
    EVPTRNS: { nome: 'Evapotranspiração (fluxo de energia)', unidade: 'MJ/m²/dia', grupo: 'Recursos hídricos', inicio: 1981,
      definicao: 'Energia usada para evaporar água do solo e transpirar pelas plantas. Dividir por 2,45 dá cerca de mm/dia.',
      importancia: 'Liga o ciclo da água, a vegetação e o balanço de energia.', origem: 'Reanálise MERRA-2, via NASA POWER.' },
    WS2M: { nome: 'Velocidade do vento (2 m)', unidade: 'm/s', grupo: 'Atmosfera', inicio: 1981,
      definicao: 'Velocidade média do vento a 2 m do solo.',
      importancia: 'Influencia evaporação, dispersão de poluentes e energia eólica.', origem: 'Reanálise MERRA-2, via NASA POWER.' },
    ALLSKY_SFC_SW_DWN: { nome: 'Radiação solar na superfície', unidade: 'MJ/m²/dia', grupo: 'Atmosfera', inicio: 1984,
      definicao: 'Energia do Sol que chega à superfície, considerando as nuvens.',
      importancia: 'Afeta temperatura, fotossíntese e energia solar.', origem: 'CERES SYN1deg e GEWEX SRB, via NASA POWER (começa em 1984).' },
    CLOUD_AMT: { nome: 'Cobertura de nuvens', unidade: '%', grupo: 'Atmosfera', inicio: 1984,
      definicao: 'Porcentagem média do céu coberta por nuvens.',
      importancia: 'Nuvens controlam a radiação solar e se relacionam com a chuva.', origem: 'CERES SYN1deg e GEWEX SRB, via NASA POWER (começa em 1984).' }
  };

  DT.ANO_MIN = 1981;
  DT.ANO_MAX = 2025;

  /* Regiões prontas: [sul, oeste, norte, leste] para área; [lat, lon] para ponto. */
  DT.REGIOES = [
    { id: 'amazonia', nome: 'Amazônia central (Manaus)', area: [-5, -62, -1, -58], chaves: ['amazonia', 'amazônia', 'floresta amazonica', 'manaus'] },
    { id: 'sertao', nome: 'Sertão nordestino', area: [-9, -41, -5, -37], chaves: ['nordeste', 'sertao', 'sertão', 'semiarido', 'semiárido', 'caatinga'] },
    { id: 'cerrado', nome: 'Cerrado (MATOPIBA)', area: [-12, -47, -8, -43], chaves: ['cerrado', 'matopiba', 'tocantins'] },
    { id: 'pantanal', nome: 'Pantanal', area: [-20, -58, -16, -55], chaves: ['pantanal'] },
    { id: 'sul', nome: 'Pampa gaúcho', area: [-32, -56, -29, -52], chaves: ['pampa', 'rio grande do sul', 'gaucho', 'gaúcho', 'porto alegre'] },
    { id: 'sp', nome: 'São Paulo (cidade)', ponto: [-23.55, -46.63], chaves: ['sao paulo', 'são paulo', 'sp'] },
    { id: 'rio', nome: 'Rio de Janeiro (cidade)', ponto: [-22.91, -43.17], chaves: ['rio de janeiro', 'rio'] },
    { id: 'brasilia', nome: 'Brasília', ponto: [-15.79, -47.88], chaves: ['brasilia', 'brasília', 'distrito federal'] },
    { id: 'recife', nome: 'Recife', ponto: [-8.05, -34.88], chaves: ['recife', 'pernambuco'] },
    { id: 'atlantico', nome: 'Oceano Atlântico Sul (ao largo de SP e RJ)', ponto: [-25, -40], chaves: ['atlantico', 'atlântico', 'oceano', 'mar'] }
  ];

  /* Estudos de caso. Os valores vêm de dados/casos.json, baixados da NASA POWER. */
  DT.CASOS = [
    { id: 'amazonia-temperatura', titulo: 'Temperatura na Amazônia', regiao: 'amazonia', variavel: 'T2M',
      pergunta: 'A temperatura do ar na Amazônia central está aumentando?',
      hipotese: 'H₀: não há tendência monotônica na temperatura média anual. H₁: há tendência (de aumento ou de diminuição).',
      porque: 'A floresta regula chuva e carbono no continente. Aquecimento persistente pode aumentar o estresse sobre a vegetação.',
      limitacoes: 'Média de uma área de 4° × 4° (cerca de 440 km de lado); não representa cada ponto da floresta. Reanálise não é medição direta.' },
    { id: 'nordeste-chuva', titulo: 'Chuva no Sertão nordestino', regiao: 'sertao', variavel: 'PRECTOTCORR',
      pergunta: 'A chuva no Sertão nordestino está mudando?',
      hipotese: 'H₀: não há tendência na precipitação média anual. H₁: há tendência.',
      porque: 'O semiárido depende de poucos meses de chuva; mudanças afetam água, agricultura e população.',
      limitacoes: 'A chuva varia muito de um ano para outro (El Niño, La Niña). Uma série de 45 anos pode não bastar para separar tendência de ciclos de várias décadas.' },
    { id: 'sao-paulo-temperatura', titulo: 'Temperatura em São Paulo', regiao: 'sp', variavel: 'T2M',
      pergunta: 'A cidade de São Paulo está ficando mais quente?',
      hipotese: 'H₀: não há tendência na temperatura média anual. H₁: há tendência.',
      porque: 'Grandes cidades somam o aquecimento regional à ilha de calor urbana.',
      limitacoes: 'O ponto da NASA POWER representa uma célula de cerca de 50 km, que mistura cidade e entorno. Não isola o efeito da ilha de calor; para isso seriam necessários dados de maior resolução (ex.: temperatura de superfície do MODIS/Landsat).' },
    { id: 'cerrado-agua-no-solo', titulo: 'Água no solo do Cerrado', regiao: 'cerrado', variavel: 'GWETROOT',
      pergunta: 'A água disponível para a vegetação do Cerrado está diminuindo?',
      hipotese: 'H₀: não há tendência na umidade do solo na zona das raízes. H₁: há tendência.',
      porque: 'A água no solo condiciona o verde da vegetação nativa e das lavouras. É um indicador indireto da condição da vegetação.',
      limitacoes: 'Umidade do solo vem de modelo, não de satélite. O índice de vegetação (NDVI do MODIS, desde 2000) é o próximo passo planejado e ainda não está no protótipo.' },
    { id: 'atlantico-superficie', titulo: 'Superfície do Atlântico Sul', regiao: 'atlantico', variavel: 'TS',
      pergunta: 'A superfície do Atlântico Sul, perto do Sudeste, está aquecendo?',
      hipotese: 'H₀: não há tendência na temperatura da superfície. H₁: há tendência.',
      porque: 'O oceano guarda a maior parte do calor extra do planeta e influencia chuva e eventos extremos na costa.',
      limitacoes: 'Usa a temperatura de superfície da reanálise MERRA-2 em um único ponto. Produtos dedicados de temperatura do mar (ex.: GHRSST/MUR na PO.DAAC) têm mais resolução, mas exigem login no Earthdata.' }
  ];

  DT.PERGUNTAS_DESAFIO = [
    ['O que está mudando?', 'Variável escolhida e unidade.'],
    ['Onde?', 'Ponto ou área no mapa, com coordenadas.'],
    ['Há quanto tempo?', 'Período analisado e número de anos.'],
    ['Em que direção?', 'Aumento, diminuição ou sem evidência.'],
    ['Com que intensidade?', 'Inclinação por década, com intervalo de confiança.'],
    ['É estatisticamente significativa?', 'Valor-p do Mann-Kendall e nível de significância.'],
    ['O que pode estar relacionado?', 'Sugestões de variáveis para comparar, sem afirmar causa.'],
    ['Quais as limitações?', 'Qualidade dos dados, autocorrelação, resolução.']
  ];

  DT.FONTES = [
    { nome: 'NASA POWER', inst: 'NASA Langley (LaRC)', tipo: 'Produto derivado de reanálise e satélite', vars: 'Temperatura, chuva, umidade, solo, vento, radiação', periodo: '1981 até hoje (radiação desde 1984)', res: '0,5° × 0,625° (meteorologia); 1° (solar); diária e mensal', formato: 'JSON, CSV, NetCDF', acesso: 'API REST', login: 'Não', mvp: 'Usada no protótipo', link: 'https://power.larc.nasa.gov/' },
    { nome: 'MERRA-2', inst: 'NASA GMAO', tipo: 'Reanálise', vars: 'Atmosfera, superfície, aerossóis', periodo: '1980 até hoje', res: '0,5° × 0,625°; horária e mensal', formato: 'NetCDF4', acesso: 'GES DISC (OPeNDAP, download)', login: 'Sim (Earthdata)', mvp: 'Base dos dados da POWER', link: 'https://gmao.gsfc.nasa.gov/reanalysis/MERRA-2/' },
    { nome: 'GPM IMERG', inst: 'NASA/JAXA (GES DISC)', tipo: 'Observação de satélite combinada', vars: 'Precipitação', periodo: 'Desde 1998 (versão V07)', res: '0,1°; 30 min, diária e mensal', formato: 'HDF5, NetCDF', acesso: 'GES DISC', login: 'Sim (Earthdata)', mvp: 'Próxima etapa para chuva em alta resolução', link: 'https://gpm.nasa.gov/data/imerg' },
    { nome: 'MODIS (Terra/Aqua)', inst: 'NASA (LP DAAC, ORNL DAAC)', tipo: 'Observação de satélite', vars: 'NDVI/EVI, temperatura de superfície, cobertura do solo, neve', periodo: 'Desde 2000 (Terra) e 2002 (Aqua)', res: '250 m a 0,05°; 8 e 16 dias, mensal', formato: 'HDF-EOS, GeoTIFF', acesso: 'LP DAAC, AppEEARS, serviço web ORNL', login: 'Sim, exceto serviço web ORNL', mvp: 'Próxima etapa para vegetação', link: 'https://modis.gsfc.nasa.gov/' },
    { nome: 'AIRS (Aqua)', inst: 'NASA JPL (GES DISC)', tipo: 'Observação de satélite', vars: 'Perfis de temperatura e umidade, vapor de água', periodo: 'Desde 2002', res: '1° (nível 3); diária e mensal', formato: 'HDF-EOS, NetCDF', acesso: 'GES DISC', login: 'Sim (Earthdata)', mvp: 'Futuro', link: 'https://airs.jpl.nasa.gov/' },
    { nome: 'OMI (Aura)', inst: 'NASA/KNMI (GES DISC)', tipo: 'Observação de satélite', vars: 'Ozônio, NO₂, aerossóis', periodo: 'Desde 2004', res: '0,25° a 1° (nível 3); diária', formato: 'HDF-EOS, NetCDF', acesso: 'GES DISC', login: 'Sim (Earthdata)', mvp: 'Futuro (há falhas conhecidas em linhas do sensor desde 2007)', link: 'https://aura.gsfc.nasa.gov/omi.html' },
    { nome: 'GLDAS', inst: 'NASA GSFC (GES DISC)', tipo: 'Modelo de superfície terrestre', vars: 'Umidade do solo, evapotranspiração, escoamento', periodo: 'GLDAS-2.0: 1948–2014; GLDAS-2.1: 2000 até hoje', res: '0,25° e 1°; 3 horas e mensal', formato: 'NetCDF4', acesso: 'GES DISC', login: 'Sim (Earthdata)', mvp: 'Futuro (ciclo da água)', link: 'https://ldas.gsfc.nasa.gov/gldas' },
    { nome: 'Giovanni', inst: 'NASA GES DISC', tipo: 'Ferramenta web de visualização', vars: 'Centenas de variáveis do GES DISC', periodo: 'Depende da variável', res: 'Depende da variável', formato: 'PNG, NetCDF, CSV', acesso: 'Navegador', login: 'Sim, para baixar', mvp: 'Usar para conferir resultados', link: 'https://giovanni.gsfc.nasa.gov/' },
    { nome: 'NASA Earthdata', inst: 'NASA ESDIS', tipo: 'Catálogo e busca', vars: 'Todos os acervos da NASA', periodo: '—', res: '—', formato: 'Vários', acesso: 'Earthdata Search, CMR API', login: 'Sim, para baixar', mvp: 'Encontrar novos conjuntos', link: 'https://www.earthdata.nasa.gov/' }
  ];

  DT.GLOSSARIO = [
    ['Tendência', 'Mudança persistente em uma direção ao longo do tempo, além das oscilações de curto prazo.'],
    ['Série temporal', 'Sequência de medidas da mesma variável, no mesmo lugar, em datas ordenadas.'],
    ['Anomalia', 'Diferença entre o valor observado e a média de um período de referência (aqui, 1991–2020) para o mesmo mês.'],
    ['Período de referência', 'Intervalo usado para calcular a "normal" climatológica. A Organização Meteorológica Mundial recomenda 1991–2020.'],
    ['Sazonalidade', 'Ciclo que se repete todo ano, como estação seca e chuvosa. Precisa ser retirada para enxergar a tendência.'],
    ['Regressão linear', 'Ajusta uma reta aos dados; a inclinação da reta é a taxa de mudança média.'],
    ['Teste de Mann-Kendall', 'Teste não paramétrico que verifica se a série tende a subir ou a descer, sem supor que a mudança seja linear nem que os dados sigam distribuição normal.'],
    ['Mann-Kendall sazonal', 'Versão do teste que compara cada mês só com o mesmo mês de outros anos (Hirsch et al., 1982).'],
    ['Estimador de Theil-Sen', 'Inclinação igual à mediana das inclinações entre todos os pares de pontos. Pouco sensível a valores extremos.'],
    ['Valor-p', 'Probabilidade de ver uma tendência tão forte quanto a observada se, na verdade, não houvesse tendência. Valor-p pequeno é evidência contra "nenhuma tendência"; não mede o tamanho da mudança.'],
    ['Nível de significância (α)', 'Limite combinado antes da análise (geralmente 0,05). Se o valor-p for menor que α, a tendência é chamada de estatisticamente significativa.'],
    ['Intervalo de confiança', 'Faixa de valores plausíveis para a taxa de mudança. Um IC de 95% que não inclui zero indica tendência significativa a 5%.'],
    ['Autocorrelação', 'Quando um ano parece com o anterior. Ela faz testes comuns acharem tendência com mais facilidade do que deveriam.'],
    ['Pré-branqueamento (TFPW)', 'Técnica de Yue & Wang (2002) que remove a autocorrelação antes do teste de Mann-Kendall, sem apagar a tendência.'],
    ['n efetivo', 'Número de observações "independentes" quando há autocorrelação; é menor que o número real e deixa o intervalo de confiança mais largo.'],
    ['Significância prática', 'Se a mudança é grande o bastante para importar. Uma tendência pode ser significativa estatisticamente e pequena na prática.'],
    ['Reanálise', 'Reconstrução do clima passado que combina observações com um modelo numérico. Cobre todo o planeta, mas não é medição direta.'],
    ['Resolução espacial', 'Tamanho da menor área representada por um valor. Na NASA POWER, cerca de 50 km × 60 km.'],
    ['Correlação ≠ causalidade', 'Duas variáveis mudarem juntas não prova que uma causa a outra.'],
    ['Comparações múltiplas', 'Ao testar muitas regiões ou variáveis, algumas darão "significativas" por acaso. Com α = 0,05, espera-se cerca de 1 falso positivo a cada 20 testes.']
  ];

  /* Matriz de priorização: notas 1–5 atribuídas pela equipe (subjetivas). */
  DT.CRITERIOS = [
    ['Aderência aos objetivos do desafio', 3], ['Viabilidade técnica', 2], ['MVP em 48 h', 2], ['Acesso aos dados', 2],
    ['Qualidade científica', 3], ['Clareza da experiência', 2], ['Originalidade', 1], ['Impacto potencial', 1],
    ['Facilidade de demonstração', 1], ['Potencial de expansão', 1]
  ];

  DT.SOLUCOES = [
    { nome: 'Earth Trend Detective', ideia: 'Escolher variável e região no mapa e receber tendência com teste estatístico.', publico: 'Estudantes, professores, curiosos', dif: 'Responde direto às perguntas do desafio: o quê, onde, quanto e se é significativo.',
      notas: [5, 5, 5, 5, 5, 4, 3, 4, 5, 5], just: 'Cobre os quatro objetivos do desafio com uma fonte sem login (POWER). Originalidade média porque painéis de tendência já existem; o diferencial está na explicação e no rigor.' },
    { nome: 'Climate Change Explorer', ideia: 'Explorar temperatura, chuva e umidade em qualquer lugar do planeta.', publico: 'Público geral', dif: 'Foco em clima com várias variáveis lado a lado.',
      notas: [4, 5, 4, 5, 4, 4, 2, 3, 4, 4], just: 'Fácil de fazer, mas parecido com a solução 1 e sem foco na significância estatística.' },
    { nome: 'Amazon Rainforest Monitor', ideia: 'Monitorar vegetação, temperatura, chuva e solo na Amazônia.', publico: 'Pesquisadores, ONGs, imprensa', dif: 'Foco regional com contexto ecológico.',
      notas: [4, 3, 3, 3, 4, 4, 3, 5, 4, 3], just: 'Alto impacto, mas NDVI e desmatamento exigem dados com login e processamento pesado.' },
    { nome: 'Ocean Trend Analyzer', ideia: 'Tendências de temperatura do mar, clorofila e nível do mar.', publico: 'Oceanógrafos, pesca, costa', dif: 'Atenção ao oceano, pouco explorado em hackathons.',
      notas: [4, 3, 3, 2, 4, 3, 4, 4, 3, 4], just: 'Dados oceânicos dedicados (PO.DAAC, Ocean Color) exigem login e arquivos grandes.' },
    { nome: 'Urban Climate Detective', ideia: 'Comparar o aquecimento de cidades com o entorno rural.', publico: 'Prefeituras, urbanistas', dif: 'Liga tendência climática a decisões urbanas.',
      notas: [4, 3, 3, 3, 3, 4, 4, 4, 4, 4], just: 'A resolução de 50 km da POWER não separa cidade e campo; precisaria de MODIS/Landsat.' },
    { nome: 'Water Cycle Investigator', ideia: 'Chuva, evapotranspiração e umidade do solo juntas.', publico: 'Gestores de água, agricultura', dif: 'Visão integrada do balanço hídrico.',
      notas: [4, 4, 4, 4, 4, 3, 3, 4, 3, 4], just: 'Viável com a POWER, mas a explicação de várias variáveis juntas complica a experiência.' },
    { nome: 'Earth AI Scientist', ideia: 'Assistente que transforma perguntas em análises e explica resultados.', publico: 'Iniciantes', dif: 'Conversa em linguagem natural.',
      notas: [3, 3, 3, 4, 2, 5, 4, 4, 4, 4], just: 'Risco de a IA inventar números; só é confiável se os cálculos forem feitos pelo sistema.' },
    { nome: 'Planetary Change Atlas', ideia: 'Mapas globais de tendência por célula de grade.', publico: 'Pesquisadores, educadores', dif: 'Mostra onde muda mais, em todo o planeta.',
      notas: [5, 2, 2, 3, 4, 4, 4, 4, 5, 4], just: 'Exige processar milhares de séries e corrigir comparações múltiplas; difícil em 48 h.' },
    { nome: 'Environmental Trend Classroom', ideia: 'Missões gamificadas de investigação para estudantes.', publico: 'Escolas', dif: 'Aprendizagem por investigação.',
      notas: [3, 4, 4, 4, 3, 5, 4, 4, 4, 3], just: 'Ótima experiência, mas o foco educativo pode deixar a parte estatística rasa.' },
    { nome: 'Earth System Connections', ideia: 'Investigar relações entre variáveis (ex.: chuva × solo).', publico: 'Pesquisadores', dif: 'Vai além de uma variável por vez.',
      notas: [3, 3, 3, 4, 3, 3, 4, 3, 3, 4], just: 'Correlação é fácil de confundir com causa; exige muito cuidado na interpretação.' }
  ];

  DT.ESCOLHA = {
    titulo: 'Detetive de Tendências = Earth Trend Detective + assistente (Earth AI Scientist)',
    porque: [
      'Responde às quatro exigências centrais: onde muda, quanto muda, em que direção e se é significativo.',
      'Funciona com dados reais da NASA POWER, sem login, direto no navegador.',
      'O assistente ajuda iniciantes, mas nunca calcula nem inventa números: só configura a consulta e lê os resultados do módulo estatístico.',
      'Cabe em 48 horas e tem caminho claro de expansão (NDVI, IMERG, mapas de tendência).'
    ]
  };

  DT.TRES_MELHORES = [
    { nome: 'Earth Trend Detective', mvp: 'Mapa, 1 fonte (POWER), 13 variáveis, gráfico com tendência, Mann-Kendall + Theil-Sen, relatório.', descartar: 'Comparação de regiões e assistente, se faltar tempo.' },
    { nome: 'Water Cycle Investigator', mvp: 'Chuva, evapotranspiração e umidade do solo em uma área; tendência de cada uma; painel conjunto.', descartar: 'Balanço hídrico completo e escoamento (GLDAS).' },
    { nome: 'Environmental Trend Classroom', mvp: '3 missões guiadas com dados prontos, perguntas e certificado.', descartar: 'Modo professor e ranking.' }
  ];

  DT.ARQUITETURAS = [
    { nivel: 'Básica (a usada neste site)', comp: 'Site estático (HTML, CSS, JavaScript) + API NASA POWER + Leaflet + Plotly', fluxo: 'Navegador → API POWER → módulo estatístico em JavaScript → gráficos e relatório', custo: 'Zero (GitHub Pages)', lim: 'Só variáveis da POWER; processamento no aparelho do usuário.' },
    { nivel: 'Intermediária', comp: 'Python (Pandas, Xarray, SciPy, statsmodels, pymannkendall) + Streamlit ou FastAPI', fluxo: 'Usuário → servidor Python → POWER, GES DISC (OPeNDAP) → análise → Plotly', custo: 'Gratuito em Streamlit Community Cloud', lim: 'Precisa de login Earthdata para MERRA-2, IMERG e GLDAS.' },
    { nivel: 'Avançada', comp: 'FastAPI + React + armazenamento em nuvem (Zarr) + modelo de linguagem com ferramentas controladas', fluxo: 'Pergunta → LLM escolhe parâmetros → API executa cálculos verificáveis → LLM só redige a explicação', custo: 'Servidor e uso de IA pagos', lim: 'Mais complexa; exige validação forte para a IA não inventar resultados.' }
  ];

  DT.RISCOS = [
    ['API da NASA POWER fora do ar', 'Média', 'Alto', 'Dados reais dos 5 estudos de caso já salvos no site (dados/casos.json), com data e endereço de origem.'],
    ['Necessidade de login (Earthdata)', 'Alta para outras fontes', 'Médio', 'MVP usa só a POWER, que dispensa login.'],
    ['Grande volume de dados', 'Média', 'Médio', 'Usar dados mensais e áreas de no máximo 10° × 10°.'],
    ['Séries incompletas', 'Baixa', 'Médio', 'Anos com meses faltando ficam fora das médias anuais; percentual de ausências aparece no painel.'],
    ['Erro de interpretação estatística', 'Média', 'Alto', 'Dois métodos (regressão e Mann-Kendall), aviso de autocorrelação, textos que separam significância e importância prática.'],
    ['Lentidão no processamento', 'Baixa', 'Baixo', 'Cálculos são rápidos (45 anos × 12 meses).'],
    ['Falta de tempo para testes', 'Alta', 'Alto', 'Testes automáticos comparam o módulo estatístico com scipy e pymannkendall.']
  ];

  DT.CRONOGRAMA = [
    ['0–4 h', 'Planejamento', 'Problema, variáveis, fonte (POWER), arquitetura.', 'Documento de 1 página'],
    ['4–12 h', 'Dados', 'Consulta à API, limpeza (−999), padronização, plano B com dados salvos.', 'Séries mensais válidas'],
    ['12–22 h', 'Estatística', 'Regressão, Mann-Kendall, Theil-Sen, sazonal, autocorrelação; testes com scipy.', 'Testes passando'],
    ['22–32 h', 'Interface', 'Mapa, formulário, gráficos, painel, relatório.', 'Fluxo completo funcionando'],
    ['32–38 h', 'Integração', 'Ligar tudo, tratar erros, comparação de regiões, assistente.', 'Sem erros no console'],
    ['38–44 h', 'Validação', 'Conferir resultados no Giovanni, teste de usabilidade com 3 pessoas.', 'Lista de correções'],
    ['44–48 h', 'Apresentação', 'Vídeo, README, pitch de 3 minutos.', 'Entrega no Space Apps']
  ];

  DT.EQUIPE = [
    ['Ciência de dados e estatística', 'Métodos, testes automáticos, revisão das conclusões.'],
    ['Engenharia de dados e NASA', 'API POWER, plano B, documentação das fontes.'],
    ['Desenvolvimento de software', 'Estrutura do site, integração, publicação.'],
    ['UX/UI e visualização', 'Mapa, gráficos, textos simples, celular.'],
    ['Pesquisa, documentação e apresentação', 'Estudos de caso, glossário, README, pitch e vídeo.']
  ];

  DT.PITCH = [
    ['0:00–0:20', 'Problema', 'A Terra muda de forma diferente em cada lugar, e nem toda variação é tendência.'],
    ['0:20–0:40', 'Por que importa', 'Decisões sobre água, agricultura e cidades precisam separar ruído de mudança real.'],
    ['0:40–1:00', 'Solução', 'Detetive de Tendências: escolha lugar e variável, receba tendência, magnitude e significância.'],
    ['1:00–2:00', 'Demonstração', 'Amazônia, temperatura, 1981–2025 → gráfico, Mann-Kendall, Theil-Sen, relatório.'],
    ['2:00–2:20', 'Ciência', 'Dois métodos, autocorrelação tratada, limitações sempre visíveis.'],
    ['2:20–2:40', 'Diferenciais e impacto', 'Sem login, sem instalação, em português, com assistente que não inventa números.'],
    ['2:40–3:00', 'Próximos passos', 'NDVI do MODIS, chuva do IMERG e mapas de tendência por célula.']
  ];

  DT.PROXIMOS = [
    'Adicionar NDVI do MODIS (MOD13C2, mensal, desde 2000) para investigar a vegetação diretamente.',
    'Adicionar precipitação do GPM IMERG (0,1°) com login Earthdata em um pequeno servidor.',
    'Mapa de tendências por célula de grade, com correção para comparações múltiplas (Benjamini-Hochberg).',
    'Detecção de pontos de mudança (ex.: teste de Pettitt) para saber quando a tendência começou.',
    'Versão em inglês e modo professor com roteiros de aula.',
    'Validar os resultados de alguns pontos contra o Giovanni e estações do INMET.'
  ];
})(typeof self !== 'undefined' ? self : this);
