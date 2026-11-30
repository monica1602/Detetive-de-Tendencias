/* Detetive de Tendências — módulo estatístico (sem dependências).
   Funciona no navegador (window.DT.estat) e no Node (module.exports). */
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { raiz.DT = raiz.DT || {}; raiz.DT.estat = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function soma(a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; }
  function media(a) { return soma(a) / a.length; }
  function desvioPadrao(a) {
    var m = media(a), s = 0;
    for (var i = 0; i < a.length; i++) s += (a[i] - m) * (a[i] - m);
    return Math.sqrt(s / (a.length - 1));
  }
  function mediana(a) {
    var b = a.slice().sort(function (x, y) { return x - y; }), n = b.length;
    return n % 2 ? b[(n - 1) / 2] : (b[n / 2 - 1] + b[n / 2]) / 2;
  }

  /* Distribuição normal padrão (Cody/West, erro < 1e-14). */
  function normalCdf(z) {
    var x = Math.abs(z), c;
    if (x > 37) c = 0;
    else {
      var e = Math.exp(-x * x / 2);
      if (x < 7.07106781186547) {
        var b = 3.52624965998911e-02 * x + 0.700383064443688;
        b = b * x + 6.37396220353165; b = b * x + 33.912866078383;
        b = b * x + 112.079291497871; b = b * x + 221.213596169931;
        b = b * x + 220.206867912376;
        c = e * b;
        b = 8.83883476483184e-02 * x + 1.75566716318264;
        b = b * x + 16.064177579207; b = b * x + 86.7807322029461;
        b = b * x + 296.564248779674; b = b * x + 637.333633378831;
        b = b * x + 793.826512519948; b = b * x + 440.413735824752;
        c = c / b;
      } else {
        var d = x + 0.65; d = x + 4 / d; d = x + 3 / d; d = x + 2 / d; d = x + 1 / d;
        c = e / d / 2.506628274631;
      }
    }
    return z > 0 ? 1 - c : c;
  }

  /* Inversa da normal padrão (Acklam, refinada com um passo de Halley). */
  function normalInv(p) {
    if (p <= 0) return -Infinity; if (p >= 1) return Infinity;
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    var q, r, x, pl = 0.02425;
    if (p < pl) { q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    else if (p <= 1 - pl) { q = p - 0.5; r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
    else { q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    var e = normalCdf(x) - p, u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2);
    return x - u / (1 + x * u / 2);
  }

  function lnGama(z) {
    var g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
    var x = z, y = z, t = x + 5.5; t -= (x + 0.5) * Math.log(t);
    var s = 1.000000000190015;
    for (var j = 0; j < 6; j++) s += g[j] / ++y;
    return -t + Math.log(2.5066282746310005 * s / x);
  }
  function betaCf(a, b, x) {
    var qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap, MIN = 1e-300;
    if (Math.abs(d) < MIN) d = MIN; d = 1 / d; var h = d;
    for (var m = 1; m <= 300; m++) {
      var m2 = 2 * m, aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < MIN) d = MIN; c = 1 + aa / c; if (Math.abs(c) < MIN) c = MIN;
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < MIN) d = MIN; c = 1 + aa / c; if (Math.abs(c) < MIN) c = MIN;
      d = 1 / d; var del = d * c; h *= del;
      if (Math.abs(del - 1) < 3e-16) break;
    }
    return h;
  }
  function betaInc(a, b, x) {
    if (x <= 0) return 0; if (x >= 1) return 1;
    var bt = Math.exp(lnGama(a + b) - lnGama(a) - lnGama(b) + a * Math.log(x) + b * Math.log(1 - x));
    return x < (a + 1) / (a + b + 2) ? bt * betaCf(a, b, x) / a : 1 - bt * betaCf(b, a, 1 - x) / b;
  }
  /* Distribuição t de Student. */
  function tCdf(t, gl) {
    var p = 0.5 * betaInc(gl / 2, 0.5, gl / (gl + t * t));
    return t > 0 ? 1 - p : p;
  }
  function tInv(p, gl) {
    var lo = -1e3, hi = 1e3;
    for (var i = 0; i < 200; i++) { var m = (lo + hi) / 2; if (tCdf(m, gl) < p) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }

  /* Autocorrelação de defasagem k (estimador usual, denominador n). */
  function autocorrelacao(a, k) {
    k = k || 1;
    var m = media(a), num = 0, den = 0;
    for (var i = 0; i < a.length; i++) { den += (a[i] - m) * (a[i] - m); if (i >= k) num += (a[i] - m) * (a[i - k] - m); }
    return den === 0 ? 0 : num / den;
  }

  /* Regressão linear por mínimos quadrados, com IC pela t de Student.
     Inclui IC ajustado por autocorrelação (n efetivo, Santer et al. 2000). */
  function regressaoLinear(x, y, alfa) {
    alfa = alfa || 0.05;
    var n = x.length, mx = media(x), my = media(y), sxx = 0, sxy = 0, syy = 0;
    for (var i = 0; i < n; i++) { sxx += (x[i] - mx) * (x[i] - mx); sxy += (x[i] - mx) * (y[i] - my); syy += (y[i] - my) * (y[i] - my); }
    var b = sxy / sxx, a = my - b * mx, res = [], sse = 0;
    for (i = 0; i < n; i++) { var r = y[i] - (a + b * x[i]); res.push(r); sse += r * r; }
    var gl = n - 2, ep = Math.sqrt(sse / gl / sxx), t = b / ep;
    var tc = tInv(1 - alfa / 2, gl), p = 2 * (1 - tCdf(Math.abs(t), gl));
    var r1 = autocorrelacao(res, 1);
    var nEf = r1 > 0 ? n * (1 - r1) / (1 + r1) : n;
    var ajuste = null;
    if (nEf - 2 >= 1) {
      var glA = nEf - 2, epA = Math.sqrt(sse / glA / sxx), tA = b / epA, tcA = tInv(1 - alfa / 2, glA);
      ajuste = { nEfetivo: nEf, erroPadrao: epA, p: 2 * (1 - tCdf(Math.abs(tA), glA)), icInferior: b - tcA * epA, icSuperior: b + tcA * epA };
    }
    return {
      n: n, inclinacao: b, intercepto: a, erroPadrao: ep, t: t, p: p,
      icInferior: b - tc * ep, icSuperior: b + tc * ep, r2: syy ? 1 - sse / syy : 0,
      autocorrResiduos: r1, ajustado: ajuste, residuos: res
    };
  }

  function mkScore(y) {
    var s = 0, n = y.length;
    for (var k = 0; k < n - 1; k++) for (var j = k + 1; j < n; j++) s += Math.sign(y[j] - y[k]);
    return s;
  }
  function mkVariancia(y) {
    var n = y.length, cont = {}, v = n * (n - 1) * (2 * n + 5);
    for (var i = 0; i < n; i++) cont[y[i]] = (cont[y[i]] || 0) + 1;
    Object.keys(cont).forEach(function (k) { var t = cont[k]; if (t > 1) v -= t * (t - 1) * (2 * t + 5); });
    return v / 18;
  }
  function mkZ(s, v) { return s > 0 ? (s - 1) / Math.sqrt(v) : s < 0 ? (s + 1) / Math.sqrt(v) : 0; }

  /* Teste de Mann-Kendall (bilateral, com correção de empates e de continuidade). */
  function mannKendall(y) {
    var n = y.length, s = mkScore(y), v = mkVariancia(y), z = mkZ(s, v);
    return { n: n, s: s, variancia: v, z: z, p: 2 * (1 - normalCdf(Math.abs(z))), tau: s / (0.5 * n * (n - 1)) };
  }

  function inclinacoesPareadas(x, y) {
    var r = [];
    for (var i = 0; i < x.length - 1; i++) for (var j = i + 1; j < x.length; j++) if (x[j] !== x[i]) r.push((y[j] - y[i]) / (x[j] - x[i]));
    return r.sort(function (a, b) { return a - b; });
  }
  /* Estimador de Theil-Sen com IC (Sen 1968 / Gilbert 1987, como scipy.stats.theilslopes). */
  function theilSen(x, y, alfa) {
    alfa = alfa || 0.05;
    var sl = inclinacoesPareadas(x, y), b = mediana(sl), N = sl.length;
    var z = normalInv(1 - alfa / 2), C = z * Math.sqrt(mkVariancia(y));
    var mx = mediana(x), my = mediana(y);
    var ru = Math.round((N + C) / 2), rl = Math.round((N - C) / 2) - 1;
    ru = Math.min(Math.max(ru, 0), N - 1); rl = Math.min(Math.max(rl, 0), N - 1);
    return { inclinacao: b, intercepto: my - b * mx, icInferior: sl[rl], icSuperior: sl[ru], pares: N };
  }

  /* Mann-Kendall com pré-branqueamento livre de tendência (Yue & Wang 2002). */
  function mannKendallTFPW(y) {
    var n = y.length, idx = [];
    for (var i = 0; i < n; i++) idx.push(i + 1);
    var b = mediana(inclinacoesPareadas(idx, y));
    var det = y.map(function (v, i) { return v - (i + 1) * b; });
    var r1 = autocorrelacao(det, 1), w = [];
    for (i = 1; i < n; i++) w.push(det[i] - r1 * det[i - 1] + i * b);
    var r = mannKendall(w); r.r1 = r1;
    return r;
  }

  /* Mann-Kendall sazonal (Hirsch et al. 1982) e inclinação de Sen sazonal.
     matriz[estacao] = [{x: ano, y: valor}, ...] */
  function mannKendallSazonal(matriz) {
    var s = 0, v = 0, inc = [], n = 0;
    matriz.forEach(function (serie) {
      if (serie.length < 3) return;
      var y = serie.map(function (p) { return p.y; }), x = serie.map(function (p) { return p.x; });
      s += mkScore(y); v += mkVariancia(y); n += y.length;
      inc = inc.concat(inclinacoesPareadas(x, y));
    });
    var z = mkZ(s, v);
    return { n: n, s: s, variancia: v, z: z, p: 2 * (1 - normalCdf(Math.abs(z))), inclinacaoSen: inc.length ? mediana(inc) : NaN };
  }

  /* --- Preparação da série mensal --- */
  /* registros: [{ano, mes, valor}] com valor null quando ausente. */
  function mediasAnuais(registros, minMeses) {
    minMeses = minMeses || 12;
    var porAno = {};
    registros.forEach(function (r) {
      if (r.valor === null || !isFinite(r.valor)) return;
      (porAno[r.ano] = porAno[r.ano] || []).push(r.valor);
    });
    return Object.keys(porAno).map(Number).sort(function (a, b) { return a - b; })
      .filter(function (a) { return porAno[a].length >= minMeses; })
      .map(function (a) { return { ano: a, valor: media(porAno[a]), meses: porAno[a].length }; });
  }

  function climatologiaMensal(registros, refInicio, refFim) {
    var c = [];
    for (var m = 1; m <= 12; m++) {
      var v = registros.filter(function (r) { return r.mes === m && r.ano >= refInicio && r.ano <= refFim && r.valor !== null; }).map(function (r) { return r.valor; });
      c.push(v.length ? media(v) : NaN);
    }
    return c;
  }

  function anomalias(registros, refInicio, refFim) {
    var c = climatologiaMensal(registros, refInicio, refFim);
    return registros.filter(function (r) { return r.valor !== null; }).map(function (r) {
      return { ano: r.ano, mes: r.mes, t: r.ano + (r.mes - 0.5) / 12, valor: r.valor, anomalia: r.valor - c[r.mes - 1] };
    });
  }

  function qualidade(registros) {
    var total = registros.length, ausentes = registros.filter(function (r) { return r.valor === null; }).length;
    return { total: total, ausentes: ausentes, percentualAusente: total ? 100 * ausentes / total : 0 };
  }

  /* Força da sazonalidade: fração da variância mensal explicada pelo ciclo anual médio. */
  function forcaSazonal(registros) {
    var v = registros.filter(function (r) { return r.valor !== null; });
    if (v.length < 24) return 0;
    var c = climatologiaMensal(v, -Infinity, Infinity), m = media(v.map(function (r) { return r.valor; }));
    var tot = 0, res = 0;
    v.forEach(function (r) { tot += (r.valor - m) * (r.valor - m); res += (r.valor - c[r.mes - 1]) * (r.valor - c[r.mes - 1]); });
    return tot ? 1 - res / tot : 0;
  }

  /* --- Análise completa ---
     opcoes: { escala: 'anual'|'mensal', alfa, refInicio, refFim, anoInicio, anoFim } */
  function analisar(registros, opcoes) {
    var o = Object.assign({ escala: 'anual', alfa: 0.05, refInicio: 1991, refFim: 2020 }, opcoes || {});
    var regs = registros.filter(function (r) { return (!o.anoInicio || r.ano >= o.anoInicio) && (!o.anoFim || r.ano <= o.anoFim); });
    var q = qualidade(regs), avisos = [];
    var anos = mediasAnuais(regs, 12);
    var nRef = regs.filter(function (x) { return x.ano >= o.refInicio && x.ano <= o.refFim && x.valor !== null; }).length;
    if (regs.length && nRef < 120) {
      o.refInicio = regs[0].ano; o.refFim = regs[regs.length - 1].ano;
      avisos.push('O período analisado tem menos de 10 anos dentro da referência 1991–2020; as anomalias usam a média do próprio período (' + o.refInicio + '–' + o.refFim + ').');
    }
    var anom = anomalias(regs, o.refInicio, o.refFim);
    if (nRef >= 120 && (o.refInicio < regs[0].ano || o.refFim > regs[regs.length - 1].ano))
      avisos.push('O período de referência das anomalias não está todo dentro do período analisado; as anomalias usam só os anos disponíveis dele.');
    var r = { escala: o.escala, alfa: o.alfa, refInicio: o.refInicio, refFim: o.refFim, qualidade: q, anuais: anos, anomalias: anom, avisos: avisos, forcaSazonal: forcaSazonal(regs) };

    if (o.escala === 'anual') {
      if (anos.length < 10) { r.erro = 'São necessários pelo menos 10 anos completos para estimar uma tendência anual. Escolha um período maior.'; return r; }
      var x = anos.map(function (a) { return a.ano; }), y = anos.map(function (a) { return a.valor; });
      r.n = y.length; r.periodo = [x[0], x[x.length - 1]];
      r.regressao = regressaoLinear(x, y, o.alfa);
      r.mk = mannKendall(y);
      r.sen = theilSen(x, y, o.alfa);
      r.r1 = autocorrelacao(y.map(function (v, i) { return v - (r.sen.intercepto + r.sen.inclinacao * x[i]); }), 1);
      r.limiteR1 = 1.96 / Math.sqrt(y.length);
      if (Math.abs(r.r1) > r.limiteR1) {
        r.tfpw = mannKendallTFPW(y);
        avisos.push('Os resíduos têm autocorrelação relevante (r₁ = ' + r.r1.toFixed(2) + '). O valor-p do Mann-Kendall com pré-branqueamento (Yue & Wang, 2002) é usado na conclusão.');
      }
      r.pDecisao = r.tfpw ? r.tfpw.p : r.mk.p;
      r.inclinacaoAno = r.sen.inclinacao;
      r.icAno = [r.sen.icInferior, r.sen.icSuperior];
      r.variabilidade = desvioPadrao(r.regressao.residuos);
    } else {
      var validos = anom;
      var nAnos = new Set(validos.map(function (a) { return a.ano; })).size;
      if (nAnos < 10) { r.erro = 'São necessários pelo menos 10 anos de dados para a análise mensal sazonal. Escolha um período maior.'; return r; }
      var xs = validos.map(function (a) { return a.t; }), ys = validos.map(function (a) { return a.anomalia; });
      r.n = ys.length; r.periodo = [validos[0].ano, validos[validos.length - 1].ano];
      r.regressao = regressaoLinear(xs, ys, o.alfa);
      var mat = [];
      for (var m = 1; m <= 12; m++) mat.push(validos.filter(function (a) { return a.mes === m; }).map(function (a) { return { x: a.ano, y: a.valor }; }));
      r.mkSazonal = mannKendallSazonal(mat);
      r.pDecisao = r.mkSazonal.p;
      r.inclinacaoAno = r.regressao.inclinacao;
      r.icAno = r.regressao.ajustado ? [r.regressao.ajustado.icInferior, r.regressao.ajustado.icSuperior] : [r.regressao.icInferior, r.regressao.icSuperior];
      r.r1 = r.regressao.autocorrResiduos;
      r.variabilidade = desvioPadrao(r.regressao.residuos);
      avisos.push('Na escala mensal, a inclinação e o intervalo de confiança vêm da regressão nas anomalias mensais, ajustada pela autocorrelação (n efetivo ≈ ' + Math.round(r.regressao.ajustado ? r.regressao.ajustado.nEfetivo : r.n) + ').');
    }
    if (q.percentualAusente > 10) avisos.push('Mais de 10% dos meses estão ausentes; a tendência pode ser afetada.');
    var anosSpan = r.periodo[1] - r.periodo[0];
    r.mudancaTotal = r.inclinacaoAno * anosSpan;
    r.razaoVariabilidade = r.variabilidade ? Math.abs(r.mudancaTotal) / r.variabilidade : 0;
    var sMK0 = (r.mk || r.mkSazonal).s;
    r.significativa = r.pDecisao < o.alfa && Math.sign(sMK0) === Math.sign(r.inclinacaoAno);
    if (r.pDecisao < o.alfa && !r.significativa) avisos.push('O Mann-Kendall indica tendência, mas a inclinação estimada tem sinal oposto. Por cautela, o resultado não é considerado significativo.');
    var sMK = (r.mk || r.mkSazonal).s;
    r.direcao = !r.significativa ? 'indefinida' : sMK > 0 ? 'aumento' : sMK < 0 ? 'diminuição' : 'indefinida';
    var sinalOLS = Math.sign(r.regressao.inclinacao), sinalSen = Math.sign(o.escala === 'anual' ? r.sen.inclinacao : r.mkSazonal.inclinacaoSen);
    r.metodosConcordam = sinalOLS === sinalSen && ((r.regressao.ajustado ? r.regressao.ajustado.p : r.regressao.p) < o.alfa) === r.significativa;
    if (!r.metodosConcordam) avisos.push('A regressão linear e o Mann-Kendall não chegam à mesma conclusão. Trate o resultado com cautela.');
    return r;
  }

  return {
    media: media, mediana: mediana, desvioPadrao: desvioPadrao,
    normalCdf: normalCdf, normalInv: normalInv, tCdf: tCdf, tInv: tInv,
    autocorrelacao: autocorrelacao, regressaoLinear: regressaoLinear,
    mannKendall: mannKendall, theilSen: theilSen, mannKendallTFPW: mannKendallTFPW,
    mannKendallSazonal: mannKendallSazonal, mediasAnuais: mediasAnuais,
    climatologiaMensal: climatologiaMensal, anomalias: anomalias, qualidade: qualidade,
    forcaSazonal: forcaSazonal, analisar: analisar
  };
});
