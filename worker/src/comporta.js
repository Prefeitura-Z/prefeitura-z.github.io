// Catálogo compartilhado pelo servidor, pelo mapa e pela prévia offline.
export const DIFICULDADES = {
  incursao: { nome: 'Incursão', base: .55, raro: .03, excepcional: .0012, forca: 1, forcaChefe: 1, revista: 18, cura: 1, enrage: 1.45, aviso: 'Chefes pressionam na segunda fase. A recuperação entre paradas é normal.' },
  cerco: { nome: 'Cerco', base: .66, raro: .06, excepcional: .0025, forca: 1.1, forcaChefe: 1.02, revista: 21, cura: .45, enrage: 1.52, aviso: 'A guarda do último encontro é reforçada. Chefes aceleram e a recuperação cai.' },
  colapso: { nome: 'Colapso', base: .76, raro: .10, excepcional: .0045, forca: 1.19, forcaChefe: 1.035, revista: 24, cura: .2, enrage: 1.63, aviso: 'Vigia e elite fecham o último encontro. O ambiente causa dano e a recuperação é mínima.' },
};
export const marcasDificuldade=(id,d)=>'comporta_'+id+'_'+d;
export function bloqueioComporta(id,rota,d,flags,ronda=false) {
  if (!rota.comporta) return '';
  if (!Object.hasOwn(DIFICULDADES,d)) return 'Dificuldade inválida.';
  const anterior={cerco:'incursao',colapso:'cerco'}[d];
  if (anterior && !flags[marcasDificuldade(id,anterior)]) return 'Conclua esta rota em '+DIFICULDADES[anterior].nome+'.';
  if (ronda && !flags[marcasDificuldade(id,d)]) return 'Conclua esta rota acompanhada em '+DIFICULDADES[d].nome+'.';
  return '';
}
const regioes = [
 ['oficinas','Distrito das Oficinas',60,'galpao','Galpão de Encerados','lona_encerada','prensas','Pátio das Prensas','chapa_temperada','rebite_matriz','prensador','O Prensador','Batidas de chapa precedem o impacto.'],
 ['aqueduto','Aqueduto do Lodo',65,'filtros','Casa dos Filtros','manta_filtrante','passarela','Passarela de Serviço','vedacao_industrial','membrana_intacta','encharcado','O Encharcado','As bombas anunciam investidas e ferimentos.'],
 ['ferrugem','Pátio da Ferrugem',70,'bogies','Oficina de Bogies','rolamento_selado','desvio','Desvio de Carga','cabo_trancado','bucha_precisao','sinaleiro','O Sinaleiro','Uma lanterna erguida chama reforços.'],
 ['transmissao','Linha de Transmissão',75,'isoladores','Casa dos Isoladores','isolador_ceramico','galeria','Galeria de Serviço','malha_condutiva','terminal_blindado','operador','O Operador','A meia carga, os pulsos dão lugar a uma sobrecarga.'],
];
export const AREAS_COMPORTA={}, ROTAS_COMPORTA={}, INIMIGOS_COMPORTA={}, ITENS_COMPORTA={}, RECEITAS_COMPORTA={};
const materiais={
 lona_encerada:'Lona encerada',chapa_temperada:'Chapa temperada',rebite_matriz:'Rebite de matriz',
 manta_filtrante:'Manta filtrante',vedacao_industrial:'Vedação industrial',membrana_intacta:'Membrana intacta',
 rolamento_selado:'Rolamento selado',cabo_trancado:'Cabo trançado',bucha_precisao:'Bucha de precisão',
 isolador_ceramico:'Isolador cerâmico',malha_condutiva:'Malha condutiva',terminal_blindado:'Terminal blindado',nucleo_sintonia:'Núcleo de sintonia',
};
for (const [id,nome] of Object.entries(materiais)) ITENS_COMPORTA[id]={nome,tipo:'material',desc:'Insumo da bancada do Wolf.'};
function inimigo(nome,vida,ataque,xp,extra={}) {
  return {nome,vida,ataque,xp,defesa:22,cadencia:1.65,evasao:.045,...extra};
}
INIMIGOS_COMPORTA.vigia_turno=inimigo('Vigia do turno',90,12,280);
INIMIGOS_COMPORTA.elite_turno=inimigo('Inspetor infectado',135,18,480,{pesadoACada:4,pesadoFator:1.45});
const ponto=(x,y,...enc)=>({p:[x+.5,y+.5],enc});
function rota(id,nome,area,nivel,requer,guarda,extra={}) {
  ROTAS_COMPORTA[id]={nome,area,nivel,requer,marca:'feita_'+id,repete:'feita_'+id,comporta:true,custo:1,
    perigo:extra.chefe?5:Math.min(5,3+Math.floor((nivel-60)/8)),saque:{},resumo:AREAS_COMPORTA[area].detalhe,
    creditos:95+nivel,creditosRonda:70+nivel,bonusXp:800,
    pontos:[ponto(10,6,guarda),ponto(21,19,guarda),ponto(38,12,extra.chefe||guarda)],...extra};
}
let requer='oficina_aceita';
for (const [area,nome,nivel,id1,n1,mat1,id2,n2,mat2,raro,boss,titulo,detalhe] of regioes) {
  const etapa=(nivel-60)/5;
  AREAS_COMPORTA[area]={nome,faixa:nivel+'–'+(nivel+4),detalhe,requer};
  const guarda='patrulha_'+area;
  INIMIGOS_COMPORTA[guarda]=inimigo(['Prensista infectado','Filtrador do lodo','Manobrista infectado','Técnico carbonizado'][etapa],220+etapa*45,37+etapa*7,490+etapa*110,{regional:area});
  const [vidaChefe, ataqueChefe] = [[880, 81], [850, 75], [1000, 99], [1250, 130]][etapa];
  INIMIGOS_COMPORTA[boss]=inimigo(titulo,vidaChefe,ataqueChefe,1450+etapa*180,{chefe:true,regional:area,pesadoACada:4,pesadoFator:1.7});
  rota(id1,n1,area,nivel,requer,guarda,{material:mat1,raro});
  rota(id2,n2,area,nivel,'feita_'+id1,guarda,{material:mat2,raro});
  rota(boss,titulo,area,nivel+4,'feita_'+id2,guarda,{chefe:boss});
  requer='feita_'+boss;
}
AREAS_COMPORTA.central={nome:'Central de Retorno',faixa:'80',detalhe:'A chamada repete. Aterre os pulsos e proteja-se do impacto.',requer};
INIMIGOS_COMPORTA.ultima_transmissao=inimigo('Última Transmissão',1440,126,2400,{chefe:true,regional:'central',pesadoACada:4,pesadoFator:1.7});
rota('ultima_transmissao','Última Transmissão','central',80,requer,'patrulha_transmissao',{chefe:'ultima_transmissao'});
rota('sala_retorno','Sala de Retorno','central',80,'feita_ultima_transmissao','patrulha_transmissao',{material:'malha_condutiva',raro:'terminal_blindado',excepcional:'nucleo_sintonia'});
function peca(id,nome,nivel,tipo,atributos,gasta,desc,requer='oficina_aceita') {
  ITENS_COMPORTA[id]={nome,nivel,tipo,...atributos,desc,reparo:Object.keys(gasta)[0],valor:450+(nivel-60)*50};
  RECEITAS_COMPORTA[id]={nome,nivel,equip:id,gasta,requer};
}
peca('mochila_encerada','Mochila de lona encerada',60,'mochila',{capacidade:54,respiro:8},{lona_encerada:6},'Rolo impermeável nas costas. Recuperação adicional por parada.');
peca('alavanca_prensa','Alavanca de prensa',61,'arma',{ataque:45,cadencia:1.28,penetracao:24},{chapa_temperada:10,lona_encerada:5},'Curta e rápida contra a patrulha.');
peca('colete_chapa','Colete de chapa curva',63,'protecao',{defesa:65,impacto:.32,carga:-3},{chapa_temperada:8,rebite_matriz:1},'Amortece 32% do impacto pesado. Ocupa três espaços de carga.');
peca('capuz_drenagem','Capuz de drenagem',66,'protecao',{defesa:59,filtro:.75},{manta_filtrante:10,vedacao_industrial:4},'Encurta o sangramento ambiental de quatro paradas para uma.');
peca('gancho_valvula','Gancho de válvula',67,'arma',{ataque:53,cadencia:1.32,penetracao:30},{vedacao_industrial:8,chapa_temperada:5},'A ponta estreita atravessa placas.');
peca('bolsa_estanque','Bolsa estanque',69,'mochila',{capacidade:84,respiro:11},{vedacao_industrial:8,lona_encerada:4,membrana_intacta:1},'Válvula seca para reservas de curativos.');
peca('bolsa_desvio','Bornal do desvio',70,'mochila',{capacidade:89,alerta:2},{rolamento_selado:8,lona_encerada:6},'Atrasa alarmes e acomoda peças longas.');
peca('bastao_contrapesado','Bastão contrapesado',72,'arma',{ataque:84,cadencia:1.62,penetracao:42},{cabo_trancado:8,rolamento_selado:4,bucha_precisao:1},'O contrapeso prolonga o intervalo e quebra a guarda.');
peca('peitoral_trilhos','Peitoral dos trilhos',74,'protecao',{defesa:94,impacto:.22},{rolamento_selado:8,cabo_trancado:5},'Placas de engate para ataques contínuos.');
peca('colete_aterrado','Colete de malha aterrada',75,'protecao',{defesa:81,isolamento:.58},{malha_condutiva:8,cabo_trancado:4,bucha_precisao:1},'Dissipa 58% da energia dos pulsos.');
peca('haste_seccionadora','Haste seccionadora',77,'arma',{ataque:81,cadencia:1.25,penetracao:38},{isolador_ceramico:7,malha_condutiva:5},'Golpe rápido com isolamento no punho.');
peca('bolsa_isoladores','Bolsa porta-isoladores',78,'mochila',{capacidade:105,respiro:13},{isolador_ceramico:10,malha_condutiva:6,terminal_blindado:1},'Divisórias acolchoadas para rondas longas.');
peca('arnes_retorno','Arnês de retorno',80,'protecao',{defesa:95,isolamento:.68,impacto:.12},{malha_condutiva:10,isolador_ceramico:8,nucleo_sintonia:1},'Esquema mestre permanente. Aterramento e tirantes contra impactos.','feita_ultima_transmissao');
