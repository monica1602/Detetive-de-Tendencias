/* Detetive de Tendências — formatação e texto em linguagem simples.
   Todo número citado vem do resultado calculado por DT.estat.analisar. */
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { raiz.DT = raiz.DT || {}; raiz.DT.texto = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function casas(x, sig) {
    if (!isFinite(x) || x === 0) return 2;
    return Math.min(5, Math.max(0, (sig || 2) - 1 - Math.floor(Math.log10(Math.abs(x)))));
  }
  function num(x, d) {
    if (!isFinite(x)) return '—';
    return x.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  /* Formata vários números com as mesmas casas decimais, guiadas pelo maior. */
  function grupo(lista, sig) {
    var m = Math.max.apply(null, lista.filter(isFinite).map(Math.abs).concat([0]));
    var d = Math.min(4, Math.max(casas(m || 1, sig || 2), casas(Math.abs(lista[0]) || m || 1, 1)));
    return lista.map(function (x) { return (x > 0 ? '+' : '') + num(x, d); });
  }
  function valorP(p) {
    if (!isFinite(p)) return '—';
    if (p < 0.0001) return '< 0,0001';
    return num(p, p < 0.01 ? 4 : 3);
  }

  function praticidade(razao) {
    if (razao < 0.5) return 'pequena perto da variação natural de um ano para outro';
    if (razao < 1.5) return 'parecida com a variação natural de um ano para outro';
    return 'maior que a variação natural típica de um ano para outro';
  }

  /* Resumo em linguagem simples. info: {nome, unidade}; local: texto. */
  function interpretar(r, info, local) {
    if (r.erro) return { titulo: 'Não foi possível analisar', paragrafos: [r.erro], selo: 'erro' };
    var f = grupo([r.inclinacaoAno * 10, r.icAno[0] * 10, r.icAno[1] * 10, r.mudancaTotal]);
    var un = info.unidade, anos = r.periodo[1] - r.periodo[0] + 1, alfa = num(r.alfa, 2);
    var p = [], titulo, selo;
    if (r.significativa) {
      selo = r.direcao === 'aumento' ? 'aumento' : 'diminuicao';
      titulo = 'Tendência de ' + r.direcao + ' estatisticamente significativa';
      p.push('Há evidência estatística de ' + r.direcao + ' de ' + info.nome.toLowerCase() + ' em ' + local + ' entre ' + r.periodo[0] + ' e ' + r.periodo[1] + ' (' + anos + ' anos).');
    } else {
      selo = 'sem';
      titulo = 'Sem evidência estatística suficiente de tendência';
      p.push('Os dados de ' + local + ' entre ' + r.periodo[0] + ' e ' + r.periodo[1] + ' não mostram evidência suficiente de tendência em ' + info.nome.toLowerCase() + ' (valor-p = ' + valorP(r.pDecisao) + ', maior que α = ' + alfa + '). Isso não prova que nada mudou: a mudança pode ser pequena diante da variabilidade natural ou o período pode ser curto.');
    }
    p.push('Taxa estimada: ' + f[0] + ' ' + un + ' por década (intervalo de confiança de ' + Math.round((1 - r.alfa) * 100) + '%: ' + f[1] + ' a ' + f[2] + '). Somando o período todo, a mudança estimada é de ' + f[3] + ' ' + un + ', ' + praticidade(r.razaoVariabilidade) + '.');
    if (r.significativa) p.push('Valor-p = ' + valorP(r.pDecisao) + ' (menor que α = ' + alfa + '): se não houvesse tendência, seria muito improvável ver uma mudança tão consistente.');
    p.push('Este resultado mostra o que mudou e quanto, não por que mudou. Associação estatística não é causa.');
    return { titulo: titulo, paragrafos: p, selo: selo };
  }

  return { num: num, casas: casas, grupo: grupo, valorP: valorP, praticidade: praticidade, interpretar: interpretar };
});
