/* Detetive de Tendências — interface. */
(function () {
  'use strict';
  var DT = window.DT, E = DT.estat, T = DT.texto;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function el(tag, attrs, html) { var e = document.createElement(tag); Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); }); if (html != null) e.innerHTML = html; return e; }
  function regiaoPorId(id) { return DT.REGIOES.filter(function (r) { return r.id === id; })[0]; }
  function casoPorId(id) { return DT.CASOS.filter(function (c) { return c.id === id; })[0]; }
  var CORES = { a: '#0b5cad', b: '#d9622b', tendencia: '#c0392b', ols: '#6c757d' };

  /* ---------- Navegação ---------- */
  function mostrarPagina() {
    var h = (location.hash || '#inicio').slice(1), id = h.split('?')[0] || 'inicio';
    var alvo = document.getElementById(id), pagina = alvo && (alvo.hasAttribute('data-pagina') ? alvo : alvo.closest('[data-pagina]'));
    if (!pagina) { pagina = $('#inicio'); id = 'inicio'; }
    $$('[data-pagina]').forEach(function (s) { s.hidden = s !== pagina; });
    $$('#menu a').forEach(function (a) { a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + pagina.id); });
    $('#menu').classList.remove('aberto'); $('.menu-botao').setAttribute('aria-expanded', 'false');
    if (pagina.id === 'investigar') { setTimeout(function () { mapa && mapa.invalidateSize(); }, 50); if (h.indexOf('?') > 0) aplicarLink(h.split('?')[1]); }
    if (alvo !== pagina) alvo.scrollIntoView(); else window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', mostrarPagina);
  $('.menu-botao').addEventListener('click', function () {
    var m = $('#menu'), aberto = m.classList.toggle('aberto');
    this.setAttribute('aria-expanded', String(aberto));
  });

  /* ---------- Conteúdo estático ---------- */
  function tabela(sel, cabecalho, linhas) {
    $(sel).innerHTML = '<thead><tr>' + cabecalho.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
      linhas.map(function (l) { return '<tr>' + l.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
  }

  function montarEstatico() {
    $('#perguntas-desafio').innerHTML = DT.PERGUNTAS_DESAFIO.map(function (p) { return '<div class="cartao"><h3>' + p[0] + '</h3><p>' + p[1] + '</p></div>'; }).join('');

    $('#lista-casos').innerHTML = DT.CASOS.map(function (c) {
      var v = DT.VARIAVEIS[c.variavel], r = regiaoPorId(c.regiao);
      return '<article class="caso"><img src="img/caso-' + c.id + '.svg" alt="" width="64" height="64"><h2>' + esc(c.titulo) + '</h2>' +
        '<p class="pergunta-caso">' + esc(c.pergunta) + '</p><dl>' +
        '<dt>Hipótese</dt><dd>' + esc(c.hipotese) + '</dd><dt>Região</dt><dd>' + esc(r.nome) + (r.area ? ' (área de ' + (r.area[2] - r.area[0]) + '° × ' + (r.area[3] - r.area[1]) + '°)' : ' (ponto)') + '</dd>' +
        '<dt>Variável e fonte</dt><dd>' + esc(v.nome) + ' (' + v.unidade + '), NASA POWER</dd><dt>Período</dt><dd>1981–2025, médias anuais</dd>' +
        '<dt>Método</dt><dd>Mann-Kendall, Theil-Sen e regressão linear (α = 0,05)</dd><dt>Por que importa</dt><dd>' + esc(c.porque) + '</dd>' +
        '<dt>Limitações</dt><dd>' + esc(c.limitacoes) + '</dd></dl>' +
        '<button class="botao" data-abrir-caso="' + c.id + '">Abrir investigação</button></article>';
    }).join('');

    $('#chips-casos').innerHTML = '<span>Exemplos:</span>' + DT.CASOS.map(function (c) { return '<button type="button" class="chip" data-abrir-caso="' + c.id + '">' + esc(c.titulo) + '</button>'; }).join('');

    var sel = $('#regiao-pronta');
    DT.REGIOES.forEach(function (r) { sel.appendChild(el('option', { value: r.id }, esc(r.nome))); });
    var sv = $('#variavel'), grupos = {};
    Object.keys(DT.VARIAVEIS).forEach(function (k) { var v = DT.VARIAVEIS[k]; (grupos[v.grupo] = grupos[v.grupo] || []).push(k); });
    Object.keys(grupos).forEach(function (g) {
      var og = el('optgroup', { label: g });
      grupos[g].forEach(function (k) { og.appendChild(el('option', { value: k }, esc(DT.VARIAVEIS[k].nome) + ' (' + DT.VARIAVEIS[k].unidade + ')')); });
      sv.appendChild(og);
    });

    tabela('#tabela-fontes', ['Fonte', 'Instituição', 'Tipo', 'Variáveis', 'Período', 'Resolução', 'Formato', 'Acesso', 'Login?', 'No protótipo'],
      DT.FONTES.map(function (f) { return ['<a href="' + f.link + '" target="_blank" rel="noopener">' + f.nome + '</a>', f.inst, f.tipo, f.vars, f.periodo, f.res, f.formato, f.acesso, f.login, f.mvp]; }));
    tabela('#tabela-variaveis', ['Variável', 'Código', 'Unidade', 'Definição', 'Desde', 'Origem'],
      Object.keys(DT.VARIAVEIS).map(function (k) { var v = DT.VARIAVEIS[k]; return [v.nome, '<code>' + k + '</code>', v.unidade, v.definicao, v.inicio, v.origem]; }));

    $('#lista-solucoes').innerHTML = DT.SOLUCOES.map(function (s, i) {
      return '<article class="solucao"><h3><span>' + (i + 1) + '</span> ' + esc(s.nome) + '</h3><p>' + esc(s.ideia) + '</p><p><b>Público:</b> ' + esc(s.publico) + '</p><p><b>Diferencial:</b> ' + esc(s.dif) + '</p><p class="justificativa"><b>Avaliação:</b> ' + esc(s.just) + '</p></article>';
    }).join('');
    $('#pesos').innerHTML = DT.CRITERIOS.map(function (c, i) {
      return '<label>' + esc(c[0]) + ' <select data-peso="' + i + '">' + [0, 1, 2, 3].map(function (p) { return '<option' + (p === c[1] ? ' selected' : '') + '>' + p + '</option>'; }).join('') + '</select></label>';
    }).join('');
    $('#pesos').addEventListener('change', montarMatriz);
    montarMatriz();

    tabela('#tres-melhores', ['Solução', 'MVP', 'Descartar se faltar tempo'], DT.TRES_MELHORES.map(function (s) { return [s.nome, s.mvp, s.descartar]; }));
    $('#escolha').innerHTML = '<p class="destaque">' + esc(DT.ESCOLHA.titulo) + '</p><ul>' + DT.ESCOLHA.porque.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>';
    tabela('#arquiteturas', ['Nível', 'Componentes', 'Fluxo de dados', 'Custo', 'Limitações'], DT.ARQUITETURAS.map(function (a) { return [a.nivel, a.comp, a.fluxo, a.custo, a.lim]; }));
    tabela('#cronograma', ['Horas', 'Fase', 'Tarefas', 'Critério de conclusão'], DT.CRONOGRAMA);
    tabela('#equipe', ['Papel', 'Responsabilidades'], DT.EQUIPE);
    tabela('#riscos', ['Risco', 'Probabilidade', 'Impacto', 'Prevenção / plano B'], DT.RISCOS);
    tabela('#pitch', ['Tempo', 'Parte', 'Mensagem'], DT.PITCH);
    $('#proximos').innerHTML = DT.PROXIMOS.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');

    montarGlossario('');
    $('#busca-glossario').addEventListener('input', function () { montarGlossario(this.value); });

    var exemplos = ['A temperatura da Amazônia está aumentando?', 'Está chovendo menos no Nordeste desde 1990?', 'Curitiba está ficando mais quente?', 'O oceano Atlântico está aquecendo?', 'O que é valor-p?'];
    $('#chips-assistente').innerHTML = '<span>Experimente:</span>' + exemplos.map(function (e) { return '<button type="button" class="chip" data-pergunta="' + esc(e) + '">' + esc(e) + '</button>'; }).join('');
  }

  function montarMatriz() {
    var pesos = $$('[data-peso]').map(function (s) { return Number(s.value); }), somaP = pesos.reduce(function (a, b) { return a + b; }, 0) || 1;
    var linhas = DT.SOLUCOES.map(function (s, i) {
      var total = s.notas.reduce(function (a, n, j) { return a + n * pesos[j]; }, 0) / somaP;
      return { i: i, s: s, total: total };
    }).sort(function (a, b) { return b.total - a.total; });
    $('#matriz').innerHTML = '<thead><tr><th>#</th><th>Solução</th>' + DT.CRITERIOS.map(function (c, j) { return '<th title="' + esc(c[0]) + '">C' + (j + 1) + '</th>'; }).join('') + '<th>Nota final</th></tr></thead><tbody>' +
      linhas.map(function (l, pos) {
        return '<tr' + (pos < 3 ? ' class="top"' : '') + '><td>' + (pos + 1) + 'º</td><td>' + esc(l.s.nome) + '</td>' + l.s.notas.map(function (n) { return '<td class="n' + n + '">' + n + '</td>'; }).join('') + '<td><b>' + T.num(l.total, 2) + '</b></td></tr>';
      }).join('') + '</tbody><caption>C1–C10: ' + DT.CRITERIOS.map(function (c, j) { return 'C' + (j + 1) + ' = ' + c[0]; }).join('; ') + '. Nota final = média ponderada.</caption>';
  }

  function montarGlossario(filtro) {
    var f = DT.assistente.normalizar(filtro);
    $('#lista-glossario').innerHTML = DT.GLOSSARIO.filter(function (g) { return !f || DT.assistente.normalizar(g[0] + ' ' + g[1]).indexOf(f) >= 0; })
      .map(function (g) { return '<div><dt>' + esc(g[0]) + '</dt><dd>' + esc(g[1]) + '</dd></div>'; }).join('') || '<p>Nenhum termo encontrado.</p>';
  }

  /* ---------- Mapa e formulário ---------- */
  var mapa, camadas = { a: null, b: null }, locais = { a: null, b: null };

  function iniciarMapa() {
    if (typeof L === 'undefined') { $('#mapa').innerHTML = '<p class="erro">Não foi possível carregar o mapa. Use as regiões prontas ou a busca.</p>'; return; }
    mapa = L.map('mapa', { worldCopyJump: true }).setView([-14, -52], 3);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 12, attribution: '© OpenStreetMap' }).addTo(mapa);
    mapa.on('click', function (e) {
      var alvo = $('#comparar').checked && locais.a ? 'b' : 'a';
      var lon = ((e.latlng.lng + 540) % 360) - 180;
      definirLocal(alvo, { nome: 'Ponto escolhido no mapa', centro: [round2(e.latlng.lat), round2(lon)] });
      if (alvo === 'a') $('#regiao-pronta').value = '';
    });
  }
  function round2(x) { return Math.round(x * 100) / 100; }
  function modo() { return $('input[name=modo]:checked').value; }
  function lado() { return Number($('#lado').value); }

  /* local: {nome, centro:[lat,lon], area?:[s,o,n,l], ponto?:[lat,lon], casoId?} */
  function geometria(local) {
    if (local.regiao) {
      var r = local.regiao;
      return r.area ? { area: r.area } : { ponto: r.ponto };
    }
    if (modo() === 'area') {
      var h = lado() / 2, la = Math.max(-90 + h, Math.min(90 - h, local.centro[0]));
      var lo = Math.max(-180 + h, Math.min(180 - h, ((local.centro[1] + 540) % 360) - 180));
      return { area: [round2(la - h), round2(lo - h), round2(la + h), round2(lo + h)] };
    }
    return { ponto: [local.centro[0], ((local.centro[1] + 540) % 360) - 180] };
  }

  function definirLocal(qual, local) {
    locais[qual] = local;
    desenhar(qual);
    atualizarCoordenadas();
  }

  function desenhar(qual) {
    if (!mapa) return;
    if (camadas[qual]) { mapa.removeLayer(camadas[qual]); camadas[qual] = null; }
    var loc = locais[qual]; if (!loc) return;
    var g = geometria(loc), cor = CORES[qual];
    camadas[qual] = g.area ? L.rectangle([[g.area[0], g.area[1]], [g.area[2], g.area[3]]], { color: cor, weight: 2, fillOpacity: 0.12 })
      : L.circleMarker(g.ponto, { radius: 9, color: cor, fillColor: cor, fillOpacity: 0.7 });
    camadas[qual].bindTooltip((qual === 'a' ? 'Região A: ' : 'Região B: ') + esc(loc.nome)).addTo(mapa);
  }

  function descreverGeo(g) {
    return g.area ? 'área ' + T.num(g.area[0], 2) + '° a ' + T.num(g.area[2], 2) + '° de latitude, ' + T.num(g.area[1], 2) + '° a ' + T.num(g.area[3], 2) + '° de longitude'
      : 'ponto ' + T.num(g.ponto[0], 2) + '°, ' + T.num(g.ponto[1], 2) + '°';
  }

  function atualizarCoordenadas() {
    var t = [];
    ['a', 'b'].forEach(function (q) { if (locais[q]) t.push('<b style="color:' + CORES[q] + '">Região ' + q.toUpperCase() + ':</b> ' + esc(locais[q].nome) + ' — ' + descreverGeo(geometria(locais[q]))); });
    $('#coordenadas').innerHTML = t.join('<br>') || 'Nenhum local escolhido. Clique no mapa, busque um lugar ou escolha uma região pronta.';
  }

  function atualizarVariavel() {
    var k = $('#variavel').value, v = DT.VARIAVEIS[k];
    $('#cartao-variavel').innerHTML = '<p><b>' + esc(v.nome) + '</b> · ' + v.unidade + ' · desde ' + v.inicio + '</p><p>' + esc(v.definicao) + '</p><p>' + esc(v.importancia) + '</p><p class="nota">Fonte: ' + esc(v.origem) + '</p>';
    var ai = $('#ano-inicio'); ai.min = v.inicio; if (Number(ai.value) < v.inicio) ai.value = v.inicio;
  }

  function ligarFormulario() {
    $('#variavel').value = 'T2M'; atualizarVariavel();
    $('#variavel').addEventListener('change', atualizarVariavel);
    $('#regiao-pronta').addEventListener('change', function () {
      var r = regiaoPorId(this.value); if (!r) return;
      usarRegiaoPronta('a', r);
    });
    $$('input[name=modo]').forEach(function (i) { i.addEventListener('change', function () { $('#campo-lado').hidden = modo() !== 'area'; desenhar('a'); desenhar('b'); atualizarCoordenadas(); }); });
    $('#lado').addEventListener('input', function () { $('#lado-valor').textContent = this.value; desenhar('a'); desenhar('b'); atualizarCoordenadas(); });
    $('#comparar').addEventListener('change', function () {
      $('#dica-comparar').hidden = !this.checked;
      if (!this.checked) definirLocal('b', null);
    });
    $('#botao-buscar').addEventListener('click', buscarLugarForm);
    $('#busca-lugar').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); buscarLugarForm(); } });
    $('#form-investigacao').addEventListener('submit', function (e) { e.preventDefault(); investigar(); });
    atualizarCoordenadas();
  }

  function usarRegiaoPronta(qual, r) {
    var centro = r.area ? [(r.area[0] + r.area[2]) / 2, (r.area[1] + r.area[3]) / 2] : r.ponto;
    definirLocal(qual, { nome: r.nome, centro: centro, regiao: r });
    if (mapa) mapa.fitBounds(r.area ? [[r.area[0], r.area[1]], [r.area[2], r.area[3]]] : L.latLng(r.ponto).toBounds(300000), { maxZoom: 6 });
  }

  function geocodificar(nome) {
    return fetch('https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=pt-BR&q=' + encodeURIComponent(nome))
      .then(function (r) { return r.json(); })
      .then(function (d) { if (!d.length) throw new Error('Lugar não encontrado: ' + nome); return { nome: d[0].display_name.split(',').slice(0, 2).join(','), centro: [round2(+d[0].lat), round2(+d[0].lon)] }; });
  }
  function buscarLugarForm() {
    var q = $('#busca-lugar').value.trim(); if (!q) return;
    var alvo = $('#comparar').checked && locais.a ? 'b' : 'a';
    geocodificar(q).then(function (loc) {
      definirLocal(alvo, loc);
      if (mapa) mapa.setView(loc.centro, 6);
      mostrarErro(null);
    }).catch(function (e) { mostrarErro(e.message.indexOf('não encontrado') >= 0 ? e.message : 'A busca de lugares não respondeu. Clique no mapa ou escolha uma região pronta.'); });
  }
  function mostrarErro(msg) { var e = $('#erro-form'); e.hidden = !msg; e.textContent = msg || ''; }

  /* ---------- Investigação ---------- */
  var ultimo = null;

  function lerOpcoes() {
    return { variavel: $('#variavel').value, inicio: Number($('#ano-inicio').value), fim: Number($('#ano-fim').value), escala: $('#escala').value, alfa: Number($('#alfa').value) };
  }

  function consultaPara(local, o) {
    var g = geometria(local), c = { variavel: o.variavel, inicio: o.inicio, fim: o.fim };
    if (g.area) c.area = g.area; else c.ponto = g.ponto;
    var caso = DT.CASOS.filter(function (k) { return local.regiao && k.regiao === local.regiao.id && k.variavel === o.variavel; })[0];
    if (caso) c.casoId = caso.id;
    return c;
  }

  function investigar(opcoesExtras) {
    mostrarErro(null);
    if (!locais.a) { mostrarErro('Escolha um local: clique no mapa, busque um lugar ou escolha uma região pronta.'); return; }
    var o = lerOpcoes(), extra = opcoesExtras || {};
    var lista = [locais.a].concat(locais.b ? [locais.b] : []);
    var consultas = lista.map(function (l) { return consultaPara(l, o); });
    var erro = consultas.map(DT.nasa.validar).filter(Boolean)[0];
    if (erro) { mostrarErro(erro); return; }
    var res = $('#resultado'); res.hidden = false;
    res.innerHTML = '<div class="carregando" role="status"><span class="spinner"></span> Consultando a NASA POWER e calculando… (pode levar alguns segundos)</div>';
    $('#botao-investigar').disabled = true;
    Promise.all(consultas.map(function (c) { return extra.salvo && c.casoId ? DT.nasa.dadosDoCaso(c.casoId, c.inicio, c.fim) : DT.nasa.buscar(c); }))
      .then(function (dados) {
        var analises = dados.map(function (d) { return E.analisar(d.registros, { escala: o.escala, alfa: o.alfa, anoInicio: o.inicio, anoFim: o.fim }); });
        ultimo = { opcoes: o, locais: lista, consultas: consultas, dados: dados, analises: analises, pergunta: $('#pergunta').value.trim(), link: linkEstado() };
        mostrarResultado(ultimo);
        history.replaceState(null, '', '#investigar?' + ultimo.link);
        res.scrollIntoView({ behavior: 'smooth', block: 'start' });
      })
      .catch(function (e) { res.innerHTML = '<div class="erro-grande" role="alert"><h2>Não foi possível investigar</h2><p>' + esc(e.message) + '</p></div>'; })
      .then(function () { $('#botao-investigar').disabled = false; });
  }

  function sinal(x, d) { return (x > 0 ? '+' : '') + T.num(x, d); }

  function mostrarResultado(u) {
    var v = DT.VARIAVEIS[u.opcoes.variavel], a = u.analises[0], d0 = u.dados[0];
    var nomeA = u.locais[0].nome, res = $('#resultado');
    if (a.erro) { res.innerHTML = '<div class="erro-grande" role="alert"><h2>Não foi possível analisar</h2><p>' + esc(a.erro) + '</p></div>'; return; }
    var interp = T.interpretar(a, v, nomeA);
    var g = T.grupo([a.inclinacaoAno * 10, a.icAno[0] * 10, a.icAno[1] * 10]);
    var html = '';
    if (d0.aviso) html += '<p class="aviso-pequeno">' + esc(d0.aviso) + '</p>';
    if (d0.origem === 'salvo' && !d0.aviso) html += '<p class="aviso-pequeno">Dados reais da NASA POWER salvos no site em ' + esc(d0.obtidoEm) + ' (estudo de caso).</p>';
    html += '<header class="res-cabecalho"><p class="sobretitulo">Etapa 5 · Análise das tendências</p><h2>' + esc(u.pergunta || (v.nome + ' em ' + nomeA)) + '</h2>' +
      '<p>' + esc(v.nome) + ' · ' + esc(nomeA) + ' (' + descreverGeo(geometria(u.locais[0])) + ') · ' + a.periodo[0] + '–' + a.periodo[1] + ' · ' + (a.escala === 'anual' ? 'médias anuais' : 'meses com ajuste sazonal') + '</p></header>';
    html += '<div class="selos">' +
      '<div class="selo ' + interp.selo + '"><span>Direção</span><b>' + (a.significativa ? (a.direcao === 'aumento' ? '↑ Aumento' : '↓ Diminuição') : '— Sem evidência') + '</b></div>' +
      '<div class="selo"><span>Taxa por década</span><b>' + g[0] + ' ' + v.unidade + '</b><small>IC: ' + g[1] + ' a ' + g[2] + '</small></div>' +
      '<div class="selo"><span>Valor-p</span><b>' + T.valorP(a.pDecisao) + '</b><small>α = ' + T.num(a.alfa, 2) + '</small></div>' +
      '<div class="selo"><span>Observações</span><b>' + a.n + (a.escala === 'anual' ? ' anos' : ' meses') + '</b><small>' + T.num(a.qualidade.percentualAusente, 1) + '% de meses ausentes</small></div></div>';
    html += '<div class="grafico" id="g-serie"></div>';
    html += '<details class="grafico-extra"><summary>Ver anomalias mensais e ciclo sazonal</summary><div class="grafico" id="g-anomalias"></div><div class="grafico" id="g-clima"></div></details>';
    html += '<section class="interpretacao"><p class="sobretitulo">Etapa 6 · Interpretação</p><h3>' + esc(interp.titulo) + '</h3>' + interp.paragrafos.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</section>';
    if (u.analises.length > 1) html += comparacaoHtml(u, v);
    html += painelHtml(a, v, d0, u);
    html += '<section class="descobertas"><p class="sobretitulo">Etapa 7 · Apresente as descobertas</p><div class="acoes">' +
      '<button class="botao" type="button" id="b-imprimir">Relatório (imprimir ou PDF)</button>' +
      '<button class="botao secundario" type="button" id="b-csv">Baixar dados (CSV)</button>' +
      '<button class="botao secundario" type="button" id="b-link">Copiar link desta investigação</button></div>' +
      '<p class="nota" id="status-link" aria-live="polite"></p>' +
      '<p><b>Próximas perguntas:</b> ' + (DT.assistente.RELACIONADAS[u.opcoes.variavel] || []).map(function (k) { return '<button type="button" class="chip" data-trocar-var="' + k + '">' + esc(DT.VARIAVEIS[k].nome) + '</button>'; }).join(' ') +
      (u.analises.length === 1 ? ' <button type="button" class="chip" data-ativar-comparacao>Comparar com outra região</button>' : '') + '</p></section>';
    res.innerHTML = html;
    graficos(u, v);
    $('#b-imprimir').addEventListener('click', function () { window.print(); });
    $('#b-csv').addEventListener('click', function () { baixarCsv(u, v); });
    $('#b-link').addEventListener('click', function () {
      var url = location.href.split('#')[0] + '#investigar?' + u.link;
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { $('#status-link').textContent = 'Link copiado.'; }, function () { $('#status-link').textContent = url; });
    });
  }

  function painelHtml(a, v, d, u) {
    var r = a.regressao, f = function (x) { return T.grupo([x * 10])[0]; };
    var linhas = [
      ['Direção da tendência', a.significativa ? a.direcao : 'sem evidência suficiente'],
      ['Inclinação (' + (a.escala === 'anual' ? 'Theil-Sen' : 'regressão nas anomalias') + ')', f(a.inclinacaoAno) + ' ' + v.unidade + '/década'],
      ['Intervalo de confiança ' + Math.round((1 - a.alfa) * 100) + '%', f(a.icAno[0]) + ' a ' + f(a.icAno[1]) + ' ' + v.unidade + '/década'],
      [a.escala === 'anual' ? 'Mann-Kendall' : 'Mann-Kendall sazonal', 'S = ' + (a.mk || a.mkSazonal).s + ', Z = ' + T.num((a.mk || a.mkSazonal).z, 2) + ', valor-p = ' + T.valorP((a.mk || a.mkSazonal).p) + (a.mk ? ', τ = ' + T.num(a.mk.tau, 2) : '')],
    ];
    if (a.tfpw) linhas.push(['Mann-Kendall com pré-branqueamento', 'Z = ' + T.num(a.tfpw.z, 2) + ', valor-p = ' + T.valorP(a.tfpw.p)]);
    if (a.escala === 'mensal') linhas.push(['Inclinação de Sen sazonal', f(a.mkSazonal.inclinacaoSen) + ' ' + v.unidade + '/década']);
    linhas.push(['Regressão linear', f(r.inclinacao) + ' ' + v.unidade + '/década, IC ' + f(r.icInferior) + ' a ' + f(r.icSuperior) + ', valor-p = ' + T.valorP(r.p) + ', R² = ' + T.num(r.r2, 2)]);
    if (r.ajustado) linhas.push(['Regressão ajustada por autocorrelação', 'n efetivo ≈ ' + T.num(r.ajustado.nEfetivo, 1) + ', IC ' + f(r.ajustado.icInferior) + ' a ' + f(r.ajustado.icSuperior) + ', valor-p = ' + T.valorP(r.ajustado.p)]);
    linhas.push(['Autocorrelação dos resíduos (r₁)', T.num(a.r1, 2) + (a.limiteR1 ? ' (limite ±' + T.num(a.limiteR1, 2) + ')' : '')]);
    linhas.push(['Mudança total no período', T.grupo([a.mudancaTotal])[0] + ' ' + v.unidade + ' (' + T.num(a.razaoVariabilidade, 1) + '× a variação típica entre anos)']);
    linhas.push(['Nível de significância', 'α = ' + T.num(a.alfa, 2)]);
    linhas.push(['Período e observações', a.periodo[0] + '–' + a.periodo[1] + ', ' + a.n + (a.escala === 'anual' ? ' anos completos' : ' meses')]);
    linhas.push(['Meses ausentes', a.qualidade.ausentes + ' de ' + a.qualidade.total + ' (' + T.num(a.qualidade.percentualAusente, 1) + '%)']);
    linhas.push(['Força do ciclo sazonal', T.num(a.forcaSazonal * 100, 0) + '% da variação mensal']);
    linhas.push(['Fonte dos dados', 'NASA POWER (' + esc((d.fontes || []).join(', ')) + '), ' + d.pontosDeGrade + ' ponto(s) de grade, obtido em ' + esc(d.obtidoEm) + ' · <a href="' + esc(d.url) + '" target="_blank" rel="noopener">consulta original</a>']);
    var avisos = a.avisos.slice();
    if (u.analises.length > 1) avisos.push('Você está comparando duas regiões: com mais testes, aumenta a chance de um resultado "significativo" por acaso.');
    var lim = ['Reanálise combina observações e modelo: não é medição direta. Em regiões com poucas estações, a incerteza é maior.',
      'Resolução de cerca de 50 km: o resultado representa a célula (ou a média da área), não um ponto exato.',
      'Tendência no período escolhido não garante que continue no futuro. Mudar o período pode mudar o resultado.',
      'Associação não é causa: o resultado mostra o que mudou, não por quê.'];
    var caso = u.consultas[0].casoId && casoPorId(u.consultas[0].casoId);
    if (caso) lim.unshift(caso.limitacoes);
    return '<section class="painel"><h3>Painel estatístico</h3><div class="tabela-rolagem"><table><tbody>' + linhas.map(function (l) { return '<tr><th scope="row">' + l[0] + '</th><td>' + l[1] + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      (avisos.length ? '<h3>Avisos</h3><ul class="avisos">' + avisos.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
      '<h3>Limitações</h3><ul>' + lim.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>';
  }

  function comparacaoHtml(u, v) {
    var linhas = u.analises.map(function (a, i) {
      if (a.erro) return '<tr><td>' + esc(u.locais[i].nome) + '</td><td colspan="4">' + esc(a.erro) + '</td></tr>';
      var g = T.grupo([a.inclinacaoAno * 10, a.icAno[0] * 10, a.icAno[1] * 10]);
      return '<tr><td><b style="color:' + CORES[i ? 'b' : 'a'] + '">' + (i ? 'B' : 'A') + '</b> ' + esc(u.locais[i].nome) + '</td><td>' + (a.significativa ? a.direcao : 'sem evidência') + '</td><td>' + g[0] + '</td><td>' + g[1] + ' a ' + g[2] + '</td><td>' + T.valorP(a.pDecisao) + '</td></tr>';
    });
    var a = u.analises[0], b = u.analises[1], sobre = '';
    if (!a.erro && !b.erro) sobre = (a.icAno[0] <= b.icAno[1] && b.icAno[0] <= a.icAno[1]) ? 'Os intervalos de confiança se sobrepõem: não dá para afirmar que as taxas das duas regiões são diferentes.' : 'Os intervalos de confiança não se sobrepõem: há indício de que as taxas das duas regiões são diferentes.';
    return '<section class="comparacao"><h3>Comparação entre regiões</h3><div class="tabela-rolagem"><table><thead><tr><th>Região</th><th>Direção</th><th>' + v.unidade + '/década</th><th>IC</th><th>Valor-p</th></tr></thead><tbody>' + linhas.join('') + '</tbody></table></div><p>' + sobre + '</p></section>';
  }

  function graficos(u, v) {
    if (typeof Plotly === 'undefined') { $('#g-serie').innerHTML = '<p class="erro">Não foi possível carregar a biblioteca de gráficos.</p>'; return; }
    var cfg = { responsive: true, displaylogo: false, modeBarButtonsToRemove: ['lasso2d', 'select2d'] };
    var base = { separators: ',.', margin: { t: 40, r: 10, b: 40, l: 55 }, legend: { orientation: 'h', y: -0.18 }, font: { family: 'system-ui, sans-serif', size: 13 }, paper_bgcolor: 'rgba(0,0,0,0)', plot_bgcolor: '#fff' };
    var traces = [];
    u.analises.forEach(function (a, i) {
      if (a.erro) return;
      var cor = CORES[i ? 'b' : 'a'], rot = u.analises.length > 1 ? (i ? 'B: ' : 'A: ') : '';
      if (a.escala === 'anual') {
        var x = a.anuais.map(function (p) { return p.ano; }), y = a.anuais.map(function (p) { return p.valor; });
        traces.push({ x: x, y: y, name: rot + 'Média anual', mode: 'lines+markers', line: { color: cor, width: 2 }, marker: { size: 5 } });
        traces.push({ x: [x[0], x[x.length - 1]], y: [a.sen.intercepto + a.sen.inclinacao * x[0], a.sen.intercepto + a.sen.inclinacao * x[x.length - 1]], name: rot + 'Tendência (Theil-Sen)', mode: 'lines', line: { color: i ? cor : CORES.tendencia, width: 3, dash: i ? 'dash' : 'solid' } });
        if (i === 0) {
          var r = a.regressao, xm = E.media(x), sxx = x.reduce(function (s, xi) { return s + (xi - xm) * (xi - xm); }, 0);
          var se = Math.sqrt(r.residuos.reduce(function (s, e) { return s + e * e; }, 0) / (x.length - 2)), tc = E.tInv(1 - a.alfa / 2, x.length - 2);
          var sup = x.map(function (xi) { return r.intercepto + r.inclinacao * xi + tc * se * Math.sqrt(1 / x.length + (xi - xm) * (xi - xm) / sxx); });
          var inf = x.map(function (xi) { return r.intercepto + r.inclinacao * xi - tc * se * Math.sqrt(1 / x.length + (xi - xm) * (xi - xm) / sxx); });
          traces.push({ x: x.concat(x.slice().reverse()), y: sup.concat(inf.reverse()), name: 'Faixa de confiança da regressão', fill: 'toself', fillcolor: 'rgba(108,117,125,0.15)', line: { width: 0 }, hoverinfo: 'skip' });
          traces.push({ x: x, y: x.map(function (xi) { return r.intercepto + r.inclinacao * xi; }), name: 'Regressão linear', mode: 'lines', line: { color: CORES.ols, width: 1.5, dash: 'dot' } });
        }
      } else {
        var xa = a.anomalias.map(function (p) { return p.t; }), ya = a.anomalias.map(function (p) { return p.anomalia; });
        traces.push({ x: xa, y: ya, name: rot + 'Anomalia mensal', mode: 'lines', line: { color: cor, width: 1 }, opacity: 0.75 });
        traces.push({ x: [xa[0], xa[xa.length - 1]], y: [a.regressao.intercepto + a.regressao.inclinacao * xa[0], a.regressao.intercepto + a.regressao.inclinacao * xa[xa.length - 1]], name: rot + 'Tendência', mode: 'lines', line: { color: i ? cor : CORES.tendencia, width: 3, dash: i ? 'dash' : 'solid' } });
      }
    });
    var a0 = u.analises[0];
    Plotly.newPlot('g-serie', traces, Object.assign({}, base, { title: { text: a0.escala === 'anual' ? 'Etapa 4 · Série histórica (médias anuais)' : 'Etapa 4 · Anomalias mensais (referência ' + a0.refInicio + '–' + a0.refFim + ')', font: { size: 15 } }, yaxis: { title: { text: (a0.escala === 'anual' ? '' : 'Anomalia, ') + v.unidade } } }), cfg);

    var anos = {};
    a0.anomalias.forEach(function (p) { (anos[p.ano] = anos[p.ano] || []).push(p.anomalia); });
    var xs = Object.keys(anos).map(Number).filter(function (k) { return anos[k].length === 12; }), ys = xs.map(function (k) { return E.media(anos[k]); });
    Plotly.newPlot('g-anomalias', [{ x: xs, y: ys, type: 'bar', marker: { color: ys.map(function (y) { return y >= 0 ? '#d9622b' : '#0b5cad'; }) }, name: 'Anomalia anual' }],
      Object.assign({}, base, { title: { text: 'Anomalia anual em relação a ' + u.analises[0].refInicio + '–' + u.analises[0].refFim, font: { size: 15 } }, yaxis: { title: { text: v.unidade } }, showlegend: false }), cfg);
    var regs = u.dados[0].registros.filter(function (r) { return r.ano >= u.opcoes.inicio && r.ano <= u.opcoes.fim; });
    var clima = E.climatologiaMensal(regs, -Infinity, Infinity), meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
    Plotly.newPlot('g-clima', [{ x: meses, y: clima, type: 'bar', marker: { color: '#2e8b57' }, name: 'Média do mês' }],
      Object.assign({}, base, { title: { text: 'Ciclo sazonal médio (' + u.opcoes.inicio + '–' + u.opcoes.fim + ')', font: { size: 15 } }, yaxis: { title: { text: v.unidade } }, showlegend: false }), cfg);
  }

  function baixarCsv(u, v) {
    var linhas = ['# Detetive de Tendências — ' + v.nome + ' (' + v.unidade + ')', '# Fonte: NASA POWER — ' + u.dados.map(function (d) { return d.url; }).join(' ; '), 'regiao,ano,mes,valor'];
    u.dados.forEach(function (d, i) {
      d.registros.forEach(function (r) { if (r.ano >= u.opcoes.inicio && r.ano <= u.opcoes.fim) linhas.push('"' + u.locais[i].nome.replace(/"/g, "'").replace(/^[=+\-@\t\r]/, "'$&") + '",' + r.ano + ',' + r.mes + ',' + (r.valor === null ? '' : r.valor.toFixed(4))); });
    });
    var blob = new Blob([linhas.join('\n')], { type: 'text/csv;charset=utf-8' }), a = el('a', { href: URL.createObjectURL(blob), download: 'detetive-' + u.opcoes.variavel + '-' + u.opcoes.inicio + '-' + u.opcoes.fim + '.csv' });
    document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- Link compartilhável ---------- */
  function codLocal(l) {
    if (l.regiao) return 'r:' + l.regiao.id;
    return 'p:' + l.centro[0] + ',' + l.centro[1] + ':' + encodeURIComponent(l.nome);
  }
  function linkEstado() {
    var o = lerOpcoes(), p = new URLSearchParams({ v: o.variavel, i: o.inicio, f: o.fim, e: o.escala, a: o.alfa, m: modo(), l: lado() });
    if (locais.a) p.set('A', codLocal(locais.a)); if (locais.b) p.set('B', codLocal(locais.b));
    var q = $('#pergunta').value.trim(); if (q) p.set('q', q);
    return p.toString();
  }
  var linkAplicado = null;
  function aplicarLink(qs) {
    if (qs === linkAplicado) return; linkAplicado = qs;
    var p = new URLSearchParams(qs);
    if (!p.get('A')) return;
    if (p.get('v') && DT.VARIAVEIS[p.get('v')]) { $('#variavel').value = p.get('v'); atualizarVariavel(); }
    ['i:#ano-inicio', 'f:#ano-fim', 'e:#escala', 'a:#alfa'].forEach(function (s) { var k = s.split(':'); if (p.get(k[0])) $(k[1]).value = p.get(k[0]); });
    if (p.get('m')) { $('input[name=modo][value=' + (p.get('m') === 'area' ? 'area' : 'ponto') + ']').checked = true; $('#campo-lado').hidden = p.get('m') !== 'area'; }
    if (p.get('l')) { $('#lado').value = p.get('l'); $('#lado-valor').textContent = p.get('l'); }
    if (p.get('q')) $('#pergunta').value = p.get('q');
    var dec = function (s) {
      if (!s) return null;
      if (s.indexOf('r:') === 0) { var r = regiaoPorId(s.slice(2)); return r && { nome: r.nome, regiao: r, centro: r.area ? [(r.area[0] + r.area[2]) / 2, (r.area[1] + r.area[3]) / 2] : r.ponto }; }
      var partes = s.slice(2).split(':'), c = partes[0].split(',').map(Number);
      return isFinite(c[0]) && isFinite(c[1]) ? { nome: decodeURIComponent(partes[1] || 'Ponto escolhido'), centro: c } : null;
    };
    var A = dec(p.get('A')), B = dec(p.get('B'));
    if (!A) return;
    $('#comparar').checked = !!B; $('#dica-comparar').hidden = !B;
    definirLocal('a', A); definirLocal('b', B);
    if (A.regiao) $('#regiao-pronta').value = A.regiao.id;
    investigar();
  }

  /* ---------- Casos ---------- */
  function abrirCaso(id) {
    var c = casoPorId(id), r = regiaoPorId(c.regiao);
    $('#pergunta').value = c.pergunta;
    $('#variavel').value = c.variavel; atualizarVariavel();
    $('#ano-inicio').value = 1981; $('#ano-fim').value = 2025; $('#escala').value = 'anual'; $('#alfa').value = '0.05';
    $('#comparar').checked = false; $('#dica-comparar').hidden = true; definirLocal('b', null);
    $('#regiao-pronta').value = r.id;
    linkAplicado = null;
    if (location.hash.split('?')[0] !== '#investigar') location.hash = '#investigar';
    setTimeout(function () { if (mapa) mapa.invalidateSize(); usarRegiaoPronta('a', r); investigar({ salvo: true }); }, 60);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-abrir-caso]');
    if (b) { e.preventDefault(); abrirCaso(b.getAttribute('data-abrir-caso')); return; }
    var l = e.target.closest('[data-caso-link]');
    if (l) { e.preventDefault(); abrirCaso(l.getAttribute('data-caso-link')); return; }
    var tv = e.target.closest('[data-trocar-var]');
    if (tv) { $('#variavel').value = tv.getAttribute('data-trocar-var'); atualizarVariavel(); $('#pergunta').value = ''; investigar(); return; }
    if (e.target.closest('[data-ativar-comparacao]')) { $('#comparar').checked = true; $('#dica-comparar').hidden = false; $('#mapa').scrollIntoView({ behavior: 'smooth', block: 'center' }); return; }
    var q = e.target.closest('[data-pergunta]');
    if (q) { $('#chat-entrada').value = q.getAttribute('data-pergunta'); perguntar(); }
  });

  /* ---------- Assistente ---------- */
  function falar(quem, html) {
    var m = el('div', { class: 'msg ' + quem }, html);
    $('#chat').appendChild(m); m.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    return m;
  }

  function perguntar() {
    var q = $('#chat-entrada').value.trim(); if (!q) return;
    $('#chat-entrada').value = '';
    falar('usuario', esc(q));
    var e = DT.assistente.entender(q, DT);
    if (e.tipo === 'conceito') { falar('bot', '<b>' + esc(e.conceito[0]) + ':</b> ' + esc(e.conceito[1]) + ' <a href="#glossario">Ver glossário</a>'); return; }
    if (e.tipo === 'desconhecido') { falar('bot', 'Não entendi. Diga <b>o que</b> quer investigar (temperatura, chuva, umidade, água no solo, vento, radiação, nuvens, oceano) e <b>onde</b> (ex.: Amazônia, Nordeste, São Paulo, Curitiba). Também explico termos: pergunte "o que é valor-p?".'); return; }
    if (!e.variavel) { falar('bot', 'Entendi o lugar, mas não a variável. Qual destas?' + ' ' + ['T2M', 'PRECTOTCORR', 'RH2M', 'GWETROOT'].map(function (k) { return '<button class="chip" data-pergunta="' + esc(DT.VARIAVEIS[k].nome + ' ' + q) + '">' + esc(DT.VARIAVEIS[k].nome) + '</button>'; }).join(' ')); return; }
    if (!e.regiao && !e.lugarLivre) { falar('bot', 'Entendi a variável (' + esc(DT.VARIAVEIS[e.variavel].nome) + '), mas não o lugar. Escreva o nome com letra maiúscula (ex.: "em Belém") ou escolha no mapa da página <a href="#investigar">Investigar</a>.'); return; }
    var aguarde = falar('bot', '<span class="spinner"></span> Investigando…');
    var local = e.regiao ? Promise.resolve({ nome: e.regiao.nome, regiao: e.regiao, centro: e.regiao.area ? [(e.regiao.area[0] + e.regiao.area[2]) / 2, (e.regiao.area[1] + e.regiao.area[3]) / 2] : e.regiao.ponto }) : geocodificar(e.lugarLivre);
    local.then(function (loc) {
      var g = loc.regiao ? (loc.regiao.area ? { area: loc.regiao.area } : { ponto: loc.regiao.ponto }) : { ponto: loc.centro };
      var c = { variavel: e.variavel, inicio: e.inicio, fim: e.fim }; if (g.area) c.area = g.area; else c.ponto = g.ponto;
      var caso = DT.CASOS.filter(function (k) { return loc.regiao && k.regiao === loc.regiao.id && k.variavel === e.variavel; })[0];
      if (caso) c.casoId = caso.id;
      return DT.nasa.buscar(c).then(function (d) {
        var a = E.analisar(d.registros, { escala: 'anual', alfa: 0.05, anoInicio: e.inicio, anoFim: e.fim });
        var v = DT.VARIAVEIS[e.variavel], it = T.interpretar(a, v, loc.nome);
        var passos = '<ol class="passos"><li><b>Região:</b> ' + esc(loc.nome) + ' (' + descreverGeo(g) + ').</li>' +
          '<li><b>Variável:</b> ' + esc(v.nome) + ' (' + v.unidade + '). ' + esc(v.definicao) + '</li>' +
          '<li><b>Fonte:</b> NASA POWER (' + esc((d.fontes || []).join(', ')) + ')' + (d.origem === 'salvo' ? ', dados salvos em ' + esc(d.obtidoEm) : '') + '.</li>' +
          '<li><b>Período:</b> ' + e.inicio + '–' + e.fim + (e.periodoInformado ? '' : ' (todo o período disponível; diga "desde 2000" para mudar)') + '.</li>' +
          '<li><b>Método:</b> médias anuais, Mann-Kendall e Theil-Sen, α = 0,05.</li></ol>';
        aguarde.innerHTML = passos + '<p><b>' + esc(it.titulo) + '.</b></p>' + it.paragrafos.map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') +
          (a.avisos.length ? '<p class="nota">' + a.avisos.map(esc).join(' ') + '</p>' : '') +
          '<p class="nota">Limitação: reanálise com resolução de ~50 km; não é medição direta de estação.</p>' +
          '<p><button class="chip" data-abrir-assistente>Ver gráficos e painel completo</button> ' +
          (DT.assistente.RELACIONADAS[e.variavel] || []).slice(0, 2).map(function (k) { return '<button class="chip" data-pergunta="' + esc(DT.VARIAVEIS[k].nome + ' em ' + (e.regiao ? e.regiao.chaves[0] : e.lugarLivre) + (e.periodoInformado ? ' entre ' + e.inicio + ' e ' + e.fim : '')) + '">E ' + esc(DT.VARIAVEIS[k].nome.toLowerCase()) + '?</button>'; }).join(' ') + '</p>';
        aguarde.querySelector('[data-abrir-assistente]').addEventListener('click', function () {
          $('#pergunta').value = q; $('#variavel').value = e.variavel; atualizarVariavel();
          $('#ano-inicio').value = e.inicio; $('#ano-fim').value = e.fim; $('#escala').value = 'anual'; $('#alfa').value = '0.05';
          $('#comparar').checked = false; definirLocal('b', null);
          location.hash = '#investigar';
          setTimeout(function () {
            if (loc.regiao) { $('#regiao-pronta').value = loc.regiao.id; usarRegiaoPronta('a', loc.regiao); }
            else { $('input[name=modo][value=ponto]').checked = true; $('#campo-lado').hidden = true; definirLocal('a', loc); if (mapa) mapa.setView(loc.centro, 6); }
            investigar();
          }, 80);
        });
      });
    }).catch(function (err) { aguarde.innerHTML = esc(err.message); });
  }
  $('#chat-form').addEventListener('submit', function (e) { e.preventDefault(); perguntar(); });

  /* ---------- Início ---------- */
  montarEstatico();
  iniciarMapa();
  ligarFormulario();
  falar('bot', 'Olá! Sou o assistente do Detetive. Pergunte, por exemplo: <i>"A temperatura da Amazônia está aumentando?"</i>');
  mostrarPagina();
})();
