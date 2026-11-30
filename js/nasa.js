/* Detetive de Tendências — acesso à API NASA POWER (mensal), com plano B
   usando os dados reais salvos em dados/casos.json. */
(function (raiz) {
  var DT = raiz.DT = raiz.DT || {};
  var BASE = 'https://power.larc.nasa.gov/api/temporal/monthly/';
  var cache = {};
  var casosSalvos = null;

  function montarUrl(consulta) {
    var p = new URLSearchParams({ parameters: consulta.variavel, community: 'AG', start: consulta.inicio, end: consulta.fim, format: 'JSON' });
    if (consulta.area) {
      var a = consulta.area;
      p.set('latitude-min', a[0]); p.set('longitude-min', a[1]); p.set('latitude-max', a[2]); p.set('longitude-max', a[3]);
      return BASE + 'regional?' + p.toString();
    }
    p.set('latitude', consulta.ponto[0].toFixed(4)); p.set('longitude', consulta.ponto[1].toFixed(4));
    return BASE + 'point?' + p.toString();
  }

  /* Média ponderada por cos(latitude) dos pontos de grade válidos (−999 = ausente). */
  function mediaEspacial(features, variavel) {
    var acum = {};
    features.forEach(function (f) {
      var peso = Math.cos(f.geometry.coordinates[1] * Math.PI / 180);
      var serie = f.properties.parameter[variavel] || {};
      Object.keys(serie).forEach(function (k) {
        var v = serie[k];
        if (k.slice(4) === '13' || v === -999 || v === null) return;
        var a = acum[k] || (acum[k] = [0, 0]);
        a[0] += v * peso; a[1] += peso;
      });
    });
    var r = {};
    Object.keys(acum).forEach(function (k) { r[k] = acum[k][0] / acum[k][1]; });
    return r;
  }

  function paraRegistros(mensal, inicio, fim) {
    var regs = [];
    for (var ano = inicio; ano <= fim; ano++) for (var mes = 1; mes <= 12; mes++) {
      var v = mensal[ano + (mes < 10 ? '0' : '') + mes];
      regs.push({ ano: ano, mes: mes, valor: v === undefined || v === null ? null : v });
    }
    return regs;
  }

  function validar(c) {
    var v = DT.VARIAVEIS[c.variavel];
    if (!v) return 'Escolha uma variável.';
    if (!(c.inicio >= v.inicio && c.fim <= DT.ANO_MAX && c.fim > c.inicio)) return 'Para ' + v.nome + ', o período deve ficar entre ' + v.inicio + ' e ' + DT.ANO_MAX + '.';
    if (c.fim - c.inicio + 1 < 10) return 'Escolha pelo menos 10 anos para investigar uma tendência.';
    if (c.area) {
      var dl = c.area[2] - c.area[0], dn = c.area[3] - c.area[1];
      if (dl < 2 - 1e-6 || dn < 2 - 1e-6 || dl > 10 + 1e-6 || dn > 10 + 1e-6) return 'A área deve ter entre 2° e 10° de lado (limite da API NASA POWER).';
      if (c.area[0] < -90 || c.area[2] > 90) return 'A área passa dos polos. Escolha um lugar mais perto do equador.';
    } else if (!c.ponto) return 'Escolha um local no mapa.';
    return null;
  }

  function carregarCasos() {
    if (casosSalvos) return Promise.resolve(casosSalvos);
    return fetch('dados/casos.json').then(function (r) {
      if (!r.ok) throw new Error('casos.json indisponível');
      return r.json();
    }).then(function (d) { casosSalvos = d; return d; });
  }

  /* Dados salvos de um estudo de caso, recortados ao período pedido. */
  function dadosDoCaso(id, inicio, fim) {
    return carregarCasos().then(function (d) {
      var c = d.casos[id];
      if (!c) throw new Error('Caso não encontrado: ' + id);
      var regs = c.valores.map(function (v, i) { return { ano: d.inicio + Math.floor(i / 12), mes: (i % 12) + 1, valor: v }; })
        .filter(function (r) { return r.ano >= (inicio || d.inicio) && r.ano <= (fim || d.fim); });
      return { registros: regs, origem: 'salvo', url: c.url, obtidoEm: d.obtidoEm, fontes: c.fontes, pontosDeGrade: c.pontosDeGrade };
    });
  }

  function comTempoLimite(promessa, ms) {
    return Promise.race([promessa, new Promise(function (_, rej) { setTimeout(function () { rej(new Error('tempo esgotado')); }, ms); })]);
  }

  /* consulta: {variavel, inicio, fim, ponto:[lat,lon]} ou {..., area:[s,o,n,l]}; casoId opcional (plano B). */
  function buscar(consulta) {
    var erro = validar(consulta);
    if (erro) return Promise.reject(new Error(erro));
    var url = montarUrl(consulta);
    if (cache[url]) return Promise.resolve(cache[url]);
    return comTempoLimite(fetch(url), 60000).then(function (r) {
      return r.json().then(function (d) {
        if (!r.ok) throw new Error((d.messages || d.errors || [d.detail || 'Erro ' + r.status]).join(' '));
        return d;
      });
    }).then(function (d) {
      var feats = d.features || [d];
      var mensal = mediaEspacial(feats, consulta.variavel);
      var res = {
        registros: paraRegistros(mensal, consulta.inicio, consulta.fim), origem: 'api', url: url,
        obtidoEm: new Date().toISOString().slice(0, 10), fontes: (d.header && d.header.sources) || [], pontosDeGrade: feats.length
      };
      if (!res.registros.some(function (x) { return x.valor !== null; })) throw new Error('A NASA POWER não tem dados dessa variável para esse local e período.');
      cache[url] = res;
      return res;
    }).catch(function (e) {
      if (consulta.casoId) return dadosDoCaso(consulta.casoId, consulta.inicio, consulta.fim).then(function (r) { r.aviso = 'A API da NASA POWER não respondeu (' + e.message + '). Usando dados reais salvos em ' + r.obtidoEm + '.'; return r; });
      throw new Error(/fetch|network|tempo/i.test(e.message) ? 'Não foi possível falar com a API da NASA POWER (' + e.message + '). Verifique a internet ou abra um dos estudos de caso, que têm dados salvos.' : e.message);
    });
  }

  DT.nasa = { buscar: buscar, montarUrl: montarUrl, mediaEspacial: mediaEspacial, paraRegistros: paraRegistros, validar: validar, dadosDoCaso: dadosDoCaso };
})(typeof self !== 'undefined' ? self : this);
