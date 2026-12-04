import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { runInNewContext } from 'node:vm';
import { XP_NIVEIS, nivelDe, ROTAS, ITENS, RECEITAS, LOJA, KIT_INICIAL, ORIGEM_BONUS, VERSAO, atributos, simular, simularRonda, rondaAte } from '../worker/src/regras.js';
import { montarJogo, APARENCIA } from './helpers/jogo-teste.mjs';

const BASE = 421095, TETO = 889095;
const migrar = async m => m.db.exec(await readFile(new URL('../worker/migrations/0002_comporta.sql',import.meta.url),'utf8'));
const me = async (m,p) => (await m.chamar(p,'/game/me')).corpo;
const concluir = (m,p,id) => m.chamar(p,'/game/expedicao/concluir',{id});
function estoque(m,p,item,qtd) {
  m.db.prepare('INSERT INTO game_inventory(discord_id,item,qtd) VALUES(?,?,?) ON CONFLICT(discord_id,item) DO UPDATE SET qtd=excluded.qtd').run(m.ids[p],item,qtd);
}
function historico(m,p,id,v,sim,rota='rua_de_cima') {
  m.db.prepare("INSERT INTO game_expeditions(id,discord_id,rota,semente,regras,inicio,fim,status,sim) VALUES(?,?,?,42,?,?,?,'andamento',?)")
    .run(id,m.ids[p],rota,v,Date.now()-60000,Date.now()-1000,JSON.stringify(sim));
}
function fichaSalva(itens,xp) {
  return {log:[{t:5,e:'fim'}],salvos:[],equip:{},mult:1,final:{motivo:'concluida',duracao:5,paradas:1,totalParadas:1,itens,xp,creditos:12,marcas:['rota1_concluida'],vidaMax:100}};
}

test('limiares de XP históricos e da expansão',()=>{
  let total=0;
  for(let n=1;n<=80;n++) {
    assert.equal(XP_NIVEIS[n-1],total);
    assert.equal(nivelDe(total).nivel,n);
    assert.equal(nivelDe(total).xpNoNivel,0);
    if(n>1) assert.equal(nivelDe(total-1).nivel,n-1);
    if(n===80) break;
    const custo=n<30 ? Math.round(100*n**1.55) : n<60 ? 4800+Math.floor((n-30)/10)*1200+(n-30)%10*160 : 12000+1200*(n-60);
    assert.equal(nivelDe(total).xpProximo,custo);
    total+=custo;
  }
  assert.equal(XP_NIVEIS[59],BASE);
  assert.equal(XP_NIVEIS.at(-1),TETO);
});

test('corte limita só o excedente antigo, arquiva o valor e preserva os bens',async()=>{
  const m=await montarJogo(),did=m.ids.veterano;
  m.db.prepare('DELETE FROM characters WHERE discord_id=?').run(m.ids.admin);
  for(const [p,n,x] of [['dono',60,BASE],['veterano',60,4500000],['incursao',59,BASE-1]]) m.db.prepare('UPDATE characters SET nivel=?,xp=? WHERE discord_id=?').run(n,x,m.ids[p]);
  m.db.prepare('UPDATE game_equipment SET condicao=73 WHERE discord_id=?').run(did);
  m.db.prepare('INSERT INTO game_class_tickets(id,discord_id,criado) VALUES(?,?,1)').run('aabbccddeeff00112233',did);
  const bens=()=>['game_inventory','game_equipment','game_class_tickets'].map(t=>m.db.prepare('SELECT * FROM '+t+' ORDER BY rowid').all());
  const ficha=m.db.prepare('SELECT * FROM characters WHERE discord_id=?');
  await me(m, 'veterano'); // a ficha já recebeu seu kit na versão anterior
  const antes=bens(), f=ficha.get(did);
  m.db.prepare("UPDATE characters SET flags=json_remove(flags, '$.comporta_xp_validado')").run();
  await migrar(m);
  assert.deepEqual(bens(),antes);
  for (const k of ['nome','origem','aparencia']) assert.equal(ficha.get(did)[k], f[k]);
  for (const k of Object.keys(JSON.parse(f.flags))) if (k !== 'comporta_xp_validado') assert.equal(JSON.parse(ficha.get(did).flags)[k], JSON.parse(f.flags)[k]);
  assert.deepEqual((await Promise.all([me(m,'veterano'),me(m,'veterano')])).map(r=>r.personagem.xp), [BASE, BASE]);
  assert.equal(m.db.prepare('SELECT xp_excedente FROM game_comporta_xp_legado WHERE discord_id=?').get(did).xp_excedente,4500000-BASE);
  assert.deepEqual(bens(), antes);
  assert.equal((await me(m,'dono')).personagem.nivel, 60);
  assert.equal((await me(m,'incursao')).personagem.nivel, 59);
  assert.equal((await me(m,'ferido')).personagem.nivel, 31);
  const novo=await m.chamar('admin','/game/character',{nome:'Nova Operadora',aparencia:APARENCIA,origem:'batedor'});
  assert.equal(novo.status,201,JSON.stringify(novo.corpo));
  assert.equal(novo.corpo.personagem.xp,0);
  m.db.prepare('UPDATE characters SET xp=xp+900 WHERE discord_id=?').run(did);
  await migrar(m);
  for(const r of await Promise.all([me(m,'veterano'),me(m,'veterano')])) {
    assert.equal(r.personagem.xp, BASE + 900);
    assert.equal(r.personagem.nivel, 60);
  }
  assert.equal((await me(m,'admin')).personagem.nivel,1);
});

test('expedição v9 e registro pagam o XP possível até o nível 60',async()=>{
  const m=await montarJogo();
  for(const p of ['veterano','incursao']) m.db.prepare("UPDATE characters SET flags=json_remove(flags,'$.registro_entregue') WHERE discord_id=?").run(m.ids[p]);
  estoque(m,'incursao','registro_rota',1);
  historico(m,'veterano','exp-v9',9,fichaSalva({registro_rota:1,sucata:5},501));
  const a = await me(m,'veterano'), b = await me(m,'incursao');
  await migrar(m);
  for(const r of await Promise.all([concluir(m,'veterano','exp-v9'),concluir(m,'veterano','exp-v9')])) {
    assert.equal(r.status,200,JSON.stringify(r.corpo));
    assert.equal(r.corpo.relatorio.xp,501);
    assert.equal(r.corpo.estado.itens.sucata,5);
    assert.equal(r.corpo.personagem.xp,a.personagem.xp + 501);
    assert.equal(r.corpo.estado.creditos,1400012);
  }
  for(const p of ['veterano','incursao']) {
    const r=await m.chamar(p,'/game/npc/interact',{npc:'bashar',escolha:'entregar'});
    assert.equal(r.corpo.personagem.xp, p === 'veterano' ? a.personagem.xp + 541 : b.personagem.xp, p);
    assert.ok(r.corpo.personagem.flags.registro_entregue);
    assert.equal(r.corpo.estado.itens.registro_rota,undefined);
  }
});

test('ronda v9 preserva saque, créditos e desgaste, com cobrança única',async()=>{
  const m=await montarJogo(),did=m.ids.veterano;
  const attrs=atributos({xp:BASE,origem:'mecanico',equipados:{}});
  historico(m,'veterano','ronda-v9',9,{tipo:'ronda',porKit:10,semKit:true,retorno:0,parada:'ciclos',vidaMin:.5,de:[9.5,12.5],
    equip:{arma:did+':gancho_estiva'},ciclos:[{t0:0,dur:5,attrs,vidaInicial:attrs.vidaMax,semente:42,paradas:1,itens:{sucata:7},creditos:17,xp:1800,gasto:{arma:1},motivo:'concluida'}]});
  const antes = await me(m,'veterano');
  await migrar(m);
  const r=await concluir(m,'veterano','ronda-v9');
  assert.equal(r.status,200,JSON.stringify(r.corpo));
  assert.equal(r.corpo.relatorio.xp,1800);
  assert.equal(r.corpo.personagem.xp, antes.personagem.xp + 1800);
  assert.equal(r.corpo.estado.itens.sucata,7);
  assert.equal(r.corpo.estado.creditos,1400017);
  assert.equal(r.corpo.estado.equipamento.find(e=>e.id===did+':gancho_estiva').condicao,99);
  assert.deepEqual((await concluir(m,'veterano','ronda-v9')).corpo.relatorio,r.corpo.relatorio);
});

test('ao atingir 80 o recibo paga apenas o XP possível e mantém os materiais',async()=>{
  const m=await montarJogo();
  await migrar(m);
  m.db.prepare('UPDATE characters SET nivel=79,xp=? WHERE discord_id=?').run(TETO-7,m.ids.dono);
  for(const [id,pago,qtd] of [['perto',7,1],['no-teto',0,2]]) {
    historico(m,'dono',id,VERSAO,fichaSalva({sucata:1},900),'sala_retorno');
    const r=await concluir(m,'dono',id);
    assert.equal(r.status,200,JSON.stringify(r.corpo));
    assert.equal(r.corpo.relatorio.xp,pago);
    assert.equal(r.corpo.personagem.xp,TETO);
    assert.equal(r.corpo.estado.itens.sucata,qtd);
  }
});

test('cada faixa possui as três classes de equipamento e fontes acessíveis',()=>{
  const especiais=Object.entries(ITENS).filter(([,d])=>d.nivel>=60&&['arma','protecao','mochila'].includes(d.tipo));
  for(const n of [60,65,70,75]) assert.deepEqual(new Set(especiais.filter(([,d])=>d.nivel>=n&&d.nivel<n+5).map(([,d])=>d.tipo)),new Set(['arma','protecao','mochila']));
  for(const [id,d] of especiais) {
    assert.ok(!LOJA.includes(id)&&!KIT_INICIAL.includes(id),id);
    const rec=Object.values(RECEITAS).find(r=>r.equip===id);
    assert.equal(rec.nivel,d.nivel);
    for(const r of Object.values(ROTAS)) for(const p of r.pontos) {assert.notEqual(p.traz,id); assert.notEqual(p.primeiraVez?.item,id);}
    for(const [mat,qtd] of Object.entries(rec.gasta)) assert.ok(ITENS[mat]&&qtd>0&&Object.values(ROTAS).some(r=>r.nivel<=d.nivel&&[r.material,r.raro,r.excepcional].includes(mat)),id+' depende de '+mat);
  }
  assert.equal(Object.keys(ORIGEM_BONUS).length,9);
});

test('bancada valida nível e consumo atômico entre duas abas',async()=>{
  const m=await montarJogo(),p='veterano',did=m.ids[p];
  await migrar(m);
  const [id,r]=Object.entries(RECEITAS).find(([,r])=>r.nivel===60&&ITENS[r.equip].tipo==='mochila');
  const fazer=chave=>m.chamar(p,'/game/loja',{acao:'fabricar',receita:id,chave});
  if(r.requer) m.db.prepare('UPDATE characters SET flags=json_patch(flags,?) WHERE discord_id=?').run(JSON.stringify({[r.requer]:1}),did);
  assert.ok((await fazer('sem-insumos')).status>=400);
  for(const [mat,qtd] of Object.entries(r.gasta)) estoque(m,p,mat,qtd);
  m.db.prepare('UPDATE characters SET xp=?,nivel=59 WHERE discord_id=?').run(BASE-1,did);
  assert.ok((await fazer('nivel-baixo')).status>=400);
  m.db.prepare('UPDATE characters SET xp=?,nivel=60 WHERE discord_id=?').run(BASE,did);
  const pedidos=await Promise.all([fazer('mochila-01'),fazer('mochila-01')]);
  for(const res of pedidos) assert.equal(res.status,200,JSON.stringify(res.corpo));
  assert.ok(pedidos.some(r=>r.corpo.repetido));
  assert.equal((await fazer('mochila-01')).corpo.repetido,true);
  assert.ok((await fazer('nova-mochila')).status>=400);
  for(const mat of Object.keys(r.gasta)) assert.equal(m.db.prepare('SELECT qtd FROM game_inventory WHERE discord_id=? AND item=?').get(did,mat).qtd,0);
  assert.equal(m.db.prepare('SELECT COUNT(*) AS n FROM game_equipment WHERE discord_id=? AND item=?').get(did,r.equip).n,1);
  assert.ok((await m.chamar(p,'/game/loja',{acao:'comprar',item:r.equip,chave:'sem-compra'})).status>=400);
});

test('primeira incursão de nível 60 e bloqueios de ronda e dificuldade',async t=>{
  const m=await montarJogo(),p='jogador',rota='galpao';
  await migrar(m);
  const npc=(npc,escolha)=>m.chamar(p,'/game/npc/interact',{npc,escolha});
  assert.equal((await npc('bashar','oficina')).corpo.ok, false);
  m.db.prepare('UPDATE characters SET xp=?, nivel=60 WHERE discord_id=?').run(BASE,m.ids[p]);
  const oficina=await npc('bashar','oficina');
  assert.equal(oficina.corpo.ok,true,JSON.stringify(oficina.corpo));
  await npc('prefeito','registro');
  assert.equal((await npc('wolf','kit')).corpo.ok,true);
  const sair=(acao,dificuldade)=>m.chamar(p,'/game/expedicao/'+acao,{rota,dificuldade,ciclos:1,vidaMin:.3});
  for(const [acao,d] of [['iniciar','fantasma'],['iniciar','cerco'],['ronda','incursao']]) assert.ok((await sair(acao,d)).status>=400);
  const antes=await me(m,p);
  assert.equal(antes.personagem.flags.mastim_vencido,undefined);
  const eq=Object.fromEntries(antes.estado.equipamento.filter(e=>e.equipado).map(e=>[ITENS[e.item].tipo,e]));
  const a=atributos({xp:antes.personagem.xp,origem:antes.personagem.origem,equipados:eq});
  let seed=0;
  while(seed<1000 && simular(rota,a,seed,{dificuldade:'incursao',flags:antes.personagem.flags}).final.motivo!=='concluida') seed++;
  assert.ok(seed<1000,'Kit inicial sem vitória em mil sementes');
  const aleatorio=crypto.getRandomValues.bind(crypto);
  t.mock.method(crypto,'getRandomValues',buf=>{
    if(buf instanceof Uint32Array && buf.length===1) {buf[0]=seed;return buf;}
    return aleatorio(buf);
  });
  const ex=await sair('iniciar','incursao');
  assert.equal(ex.status,200,JSON.stringify(ex.corpo));
  assert.deepEqual((await me(m,p)).expedicao.log,ex.corpo.expedicao.log);
  m.db.prepare('UPDATE game_expeditions SET inicio=inicio-10000000,fim=fim-10000000 WHERE id=?').run(ex.corpo.expedicao.id);
  const r=await concluir(m,p,ex.corpo.expedicao.id);
  assert.equal(r.corpo.relatorio.motivo,'concluida');
  assert.ok(r.corpo.personagem.xp>BASE);
  assert.ok((await sair('ronda','cerco')).status>=400);
  assert.ok((await sair('iniciar','colapso')).status>=400);
  const farm=await sair('ronda','incursao');
  assert.equal(farm.status,200,JSON.stringify(farm.corpo));
  const recuo=await m.chamar(p,'/game/expedicao/recuar',{id:farm.corpo.expedicao.id});
  assert.deepEqual(recuo.corpo.relatorio.itens,{});
  assert.equal(recuo.corpo.relatorio.voltas,0);
  estoque(m,p,'suprimento',3);
  assert.equal((await sair('iniciar','cerco')).status,200);
});

test('Almoxarife, esgotamento de kit, XP restante e condição mínima',()=>{
  assert.equal(simular('canil_mastim', { ...atributos({ xp: BASE, origem: 'mecanico', equipados: {} }), ataque: 1000, vidaMax: 5000, capacidade: 200 }, 42).final.xp, 0);
  const equipados={arma:{item:'haste_seccionadora',condicao:100},protecao:{item:'colete_aterrado',condicao:100},mochila:{item:'bolsa_isoladores',condicao:100}};
  for(const [origem,n] of [['mecanico',10],['almoxarife',11]]) {
    const r=simularRonda('quarteirao',{xp:TETO-1,origem,equipados,suprimentos:1,flags:{}},1,{ciclos:12,vidaMin:.3});
    assert.equal(r.ciclos.length,n);
    assert.equal(r.parada,'suprimentos');
    assert.equal(r.kits,1);
    const saldo=rondaAte(r,r.duracao);
    assert.equal(saldo.xp,0);
    assert.ok(Object.values(saldo.itens).some(q=>q>0));
    assert.equal(rondaAte(r,r.ciclos[0].dur-.1).feitos,0);
  }
  const gasta=simularRonda('galpao',{xp:TETO,origem:'mecanico',equipados:{...equipados,arma:{...equipados.arma,condicao:19}},suprimentos:2,flags:{}},42,{ciclos:5,vidaMin:.5});
  assert.equal(gasta.parada,'equipamento');
  assert.equal(gasta.kits,0);
});

test('Gestão valida XP máximo e impede conceder peça exclusiva da bancada', async () => {
  const m = await montarJogo(), path = '/game/admin/personagem';
  await migrar(m);
  async function ajustar(acao, campos, chave) {
    const r = await m.chamar('dono',path);
    return m.chamar('dono',path,{
      acao,alvo:m.ids.dono,chave,confirmado:true,versao:r.corpo.personagem.versao,
      motivo:'Verificar limites de progressão',...campos,
    });
  }
  assert.ok((await ajustar('xp',{xp:TETO+1},'acima-do-teto')).status>=400);
  assert.equal((await ajustar('xp',{nivel:80},'nivel-oitenta')).status,200);
  assert.equal((await m.chamar('dono',path)).corpo.personagem.xp,TETO);
  const id=Object.keys(ITENS).find(id=>ITENS[id].tipo==='protecao'&&ITENS[id].nivel===80);
  assert.ok(id);
  assert.ok((await ajustar('equipamento',{item:id,condicao:100,qtd:1},'criar-direto')).status>=400);
});

test('dificuldade altera o grupo do combate; a lona é sorteada uma única vez por vitória', () => {
  const rota='galpao', material=ROTAS[rota].material;
  const forte={...atributos({xp:TETO,origem:'ferroviario',equipados:{}}),vidaMax:40000,capacidade:100,ataque:2000,defesa:100};
  const ganhos=new Set();
  let diferentes=false;
  for(let seed=0; seed<120; seed++) {
    const baixa=simular(rota,forte,seed,{dificuldade:'incursao'});
    const alta=simular(rota,forte,seed,{dificuldade:'colapso'});
    assert.equal(baixa.final.motivo,'concluida');
    assert.equal(alta.final.motivo,'concluida');
    ganhos.add(baixa.final.itens[material]||0);
    assert.ok((alta.final.itens[material]||0)<=1);
    const grupos=sim=>sim.log.filter(e=>e.e==='enc').map(e=>e.ini.map(n=>n.tipo));
    if(JSON.stringify(grupos(baixa))!==JSON.stringify(grupos(alta))) diferentes=true;
  }
  assert.deepEqual(ganhos,new Set([0,1]));
  assert.ok(diferentes);
});

test('XP acima de 60 só entra por rota da Comporta, inclusive com recibo legado pendente', async () => {
  const m = await montarJogo(), p = 'veterano', did = m.ids[p];
  m.db.prepare("UPDATE characters SET xp=?, flags=json_remove(flags,'$.comporta_xp_validado') WHERE discord_id=?").run(BASE + 360000, did);
  historico(m,p,'legado-pendente',9,fichaSalva({sucata:2},1000));
  const legado = await concluir(m,p,'legado-pendente');
  assert.equal(legado.status,200,JSON.stringify(legado.corpo));
  assert.equal(legado.corpo.relatorio.xp,0);
  assert.equal(legado.corpo.estado.itens.sucata,2);
  assert.equal(legado.corpo.personagem.xp,BASE);
  historico(m,p,'knox-depois',VERSAO,fichaSalva({liga_pressao:1},1000),'ronda_knox');
  assert.equal((await concluir(m,p,'knox-depois')).corpo.relatorio.xp,0);
  historico(m,p,'galpao-novo',VERSAO,fichaSalva({lona_encerada:1},12000),'galpao');
  const novo = await concluir(m,p,'galpao-novo');
  assert.equal(novo.corpo.personagem.nivel,61);
  assert.equal(novo.corpo.personagem.xp,BASE+12000);
  assert.equal((await me(m,p)).personagem.xp,BASE+12000);
  const guardado=m.db.prepare('SELECT xp_excedente FROM game_comporta_xp_legado WHERE discord_id=?').get(did);
  assert.equal(guardado.xp_excedente,360000);
});

test('trilhas das 14 rotas da Comporta ficam sobre chão livre nas duas direções', async () => {
  const contexto = { window: { PZ: { areas: {} } } };
  runInNewContext(await readFile(new URL('../jogo/areaExpansao.js', import.meta.url), 'utf8'), contexto);
  const attrs = { ...atributos({xp:TETO,origem:'caldeireiro',equipados:{}}), vidaMax:5000, ataque:10000, capacidade:1000 };
  const rotas = Object.entries(ROTAS).filter(([, rota]) => rota.comporta);
  assert.equal(rotas.length, 14);
  for (const [id, rota] of rotas) {
    const mapa = contexto.window.PZ.areas[rota.area];
    assert.ok(mapa, rota.area);
    for (const inverso of [false,true]) {
      const movimentos = simular(id,attrs,714,{inverso, dificuldade:'colapso'}).log.filter(e => e.pts);
      assert.equal(movimentos.length, rota.pontos.length + 1);
      for (const {pts} of movimentos) for (let i=1; i<pts.length; i++) {
        const [a,b]=pts.slice(i-1,i+1);
        for(let k=0;k<=100;k++) {
          const x=a[0]+(b[0]-a[0])*k/100, y=a[1]+(b[1]-a[1])*k/100;
          const livre=mapa.OBJ.every(o=>!o.solido || x<=o.x-.29 || x>=o.x+o.w+.29 || y<=o.y-.29 || y>=o.y+o.d+.29);
          assert.ok(livre && mapa.chao[Math.floor(y)*mapa.LARG+Math.floor(x)]!==mapa.T.AGUA, id+' em '+x+','+y);
        }
      }
    }
  }
});
