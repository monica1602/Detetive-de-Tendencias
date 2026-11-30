// Compara o módulo estatístico com valores de referência calculados por
// scipy 1.15 e pymannkendall 1.4 (tests/referencia.json).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const require = createRequire(import.meta.url);
const E = require('../js/estatistica.js');
const ref = JSON.parse(readFileSync(new URL('./referencia.json', import.meta.url)));

const perto = (a, b, tol, msg) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${msg}: ${a} ≠ ${b}`);

test('distribuições normal e t', () => {
  perto(E.normalCdf(1.5), ref.norm['cdf_1.5'], 1e-12, 'normalCdf');
  perto(E.normalInv(0.975), ref.norm['inv_0.975'], 1e-9, 'normalInv');
  perto(E.normalInv(0.001), ref.norm['inv_0.001'], 1e-9, 'normalInv cauda');
  perto(E.tCdf(2, 10), ref.t.cdf_2_10, 1e-10, 'tCdf');
  perto(E.tInv(0.975, 43), ref.t.inv_975_43, 1e-8, 'tInv');
  perto(E.tInv(0.975, 7.3), ref.t['inv_975_7.3'], 1e-8, 'tInv gl fracionário');
});

for (const k of ['T2M', 'PRECTOTCORR']) {
  test(`série anual ${k}: regressão, Mann-Kendall, Theil-Sen e TFPW`, () => {
    const { x, y } = ref[k];
    const r = E.regressaoLinear(x, y, 0.05);
    perto(r.inclinacao, ref[k].ols.slope, 1e-9, 'inclinação');
    perto(r.p, ref[k].ols.p, 1e-6, 'p regressão');
    perto(r.icInferior, ref[k].ols.lo, 1e-7, 'IC inferior');
    perto(r.icSuperior, ref[k].ols.hi, 1e-7, 'IC superior');
    perto(r.r2, ref[k].ols.r2, 1e-9, 'R²');
    const m = E.mannKendall(y);
    assert.equal(m.s, ref[k].mk.s);
    perto(m.variancia, ref[k].mk.var, 1e-9, 'Var(S)');
    perto(m.z, ref[k].mk.z, 1e-9, 'Z');
    perto(m.p, ref[k].mk.p, 1e-9, 'p MK');
    perto(m.tau, ref[k].mk.tau, 1e-9, 'tau');
    const s = E.theilSen(x, y, 0.05);
    perto(s.inclinacao, ref[k].sen.slope, 1e-9, 'Sen');
    perto(s.icInferior, ref[k].sen.lo, 1e-9, 'Sen IC inf');
    perto(s.icSuperior, ref[k].sen.hi, 1e-9, 'Sen IC sup');
    const t = E.mannKendallTFPW(y);
    perto(t.z, ref[k].tfpw.z, 1e-9, 'Z TFPW');
    perto(t.p, ref[k].tfpw.p, 1e-9, 'p TFPW');
  });
}

test('Mann-Kendall sazonal e inclinação de Sen sazonal', () => {
  const y = ref.sazonal.y, mat = Array.from({ length: 12 }, () => []);
  y.forEach((v, i) => mat[i % 12].push({ x: Math.floor(i / 12), y: v }));
  const r = E.mannKendallSazonal(mat);
  assert.equal(r.s, ref.sazonal.s);
  perto(r.variancia, ref.sazonal.var, 1e-9, 'Var sazonal');
  perto(r.z, ref.sazonal.z, 1e-9, 'Z sazonal');
  perto(r.inclinacaoSen, ref.sazonal.slope, 1e-9, 'Sen sazonal');
});

test('Mann-Kendall com empates', () => {
  const m = E.mannKendall(ref.empates.y);
  assert.equal(m.s, ref.empates.s);
  perto(m.variancia, ref.empates.var, 1e-9, 'Var com empates');
  perto(m.p, ref.empates.p, 1e-9, 'p com empates');
});

test('análise completa: médias anuais, anomalias e ausências', () => {
  const regs = [];
  ref.sazonal.y.forEach((v, i) => regs.push({ ano: 1981 + Math.floor(i / 12), mes: (i % 12) + 1, valor: v }));
  regs[5].valor = null;
  const r = E.analisar(regs, { escala: 'anual' });
  assert.equal(r.anuais.length, 44, 'ano com mês ausente fica fora');
  assert.equal(r.qualidade.ausentes, 1);
  assert.equal(r.periodo[0], 1982);
  assert.ok(r.significativa && r.direcao === 'aumento');
  const m = E.analisar(regs, { escala: 'mensal' });
  assert.equal(m.anomalias.length, 539);
  const ref9120 = m.anomalias.filter(a => a.ano >= 1991 && a.ano <= 2020 && a.mes === 7);
  perto(E.media(ref9120.map(a => a.anomalia)), 0, 1e-9, 'anomalia média no período de referência');
  assert.ok(m.mkSazonal.p < 0.05);
  const curta = E.analisar(regs.filter(r => r.ano < 1988), { escala: 'anual' });
  assert.ok(curta.erro, 'série curta gera mensagem de erro');
});
