// Prefeitura Z: Depois da Queda — regras do jogo (itens, rotas, inimigos, combate).
// Tudo aqui é função pura, sem banco e sem relógio: o servidor sorteia uma semente, simula a expedição
// inteira de uma vez e guarda o resultado. O navegador só assiste. Mudou número aqui? Suba VERSAO.
import { AREAS_NOVAS, ITENS_NOVOS, RECEITAS_NOVAS, INIMIGOS_NOVOS, ROTAS_NOVAS, ARCO, trilhaExpansao } from './expansao.js';

import { AREAS_COMPORTA, ITENS_COMPORTA, RECEITAS_COMPORTA, INIMIGOS_COMPORTA, ROTAS_COMPORTA, DIFICULDADES, marcasDificuldade } from './comporta.js';
import { reforcoComporta } from './pressao.js';
export const VERSAO = 11;

// ---------- itens ----------
// tipo: material | consumivel | missao | arma | protecao | mochila | ferramenta
export const ITENS = {
  sucata: { nome: 'Sucata', tipo: 'material', venda: 2, desc: 'Metal torto, parafuso, arame. Serve pra quase tudo.' },
  tecido: { nome: 'Tecido', tipo: 'material', venda: 3, desc: 'Pano que ainda aguenta virar curativo ou remendo.' },
  pecas: { nome: 'Peças', tipo: 'material', venda: 8, desc: 'Engrenagem, mola, dobradiça. O Wolf sempre quer.' },
  peca_eletrica: { nome: 'Peça elétrica recuperada', tipo: 'material', venda: 14, desc: 'Sai de rádio velho e de painel de portão.' },
  suprimento: { nome: 'Kit de campo', tipo: 'consumivel', compra: 15, desc: 'Água, comida e fita. Cada saída pra rua gasta um.' },
  curativo: { nome: 'Curativo de abrigo', tipo: 'consumivel', compra: 12, desc: 'Trata ferimento. Quem volta ferido sai mais fraco até usar um.' },
  registro_rota: { nome: 'Registro de rota', tipo: 'missao', desc: 'As anotações do posto da Rua de Cima. O Bashar precisa disso.' },
  barra_portao: { nome: 'Barra de portão reforçada', tipo: 'arma', ataque: 6, compra: 30, desc: 'Pesada, feia e confiável.' },
  cano_rebite: { nome: 'Cano com rebite', tipo: 'arma', ataque: 9, compra: 70, desc: 'O Wolf soldou uma cabeça de rebites na ponta.' },
  machadinha: { nome: 'Machadinha do entreposto', tipo: 'arma', ataque: 13, desc: 'Estava na mão do Porteiro. Agora é sua.' },
  gancho_estiva: { nome: 'Gancho de estiva do Mastim', tipo: 'arma', ataque: 27, desc: 'Gancho de puxar fardo, preso na coleira do Mastim. Pesa e não solta.' },
  chave_linha: { nome: 'Chave de linha do Maquinista', tipo: 'arma', ataque: 22, desc: 'Chave de apertar trilho, de ferro maciço. O Maquinista não largava dela.' },
  jaqueta_ronda: { nome: 'Jaqueta de ronda remendada', tipo: 'protecao', defesa: 12, compra: 30, desc: 'Couro velho com reforço no antebraço.' },
  colete_lona: { nome: 'Colete de lona dupla', tipo: 'protecao', defesa: 24, compra: 80, desc: 'Duas camadas de lona de caminhão costuradas.' },
  mochila_lona: { nome: 'Mochila de lona de patrulha', tipo: 'mochila', capacidade: 20, compra: 30, desc: 'Cabe o básico de uma saída curta.' },
  mochila_reforcada: { nome: 'Mochila de patrulha reforçada', tipo: 'mochila', capacidade: 34, compra: 90, desc: 'Armação de alumínio e alça larga.' },
  ferramenta_recuperacao: { nome: 'Ferramenta de recuperação', tipo: 'ferramenta', sucataExtra: 1, compra: 55, desc: 'Pé de cabra curto. Rende mais sucata por parada.' },
  // feitos na bancada com o que se traz da rua. "valor" é o preço de referência pra revenda (não tem na loja).
  lanca_vergalhao: { nome: 'Lança de vergalhão', tipo: 'arma', ataque: 17, valor: 140, desc: 'Vergalhão afiado no esmeril, cabo enrolado em fita. Alcança antes de ser alcançado.' },
  armadura_placas: { nome: 'Colete de placas de sinalização', tipo: 'protecao', defesa: 36, valor: 160, desc: 'Placas de trânsito cortadas e rebitadas por cima de lona.' },
  mochila_cargueira: { nome: 'Mochila cargueira', tipo: 'mochila', capacidade: 48, valor: 130, desc: 'Armação de carrinho de feira com saco de ráfia duplo.' },
  kit_desmonte: { nome: 'Kit de desmonte', tipo: 'ferramenta', sucataExtra: 2, valor: 120, desc: 'Serra, alicate e chave de roda numa bolsa de cintura.' },
  ...ITENS_NOVOS,
  ...ITENS_COMPORTA,
};
export const EQUIPAVEIS = ['arma', 'protecao', 'mochila', 'ferramenta'];
export const KIT_INICIAL = ['barra_portao', 'jaqueta_ronda', 'mochila_lona'];
export const KIT_SUPRIMENTOS = 3;
// o que o Wolf vende e o que dá pra fabricar na bancada dele
export const LOJA = ['suprimento', 'curativo', 'ferramenta_recuperacao', 'cano_rebite', 'colete_lona', 'mochila_reforcada', 'barra_portao', 'jaqueta_ronda', 'mochila_lona', 'faca_cabos', 'bolsa_reles'];
export const RECEITAS = {
  curativo: { nome: 'Curativo de abrigo', gasta: { tecido: 2 }, faz: { curativo: 1 } },
  suprimento: { nome: 'Kit de campo', gasta: { sucata: 3, tecido: 1 }, faz: { suprimento: 1 } },
  // equipamento: sai um por vez, novo, direto pro armazém
  lanca_vergalhao: { nome: 'Lança de vergalhão', gasta: { sucata: 40, pecas: 6 }, equip: 'lanca_vergalhao' },
  armadura_placas: { nome: 'Colete de placas de sinalização', gasta: { sucata: 30, tecido: 12, peca_eletrica: 2 }, equip: 'armadura_placas' },
  mochila_cargueira: { nome: 'Mochila cargueira', gasta: { tecido: 24, pecas: 4 }, equip: 'mochila_cargueira' },
  kit_desmonte: { nome: 'Kit de desmonte', gasta: { pecas: 10, peca_eletrica: 3 }, equip: 'kit_desmonte' },
  ...RECEITAS_NOVAS,
  ...RECEITAS_COMPORTA,
};
export const CUSTO_REPARO_POR_PONTO = 0.25;
export const reparoPorPonto = item => Math.max(CUSTO_REPARO_POR_PONTO, (ITENS[item]?.compra || ITENS[item]?.valor || 0) * 0.002);   // créditos por ponto de condição, arredondado pra cima
// O Wolf recompra equipamento por uma fração do preço da loja, menos ainda se estiver gasto.
// Sem preço de loja (o que só sai de chefe) ele não compra. Consertar pra revender nunca compensa.
export const REVENDA = 0.3;
export function valorRevenda(item, condicao) {
  const d = ITENS[item];
  const base = d && (d.compra || d.valor);
  if (!base || !EQUIPAVEIS.includes(d.tipo)) return 0;
  return Math.max(1, Math.floor(base * REVENDA * (0.5 + 0.5 * Math.max(0, Math.min(100, condicao)) / 100)));
}
// ---------- lootboxes do servidor (pagas com créditos, entregues no Project Zomboid) ----------
// "tipo" é o item do mod XsLootBoxes. O mod PrefeituraZComputer (PRZSite_Bridge.lua) só aceita esses 5.
// Preço alto de propósito: o farm rende muito crédito. Limite de CAIXAS_POR_DIA por conta, em 24 h corridas.
export const CAIXAS = {
  comum: { nome: 'Lootbox Comum', tipo: 'XsLootBoxes.LootBox_White', preco: 25000, desc: 'Comida boa pra estrada: salgadinho, granola, peixe seco. Vêm 2 itens.' },
  incomum: { nome: 'Lootbox Incomum', tipo: 'XsLootBoxes.LootBox_Green', preco: 25000, desc: 'Remédio e primeiros socorros. Vêm 2 itens.' },
  rara: { nome: 'Lootbox Rara', tipo: 'XsLootBoxes.LootBox_Blue', preco: 100000, desc: 'Uma mochila ou bolsa tática.' },
  epica: { nome: 'Lootbox Épica', tipo: 'XsLootBoxes.LootBox_Purple', preco: 200000, desc: 'Uma arma branca única do servidor.' },
  prestigio: { nome: 'Lootbox Prestígio', tipo: 'XsLootBoxes.LootBox_Orange', preco: 300000, desc: 'Um livro de habilidade.' },
};
export const CAIXAS_POR_DIA = 1;
export const CAIXA_EXPIRA_DIAS = 3;   // sem entrar no jogo nesse prazo, os créditos voltam

export const FERIMENTO_SEG = 600;             // quem cai volta ferido por 10 min (ou até usar curativo)

// ---------- inimigos ----------
export const INIMIGOS = {
  errante: { nome: 'Errante', vida: 26, ataque: 5, defesa: 0, cadencia: 2.2, evasao: 0, xp: 8 },
  corredor: { nome: 'Corredor febril', vida: 18, ataque: 4, defesa: 0, cadencia: 1.15, evasao: 0.1, xp: 11 },
  inchado: { nome: 'Inchado', vida: 70, ataque: 8, defesa: 12, cadencia: 2.8, evasao: 0, xp: 28 },
  // Feira da Estação
  feirante: { nome: 'Feirante', vida: 36, ataque: 6, defesa: 4, cadencia: 2.2, evasao: 0, xp: 14 },
  gritador: { nome: 'Gritador', vida: 24, ataque: 5, defesa: 0, cadencia: 1.0, evasao: 0.15, xp: 15 },
  ferroviario: { nome: 'Ferroviário', vida: 88, ataque: 10, defesa: 18, cadencia: 2.6, evasao: 0, xp: 36 },
  maquinista: { nome: 'O Maquinista', vida: 250, ataque: 11, defesa: 30, cadencia: 2.3, evasao: 0, xp: 180, chefe: true, pesadoACada: 3, pesadoFator: 2.1 },
  // Cais do Porto
  cao_infectado: { nome: 'Cão infectado', vida: 28, ataque: 6, defesa: 0, cadencia: 1.0, evasao: 0.25, xp: 22, bicho: true },
  estivador: { nome: 'Estivador', vida: 90, ataque: 10, defesa: 16, cadencia: 2.7, evasao: 0, xp: 45 },
  afogado: { nome: 'Afogado', vida: 120, ataque: 9, defesa: 6, cadencia: 3.1, evasao: 0, xp: 50 },
  mastim: { nome: 'O Mastim', vida: 290, ataque: 12, defesa: 18, cadencia: 1.6, evasao: 0.1, xp: 260, chefe: true, bicho: true, pesadoACada: 4, pesadoFator: 2.0 },
  porteiro: { nome: 'O Porteiro', vida: 135, ataque: 9, defesa: 25, cadencia: 2.4, evasao: 0, xp: 90, chefe: true, pesadoACada: 4, pesadoFator: 2.2 },
  ...INIMIGOS_NOVOS,
  ...INIMIGOS_COMPORTA,
};

// ---------- rotas ----------
// cada área é um mapa no cliente; uns cinco contratos por área, e a próxima abre quando a anterior acaba.
// Todas as áreas têm a entrada no mesmo ponto (oeste da rua principal), então a saída e a volta são iguais.
export const AREAS = {
  entrada: { nome: 'Quarteirão da Entrada' },
  estacao: { nome: 'Feira da Estação', requer: 'rota4_concluida' },
  porto: { nome: 'Cais do Porto', requer: 'maquinista_vencido' },
  ...AREAS_NOVAS,
  ...AREAS_COMPORTA,
};
// pontos em células do mapa da área; "enc" lista os inimigos da parada. O mapa desenhado no cliente segue estes pontos.
const SAIDA = [2.5, 12.5];
export const ROTAS = {
  rua_de_cima: {
    nome: 'Rua de Cima', resumo: 'Vá até o posto que parou de responder e traga o registro.',
    custo: 0, requer: 'contrato_visto', perigo: 1, forca: 0.8,
    pontos: [
      { p: [9.5, 12.5], enc: ['errante'] },
      { p: [15.5, 12.2], enc: ['errante'] },
      { p: [24.5, 12.8], enc: ['errante', 'errante'] },
      { p: [31.5, 12.4], enc: ['corredor'] },
      { p: [37.5, 11.2], enc: ['errante', 'corredor'], traz: 'registro_rota', trazSe: 'sem_registro' },
    ],
    saque: { sucata: [1, 2], tecido: [0, 1] },
    marca: 'rota1_concluida', repete: 'rota1_concluida',
  },
  quarteirao: {
    nome: 'Ronda do Quarteirão', resumo: 'Volta completa pelas duas ruas. Mais errante, mais coisa pra trazer.',
    custo: 1, requer: 'rota1_concluida', perigo: 2, forca: 0.85,
    pontos: [
      { p: [9.5, 12.6], enc: ['errante', 'errante'] },
      { p: [16.5, 12.3], enc: ['corredor'] },
      { p: [21.5, 16.5], enc: ['errante', 'corredor'] },
      { p: [21.6, 21.5], enc: ['errante', 'errante'] },
      { p: [21.5, 13.0], enc: [] },
      { p: [29.5, 12.5], enc: ['corredor', 'corredor'] },
      { p: [36.5, 12.6], enc: ['errante', 'corredor'] },
    ],
    saque: { sucata: [1, 3], tecido: [0, 2], pecas: [0, 1] },
    marca: 'rota2_concluida', repete: 'rota2_concluida',
  },
  entreposto: {
    nome: 'Entreposto do Porteiro', resumo: 'O antigo entreposto da rua de cima tem dono. Ele não deixa ninguém passar.',
    custo: 1, requer: 'registro_entregue', perigo: 3, chefe: 'porteiro',
    pontos: [
      { p: [12.5, 12.5], enc: ['errante', 'corredor'] },
      { p: [21.5, 12.0], enc: ['corredor', 'corredor'] },
      { p: [21.5, 8.0], enc: ['errante', 'errante'] },
      { p: [21.5, 4.6], enc: ['porteiro'], primeiraVez: { item: 'machadinha', marca: 'porteiro_vencido' } },
    ],
    saque: { sucata: [1, 3], pecas: [1, 2], peca_eletrica: [0, 1] },
    repete: 'porteiro_vencido',   // chefe só entra em ronda depois de uma vitória acompanhada
  },
  barricada_sul: {
    nome: 'Barricada do Sul', resumo: 'A rua de baixo acaba numa barricada velha. Atrás dela, os inchados ficam de guarda no que sobrou.',
    custo: 1, requer: 'porteiro_vencido', perigo: 3, forca: 1.15,
    pontos: [
      { p: [12.5, 12.6], enc: ['errante', 'errante'] },
      { p: [21.5, 16.8], enc: ['corredor', 'corredor'] },
      { p: [21.5, 20.0], enc: ['errante', 'inchado'] },
      { p: [21.5, 23.2], enc: ['inchado', 'errante', 'corredor'] },
    ],
    saque: { sucata: [2, 4], tecido: [1, 3], pecas: [1, 2], peca_eletrica: [0, 1] },
    marca: 'rota4_concluida', repete: 'rota4_concluida',
  },
  // ---------- Feira da Estação ----------
  feira_livre: {
    area: 'estacao', nome: 'Feira Livre', resumo: 'A feira da avenida virou ponto de encontro dos feirantes. Tem pano e sucata em toda banca.',
    custo: 1, requer: 'rota4_concluida', perigo: 3, forca: 1.15,
    pontos: [
      { p: [8.5, 12.5], enc: ['feirante'] },
      { p: [12.5, 15.8], enc: ['feirante', 'errante'] },
      { p: [16.5, 16.2], enc: ['feirante', 'corredor'] },
      { p: [21.5, 12.5], enc: ['gritador'] },
      { p: [27.5, 12.6], enc: ['feirante', 'feirante'] },
    ],
    saque: { sucata: [2, 4], tecido: [2, 4], pecas: [0, 2] },
    marca: 'feira_concluida', repete: 'feira_concluida',
  },
  cruzamento_linha: {
    area: 'estacao', nome: 'Cruzamento da Linha', resumo: 'A rua sobe até a passagem de nível. Os ferroviários ainda guardam a cancela.',
    custo: 1, requer: 'feira_concluida', perigo: 3, forca: 1.2,
    pontos: [
      { p: [12.5, 12.5], enc: ['feirante', 'errante'] },
      { p: [21.5, 8.0], enc: ['gritador', 'gritador'] },
      { p: [21.5, 4.5], enc: ['ferroviario'] },
      { p: [29.5, 8.5], enc: ['feirante', 'gritador'] },
      { p: [36.5, 12.5], enc: ['errante', 'ferroviario'] },
    ],
    saque: { sucata: [2, 4], pecas: [1, 3], peca_eletrica: [0, 1] },
    marca: 'linha_concluida', repete: 'linha_concluida',
  },
  plataforma: {
    area: 'estacao', nome: 'Plataforma Norte', resumo: 'O trem nunca saiu. A plataforma ficou cheia de quem esperava por ele.',
    custo: 1, requer: 'linha_concluida', perigo: 4, forca: 1.25,
    pontos: [
      { p: [21.5, 12.5], enc: ['gritador', 'feirante'] },
      { p: [26.5, 8.4], enc: ['ferroviario', 'errante'] },
      { p: [32.5, 8.4], enc: ['gritador', 'gritador', 'corredor'] },
      { p: [39.5, 8.4], enc: ['ferroviario', 'feirante'] },
    ],
    saque: { sucata: [2, 3], tecido: [1, 2], pecas: [1, 3], peca_eletrica: [0, 2] },
    marca: 'plataforma_concluida', repete: 'plataforma_concluida',
  },
  patio_manobras: {
    area: 'estacao', nome: 'Pátio de Manobras', resumo: 'Entre os vagões parados do pátio sul tem peça boa e infectado grande.',
    custo: 1, requer: 'plataforma_concluida', perigo: 4, forca: 1.12,
    pontos: [
      { p: [21.5, 16.5], enc: ['feirante', 'gritador'] },
      { p: [21.5, 20.5], enc: ['ferroviario', 'errante'] },
      { p: [28.5, 20.6], enc: ['ferroviario', 'gritador'] },
      { p: [35.5, 20.6], enc: ['inchado', 'ferroviario'] },
      { p: [40.5, 20.6], enc: ['gritador', 'gritador', 'feirante'] },
    ],
    saque: { sucata: [3, 5], pecas: [1, 3], peca_eletrica: [1, 2] },
    marca: 'manobras_concluida', repete: 'manobras_concluida',
  },
  cabine_maquinista: {
    area: 'estacao', nome: 'Cabine do Maquinista', resumo: 'No fim do pátio, a locomotiva tem dono. Ele bate devagar e bate muito.',
    custo: 1, requer: 'manobras_concluida', perigo: 5, chefe: 'maquinista', forca: 1.2,
    pontos: [
      { p: [21.5, 12.5], enc: ['feirante', 'gritador'] },
      { p: [21.5, 20.5], enc: ['ferroviario', 'ferroviario'] },
      { p: [31.5, 20.6], enc: ['gritador', 'inchado'] },
      { p: [40.5, 20.6], enc: ['maquinista'], primeiraVez: { item: 'chave_linha', marca: 'maquinista_vencido' } },
    ],
    saque: { sucata: [3, 5], pecas: [2, 3], peca_eletrica: [1, 2] },
    repete: 'maquinista_vencido',
  },
  // ---------- Cais do Porto ----------
  portao_cais: {
    area: 'porto', nome: 'Portão do Cais', resumo: 'A avenida do porto tem cachorro solto. Eles correm em bando e mordem rápido.',
    custo: 1, requer: 'maquinista_vencido', perigo: 4, forca: 1.0,
    pontos: [
      { p: [8.5, 12.5], enc: ['cao_infectado'] },
      { p: [14.5, 12.5], enc: ['estivador', 'errante'] },
      { p: [21.5, 12.5], enc: ['cao_infectado', 'cao_infectado'] },
      { p: [29.5, 12.6], enc: ['estivador', 'feirante'] },
    ],
    saque: { sucata: [3, 5], tecido: [1, 3], pecas: [1, 2] },
    marca: 'cais1_concluida', repete: 'cais1_concluida',
  },
  conteineres: {
    area: 'porto', nome: 'Pilha de Contêineres', resumo: 'Entre os contêineres do cais tem carga lacrada e coisa saindo da água.',
    custo: 1, requer: 'cais1_concluida', perigo: 4, forca: 1.1,
    pontos: [
      { p: [12.5, 12.5], enc: ['cao_infectado', 'errante'] },
      { p: [21.5, 8.5], enc: ['estivador', 'cao_infectado'] },
      { p: [21.5, 6.2], enc: ['afogado'] },
      { p: [28.5, 8.5], enc: ['cao_infectado', 'cao_infectado', 'gritador'] },
      { p: [35.5, 12.5], enc: ['estivador', 'afogado'] },
    ],
    saque: { sucata: [3, 5], pecas: [1, 3], peca_eletrica: [1, 2] },
    marca: 'cais2_concluida', repete: 'cais2_concluida',
  },
  frigorifico: {
    area: 'porto', nome: 'Pátio do Frigorífico', resumo: 'O pátio do frigorífico virou toca. O cheiro chama cachorro de longe.',
    custo: 1, requer: 'cais2_concluida', perigo: 4, forca: 1.15,
    pontos: [
      { p: [21.5, 12.5], enc: ['cao_infectado', 'feirante'] },
      { p: [21.5, 16.5], enc: ['estivador', 'estivador'] },
      { p: [27.5, 17.6], enc: ['afogado', 'cao_infectado'] },
      { p: [34.5, 17.6], enc: ['cao_infectado', 'cao_infectado', 'cao_infectado'] },
      { p: [40.5, 17.6], enc: ['estivador', 'afogado'] },
    ],
    saque: { sucata: [3, 5], tecido: [2, 3], pecas: [1, 3], peca_eletrica: [0, 2] },
    marca: 'cais3_concluida', repete: 'cais3_concluida',
  },
  pier: {
    area: 'porto', nome: 'Píer dos Pescadores', resumo: 'O píer comprido entra no mar. Quem caiu na água voltou, e voltou inchado.',
    custo: 1, requer: 'cais3_concluida', perigo: 5, forca: 1.2,
    pontos: [
      { p: [21.5, 12.5], enc: ['cao_infectado', 'cao_infectado'] },
      { p: [30.5, 12.5], enc: ['afogado', 'estivador'] },
      { p: [38.5, 12.5], enc: ['afogado', 'afogado'] },
      { p: [38.5, 8.5], enc: ['cao_infectado', 'cao_infectado', 'estivador'] },
      { p: [38.5, 4.6], enc: ['afogado', 'ferroviario'] },
    ],
    saque: { sucata: [3, 6], pecas: [2, 3], peca_eletrica: [1, 2] },
    marca: 'cais4_concluida', repete: 'cais4_concluida',
  },
  canil_mastim: {
    area: 'porto', nome: 'Canil do Mastim', resumo: 'No fundo do pátio tem um canil de cerca alta. O que mora lá é do tamanho de um bezerro.',
    custo: 1, requer: 'cais4_concluida', perigo: 5, chefe: 'mastim', forca: 1.1,
    pontos: [
      { p: [21.5, 12.5], enc: ['estivador', 'cao_infectado'] },
      { p: [21.5, 16.5], enc: ['cao_infectado', 'cao_infectado', 'cao_infectado'] },
      { p: [30.5, 21.0], enc: ['afogado', 'estivador'] },
      { p: [40.5, 21.0], enc: ['mastim'], primeiraVez: { item: 'gancho_estiva', marca: 'mastim_vencido' } },
    ],
    saque: { sucata: [4, 6], pecas: [2, 3], peca_eletrica: [1, 3] },
    repete: 'mastim_vencido',
  },
  ...ROTAS_NOVAS,
  ...ROTAS_COMPORTA,
};
export const VEL_ANDAR = 1.9;        // células por segundo na rua
const TEMPO_REVISTA = 3;           // duração da revista nas versões anteriores
const TEMPO_COLETA = 1.4;          // segundos para recolher depois que o combate acaba
const RESPIRO = 6;                   // vida recuperada depois de cada parada vencida

// ---------- progressão ----------
export const NIVEL_MAX = 80;
export const xpParaSubir = L => L < 30 ? Math.round(100 * L ** 1.55)
  : L >= 60 ? 12000 + 1200 * (L - 60) : 4800 + Math.floor((L - 30) / 10) * 1200 + (L - 30) % 10 * 160;
export const XP_NIVEIS = Object.freeze(Array.from({ length: NIVEL_MAX }, (_, i) => i).reduce((valores, i) => {
  valores.push(i === 0 ? 0 : valores[i - 1] + xpParaSubir(i));
  return valores;
}, []));
export function nivelDe(xpTotal) {
  let L = 1, resto = Math.max(0, Math.floor(xpTotal || 0));
  while (L < NIVEL_MAX && resto >= xpParaSubir(L)) { resto -= xpParaSubir(L); L++; }
  return { nivel: L, xpNoNivel: L === NIVEL_MAX ? 0 : resto, xpProximo: L < NIVEL_MAX ? xpParaSubir(L) : 0 };
}

export const XP_INICIO_COMPORTA = XP_NIVEIS[59];
export function xpDeRota(total, ganho, comporta) {
  const teto = comporta ? XP_NIVEIS.at(-1) : XP_INICIO_COMPORTA;
  return Math.max(0, Math.min(ganho, teto - total));
}
export const ORIGEM_BONUS = {
  caldeireiro: {txt:'Reduz em 15% o primeiro impacto pesado de cada encontro. Útil nas oficinas.'},
  eletricista: {txt:'Reduz em 20% o dano dos pulsos da Linha e da Central.'},
  ferroviario: {txt:'Ataca 8% mais depressa enquanto enfrenta dois ou mais inimigos. Útil no Desvio.'},
  almoxarife: {txt:'Consegue onze voltas por kit de campo em rotas pagas.'},
  brigadista: { vida: 8, txt: '+8 de vida' },
  mecanico: { desgaste: 0.7, txt: 'equipamento gasta 30% menos' },
  batedor: { evasao: 0.03, txt: '+3 pontos de esquiva' },
  socorrista: { respiro: 3, txt: 'recupera mais vida entre as paradas' },
  trabalhador: { capacidade: 5, txt: '+5 de espaço na mochila' },
};

const fatorCondicao = c => 0.5 + 0.5 * Math.max(0, Math.min(100, c)) / 100;

// equipados: { arma: {item, condicao}, protecao: ..., mochila: ..., ferramenta: ... } (faltando = sem nada)
export function atributos({ xp, origem, equipados, ferido }) {
  const { nivel } = nivelDe(xp);
  const b = ORIGEM_BONUS[origem] || {};
  const eq = k => equipados && equipados[k] ? { def: ITENS[equipados[k].item], f: fatorCondicao(equipados[k].condicao) } : null;
  const arma = eq('arma'), prot = eq('protecao'), moch = eq('mochila'), ferr = eq('ferramenta');
  const vidaCheia = 60 + 8 * (nivel - 1) + (b.vida || 0);
  return {
    nivel, origem, xpTotal:xp, impacto:(prot?.def.impacto || 0)*(prot?.f || 0), filtro:prot?.def.filtro || 0,
    vidaMax: ferido ? Math.round(vidaCheia * 0.75) : vidaCheia,
    ataque: Math.round(6 + nivel + (arma ? arma.def.ataque * arma.f : 0)),
    defesa: Math.round(prot ? prot.def.defesa * prot.f : 0),
    cadencia: arma?.def.cadencia || 1.6, precisao: 0,
    evasao: 0.03 + (b.evasao || 0) + (prot?.def.evasao || 0) * (prot?.f || 1),
    penetracao: Math.round((arma?.def.penetracao || 0) * (arma?.f || 1)),
    isolamento: (prot?.def.isolamento || 0) * (prot?.f || 1) + (ferr?.def.isolamento || 0) * (ferr?.f || 1),
    alerta: moch?.def.alerta || 0,
    recupera: ferr?.def.recupera, extra: ferr?.def.extra || 0,
    critico: 0.08, criticoFator: 1.6,
    capacidade: (moch ? moch.def.capacidade : 6) + (b.capacidade || 0) + (prot?.def.carga || 0),
    sucataExtra: ferr ? ferr.def.sucataExtra : 0,
    respiro: RESPIRO + (b.respiro || 0) + (moch?.def.respiro || 0),
    desgaste: b.desgaste || 1,
    ferido: !!ferido,
  };
}

// ---------- sorteio com semente (mulberry32) ----------
export function sorteador(semente) {
  let a = semente >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const r1 = v => Math.round(v * 10) / 10;

// Fórmulas do roteiro: rola acerto, calcula dano, rola crítico. Dano inteiro, mínimo 1.
function golpe(rnd, atq, alvo, fator = 1) {
  const chance = limitar(0.9 + (atq.precisao || 0) - (alvo.evasao || 0), 0.6, 0.98);
  if (rnd() > chance) return { erro: 1, dano: 0 };
  const defesa = Math.max(0, alvo.defesa - (atq.penetracao || 0));
  const reducao = limitar(defesa / (defesa + 100), 0, 0.7);
  // variação de 15% pra cima ou pra baixo: sem ela, um ponto de ataque a mais mudava tudo de uma vez
  let dano = Math.max(1, atq.ataque * fator * (1 - reducao) * (0.85 + rnd() * 0.3));
  const crit = atq.critico && rnd() < atq.critico;
  if (crit) dano *= atq.criticoFator;
  return { dano: Math.max(1, Math.round(dano)), crit: crit ? 1 : 0 };
}

// Simula a rota inteira. ctx.flags decide prêmios de primeira vez; ctx.temRegistro evita registro repetido.
// Devolve { duracao, log, pontosSalvos, final } com tempos em segundos desde a saída.
export function simular(rotaId, attrs, semente, ctx = {}) {
  const rota = ROTAS[rotaId];
  const dificuldade = ctx.dificuldade || 'incursao';
  const coletaRapida = (ctx.regras ?? VERSAO) >= 11;
  const desafio = rota.comporta ? DIFICULDADES[dificuldade] : null;
  const rnd = sorteador(semente), forca = (rota.chefe ? desafio?.forcaChefe : desafio?.forca) || rota.forca || 1;
  let sangramento = 0;
  const log = [], salvos = [], sinais = [];
  let t = 0, pos = ctx.origem || SAIDA, vida = Math.max(1, Math.min(attrs.vidaMax, ctx.vidaInicial || attrs.vidaMax)), carga = 0, xp = 0, paradas = 0;
  const itens = {}, perdidos = {}, marcas = [];
  let equipGanho = null, primeira = 0, motivo = 'concluida', ficouParaTras = false;
  const mover = (para, e, vel, extra) => {
    const pts = rota.nivel ? trilhaExpansao(pos, para) : [pos, para];
    const d = r1(distanciaTrilha(pts) / vel);
    log.push({ t: r1(t), e, de: pos, para, d, ...(rota.nivel ? { pts } : {}), ...extra });
    t += d; pos = para;
  };
  const avisar = (n, tc, txt, cor, som, anim) => {
    const aviso = { t: r1(t + tc), e: 'sinal', k: n.k, txt, cor, som, ...(anim ? { anim } : {}) };
    log.push(aviso); sinais.push(aviso);
  };
  const pegar = (item, q) => {
    if (ITENS[item].tipo === 'missao') { itens[item] = (itens[item] || 0) + q; return q; }   // item de missão não ocupa mochila
    const cabe = Math.max(0, Math.min(q, attrs.capacidade - carga));
    if (cabe) { itens[item] = (itens[item] || 0) + cabe; carga += cabe; }
    if (cabe < q) { perdidos[item] = (perdidos[item] || 0) + (q - cabe); ficouParaTras = true; }
    return cabe;
  };

  // ctx.inverso: faz as paradas da última pra primeira (no farm ele vai e volta pela rota em vez de recomeçar do início)
  const ordem = rota.pontos.map((_, k) => k);
  if (ctx.inverso) ordem.reverse();
  for (let passo = 0; passo < ordem.length; passo++) {
    const i = ordem[passo], pt = rota.pontos[i];
    mover(pt.p, 'ir', VEL_ANDAR, { n: i });
    if (pt.enc.length) {
      const grupo = [...pt.enc], ultima = i === rota.pontos.length - 1;
      if (desafio && ultima && rota.chefe) {
        if (dificuldade !== 'cerco') grupo.push('vigia_turno');
        if (dificuldade !== 'incursao') grupo.push('elite_turno');
      } else if (desafio && ultima && dificuldade !== 'incursao') {
        grupo.push('vigia_turno');
        if (dificuldade === 'colapso') grupo.push('elite_turno');
      }
      if (grupo.includes('sinaleiro')) grupo.push('vigia_turno');
      const reforco = reforcoComporta(rota,dificuldade,rnd,ultima);
      grupo.push(...reforco);
      const ini = grupo.map((tipo, k) => ({ k, tipo, ...INIMIGOS[tipo], vida: Math.round(INIMIGOS[tipo].vida * forca), ataque: INIMIGOS[tipo].ataque * forca, vidaAtual: Math.round(INIMIGOS[tipo].vida * forca), prox: 0.9 + k * 0.45 + rnd() * 0.4, golpes: 0 }));
      log.push({ t: r1(t), e: 'enc', i, ini: ini.map(n => ({ tipo: n.tipo, vida: n.vida })) });
      let primeiroPesado = true;
      if (reforco.length) avisar(ini[0],0,'Passos na via lateral. Uma segunda patrulha chegou.', '#e6af75','alarme');
      for (const n of ini) {
        if (n.tipo === 'sinaleiro') {
          avisar(n, 0, 'A lanterna subiu. Reforços chegam pelos trilhos.', '#fdd389', 'alarme');
          ini.findLast(v => v.tipo === 'vigia_turno').prox += 3;
        }
        if (n.regional) avisar(n, 0, rota.resumo, '#dfbd7e');
        if (n.comportamento === 'caca') avisar(n, 0, 'Água parada. O predador arma uma emboscada.', '#afe9e7', 'agua', 'emboscar');
        if (n.comportamento === 'blindagem') avisar(n, 0, 'Placas cerradas. A penetração abre caminho.', '#d8b780');
      }
      let proxJ = 0.5, tc = 0, vivos = ini.length;
      while (vivos > 0 && vida > 0) {
        // quem age primeiro: o jogador ou o inimigo vivo com o menor relógio
        let quem = null, menor = proxJ;
        for (const n of ini) if (n.vidaAtual > 0 && n.prox < menor) { menor = n.prox; quem = n; }
        tc = menor;
        if (!quem) {
          const alvo = ini.find(n => n.vidaAtual > 0);
          const cadenciaAtual = attrs.cadencia / (desafio && attrs.origem === 'ferroviario' && vivos >= 2 ? 1.08 : 1);
          const g = golpe(rnd, attrs, alvo);
          alvo.vidaAtual = Math.max(0, alvo.vidaAtual - g.dano);
          if (desafio && alvo.chefe && !alvo.pressao && alvo.vidaAtual > 0 && alvo.vidaAtual <= alvo.vida * .6) {
            alvo.pressao = true;
            alvo.cadencia *= dificuldade === 'colapso' ? .8 : .85;
            alvo.penetracao = dificuldade === 'colapso' ? 24 : 12;
            avisar(alvo, tc, 'O ritmo mudou. O chefe acelera, atravessa parte da proteção e prepara impactos mais fortes.', '#ffb095', 'grave');
          }
          if (alvo.comportamento === 'blindagem' && !alvo.placaQuebrada && attrs.penetracao >= 16 && alvo.vidaAtual > 0 && alvo.vidaAtual <= alvo.vida / 2) {
            alvo.placaQuebrada = true;
            alvo.defesa = Math.max(0, alvo.defesa - 18);
            alvo.prox += 0.6;
            avisar(alvo, tc, 'Uma placa cedeu. O infectado perde a guarda.', '#d8b780');
          }
          if (alvo.tipo === 'matriarca' && !alvo.encurralada && alvo.vidaAtual > 0 && alvo.vidaAtual <= alvo.vida / 2) {
            alvo.encurralada = true;
            alvo.cadencia *= 0.85;
            avisar(alvo, tc, 'A comporta vibra. A Matriarca encurralada encurta a retirada.', '#d6d0ff', 'grave');
          }
          if (alvo.comportamento === 'sirene' && alvo.vidaAtual > 0) {
            const fase = alvo.vidaAtual / alvo.vida < 0.35 ? 2 : alvo.vidaAtual / alvo.vida < 0.7 ? 1 : 0;
            if (fase !== (alvo.fase || 0)) {
              alvo.fase = fase;
              alvo.defesa = fase === 1 ? 78 : 20;
              alvo.cadencia = fase === 1 ? 2.5 : 1.15;
              avisar(alvo, tc, fase === 1 ? 'Sirene grave. O Zelador fecha a guarda.' : 'Dois tons agudos. O Zelador abre a guarda e avança mais rápido.', '#e3b0cc', fase === 1 ? 'grave' : 'agudo');
            }
          }
          log.push({ t: r1(t + tc), e: 'atk', de: 'j', em: alvo.k, ...g, v: alvo.vidaAtual });
          if (alvo.vidaAtual <= 0) { vivos--; xp += alvo.xp; log.push({ t: r1(t + tc + 0.25), e: 'cai', k: alvo.k }); }
          proxJ += cadenciaAtual;
        } else {
          quem.golpes++;
          let pesado = quem.pesadoACada && quem.golpes % quem.pesadoACada === 0;
          let fator = pesado ? quem.pesadoFator : 1;
          if (quem.comportamento === 'alerta' && quem.golpes === 2 + (attrs.alerta || 0)) {
            avisar(quem, tc, 'A sentinela disparou o alarme. Os infectados aceleram.', '#ffbd80', 'alarme');
            for (const n of ini) n.cadencia *= 0.8;
          }
          if (quem.comportamento === 'ritual' && quem.golpes === 3 + (attrs.alerta || 0)) {
            avisar(quem, tc, 'O traço se fechou. Aliados recuperam vida e ganham defesa.', '#e3b0cc', 'grave');
            for (const n of ini) if (n !== quem && n.vidaAtual > 0) {
              n.defesa += 12;
              n.vidaAtual = Math.min(n.vida, n.vidaAtual + 25);
              log.push({ t: r1(t + tc), e: 'cura', k: n.k, v: n.vidaAtual });
            }
          }
          if (quem.comportamento === 'surto') {
            const fase = quem.golpes % 4;
            pesado = fase === 0 || fase === 2;
            if (fase === 1) avisar(quem, tc, 'Luzes âmbar. O próximo ataque é pesado.', '#ffc579', 'alarme');
            if (fase === 3) avisar(quem, tc, 'Luzes azuis. O próximo ataque é um surto. Isolamento reduz o dano.', '#8fd8ff', 'agudo');
            fator = fase === 0 ? 2.55 * (1 - (attrs.isolamento || 0)) : fase === 2 ? 1.65 : 0.8;
          }
          if (quem.comportamento === 'caca') {
            const fase = quem.golpes % 4;
            pesado = fase === 1 || fase === 2;
            fator = fase === 1 ? 1.65 : fase === 2 ? 1.30 : 0.46;
            quem.evasao = INIMIGOS[quem.tipo].evasao + (fase === 3 ? 0.11 : 0);
            if (fase === 1) avisar(quem, tc, 'Ondas sem vento. A emboscada vira perseguição.', '#afe9e7', 'agua', 'perseguir');
            if (fase === 3) avisar(quem, tc, 'O canal silenciou. O predador recua antes de emboscar de novo.', '#afe9e7', 'grave', 'recuar');
          }
          if (quem.regional === 'oficinas' && quem.golpes % 4 === 3) avisar(quem,tc,'Chapa contra chapa. Prepare-se para o impacto.','#ffc579','grave');
          const investida = quem.regional === 'aqueduto' && quem.golpes % 4 === 1;
          if (investida) fator *= 1.35;
          if (quem.regional === 'aqueduto' && quem.golpes % 4 === 3) fator *= .55;
          let pulso = '';
          if ((quem.regional === 'transmissao' || quem.regional === 'central') && quem.golpes % 2 === 0) {
            const sobrecarga = !quem.descarregou && quem.vidaAtual <= quem.vida / 2;
            if (sobrecarga) quem.descarregou = true;
            fator *= (sobrecarga ? 2.25 : 1.15) * (1 - Math.min(.85,attrs.isolamento || 0)) * (attrs.origem === 'eletricista' ? .8 : 1);
            pulso = sobrecarga ? 'Sobrecarga' : 'Pulso curto';
          }
          if (quem.pressao) fator *= pesado || pulso ? desafio.enrage : 1.12;
          if (pesado) fator *= (1 - (attrs.impacto || 0)) * (primeiroPesado && attrs.origem === 'caldeireiro' ? .85 : 1);
          const g = golpe(rnd, quem, attrs, fator);
          if (pulso) avisar(quem,tc,pulso+' · '+g.dano+' de dano.','#95d5ff','agudo');
          if (pesado && g.dano) primeiroPesado=false;
          if (investida && g.dano) {
            sangramento=Math.ceil(4*(1-(attrs.filtro||0)));
            avisar(quem,tc,'A bomba disparou. A investida abriu um ferimento.','#a9d6d4','agua');
          }
          vida = Math.max(0, vida - g.dano);
          log.push({ t: r1(t + tc), e: 'atk', de: quem.k, em: 'j', ...g, ...(pesado ? { pesado: 1 } : {}), v: vida });
          quem.prox += quem.cadencia;
        }
      }
      t += tc + 0.6;
      if (vida>0 && (sangramento || (desafio && dificuldade==='colapso'))) {
        const dano = (sangramento ? 12 : 0) + (dificuldade === 'colapso' ? 22 : 0);
        vida = Math.max(0, vida - dano); sangramento = Math.max(0, sangramento - 1);
        log.push({ t: r1(t), e: 'ambiente', v: vida, dano });
        avisar(ini[0], 0, 'Dano ambiental na parada: ' + dano + ' de vida.', '#f0a778');
      }
      if (vida <= 0) { motivo = 'derrota'; log.push({ t: r1(t), e: 'caiu' }); break; }
      // revista: saque da parada
      const ganho = {};
      for (const [item, [a, b]] of Object.entries(rota.saque)) {
        let q = a + Math.floor(rnd() * (b - a + 1));
        if (item === 'sucata') q += attrs.sucataExtra;
        if (item === attrs.recupera) q += attrs.extra;
        if (q > 0) { const c = pegar(item, q); if (c) ganho[item] = c; }
      }
      if (pt.traz && !(pt.trazSe === 'sem_registro' && ctx.temRegistro)) { pegar(pt.traz, 1); ganho[pt.traz] = 1; }
      if (pt.primeiraVez && !ctx.ronda && !ctx.flags?.[pt.primeiraVez.marca]) {
        const { item, marca, trofeu } = pt.primeiraVez;
        equipGanho = item; marcas.push(marca); primeira = rota.primeira || 0;
        if (trofeu) ganho[trofeu] = pegar(trofeu, 1);
      }
      if (desafio && passo === ordem.length - 1) {
        for (const [id,chance] of [[rota.material,desafio.base],[rota.raro,desafio.raro],[rota.excepcional,desafio.excepcional]]) {
          if (id && rnd() < chance) { const cabe = pegar(id, 1); if (cabe) ganho[id] = cabe; }
        }
      }
      const cura = Math.min(Math.round(attrs.respiro * (desafio?.cura ?? 1)), attrs.vidaMax - vida); vida += cura;
      const fimAnterior = t + (desafio?.revista ?? TEMPO_REVISTA);
      t = coletaRapida ? t + TEMPO_COLETA : fimAnterior; paradas++;
      log.push({ t: r1(t), e: 'saque', i, itens: ganho, xp, v: vida, carga, ...(equipGanho && pt.primeiraVez ? { equip: equipGanho } : {}) });
      salvos.push({ t: r1(t), xp, itens: desafio ? {} : { ...itens }, paradas, vida, equip: equipGanho, primeira, marcas: [...marcas] });
      if (coletaRapida && ctx.ronda) {
        log.push({ t: r1(t), e: 'vigia', ate: r1(fimAnterior) });
        t = fimAnterior;
      }
      if (carga >= attrs.capacidade && passo < ordem.length - 1) { motivo = 'mochila'; break; }
    }
  }
  if (motivo === 'concluida' && rota.marca) marcas.push(rota.marca);
  if (desafio && motivo === 'concluida' && !ctx.ronda) marcas.push(marcasDificuldade(rotaId,dificuldade));
  // volta pro portão (derrotado volta carregado, mais devagar). No farm (ctx.semVolta) ele fica na área:
  // a volta acaba na última revista e a próxima começa dali mesmo. Só quem cai é carregado de volta.
  const ficou = pos;
  if (!ctx.semVolta || motivo === 'derrota') {
    mover(SAIDA, 'volta', motivo === 'derrota' ? VEL_ANDAR * 0.7 : VEL_ANDAR * 1.25, { motivo });
  }
  const duracao = Math.ceil(t);
  log.push({ t: duracao, e: 'fim', motivo });
  const ult = salvos[salvos.length - 1];
  const final = {
    motivo, duracao, paradas, totalParadas: rota.pontos.filter(p => p.enc.length).length,
    // quem cai fica só com o que já tinha revistado e não leva o prêmio da parada em que caiu
    xp: motivo === 'derrota' ? (ult ? ult.xp : 0) : xp,
    itens: motivo === 'derrota' ? (ult ? ult.itens : {}) : itens,
    equip: equipGanho, marcas, perdidos, ficouParaTras, sinais,
    creditos: (motivo === 'concluida' ? (ctx.ronda ? rota.creditosRonda : rota.creditos) || 0 : 0) + primeira,
    vidaFinal: vida, vidaMax: attrs.vidaMax, pos: ficou,
  };
  if (Number.isFinite(attrs.xpTotal)) {
    final.xp = xpDeRota(attrs.xpTotal,final.xp,rota.comporta);
    for (const marco of salvos) marco.xp = xpDeRota(attrs.xpTotal,marco.xp,rota.comporta);
    for (const evento of log) if (evento.e==='saque') evento.xp=xpDeRota(attrs.xpTotal,evento.xp,rota.comporta);
  }
  return { duracao, log, salvos, final };
}

// Recuo: fica valendo o que estava revistado até o instante t (segundos desde a saída).
export function resultadoAte(sim, t) {
  let ult = null;
  for (const s of sim.salvos) if (s.t <= t) ult = s;
  return {
    motivo: 'recuo', duracao: Math.max(0, Math.floor(t)), paradas: ult ? ult.paradas : 0, totalParadas: sim.final.totalParadas,
    xp: ult ? ult.xp : 0, itens: ult ? ult.itens : {}, equip: ult ? ult.equip : null,
    // marcas de rota concluída não valem no recuo; a do chefe vale se ele já caiu
    marcas: ult ? ult.marcas.filter(m => !/^rota\d+_concluida$/.test(m)) : [],
    creditos: ult?.primeira || 0, sinais: (sim.final.sinais || []).filter(s => s.t <= t),
    perdidos: {}, ficouParaTras: false, vidaFinal: ult ? ult.vida : sim.final.vidaMax, vidaMax: sim.final.vidaMax,
  };
}

// ---------- ronda longa (rende com o jogo fechado) ----------
// A mesma rota repetida, uma volta atrás da outra, com a MESMA simulação da expedição acompanhada.
// Tudo é decidido na saída: quantas voltas cabem, onde para e por quê. Depois é só o relógio do servidor.
export const RONDA = {
  limiteSeg: 8 * 3600,     // no máximo 8 horas por saída, igual pra todo mundo
  descansoSeg: 4,          // fôlego entre uma volta e outra, lá na área mesmo, enquanto os infectados voltam a aparecer
  voltasPorKit: 10,        // um kit de campo segura esse tanto de voltas
  descansoCura: 0.4,       // fração da vida máxima recuperada em cada pausa
  condicaoMin: 20,         // arma ou proteção abaixo disso: volta pra casa
  vidaMin: [0.3, 0.5, 0.7],
  ciclosMax: 300,
  desgaste: 0.06,           // farmando com calma o equipamento gasta bem menos que numa investida
};
// base: { xp, origem, equipados: { tipo: { id, item, condicao } }, flags, suprimentos }
// op: { ciclos, vidaMin }.  Devolve { ciclos: [...], duracao, parada, retorno, kits }
// O personagem não volta pro portão entre as voltas: cada volta começa onde a anterior acabou e os infectados
// renascem nas paradas. Só no fim (ou se cair) ele faz o caminho de volta, que entra em "retorno".
export const kitsDaRonda = (voltas, porKit = RONDA.voltasPorKit) => Math.ceil(voltas / porKit);
const distanciaTrilha = pts => pts.slice(1).reduce((d, p, i) => d + Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]), 0);
export const caminhoRetorno = (rota, pos) => ROTAS[rota]?.nivel ? trilhaExpansao(pos, SAIDA) : [pos, SAIDA];
export function retornoDe(pos, rota) { return pos ? r1(distanciaTrilha(caminhoRetorno(rota, pos)) / (VEL_ANDAR * 1.25)) : 0; }
export function simularRonda(rotaId, base, semente, op) {
  const rnd = sorteador(semente ^ 0x9e3779b9);
  const equipados = Object.fromEntries(Object.entries(base.equipados || {}).map(([k, e]) => [k, { ...e }]));
  const pedidos = Math.max(1, Math.min(RONDA.ciclosMax, op.ciclos || RONDA.ciclosMax));
  let t = 0, xp = base.xp, sup = base.suprimentos, vida = null, parada = 'ciclos', pos = null;
  const usaKit = ROTAS[rotaId].custo > 0;
  const porKit = base.origem==='almoxarife' ? 11 : RONDA.voltasPorKit;
  const ciclos = [];
  while (ciclos.length < pedidos) {
    // rota que não gasta kit pra sair (a Rua de Cima) também não gasta no farm: sempre dá pra deixar o boneco lá
    const pedeKit = usaKit && ciclos.length % porKit === 0;
    if (pedeKit && sup < 1) { parada = 'suprimentos'; break; }
    if (['arma', 'protecao'].some(k => equipados[k] && equipados[k].condicao < RONDA.condicaoMin)) { parada = 'equipamento'; break; }
    const attrs = atributos({ xp, origem: base.origem, equipados, ferido: false });
    const descanso = ROTAS[rotaId].comporta ? ({ incursao: .32, cerco: .24, colapso: .17 }[op.dificuldade || 'incursao']) : RONDA.descansoCura;
    const vidaInicial = vida == null ? attrs.vidaMax : Math.min(attrs.vidaMax, Math.round(vida + attrs.vidaMax * descanso));
    if (ciclos.length && vidaInicial / attrs.vidaMax < op.vidaMin) { parada = 'vida'; break; }
    const t0 = ciclos.length ? t + RONDA.descansoSeg : 0;
    const sementeCiclo = Math.floor(rnd() * 4294967296) >>> 0;
    // volta ímpar faz a rota ao contrário: começa na parada onde ele já está, sem atravessar a rua de novo
    const inv = ciclos.length % 2 === 1;
    const sim = simular(rotaId, attrs, sementeCiclo, { dificuldade: op.dificuldade, flags: base.flags, temRegistro: true, vidaInicial, origem: pos, semVolta: true, inverso: inv, ronda: true });
    if (t0 + sim.duracao + retornoDe(sim.final.pos, rotaId) > RONDA.limiteSeg) { parada = 'tempo'; break; }
    // no farm o desgaste é fracionado e só arredonda no total: com arredondar volta a volta, toda volta gastava 1 ponto no mínimo
    const gasto = desgaste(sim.final, { desgaste: attrs.desgaste * RONDA.desgaste }, true);
    for (const k of Object.keys(equipados)) equipados[k].condicao = Math.max(0, equipados[k].condicao - (gasto[k] || 0));
    if (pedeKit) sup--;
    xp += sim.final.xp; vida = sim.final.vidaFinal; t = t0 + sim.duracao;
    ciclos.push({ de: pos, inv, t0, dur: sim.duracao, semente: sementeCiclo, attrs, vidaInicial, motivo: sim.final.motivo, xp: sim.final.xp, itens: sim.final.itens, creditos: sim.final.creditos, ...(usaKit && ROTAS[rotaId].nivel ? { sinais: [...new Set(sim.final.sinais.map(s => s.txt))] } : {}), paradas: sim.final.paradas, gasto });
    if (sim.final.motivo === 'derrota') { parada = 'derrota'; pos = null; break; }
    pos = sim.final.pos;
  }
  // quem não caiu ainda anda da última parada até o portão
  const retorno = Math.ceil(retornoDe(pos, rotaId));
  return { ciclos, duracao: t + retorno, parada, retorno, de: pos, porKit, kits: usaKit ? kitsDaRonda(ciclos.length,porKit) : 0, semKit: !usaKit };
}
// o que já está valendo no instante t: só voltas inteiras contam
export function rondaAte(ronda, t) {
  const feitos = ronda.ciclos.filter(c => c.t0 + c.dur <= t);
  const iniciados = ronda.ciclos.filter(c => c.t0 <= t).length;
  const itens = {}, gasto = {};
  const sinais = new Set();
  let xp = 0, paradas = 0, creditos = 0;
  for (const c of feitos) {
    xp += c.xp; paradas += c.paradas; creditos += c.creditos || 0;
    for (const sinal of c.sinais || []) sinais.add(sinal);
    for (const [k, q] of Object.entries(c.itens)) itens[k] = (itens[k] || 0) + q;
    for (const [k, q] of Object.entries(c.gasto)) gasto[k] = (gasto[k] || 0) + q;
  }
  const ult = feitos[feitos.length - 1];
  for (const k of Object.keys(gasto)) gasto[k] = Math.round(gasto[k]);
  return { feitos: feitos.length, iniciados, xp, creditos, itens, gasto, paradas, sinais: [...sinais].map(txt => ({ txt })), derrota: !!ult && ult.motivo === 'derrota' };
}

// desgaste do equipamento por expedição, em pontos de condição
export function desgaste(final, attrs, fracao = false) {
  const extra = final.motivo === 'derrota' ? 8 : 0;
  const m = attrs.desgaste, arred = fracao ? v => Math.round(v * 1000) / 1000 : Math.ceil;
  return {
    arma: arred((final.paradas * 1.5 + extra) * m),
    protecao: arred((final.paradas * 1 + extra) * m),
    mochila: arred((final.paradas * 0.5) * m),
    ferramenta: arred((final.paradas * 0.5) * m),
  };
}

// o que o navegador precisa pra desenhar e explicar (sem nada secreto)
export function catalogo() {
  return {
    versao: VERSAO, dificuldades: DIFICULDADES, xpNiveis: XP_NIVEIS, requisitos: { ...ARCO, oficina_aceita: "Aceite Reabrir a Oficina com Bashar.", ...Object.fromEntries(Object.values(ROTAS_COMPORTA).map(r=>[r.marca,"Conclua "+r.nome+"."])) }, itens: ITENS, loja: LOJA, revenda: REVENDA, receitas: RECEITAS, inimigos: INIMIGOS,
    rotas: Object.fromEntries(Object.entries(ROTAS).map(([id, r]) => [id, {
      comporta: !!r.comporta, marca:r.marca, material:r.material, raro:r.raro, excepcional:r.excepcional, area: r.area || 'entrada', nome: r.nome, resumo: r.resumo, custo: r.custo, requer: r.requer, repete: r.repete || null, perigo: r.perigo, chefe: r.chefe || null,
      nivel: r.nivel || 1, creditos: r.creditos || 0, creditosRonda: r.creditosRonda || 0, primeira: r.primeira || 0, bonusXp: r.bonusXp || 0,
      pontos: r.pontos.map(p => ({ p: p.p, enc: p.enc })), saque: Object.keys(r.saque),
    }])),
    areas: AREAS, saida: SAIDA, origens: Object.fromEntries(Object.entries(ORIGEM_BONUS).map(([k, v]) => [k, v.txt])),
    reparoPorPonto: CUSTO_REPARO_POR_PONTO, reparoItens: Object.fromEntries(Object.keys(ITENS).filter(k => EQUIPAVEIS.includes(ITENS[k].tipo)).map(k => [k, reparoPorPonto(k)])), ferimentoSeg: FERIMENTO_SEG,
    caixas: CAIXAS, caixasPorDia: CAIXAS_POR_DIA,
    ronda: { limiteSeg: RONDA.limiteSeg, descansoSeg: RONDA.descansoSeg, vidaMin: RONDA.vidaMin, ciclosMax: RONDA.ciclosMax, condicaoMin: RONDA.condicaoMin, voltasPorKit: RONDA.voltasPorKit },
  };
}
