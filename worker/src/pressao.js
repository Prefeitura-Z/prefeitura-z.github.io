// Uma segunda patrulha vem da via lateral. O jogador enfrenta cada reforço no combate normal.
const chancePatrulha = { incursao: .18, cerco: .33, colapso: .47 };
export function reforcoComporta(rota, dificuldade, rnd, ultima) {
  if (!ultima || !rota.comporta || rota.chefe || rnd() >= chancePatrulha[dificuldade]) return [];
  return Array(4).fill(rota.pontos[0].enc[0]);
}
