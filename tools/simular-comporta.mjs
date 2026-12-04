// node tools/simular-comporta.mjs > docs/balanco-comporta.md
// --rapido encurta a amostra; --json exporta todos os perfis.
import * as jogo from '../worker/src/regras.js';
import { Worker, parentPort, workerData, isMainThread } from 'node:worker_threads';
import { execFileSync } from 'node:child_process';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath, pathToFileURL } from 'node:url';

const rapido = process.argv.includes('--rapido');
const n = rapido ? 30 : 1000;
const excepcional = rapido ? 300 : 10000;
const baseGit = '3d245b22dee73ddb998a60c0970e2a19fb122d38';
const difs = ['incursao', 'cerco', 'colapso'];
const perfis = ['entrada', 'faixa', 'otimizado'];
const origens = Object.keys(jogo.ORIGEM_BONUS);
const rotas = Object.entries(jogo.ROTAS).filter(([,r]) => r.comporta);
const receitas = Object.entries(jogo.RECEITAS).filter(([,r]) => r.nivel >= 60 && r.equip);
const knox = ['perfurador_knox','couraca_pressao','cargueira_knox','chave_industrial'];
const equipar = ids => Object.fromEntries(ids.map(item => [jogo.ITENS[item].tipo,{item,condicao:100}]));
const add = (obj,k,q=1) => { obj[k]=(obj[k]||0)+q; };
const fmt = (x,d=1) => Number.isFinite(x) ? x.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d}) : '—';
const pct = (a,b) => fmt(100*a/b)+'%';
const porHora = (q,t) => 3600*q/t;
const tabela = (head,rows) => [head,head.map(()=>'---'),...rows].map(row=>'| '+row.join(' | ')+' |').join('\n');
function kit(nivel,perfil) {
  if(perfil==='entrada') return equipar(jogo.KIT_INICIAL);
  const teto=perfil==='faixa'?Math.floor(nivel/5)*5-1:Math.min(nivel,79);
  return equipar(knox.map(k=>receitas.map(([,r])=>r).filter(r=>r.nivel<=teto && jogo.ITENS[r.equip].tipo===jogo.ITENS[k].tipo)
    .sort((a,b)=>b.nivel-a.nivel)[0]?.equip || k));
}
function medir(reg,id,nivel,d,origem,perfil,eq,n,guardar=false) {
  const rota=reg.ROTAS[id], ronda=rota.repete && !(rota.comporta && rota.chefe);
  const flags=Object.fromEntries([rota.requer,rota.repete,rota.marca,...rota.pontos.map(p=>p.primeiraVez?.marca)].filter(Boolean).map(k=>[k,true]));
  const base={xp:reg.XP_NIVEIS[nivel-1],origem,equipados:eq,flags,suprimentos:20};
  const attrs=reg.atributos(base), ctx={flags,dificuldade:d}, op={vidaMin:.5,ciclos:10,dificuldade:d};
  const p={id,nivel,d,origem,perfil,eq:Object.values(eq).map(e=>e.item),n,segundos:0,primeira:0,voltas:0,vitorias:0,completas:0,xp:0,liquido:0,itens:{},motivos:{}};
  const pool=[];
  for(let i=0;i<n;i++){
    const seed=Math.imul(i+1,0x9e3779b1)>>>0;
    const out=ronda?reg.simularRonda(id,base,seed,op):reg.simular(id,attrs,seed,ctx);
    const f=ronda?reg.rondaAte(out,out.duracao):out.final;
    const motivos=ronda?out.ciclos.map(c=>c.motivo):[f.motivo], wins=motivos.filter(m=>m==='concluida').length;
    const fim=ronda?out.parada:f.motivo, desgaste=ronda?f.gasto:reg.desgaste(f,attrs);
    const reparo=Object.entries(eq).reduce((a,[k,e])=>a+Math.ceil(Math.min(e.condicao,desgaste[k]||0)*reg.reparoPorPonto(e.item)),0);
    p.liquido+=f.creditos-reparo-(ronda?out.kits:rota.custo)*reg.ITENS.suprimento.compra-(fim==='derrota'?reg.ITENS.curativo.compra:0);
    p.segundos+=out.duracao;
    p.primeira+=Number(motivos[0]==='concluida');p.voltas+=motivos.length;p.vitorias+=wins;p.completas+=Number(wins===(ronda?10:1));p.xp+=f.xp;
    add(p.motivos,fim);
    for(const [k,q] of Object.entries(f.itens))add(p.itens,k,q);
    if(guardar)pool.push({segundos:out.duracao,itens:f.itens});
  }
  return {p,pool};
}
function medirRota(id){
  const r=jogo.ROTAS[id], arr=[];
  for(const d of difs)for(const k of perfis)for(const o of origens)arr.push(medir(jogo,id,r.nivel,d,o,k,kit(r.nivel,k),n).p);
  return arr;
}
async function matriz(){
  const fila=rotas.map(([id])=>id),copy=[...fila],res=[];
  async function seguir(){
    while(fila.length){
      const id=fila.shift();
      const arr=await new Promise((resolve,reject)=>{
        const w=new Worker(new URL(import.meta.url),{workerData:id,argv:rapido?['--rapido']:[]});
        w.once('message',resolve);w.once('error',reject);w.once('exit',code=>{if(code)reject(Error(id+' saiu com '+code));});
      });
      res.push(...arr);
    }
  }
  await Promise.all(Array.from({length:Math.min(4,fila.length)},seguir));
  return res.sort((a,b)=>copy.indexOf(a.id)-copy.indexOf(b.id));
}
async function legado(){
  const tmp=await mkdtemp(join(tmpdir(),'ddq-v9-')), cwd=fileURLToPath(new URL('../',import.meta.url));
  try{
    for(const k of ['regras.js','expansao.js'])await writeFile(join(tmp,k),execFileSync('git',['show',baseGit+':worker/src/'+k],{cwd}));
    await writeFile(join(tmp,'package.json'),'{"type":"module"}');
    const v9=await import(pathToFileURL(join(tmp,'regras.js')));
    return Object.entries({ronda_rede:40,ronda_neblina:50,ronda_knox:60}).map(([id,l])=>{
      const eq=equipar(l===60?knox:['faca_cabos',l===40?'colete_dieletrico':'capa_filtro','bolsa_reles','sonda_reles']);
      return [v9,jogo].map(reg=>medir(reg,id,l,'incursao','brigadista','legado',eq,n).p);
    });
  }finally{await rm(tmp,{recursive:true,force:true});}
}
function tempoReceitas(){
  const cache=new Map(), saida=[];
  for(const [id,rec] of receitas){
    const ingredientes=Object.entries(rec.gasta), primeiro=rec.nivel===60;
    const eq=kit(rec.nivel,primeiro?'entrada':'faixa');
    const fontes=ingredientes.map(([mat])=>{
      const ops=[];
      for(const [id,r] of rotas.filter(([,r])=>r.nivel<=rec.nivel && [r.material,r.raro,r.excepcional].includes(mat))){
        for(const d of primeiro?['incursao']:difs){
          const key=[id,d,rec.nivel].join('/');
          if(!cache.has(key))cache.set(key,medir(jogo,id,rec.nivel,d,'brigadista','receita',eq,r.excepcional?excepcional:n,true));
          const m=cache.get(key);
          ops.push({key,mat,id,d,rendimento:porHora(m.p.itens[mat]||0,m.p.segundos),amostra:m.p.n});
        }
      }
      if(!ops.length)throw Error('Sem rota para '+mat+' em '+id);
      return ops.sort((a,b)=>b.rendimento-a.rendimento)[0];
    });
    const tempos=[], saidas=[];
    for(let i=0;i<excepcional;i++){
      const rnd=jogo.sorteador(Math.imul(i+1,0x85ebca6b)), estoque={};
      let t=0,n=0;
      while(true){
        const faltantes=ingredientes.map(([k,q],i)=>({i,q:q-(estoque[k]||0),h:(q-(estoque[k]||0))/fontes[i].rendimento})).filter(x=>x.q>0);
        if(!faltantes.length)break;
        const f=fontes[faltantes.sort((a,b)=>b.h-a.h)[0].i];
        if(!f.rendimento||n>=10000){t=Infinity;break;}
        const pool=cache.get(f.key).pool,s=pool[Math.floor(rnd()*pool.length)];
        t+=s.segundos;n++;
        for(const [k,q] of Object.entries(s.itens))add(estoque,k,q);
      }
      tempos.push(t/3600);saidas.push(n);
    }
    tempos.sort((a,b)=>a-b);saidas.sort((a,b)=>a-b);
    const q=(v,p)=>v[Math.ceil(v.length*p)-1];
    saida.push({id,nome:rec.nome,nivel:rec.nivel,fontes,p50:q(tempos,.5),p90:q(tempos,.9),saidas:q(saidas,.5)});
  }
  return saida;
}
function grupo(arr){
  const s={n:0,segundos:0,primeira:0,voltas:0,vitorias:0,completas:0,xp:0,liquido:0,itens:{},motivos:{}};
  for(const r of arr){
    for(const k of ['n','segundos','primeira','voltas','vitorias','completas','xp','liquido'])s[k]+=r[k];
    for(const k of ['itens','motivos'])for(const [i,q] of Object.entries(r[k]))add(s[k],i,q);
  }
  return s;
}
function relatorio({linhas,antigo,tempos}){
  const fazenda=linhas.filter(l=>jogo.ROTAS[l.id].material);
  return ['# Depois da Comporta · Caderno de balanceamento',
    'Execute `node tools/simular-comporta.mjs` para reproduzir este relatório. A opção `--json` detalha cada rota, dificuldade, equipamento e Origem, incluindo receitas, materiais e retornos.',
    '## Tempo de fabricação',
    'A partir de estoque vazio, com nível, esquema e rotas já liberados, o personagem prioriza o ingrediente que exige mais horas e busca a melhor taxa de aquisição observada. A primeira mochila usa o kit inicial em Incursão. As outras peças usam Brigadista e um conjunto da faixa anterior. Cada amostra inclui todas as saídas necessárias, inclusive derrotas e retornos precoces.',
    tabela(['Nível','Peça','Mediana (h)','P90 (h)','Saídas medianas'],tempos.map(t=>[t.nivel,t.nome,fmt(t.p50,2),fmt(t.p90,2),t.saidas])),
    'Cada receita teve '+fmt(excepcional,0)+' sequências de rondas reamostradas com reposição. Os resultados de cada saída foram mantidos juntos para preservar a relação entre duração, perdas e materiais. Cada dificuldade da Sala de Retorno foi simulada '+fmt(excepcional,0)+' vezes para estimar o tempo do arnês. Metas de mediana: 45–90 minutos para a primeira mochila, 2–6 horas para peças intermediárias e 15–35 horas para o arnês, com P90 de até 70 horas.',
    '## Dificuldades e rendimento',
    'Conjunto da faixa, com o mesmo peso para as nove Origens. “1ª” mede vitória saindo descansado. “Voltas” inclui todas as tentativas. “10/10” exige dez vitórias na mesma saída. Créditos líquidos deduzem kits, reparos e curativos após derrota. Os materiais são guardados.',
    tabela(['Rota','Dificuldade','1ª','Voltas','10/10','Min/saída','Base/h','Raro/h','Excep./h','XP/h','Créd./h'],rotas.filter(([,r])=>r.material).flatMap(([id,r])=>difs.map(d=>{
      const s=grupo(fazenda.filter(l=>l.id===id&&l.perfil==='faixa'&&l.d===d));
      return [r.nome,d,pct(s.primeira,s.n),pct(s.vitorias,s.voltas),pct(s.completas,s.n),fmt(s.segundos/s.n/60),...[r.material,r.raro,r.excepcional].map(m=>m?fmt(porHora(s.itens[m]||0,s.segundos),2):'—'),fmt(porHora(s.xp,s.segundos),0),fmt(porHora(s.liquido,s.segundos),0)];
    }))),
    '## Origens e conjuntos',
    'Chance de vencer a primeira volta nas rotas de materiais. Entrada usa o kit inicial. Faixa seleciona a peça de maior nível de uma faixa anterior em cada espaço, com peças de Knox onde faltam substituições. Otimizado inclui peças até o nível da rota, limitado a 79 para testar o chefe final.',
    tabela(['Origem','Conjunto',...difs],origens.flatMap(o=>perfis.map(p=>[o,p,...difs.map(d=>{const s=grupo(fazenda.filter(l=>l.d===d&&l.origem===o&&l.perfil===p));return pct(s.primeira,s.n);})]))),
    '## Chefes e avanço',
    tabela(['Confronto','Nível',...difs,'Origens com vitória em Incursão'],rotas.filter(([,r])=>r.chefe).map(([id,r])=>{
      const a=linhas.filter(l=>l.id===id&&l.perfil==='otimizado');
      return [r.nome,r.nivel,...difs.map(d=>{const s=grupo(a.filter(l=>l.d===d));return pct(s.primeira,s.n);}),a.filter(l=>l.d==='incursao'&&l.primeira>0).length+'/'+origens.length];
    })), '## Por que as rondas terminaram',
    tabela(['Dificuldade','Motivo no recibo','Saídas','Fração'],difs.flatMap(d=>{const s=grupo(fazenda.filter(l=>l.perfil==='faixa'&&l.d===d));return Object.entries(s.motivos).sort((a,b)=>b[1]-a[1]).map(([k,q])=>[d,k,fmt(q,0),pct(q,s.n)]);})),
    '## Comparação com a campanha anterior',
    'Comparação pareada com equipamento, personagem e sementes idênticos. A versão-base é `'+baseGit+'`.',
    tabela(['Rota','Revisão','Min/saída','Voltas vencidas','XP/h','Créd./h'],antigo.flatMap(par=>par.map((s,i)=>[jogo.ROTAS[s.id].nome,i?'branch':'v9',fmt(s.segundos/s.n/60),pct(s.vitorias,s.voltas),fmt(porHora(s.xp,s.segundos),0),fmt(porHora(s.liquido,s.segundos),0)]))),
    '## Condições da medição',
    'A matriz contém '+fmt(linhas.reduce((t,l)=>t+l.n,0),0)+' saídas e '+fmt(n,0)+' sementes por configuração. As rondas pedem dez voltas, com 20 kits, 100 de condição e limite de vida de 50%. Chefes são acompanhados. Ferimentos são tratados imediatamente com curativo pago. O tempo abrange expedição e retorno ao abrigo. As taxas de progressão consideram o XP no recibo. A homologação de servidor e navegador é uma etapa distinta.'
  ].join('\n\n')+'\n';
}
if(!isMainThread)parentPort.postMessage(medirRota(workerData));
else{
  if(!rotas.length||!receitas.length)throw Error('Catálogo da Comporta ausente.');
  const [linhas,antigo]=await Promise.all([matriz(),legado()]);
  const dados={linhas,antigo,tempos:tempoReceitas()};
  process.stdout.write(process.argv.includes('--json')?JSON.stringify(dados)+'\n':relatorio(dados));
}
