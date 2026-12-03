/* Detetive de Tendências — assistente por regras (sem IA generativa).
   Traduz perguntas em consultas e explica conceitos do glossário.
   Nunca calcula nem inventa números: os resultados vêm de DT.estat. */
(function (raiz, fabrica) {
  var api = fabrica();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else { raiz.DT = raiz.DT || {}; raiz.DT.assistente = api; }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function normalizar(t) {
    return (t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[?!.,;:()"]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  /* Chave terminada em * casa com qualquer palavra que comece assim. */
  function temPalavra(texto, chave) {
    var prefixo = chave.slice(-1) === '*', k = (prefixo ? chave.slice(0, -1) : chave).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp('(^|\\s)' + k + (prefixo ? '' : '(\\s|$)')).test(texto);
  }

  /* Ordem importa: termos mais específicos primeiro. */
  var REGRAS_VARIAVEL = [
    [['temperatura maxima', 'maximas', 'calor extremo', 'dias mais quentes'], 'T2M_MAX'],
    [['temperatura minima', 'minimas', 'noites'], 'T2M_MIN'],
    [['radiacao', 'solar', 'insolacao'], 'ALLSKY_SFC_SW_DWN'],
    [['umidade especifica', 'vapor'], 'QV2M'],
    [['temperatura do mar', 'temperatura da agua', 'ocean*', 'mar', 'superficie'], 'TS'],
    [['umidade do solo', 'agua no solo', 'solo', 'vegetacao', 'seca agricola'], 'GWETROOT'],
    [['evapotranspiracao', 'evaporacao', 'transpiracao'], 'EVPTRNS'],
    [['umidade', 'umido', 'seco', 'abafado'], 'RH2M'],
    [['chuv*', 'chov*', 'chove', 'precipita*', 'seca', 'secas', 'estiage*'], 'PRECTOTCORR'],
    [['vento', 'ventos'], 'WS2M'],
    [['sol'], 'ALLSKY_SFC_SW_DWN'],
    [['nuvem', 'nuvens', 'nebulosidade'], 'CLOUD_AMT'],
    [['temperatura*', 'quente*', 'aquec*', 'esquent*', 'calor', 'frio', 'esfri*'], 'T2M']
  ];

  var RELACIONADAS = {
    T2M: ['T2M_MAX', 'T2M_MIN', 'RH2M'], T2M_MAX: ['T2M', 'RH2M'], T2M_MIN: ['T2M', 'CLOUD_AMT'],
    PRECTOTCORR: ['GWETROOT', 'EVPTRNS', 'CLOUD_AMT'], GWETROOT: ['PRECTOTCORR', 'EVPTRNS'], GWETTOP: ['PRECTOTCORR'],
    RH2M: ['QV2M', 'T2M'], QV2M: ['RH2M', 'PRECTOTCORR'], TS: ['T2M'], EVPTRNS: ['GWETROOT', 'ALLSKY_SFC_SW_DWN'],
    WS2M: ['T2M'], ALLSKY_SFC_SW_DWN: ['CLOUD_AMT', 'T2M'], CLOUD_AMT: ['ALLSKY_SFC_SW_DWN', 'PRECTOTCORR']
  };

  function acharVariavel(t) {
    for (var i = 0; i < REGRAS_VARIAVEL.length; i++) {
      var chaves = REGRAS_VARIAVEL[i][0];
      for (var j = 0; j < chaves.length; j++) if (temPalavra(t, chaves[j])) return REGRAS_VARIAVEL[i][1];
    }
    return null;
  }

  function acharRegiao(t, regioes) {
    var melhor = null, tam = 0;
    regioes.forEach(function (r) {
      r.chaves.forEach(function (c) {
        var k = normalizar(c);
        if (k.length > tam && temPalavra(t, k)) { melhor = r; tam = k.length; }
      });
    });
    return melhor;
  }

  /* Nome de lugar livre: texto depois de "em/na/no/de/do/da" (o último trecho). */
  function lugarLivre(original) {
    var m = original.replace(/[?!.]/g, '').match(/\b(?:em|na|no|nas|nos|de|do|da)\s+([A-ZÀ-Ý][\wÀ-ÿ'-]*(?:\s+(?:de|do|da|dos|das)?\s*[A-ZÀ-Ý][\wÀ-ÿ'-]*)*)/g);
    if (m) return m[m.length - 1].replace(/^\S+\s+/, '').trim();
    var comuns = /^(a|o|as|os|e|em|na|no|esta|está|qual|quais|como|será|sera|houve|há|ha|existe|onde|quando|por|para|nasa)$/i;
    var nomes = (original.match(/[A-ZÀ-Ý][\wÀ-ÿ'-]*(?:\s+(?:de|do|da|dos|das)?\s*[A-ZÀ-Ý][\wÀ-ÿ'-]*)*/g) || []).filter(function (n) { return !comuns.test(n); });
    return nomes.length ? nomes[nomes.length - 1] : null;
  }

  function acharPeriodo(t, anoMin, anoMax) {
    var anos = (t.match(/\b(19[89]\d|20[0-4]\d)\b/g) || []).map(Number);
    var ult = t.match(/ultimos?\s+(\d{1,2})\s+anos/);
    if (ult) return { inicio: Math.max(anoMin, anoMax - Number(ult[1]) + 1), fim: anoMax };
    if (anos.length >= 2) return { inicio: Math.max(anoMin, Math.min(anos[0], anos[1])), fim: Math.min(anoMax, Math.max(anos[0], anos[1])) };
    if (anos.length === 1) {
      if (/\bantes d[eo]\s+(?:o\s+)?(?:ano\s+(?:de\s+)?)?(19|20)\d\d\b/.test(t)) return { inicio: anoMin, fim: Math.min(anoMax, anos[0] - 1) };
      if (/\bate\s+(?:o\s+)?(?:ano\s+(?:de\s+)?)?(19|20)\d\d\b/.test(t)) return { inicio: anoMin, fim: Math.min(anoMax, anos[0]) };
      if (/\b(desde|a partir de|de)\s+(?:o\s+)?(?:ano\s+(?:de\s+)?)?(19|20)\d\d\b/.test(t)) return { inicio: Math.max(anoMin, anos[0]), fim: anoMax };
    }
    return null;
  }

  function acharConceito(t, glossario) {
    if (!/(o que (e|sao|significa|quer dizer)|explique|explica|como funciona|significado)/.test(t)) return null;
    var melhor = null, tam = 0;
    glossario.forEach(function (g) {
      var nomes = normalizar(g[0]).split(/\s*[(≠]\s*|\s*\)\s*/).filter(Boolean);
      nomes.forEach(function (n) { if (n.length > tam && t.indexOf(n) >= 0) { melhor = g; tam = n.length; } });
    });
    return melhor;
  }

  /* Interpreta a pergunta. dados: {VARIAVEIS, REGIOES, GLOSSARIO, ANO_MIN, ANO_MAX} */
  function entender(pergunta, dados) {
    var t = normalizar(pergunta);
    var conceito = acharConceito(t, dados.GLOSSARIO);
    if (conceito) return { tipo: 'conceito', conceito: conceito };
    var variavel = acharVariavel(t);
    var regiao = acharRegiao(t, dados.REGIOES);
    if (regiao && regiao.id === 'rio' && /\bRio\s+(?!de\s+Janeiro\b)(?:(?:de|da|do|das|dos)\s+)?[A-ZÀ-Ý]/.test(pergunta)) regiao = null;
    if (regiao && regiao.id === 'atlantico' && variavel === 'T2M') variavel = 'TS';
    if (!variavel && regiao && regiao.id === 'atlantico') variavel = 'TS';
    var periodo = acharPeriodo(t, dados.ANO_MIN, dados.ANO_MAX);
    var lugar = regiao ? null : lugarLivre(pergunta);
    if (!variavel && !regiao && !lugar) return { tipo: 'desconhecido' };
    var v = variavel ? dados.VARIAVEIS[variavel] : null;
    var ini = periodo ? periodo.inicio : (v ? v.inicio : dados.ANO_MIN);
    if (v && ini < v.inicio) ini = v.inicio;
    return {
      tipo: 'consulta', variavel: variavel, regiao: regiao, lugarLivre: lugar,
      inicio: ini, fim: periodo ? periodo.fim : dados.ANO_MAX, periodoInformado: !!periodo,
      relacionadas: variavel ? RELACIONADAS[variavel] || [] : []
    };
  }

  return { normalizar: normalizar, entender: entender, acharVariavel: acharVariavel, acharPeriodo: acharPeriodo, lugarLivre: lugarLivre, RELACIONADAS: RELACIONADAS };
});
