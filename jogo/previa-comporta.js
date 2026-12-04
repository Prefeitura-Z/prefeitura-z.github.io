import {ITENS, ROTAS, AREAS, INIMIGOS, RECEITAS, ORIGEM_BONUS, XP_NIVEIS, nivelDe, atributos, simular, simularRonda, rondaAte, resultadoAte, desgaste} from '../worker/src/regras.js';
import {DIFICULDADES, bloqueioComporta, marcasDificuldade} from '../worker/src/comporta.js';
import {mapa, cenario, icone, chefe, boneco} from './comporta-arte.js';

const rotas=Object.keys(ROTAS).filter(k=>ROTAS[k].comporta);
const regioes=[...new Set(rotas.map(k=>ROTAS[k].area))];
const pecas=Object.keys(RECEITAS).filter(k=>RECEITAS[k].nivel>=60);
const perfis={
 veterano:['Veterano com XP sobrando',60,'batedor','O XP histórico acima do 60 foi arquivado. A barra da Comporta começa vazia e o equipamento de Knox segue disponível.'],
 recruta:['Recruta veterano no nível 18',18,'trabalhador','O progresso do personagem foi preservado. O chamado fica disponível quando chegar ao nível 60.'],
 novo:['Personagem novo',1,'socorrista','Criado depois da expansão. A campanha começa no nível 1 com zero XP.'],
 pendente:['Ronda v9 pendente',60,'mecanico','Confira o recibo de exemplo no Bipe. No nível 60, a rota antiga paga saque e créditos. A barra avança nas rotas da Comporta.'],
 torre:['Nível 75 com receita fixada',75,'ferroviario','Pátio concluído, colete de malha aterrado fixado. Encontre o restante da malha na Galeria de Serviço.'],
 central:['Nível 80 antes da Central',80,'caldeireiro','O Operador caiu. O conjunto 75–79 está equipado para enfrentar Última Transmissão.']
};
const tabs={mapa:'Mapa',bancada:'Bancada',mochila:'Mochila',origens:'Origens',bipe:'Bipe',perfis:'Perfis'};
const nomes={brigadista:'Brigadista',mecanico:'Mecânico',batedor:'Batedor',socorrista:'Socorrista',trabalhador:'Trabalhador',caldeireiro:'Caldeireiro',eletricista:'Eletricista de rede',eletricista_rede:'Eletricista de rede',ferroviario:'Ferroviário',almoxarife:'Almoxarife'};
const motivos={concluida:'Vitória',derrota:'Derrota',ciclos:'Voltas concluídas',tempo:'Limite de duração',mochila:'Mochila cheia',suprimentos:'Kits esgotados',vida:'Limite de vida',equipamento:'Desgaste',recuo:'Retorno antecipado',legado:'Ronda v9 liquidada'};
const $=id=>document.getElementById(id),fmt=n=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(n),item=k=>ITENS[k]?.nome||k;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bt=(a,t,k='',opt='')=>'<button data-a="'+a+'" data-k="'+esc(k)+'" '+opt+'>'+esc(t)+'</button>';
const tile=(a,k,t,sub,on,img='')=>'<button class="tile" data-a="'+a+'" data-k="'+esc(k)+'" aria-pressed="'+!!on+'">'+img+'<b>'+esc(t)+'</b><small>'+esc(sub)+'</small></button>';
const select=(id,t,ops,val)=>'<label><span>'+esc(t)+'</span><select id="'+id+'">'+ops.map(([k,n])=>'<option value="'+esc(k)+'" '+(String(k)===String(val)?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
const box=(pre,t,body)=>'<section class="panel pad"><p class="over">'+esc(pre)+'</p><h2>'+esc(t)+'</h2>'+body+'</section>';
const row=(t,v)=>'<div class="row"><span>'+esc(t)+'</span><b>'+esc(v)+'</b></div>';
const vis=(img,cl='scene')=>'<div class="'+cl+'">'+img+'</div>';
const grid=(a,b)=>'<div class="grid"><div class="stack">'+a+'</div><div class="stack">'+b+'</div></div>';
const tiles=t=>'<div class="tiles">'+t+'</div>';
const tempo=t=>Math.floor(t/60)+'min '+Math.floor(t%60)+'s';
const chave='prefeitura-z:previa-comporta:v5';
let cache={};try{cache=JSON.parse(localStorage.getItem(chave)||'{}')||{};}catch{}
let perfil=Object.hasOwn(perfis,cache.perfil)?cache.perfil:'veterano',tab=Object.hasOwn(tabs,cache.tab)?cache.tab:'mapa',s;
function inicial(id){
 const [,n,origem]=perfis[id],ix=n===75?3:n===80?4:0,area=regioes[ix],flags={},rec=ix===4?'arnes_retorno':ix===3?'colete_aterrado':pecas[0];
 let gear=['novo','recruta'].includes(id)?['barra_portao','jaqueta_ronda','mochila_lona']:['perfurador_knox','couraca_pressao','cargueira_knox'];
 if(ix){flags.oficina_aceita=1;gear=ix===4?['haste_seccionadora','colete_aterrado','bolsa_isoladores']:['bastao_contrapesado','peitoral_trilhos','bolsa_desvio'];for(const k of rotas.filter(k=>regioes.indexOf(ROTAS[k].area)<ix)){flags[ROTAS[k].marca]=1;flags[marcasDificuldade(k,'incursao')]=1;}}
 return {xp:XP_NIVEIS[n-1],origem,mostrar:origem,flags,area,rota:rotas.find(k=>ROTAS[k].area===area),d:'incursao',rec,fixa:ix===3?rec:null,bens:Object.fromEntries(gear.map(k=>[k,100])),eq:Object.fromEntries(gear.map(k=>[ITENS[k].tipo,k])),itens:ix===4?{malha_condutiva:10,isolador_ceramico:8}:ix===3?{malha_condutiva:5,cabo_trancado:4,bucha_precisao:1}:{},kits:24,creditos:2500,ferido:false,legado:id==='pendente',corpo:'a',pele:'p3',cabelo:'curto',direcao:'frente',pose:'parado',voltas:10,vida:.5,seed:2203,trip:null,rel:null};
}
function carregar(p){perfil=p;s=cache[p]||inicial(p);}
function salvar(){cache[perfil]=s;cache.perfil=perfil;cache.tab=tab;try{localStorage.setItem(chave,JSON.stringify(cache));}catch{}}
const nivel=()=>nivelDe(s.xp).nivel;
function equipado(e=s.eq){return Object.fromEntries(Object.entries(e).map(([sl,id])=>[sl,{item:id,condicao:s.bens[id]??100}]));}
function atr(e){return atributos({xp:s.xp,origem:s.origem,equipados:equipado(e),ferido:s.ferido});}
function arte(e=s.eq,o=s.origem){return boneco({origem:o,corpo:s.corpo,pele:s.pele,cabelo:s.cabelo,corCabelo:'c2',roupa:'jaqueta',direcao:s.direcao,pose:s.pose,...e});}
function selecionar(id){s.area=id;s.rota=rotas.find(k=>ROTAS[k].area===id);s.d='incursao';}
function trava(farm=false){const r=ROTAS[s.rota];if(nivel()<r.nivel)return 'Requer nível '+r.nivel+'.';if(r.requer&&!s.flags[r.requer]){if(r.requer==='oficina_aceita')return 'Aceite Reabrir a Oficina com Bashar no Bipe.';const k=rotas.find(k=>ROTAS[k].marca===r.requer);return 'Conclua '+(ROTAS[k]?.nome||'o contrato anterior')+'.';}return bloqueioComporta(s.rota,r,s.d,s.flags,farm);}
function mapaUI(){
 const ix=regioes.indexOf(s.area),a=AREAS[s.area],r=ROTAS[s.rota],d=DIFICULDADES[s.d],ids=rotas.filter(k=>ROTAS[k].area===s.area),boss=ids.find(k=>ROTAS[k].chefe);
 const l=trava(),f=trava(true)||(s.ferido?'Trate o ferimento no abrigo.':'');
 const regioesUI=box('Portão do abrigo','Mapa de operações',vis(mapa(ix),'map')+'<h3>Regiões</h3>'+tiles(regioes.map(k=>tile('area',k,AREAS[k].nome,'Nível '+AREAS[k].faixa,k===s.area)).join('')));
 const lista=box('Rotas da região',a.nome,'<div class="stack">'+ids.map(k=>tile('rota',k,ROTAS[k].nome,'Nv. '+ROTAS[k].nivel+' · '+(ROTAS[k].material?item(ROTAS[k].material):'Confronto de avanço'),k===s.rota)).join('')+'</div>');
 const b=box('Arquivo de ameaças',ROTAS[boss].nome,vis(chefe(ix),'portrait')+'<p>'+esc(a.detalhe)+'</p>'+bt('rota','Ver confronto',boss));
 const nf=[...new Set(r.pontos.flatMap(p=>p.enc))].map(k=>INIMIGOS[k].nome);
 const chance=[['material','base'],['raro','raro'],['excepcional','excepcional']].filter(([ch])=>r[ch]).map(([ch,coef])=>row(item(r[ch])+(s.fixa&&RECEITAS[s.fixa].gasta[r[ch]]?' · '+(s.itens[r[ch]]||0)+' / '+RECEITAS[s.fixa].gasta[r[ch]]:''),fmt(d[coef]*100)+'%')).join('');
 const info=box('Ficha da rota · nível '+r.nivel,r.nome,vis(cenario(ix,{dificuldade:s.d}))+'<p>'+esc(r.resumo)+'</p><h3>Dificuldade</h3><div class="tabs">'+Object.entries(DIFICULDADES).map(([k,v])=>bt('dif',v.nome,k,'aria-pressed="'+(k===s.d)+'"')).join('')+'</div><p>'+esc(d.aviso)+'</p>'+row('Perigo',r.perigo+' / 5')+row('Kits de campo',s.kits+' no abrigo · '+r.custo+' por saída')+row('Menor condição equipada',Math.round(Math.min(...Object.values(equipado()).map(e=>e.condicao)))+'%')+'<h3>Inimigos</h3><p>'+esc(nf.join(' · '))+'</p><h3>Recompensas por conclusão</h3>'+chance+row('Créditos',fmt(r.creditos))+'<p class="warn">'+esc(l)+'</p><div class="line">'+bt('sair','Acompanhar expedição','','class="prim" '+(l||s.trip||!s.kits?'disabled':''))+(l&&r.requer==='oficina_aceita'?bt('tab','Abrir Bipe','bipe'):'')+'</div><h3>Ronda offline</h3><div class="line">'+select('voltas','Voltas',[1,5,10,30,100,300].map(n=>[n,n]),s.voltas)+select('vida','Limite de vida',[.3,.5,.7].map(n=>[n,n*100+'%']),s.vida)+'</div><p class="warn">'+esc(f)+'</p>'+bt('farm','Deixar farmando','','class="prim" '+(f||s.trip||!s.kits?'disabled':'')));
 return grid(regioesUI+lista+b,info);
}
function bloqueioRec(){const r=RECEITAS[s.rec];if(s.trip)return 'Volte ao abrigo.';if(nivel()<r.nivel)return 'Requer nível '+r.nivel+'.';if(r.requer&&!s.flags[r.requer])return r.requer==='oficina_aceita'?'Aceite o chamado de Bashar.':'Vença Última Transmissão para aprender o esquema mestre.';return Object.entries(r.gasta).some(([k,n])=>(s.itens[k]||0)<n)?'Faltam insumos no armazém.':'';}
function bancada(){const id=s.rec,r=RECEITAS[id],i=ITENS[id],e={...s.eq,[i.tipo]:id},a=atr(),b=atr(e),l=bloqueioRec();
 return grid(box('Wolf · fabricação','Catálogo de equipamentos',tiles(pecas.map(k=>tile('rec',k,item(k),'Nv. '+ITENS[k].nivel,k===id,icone(k))).join(''))),box('Provador · nível '+i.nivel,i.nome,vis(arte(e),'portrait')+'<p>'+esc(i.desc)+'</p><p>Comparando com '+esc(item(s.eq[i.tipo]))+'.</p>'+Object.entries({ataque:'Ataque',defesa:'Defesa',capacidade:'Capacidade',cadencia:'Intervalo de ataque',isolamento:'Isolamento',respiro:'Recuperação'}).filter(([k])=>a[k]!==b[k]).map(([k,t])=>row(t,fmt(a[k])+' → '+fmt(b[k]))).join('')+'<h3>Materiais</h3>'+Object.entries(r.gasta).map(([k,n])=>'<div class="row"><span>'+esc(item(k))+' · '+(s.itens[k]||0)+' / '+n+'</span>'+bt('fonte','Onde encontrar',k)+'</div>').join('')+'<p class="warn">'+esc(l)+'</p><div class="line">'+bt('fixar',s.fixa===id?'Desafixar receita':'Fixar receita')+bt('fabricar','Fabricar','','class="prim" '+(l?'disabled':''))+(Object.hasOwn(s.bens,id)?bt('equip','Equipar',id,s.trip?'disabled':''):'')+'</div><details><summary>Testar com materiais de amostra</summary><p>Complete os insumos da receita neste perfil. Nível e esquema continuam necessários.</p>'+bt('amostra','Adicionar insumos')+'</details>'));}
function controles(){return '<div class="line">'+select('corpo','Corpo',[['a','Corpo A'],['b','Corpo B']],s.corpo)+select('pele','Pele',[1,2,3,4,5,6].map(n=>['p'+n,'Tom '+n]),s.pele)+select('cabelo','Cabelo',['curto','longo','raspado','coque','moicano','cacheado'].map(k=>[k,k]),s.cabelo)+select('direcao','Visão',['frente','costas','lado'].map(k=>[k,k]),s.direcao)+select('pose','Pose',['parado','andar','combate','ferido'].map(k=>[k,k]),s.pose)+'</div>';}
function mochila(){const a=atr();return grid(box('Ficha do sobrevivente',perfis[perfil][0],vis(arte(),'portrait')+controles()+row('Origem',nomes[s.origem])+row('Ataque',a.ataque)+row('Defesa',a.defesa)+row('Capacidade',a.capacidade)+row('Vida',a.vidaMax)+row('Saúde',s.ferido?'Ferido':'Sem ferimentos')+bt('curar','Tratar ferimento de teste','',!s.ferido||s.trip?'disabled':'')),box('Armazém','Equipamentos e recursos',Object.entries(s.bens).map(([k,c])=>'<div class="row"><span>'+esc(item(k))+' · '+Math.round(c)+'%</span>'+bt('equip',s.eq[ITENS[k].tipo]===k?'Equipado':'Equipar',k,s.trip||s.eq[ITENS[k].tipo]===k?'disabled':'')+'</div>').join('')+row('Créditos',fmt(s.creditos))+row('Kits de campo',s.kits)+Object.entries(s.itens).map(([k,q])=>row(item(k),q)).join('')+bt('kit','Comprar kit · '+ITENS.suprimento.compra+' créditos','',s.trip||s.creditos<ITENS.suprimento.compra?'disabled':'')));}
function origens(){const o=s.mostrar;return grid(box('Criação e troca de classe','Origens do abrigo',tiles(Object.entries(ORIGEM_BONUS).map(([k,v])=>tile('origem',k,nomes[k]||k,v.txt,k===o)).join(''))),box('Prévia da Origem',nomes[o]||o,vis(arte(s.eq,o),'portrait')+'<p>'+esc(ORIGEM_BONUS[o].txt)+'</p>'+controles()+bt('aplicar','Testar esta Origem','','class="prim" '+(s.origem===o||s.trip?'disabled':''))+'<p>No jogo, a troca usa o Ticket do Prefeito.</p>'));}
function fichas(){return box('Seis cenários de homologação','Perfis de teste','<div class="cards">'+Object.entries(perfis).map(([k,[t,n,,d]])=>box('Nível '+n,t,'<p>'+esc(d)+'</p>'+bt('perfil',perfil===k?'Perfil atual':'Carregar perfil',k,perfil===k?'disabled':''))).join('')+'</div><details><summary>Recomeçar o perfil atual</summary><p>Restaura o armazém, XP e progresso deste perfil de teste.</p>'+bt('reset','Restaurar perfil')+'</details>');}
function simularSaida(x){return x.farm?simularRonda(x.id,x.base,x.seed,{ciclos:x.voltas,vidaMin:x.vida,dificuldade:x.d}):simular(x.id,x.attrs,x.seed,{flags:x.base.flags,temRegistro:true,dificuldade:x.d});}
let memSim;
function sim(x){if(memSim?.key!==x.key)memSim={key:x.key,val:simularSaida(x)};return memSim.val;}
const elapsed=x=>Math.max(0,(Date.now()-x.inicio)/1000+x.skip);
function partir(farm){
 if(s.trip||trava(farm)||!s.kits||farm&&s.ferido)return 'Saída bloqueada.';
 const x={id:s.rota,d:s.d,farm,voltas:s.voltas,vida:s.vida,seed:++s.seed,inicio:Date.now(),skip:0,attrs:atr(),base:{xp:s.xp,origem:s.origem,equipados:equipado(),flags:{...s.flags},suprimentos:s.kits},key:perfil+'-'+s.seed+'-'+Date.now()};
 const v=sim(x);if(farm&&!v.ciclos.length)return 'Repare o equipamento antes de sair.';
 x.kits=farm?v.kits:ROTAS[x.id].custo;s.kits-=x.kits;s.trip=x;tab='bipe';return 'Saída registrada no Bipe.';
}
function fechar(cedo){
 const x=s.trip;if(!x)return;const v=sim(x),r=ROTAS[x.id],t=cedo?Math.min(v.duracao,elapsed(x)):v.duracao,completa=t>=v.duracao;
 const f=x.farm?rondaAte(v,t):completa?v.final:resultadoAte(v,t);let xp=f.xp,creditos=f.creditos,fim,voltas,gasto,nota;
 if(x.farm){fim=completa?v.parada:'recuo';voltas=v.ciclos.filter(c=>c.t0+c.dur<=t&&c.motivo==='concluida').length;gasto=f.gasto;s.ferido=!!f.derrota;const devolver=x.kits-Math.ceil(f.iniciados/(v.porKit||10));s.kits+=devolver;nota='Kits devolvidos ao armazém: '+devolver+'.';}
 else{fim=f.motivo;voltas=fim==='concluida'?1:0;gasto=desgaste(f,{desgaste:x.attrs.desgaste});s.ferido||=fim==='derrota';for(const k of f.marcas||[])s.flags[k]=1;if(voltas&&!x.base.flags[r.marca]){xp+=r.bonusXp||40;creditos+=10;}nota=voltas?'Ronda liberada nesta rota e dificuldade.':'Confira o equipamento e tente novamente.';if(voltas&&x.id==='ultima_transmissao')nota='Esquema mestre aprendido. Sala de Retorno liberada.';}
 xp=Math.min(xp,Math.max(0,XP_NIVEIS.at(-1)-s.xp));s.xp+=xp;s.creditos+=creditos;
 for(const [k,q] of Object.entries(f.itens))s.itens[k]=(s.itens[k]||0)+q;
 for(const [k,e] of Object.entries(x.base.equipados))s.bens[e.item]=Math.max(0,s.bens[e.item]-(gasto[k]||0));
 s.rel={nome:r.nome,d:DIFICULDADES[x.d].nome,fim,dur:t,voltas,xp,creditos,itens:f.itens,sinais:[...new Set((f.sinais||[]).map(z=>z.txt))],nota};s.trip=null;tab='bipe';
}
function bipe(){
 const x=s.trip,rel=s.rel;let campo='';
 if(x){const v=sim(x),t=Math.min(elapsed(x),v.duracao),r=ROTAS[x.id],c=x.farm?(v.ciclos.find(c=>c.t0+c.dur>t)||v.ciclos.at(-1)):null;
 const log=c?simular(x.id,c.attrs,c.semente,{flags:x.base.flags,temRegistro:true,vidaInicial:c.vidaInicial,origem:c.de,semVolta:true,inverso:!!c.inv,ronda:true,dificuldade:x.d}).log:v.log;
 const logAte=log.filter(e=>e.t<=t-(c?.t0||0));
 campo=box(x.farm?'Ronda offline':'Expedição acompanhada',r.nome,vis(cenario(regioes.indexOf(r.area),{dificuldade:x.d}))+row('Região',AREAS[r.area].nome)+row('Dificuldade',DIFICULDADES[x.d].nome)+row('Tempo em campo',tempo(t)+' / '+tempo(v.duracao))+row(x.farm?'Voltas terminadas':'Paradas revistadas',x.farm?rondaAte(v,t).feitos:logAte.filter(e=>e.e==='saque').length)+row('Kits reservados',x.kits)+logAte.filter(e=>e.e==='sinal').slice(-3).map(e=>'<p>'+esc(e.txt)+'</p>').join('')+'<p>O relógio continua com a prévia fechada. Use os controles para acelerar o teste.</p><div class="line">'+bt('avancar','Avançar ¼ da saída')+bt('concluir','Avançar até o relatório','','class="prim"')+bt('recuar','Chamar de volta')+'</div>');}
 const chamada=box('Transmissão de Bashar','Reabrir a Oficina','<p>Chegou um sinal de uma oficina além de Knox. Atravesse o Galpão de Encerados e traga seis lonas para a bancada de Wolf.</p><div class="line">'+(s.flags.oficina_aceita?bt('tab','Abrir mapa','mapa','class="prim"'):bt('aceitar',nivel()<60?'Requer nível 60':'Aceitar chamado','','class="prim" '+(nivel()<60?'disabled':'')))+bt('fixada',s.fixa?'Abrir receita fixada':'Ver bancada')+'</div>');
 const antigo=s.legado?box('Exemplo de recibo v9','Ronda anterior ao corte','<p>Três ligas de pressão e 120 créditos aguardam liquidação.</p>'+bt('legado','Resgatar ronda antiga')):'';
 const resumo=box('Bipe · último relatório',rel?motivos[rel.fim]||rel.fim:'Aguardando retorno',rel?'<p>'+esc(rel.nome)+' · '+esc(rel.d)+'</p>'+row('Duração',tempo(rel.dur))+row('Voltas concluídas',rel.voltas)+row('XP recebido',fmt(rel.xp))+row('Créditos',fmt(rel.creditos))+row('Materiais',Object.entries(rel.itens).map(([k,n])=>n+' × '+item(k)).join(' · ')||'Nenhum')+'<p>'+esc(rel.nota)+'</p>'+(rel.sinais?.length?'<details open><summary>Sinais do combate</summary><ul class="log">'+rel.sinais.map(txt=>'<li>'+esc(txt)+'</li>').join('')+'</ul></details>':'')+bt('fixada',s.fixa?'Voltar à receita fixada':'Abrir a bancada'):'<p>O relatório aparece quando você recolher sua primeira saída.</p>');
 return grid(campo+chamada+antigo,resumo+box('Linha de abastecimento','Campanha',regioes.map(k=>{const ids=rotas.filter(z=>ROTAS[z].area===k);return row(AREAS[k].nome,ids.filter(z=>s.flags[ROTAS[z].marca]).length+' / '+ids.length);}).join('')));
}
function render(msg=''){
 $('msg').textContent=msg;$('perfil').value=perfil;const n=nivelDe(s.xp);$('xp').textContent='Nível '+n.nivel+' · '+(n.xpProximo?fmt(n.xpNoNivel)+' / '+fmt(n.xpProximo)+' XP':'Nível máximo');
 $('nav').innerHTML=Object.entries(tabs).map(([k,t])=>bt('tab',t,k,tab===k?'class="on" aria-current="page"':'')).join('');
 $('app').innerHTML=({mapa:mapaUI,bancada,mochila,origens,bipe,perfis:fichas})[tab]();salvar();
}
function agir(a,k){
 switch(a){
 case 'tab':tab=k;break;case 'area':selecionar(k);break;case 'rota':s.rota=k;s.d='incursao';break;case 'dif':s.d=k;break;case 'rec':s.rec=k;break;case 'origem':s.mostrar=k;break;
 case 'aplicar':if(!s.trip)s.origem=s.mostrar;return 'Origem aplicada ao perfil.';
 case 'perfil':carregar(k);tab='mapa';return 'Perfil carregado.';case 'reset':s=inicial(perfil);return 'Perfil restaurado.';
 case 'aceitar':if(nivel()>=60)s.flags.oficina_aceita=1;return 'Chamado aceito. O Galpão está aberto.';
 case 'fixar':s.fixa=s.fixa===s.rec?null:s.rec;return s.fixa?'Receita fixada.':'Receita desafixada.';
 case 'fixada':s.rec=s.fixa||s.rec;tab='bancada';break;
 case 'fonte':{const id=rotas.find(id=>['material','raro','excepcional'].some(c=>ROTAS[id][c]===k));if(id){selecionar(ROTAS[id].area);s.rota=id;tab='mapa';}return 'Rota de '+item(k)+'.';}
 case 'amostra':for(const [mat,n] of Object.entries(RECEITAS[s.rec].gasta))s.itens[mat]=Math.max(s.itens[mat]||0,n);return 'Insumos de amostra adicionados.';
 case 'fabricar':{const err=bloqueioRec();if(err)return err;if(Object.hasOwn(s.bens,s.rec))return 'Você já tem uma cópia desta peça no provador.';for(const [mat,n] of Object.entries(RECEITAS[s.rec].gasta))s.itens[mat]-=n;s.bens[s.rec]=100;return 'Peça fabricada. Equipe na Mochila.';}
 case 'equip':if(!s.trip&&Object.hasOwn(s.bens,k))s.eq[ITENS[k].tipo]=k;return 'Equipamento atualizado.';
 case 'curar':if(!s.trip)s.ferido=false;return 'Ferimento tratado no perfil de teste.';
 case 'kit':if(!s.trip&&s.creditos>=ITENS.suprimento.compra){s.kits++;s.creditos-=ITENS.suprimento.compra;}return 'Kit adicionado.';
 case 'sair':return partir(false);case 'farm':return partir(true);
 case 'avancar':if(s.trip)s.trip.skip+=Math.ceil(sim(s.trip).duracao/4);return 'Relógio de teste avançado.';
 case 'concluir':fechar(false);return 'Relatório recolhido.';case 'recuar':fechar(true);return 'Retorno registrado.';
 case 'legado':if(s.legado){s.legado=false;s.itens.liga_pressao=(s.itens.liga_pressao||0)+3;s.creditos+=120;s.rel={nome:'Vigília de Knox',d:'Regras v9',fim:'legado',dur:240,voltas:1,xp:0,creditos:120,itens:{liga_pressao:3},nota:'O XP desta saída pertence à versão anterior.'};}return 'Recibo de exemplo resgatado.';
 }
 return '';
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]'),p=e.target.closest('[data-regiao]');if(b){render(agir(b.dataset.a,b.dataset.k));if(['tab','perfil','sair','farm'].includes(b.dataset.a))$('app').focus({preventScroll:true});}else if(p&&regioes[+p.dataset.regiao]){selecionar(regioes[+p.dataset.regiao]);render();}});
document.addEventListener('change',e=>{const {id,value}=e.target;if(id==='perfil'){carregar(value);tab='mapa';render('Perfil carregado.');}else if(['corpo','pele','cabelo','direcao','pose','voltas','vida'].includes(id)){s[id]=['voltas','vida'].includes(id)?+value:value;render();$(id)?.focus({preventScroll:true});}});
$('perfil').innerHTML=Object.entries(perfis).map(([k,p])=>'<option value="'+k+'">'+esc(p[0])+'</option>').join('');
carregar(perfil);render();
