import test from 'node:test';
import assert from 'node:assert/strict';
import { XP_NIVEIS, atributos, simular, resultadoAte } from '../worker/src/regras.js';

const attrs = {
  ...atributos({ xp: XP_NIVEIS[63], origem: 'mecanico', equipados: {} }),
  vidaMax: 5000, capacidade: 100, ataque: 4000,
};

test('saída acompanhada registra o saque em até dois segundos após a última queda', () => {
  for (const rota of ['rua_de_cima', 'galpao']) {
    const antigo = simular(rota, attrs, 421, { regras: 10 });
    const atual = simular(rota, attrs, 421);
    assert.ok(atual.duracao < antigo.duracao);
    assert.deepEqual(atual.final.itens, antigo.final.itens);
    assert.equal(atual.final.xp, antigo.final.xp);
    for (const saque of atual.log.filter(e => e.e === 'saque')) {
      const queda = atual.log.findLast(e => e.e === 'cai' && e.t < saque.t);
      assert.ok(saque.t - queda.t > 0 && saque.t - queda.t <= 2, rota);
    }
    const [primeira] = atual.salvos;
    assert.equal(resultadoAte(atual, primeira.t).paradas, 1);
    assert.equal(resultadoAte(atual, primeira.t - 0.01).paradas, 0);
  }
});

test('ronda nova recolhe cedo e mantém o tempo, resultado e ritmo da volta anterior', () => {
  for (const dificuldade of ['incursao', 'cerco', 'colapso']) {
    const op = { dificuldade, ronda: true, semVolta: true };
    const anterior = simular('galpao', attrs, 421, { ...op, regras: 10 });
    const atual = simular('galpao', attrs, 421, op);
    const horarios = sim => sim.log.filter(e => e.e === 'ir').map(e => e.t);
    assert.deepEqual(atual.final, anterior.final);
    assert.deepEqual(horarios(atual), horarios(anterior));
    const vigia = atual.log.find(e => e.e === 'vigia');
    assert.equal(vigia.t, atual.log.find(e => e.e === 'saque').t);
    assert.equal(vigia.ate, anterior.log.find(e => e.e === 'saque').t);
    assert.ok(vigia.ate > vigia.t);
  }
});
