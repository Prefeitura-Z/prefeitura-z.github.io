// Pranchas vetoriais originais da Comporta. O renderizador funciona sem DOM.
const areas=['Distrito das Oficinas','Aqueduto do Lodo','Pátio da Ferrugem','Linha de Transmissão','Central de Retorno'];
const bosses=['O Prensador','O Encharcado','O Sinaleiro','O Operador','Última Transmissão'];
const cores=['#e7aa70','#9aceab','#dc9365','#a3c6d5','#ebc982'];
const fundos=['#483a33','#354a46','#4b3b36','#344453','#433f48'];
const N=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function nome(v){return typeof v==='object'&&v?[v.id,v.item,v.nome,v.tipo].filter(s=>typeof s==='string').join(' '):String(v??'');}
function reg(v){const s=N(nome(v));return typeof v==='number'||/^[0-4]$/.test(s)?Math.min(4,Math.max(0,Math.floor(Number(v))||0)):/central|retorno|ultima/.test(s)?4:/linha|transmiss|operador|torre|isolador/.test(s)?3:/ferrugem|bogie|desvio|sinaleiro|ferrovia/.test(s)?2:/aqueduto|lodo|encharcad|filtro|passarela/.test(s)?1:0;}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'})[c]);
const svg=(w,h,t,b)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(t)}"><title>${esc(t)}</title>${b}</svg>`;
const g=(b,a='')=>`<g ${a}>${b}</g>`;
const rect=(x,y,w,h,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
const ell=(x,y,rx,ry,c)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
const path=(d,c='none',stroke='none',w=1,extra='')=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
const line=(a,b,c,w=1)=>path('M'+a+'L'+b,'none',c,w);
const poly=(p,c)=>path('M'+p.join('L')+'Z',c);
const shade=(h,f)=>'#'+[1,3,5].map(i=>Math.min(255,Math.round(parseInt(h.slice(i,i+2),16)*f)).toString(16).padStart(2,'0')).join('');
function rng(n){return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;};}
const pt=(x,y,z=0)=>[+(279+(x-y)*19).toFixed(1),+(84+(x+y)*8-z).toFixed(1)];
const face=(a,c)=>poly(a.map(p=>pt(...p)),c);
const bar=(a,b,c,w=1.4)=>line(pt(...a),pt(...b),c,w);
function box(x,y,w,d,h,c,z=0){return face([[x+w,y,z],[x+w,y+d,z],[x+w,y+d,z+h],[x+w,y,z+h]],shade(c,.56))+face([[x,y+d,z],[x+w,y+d,z],[x+w,y+d,z+h],[x,y+d,z+h]],shade(c,.8))+face([[x,y,z+h],[x+w,y,z+h],[x+w,y+d,z+h],[x,y+d,z+h]],c);}
function silo(x,y,r,h,c,z=0){const [a,b]=pt(x,y,z);return path(`M${a-r} ${b-h}v${h}a${r} ${r*.35} 0 0 0 ${2*r} 0v-${h}z`,shade(c,.7))+ell(a,b-h,r,r*.35,c);}
function shed(x,y,w,d,h,c){let s=box(x,y,w,d,h,c)+face([[x,y,h],[x+w,y,h],[x+w,y+d/2,h+10],[x,y+d/2,h+10]],shade(c,1.15))+face([[x,y+d/2,h+10],[x+w,y+d/2,h+10],[x+w,y+d,h],[x,y+d,h]],shade(c,.9));for(let i=.2;i<w;i+=.35)s+=bar([x+i,y+d/2,h+10],[x+i,y+d,h],shade(c,.68),.9);for(let i=.15;i<w-.4;i+=.7)s+=face([[x+i,y+d,h*.34],[x+i+.45,y+d,h*.34],[x+i+.45,y+d,h*.7],[x+i,y+d,h*.7]],'#e2c28d');return s;}
function torre(x,y,h){let s='';const base=[[x,y],[x+1.7,y],[x+1.7,y+1.7],[x,y+1.7]];const p=(a,z)=>[x+.85+(a[0]-x-.85)*(1-z/h*.82),y+.85+(a[1]-y-.85)*(1-z/h*.82),z];for(let i=0;i<4;i++){let a=base[i],b=base[(i+1)%4];s+=bar(p(a,0),p(a,h),'#a4ada5',2);for(let j=0;j<4;j++)s+=bar(p(a,j*h/4),p(b,(j+1)*h/4),'#929d95',1)+bar(p(b,j*h/4),p(a,(j+1)*h/4),'#929d95',1);}for(const z of [h*.68,h*.87])s+=bar([x-1,y+.9,z],[x+2.9,y+.9,z],'#c5c7b2',2.4);return s;}
function setor(i){
 let s='';
 if(i===0){s=shed(.8,1.7,4.1,2.2,27,'#a68a70')+silo(1.5,2.1,5,34,'#927263',29)+silo(2.2,2.1,4,24,'#9d8a74',29)+shed(5.4,1,2.65,2,17,'#85948c');for(const x of [5.5,6.9])s+=box(x,4,.4,1.5,28,'#ac7e58',5);s+=box(5.4,3.9,2.1,1.65,7,'#b68b62',31)+box(6.2,4.5,.5,.5,11,'#aaad9f',20)+box(5.5,4,1.8,1.5,6,'#79796b');for(let j=0;j<4;j++)s+=box(2+j*.57,6,.55,1,5+2*(j%2),'#ae986e');}
 if(i===1){s=face([[.5,4],[8.1,4],[8.2,7],[.8,7]],'#416e70')+shed(2,1.2,2.8,2,21,'#95a594');for(let j=0;j<12;j++)s+=bar([1+j*.54,4.6+j%3*.68,0],[1.58+j*.54,4.6+j%3*.68,0],'#82aea3',1);for(const x of [1.5,4,6.4])s+=box(x,4.6,.5,1.55,21,'#9b9e91');s+=box(.7,4.4,7.3,1.75,6,'#a6ab98',21);for(let j=0;j<8;j++)s+=bar([.85+j,6.11,27],[.85+j,6.11,34],'#b7baa1');s+=bar([.85,6.11,34],[7.85,6.11,34],'#c0c6ac')+silo(6.15,2.1,11,22,'#91a39a')+silo(7.2,2.1,9,24,'#80988e');}
 if(i===2){for(const y of [2,5.4]){for(let j=.5;j<8.5;j+=.45)s+=box(j,y,.19,1.5,2,'#6a594b');for(const q of [.25,1.16])s+=bar([.5,y+q,3],[8.5,y+q,3],'#c3b5a0',2);}s+=shed(.5,.9,2.3,1.4,22,'#918c7b');for(const [x,y,w,c] of [[3.4,2,2.5,'#a87454'],[6.1,2,1.8,'#838870'],[2.4,5.4,2.8,'#946e55']]){s+=box(x,y,w,1.3,12,c,5)+box(x-.1,y-.1,w+.2,1.5,2,shade(c,1.2),17);for(let j=.2;j<w;j+=.45)s+=bar([x+j,y+1.31,7],[x+j,y+1.31,17],shade(c,1.1));}s+=bar([6.5,7,0],[6.5,7,34],'#b4ab95',3);const [a,b]=pt(6.5,7,34);s+=rect(a-4,b-6,8,14,'#39433b')+ell(a,b-2,2,2,'#dd7964')+ell(a,b+4,2,2,'#eaca83');}
 if(i===3){s=shed(4.4,1,2.65,1.7,18,'#88958d')+torre(2,2.4,62)+torre(6,4.8,47);for(const d of [-1,2.9]){const a=pt(2+d,3.3,48),b=pt(6+d,5.7,35);s+=path(`M${a}Q${(a[0]+b[0])/2} ${(a[1]+b[1])/2+16} ${b}`,'none','#45524f',1.5);}for(let j=0;j<4;j++){s+=box(2+j*.67,6,.55,1,7,'#979b8d');for(let k=0;k<3;k++)s+=silo(2.25+j*.67,6.5,4-k*.5,2,'#c5c5af',8+k*3);}}
 if(i===4){s=shed(2,2,3.8,2.5,26,'#a29c89')+bar([5.5,2.5,0],[5.5,2.5,70],'#b5baa8',2.6);const [a,b]=pt(5.5,2.5,70);s+=ell(a,b,2,2,'#ed967c');for(let j=0;j<4;j++)s+=line([a-10+j,b+7+j*6],[a+10-j,b+9+j*6],'#bac0b2',1.6);const [x,y]=pt(6.5,4.7,31);s+=box(5.9,4,1.35,1.3,14,'#9fa291')+bar([6.5,4.7,14],[6.5,4.7,34],'#aebba6',3)+path(`M${x-17} ${y-8}q9 28 33 15q-15 -13 -33 -15Z`,'#c3c1af')+line([x,y+2],[x+6,y-9],'#dadcc6',2)+box(1.8,6,2.15,1.2,12,'#899286');for(let j=0;j<6;j++)s+=box(2+j*.27,6.1,.12,.95,3,'#b1b4a0',12);}
 return s;
}
const cenas=new Map();
export function cenario(regiao,opts={}){const i=reg(regiao),f=fundos[i],dif=N(opts.dificuldade),k=/colapso/.test(dif)?2:/cerco/.test(dif)?1:0,key=i*3+k;if(cenas.has(key))return cenas.get(key);const rand=rng(72+i);let s=rect(0,0,560,250,shade(f,.51));for(let a=0;a<25;a++)s+=rect(0,a*5,560,5,shade(f,.72+a*.012));s+=ell(408,43,21,21,shade(cores[i],.76));for(let j=0;j<3;j++){const p=[[0,165]];for(let x=-5;x<570;x+=9)p.push([x,Math.round(71+j*16+Math.sin(x/58+j)*9+rand()*8)]);p.push([570,165]);s+=poly(p,shade(f,.78-j*.08));}s+=path('M0 135Q100 119 178 133T385 127T560 130V250H0Z',shade(f,.51));const solo=[[0,1],[3.7,-.5],[8.55,.5],[9.3,4.7],[8.1,8.3],[4,8.8],[.55,6.7]];s+=face(solo.map(([x,y])=>[x,y,-9]),'#343930')+face(solo,['#81715f','#728173','#837568','#787e76','#898372'][i]);for(let a=0;a<100;a++){const x=.7+rand()*7,y=1+rand()*5.8;s+=bar([x,y,.1],[x+.1+rand()*.3,y,.1],a%3?'#656956':'#949483',.8);}s+=setor(i);for(let a=0;a<k*38;a++){const x=rand()*560,y=rand()*250;s+=line([x,y],[x-2,y+6],'#a5b8bf55',.8);}const out=svg(560,250,areas[i],s);cenas.set(key,out);return out;}
function label(x,y,t,c){return `<text x="${x}" y="${y}" text-anchor="middle" font-family="monospace" font-size="12" font-weight="600" fill="${c}" stroke="#23302a" stroke-width="3" paint-order="stroke">${esc(t)}</text>`;}
export function mapa(sel=''){const at=sel===''?-1:reg(sel),pontos=[[65,182],[170,133],[282,166],[386,86],[495,105]],nomes=['Oficinas','Aqueduto','Pátio','Linha','Central'];let s=rect(0,0,560,235,'#202e2b');for(const [x,y,r,h] of [[67,15,142,58],[310,33,134,47],[460,220,117,54],[49,247,107,48]])for(let j=0;j<8;j++){const a=[];for(let k=0;k<73;k++){let t=k*Math.PI/36,v=1+.16*Math.sin(3*t+.6)+.067*Math.cos(t*5);a.push([Math.round(x+Math.cos(t)*(r-j*8)*v),Math.round(y+Math.sin(t)*(h-j*4)*v)]);}s+=path('M'+a.join('L')+'Z','none',j%3?'#3c5145':'#506956',.9);}const rio='M-8 90C45 125 117 86 153 103S225 139 273 103S348 76 393 100S461 148 570 133';s+=path(rio,'none','#587268',16)+path(rio,'none','#394f4e',13)+path('M-8 218L65 182 103 159 146 153 170 133 212 139 240 162 282 166 323 135 351 122 386 86 419 90 467 111 495 105 567 84','none','#b4a985',2,'stroke-dasharray="6 4"')+path('M18 32V13m-5 9 5-10 5 10','none','#d2c8ac',1.5)+label(18,47,'N','#d2c8ac');pontos.forEach(([x,y],i)=>{const c=at===i?cores[i]:'#c6bda1';s+=g(ell(x,y,at===i?11:8,at===i?11:8,c)+ell(x,y,at===i?8:6,at===i?8:6,'#25302b')+rect(x-2.5,y-2.5,5,5,c)+label(x,y-17,nomes[i],c)+ell(x,y,18,18,'transparent'),`data-regiao="${i}" aria-label="${areas[i]}"`);});return svg(560,235,'Mapa de operações',s);}
const tonsPele=['#f1c9a5','#e0a982','#c68b62','#a0694a','#7a4e35','#5a3826'];
const tonsCabelo=['#282322','#4a3024','#754631','#b98a4a','#8a8f93','#993a2a'];
const profs=[[/caldeir/,'#ad7258'],[/eletric/,'#82905d'],[/ferrov/,'#738897'],[/almox/,'#ad976a'],[/brigad/,'#b07750'],[/mecan/,'#688792'],[/bated/,'#708368'],[/socorr/,'#95a89c'],[/trabalh/,'#968969']];
function corVista(v,p,t=[]){if(/^#[a-f\d]{6}$/i.test(v))return v;const n=/^[pc]([1-6])$/.exec(v);return n?t[Number(n[1])-1]||p:p;}
function corPeca(s){return /retorno|sintonia|nucleo/.test(s)?'#cfb179':/isolador|aterrad|malha|terminal/.test(s)?'#94b0bf':/aqueduto|drenagem|estanque|manta|veda/.test(s)?'#92b2a2':/ferrov|cabo|bucha|rolamento|contrapes/.test(s)?'#ba957a':'#b8a073';}
function desenhoBolsa(s){
 const c=corPeca(s),d=shade(c,.64),l=shade(c,1.2);
 let out=path('M7 3h12l3 4v10l-4 3H7l-3-4V7Z',d)+path('M8 5h10l2 3v8l-3 2H8l-2-3V8Z',c)+path('M6 9h14v4H7Z',shade(c,.8))+rect(9,10,2,5,l)+rect(15,10,2,5,l);
 if(/lona|encerad/.test(s))out+=path('M4 0h14l3 3v3H6L3 3Z',l)+rect(7,0,2,5,d)+rect(15,0,2,5,d);
 else if(/isolador/.test(s))out+=rect(3,8,3,9,l)+rect(19,6,3,10,l);
 else out+=path('M8 3h10v4l-5 2-5-2Z',l);
 return out;
}
function desenhoColete(s){
 const c=corPeca(s),d=shade(c,.63),l=shade(c,1.2);
 if(/arnes|retorno/.test(s))return path('M6 3l4-2 5 7 4-7 3 2-6 9 5 5-3 2-4-5-4 6-3-2 5-8Z',c)+rect(12,9,5,4,l);
 if(/capuz|drenagem/.test(s))return path('M6 6l3-5 8-1 6 4-1 6-4 4H9L6 10Z',c)+path('M9 5l5-3 5 2 1 5-3 3h-5L9 9Z',d)+path('M7 11l6 4 9-4 2 9H5Z',c);
 let out=path('M6 3l5-2 2 3h4l2-3 4 2-1 9-2 7H8l-2-7Z',d)+path('M8 4l4-1 2 3h3l4-3 1 3-2 8H9Z',c)+path('M9 5l3-1 1 3H9Z',l)+rect(9,15,10,2,l);
 if(/malha|aterrad/.test(s))for(let j=0;j<3;j++)out+=path('M10 '+(8+j*2)+'h9m-7 -1v2m4 -2v2','none',d,.7);
 return out;
}
function desenhoArma(s){
 const c=corPeca(s);
 let b=path('M5 20l2 2L21 5l-2-1Z','#8c704c')+path('M5 19l3 3-2 2-3-3Z','#554735');
 if(/malho|martelo|marreta|contrapes/.test(s))return b+path('M13 4l3-4 10 7-2 4Z',c)+path('M15 2l2-2 9 7-1 2Z',shade(c,1.25));
 if(/faca|lanca|espeto|cutelo/.test(s))return b+path('M13 10l3-7 9-3-3 8-6 5Z',c)+path('M15 11l9-11-2 7Z',shade(c,1.23));
 return b+path('M12 11l2-5 6-6 4 3-1 3-8 9Z',c)+path('M14 7l7-6 1 2-7 7Z',shade(c,1.23));
}
export function icone(item){
 const s=N(nome(item)),c=corPeca(s),d=shade(c,.64),l=shade(c,1.25);
 let b;
 if(/bolsa|mochila|bornal|alforje/.test(s))b=desenhoBolsa(s);
 else if(/colete|capuz|arnes|protecao|avental|couraca|armadura/.test(s))b=desenhoColete(s);
 else if(/bastao|arma|martelo|malho|marreta|clava|porrete|lanca|chave|alavanca|faca|cutelo|espeto|gancho/.test(s))b=desenhoArma(s);
 else if(/lona/.test(s))b=path('M2 12l13-8 8 4v9l-14 6-7-4Z',d)+path('M2 12l13-8 8 4-14 8Z',l)+path('M9 16l14-8v5l-14 7Z',c);
 else if(/chapa/.test(s))b=path('M1 15l15-10 9 4-15 12-9-3Z',d)+path('M1 14L16 4l9 4-15 12Z',c)+ell(8,13,1.2,.8,d)+ell(17,8,1.2,.8,d);
 else if(/manta|membrana/.test(s))b=path('M2 9l13-5 9 6-1 9-11 4-10-6Z',d)+path('M2 9l13-5 9 6-13 6Z',c)+path('M3 12l8 6 12-5m-20 2l8 6 12-5','none',l,1.2);
 else if(/veda|rolamento|bucha/.test(s)){b=ell(13,14,11,8,d)+ell(13,12,11,7,c)+ell(13,12,6.1,3.6,'#313e3b');if(/bucha|rolamento/.test(s))for(let i=0;i<8;i++)b+=ell(13+8.4*Math.cos(i*Math.PI/4),12+5.2*Math.sin(i*Math.PI/4),.9,.78,l);}
 else if(/cabo/.test(s))b=path('M2 19c7-11 10 8 16-5s-8-15-11-6 13 4 15-5','none',d,3.7)+path('M2 18c7-11 10 8 16-5s-8-15-11-6 13 4 15-5','none',l,1.4);
 else if(/isolador/.test(s)){b=rect(12,2,3,21,d);for(let j=0;j<4;j++)b+=ell(13.5,7+j*3.4,8-j*.8,2.3,j%2?c:l);}
 else if(/malha/.test(s)){b=path('M2 10l12-6 10 6-3 8-11 5-8-7Z',d);for(let j=0;j<5;j++)b+=line([4+j*2,10-j],[13+j*2,19-j],l)+line([5+j*1.8,13+j*1.2],[15+j*1.8,7+j*1.2],c);}
 else if(/rebite|terminal/.test(s))b=path('M4 19L17 6l4 4L8 22Z',d)+path('M5 18L17 6l2 2L7 21Z',l)+ell(18,7,5,4,c);
 else if(/nucleo|sintonia/.test(s))b=path('M5 6l9-4 8 4v13l-10 5-7-5Z',d)+path('M5 6l9-4 8 4-10 5Z',l)+path('M7 10l5 3v7l-5-3Z',c)+path('M14 13l6-3v2l-6 3Zm0 4l6-3v2l-6 3Z','#f6e5a6');
 else b=path('M3 10l10-7 10 6v10l-10 4-10-5Z',d)+path('M3 10l10-7 10 6-10 6Z',c)+rect(10,13,3,6,l);
 return svg(32,32,item?.nome||nome(item)||'Item',g(b,'transform="translate(3 3)"'));
}
function pessoa(o){
 const orig=N(o.origem),costas=/costas|tras|norte|back|^n[oe]?$/.test(N(o.direcao)),esq=/esq|oeste|^o$|^so$|^no$/.test(N(o.direcao));
 const p=corVista(o.pele,'#c68b62',tonsPele),h=corVista(o.corCabelo,'#4a3024',tonsCabelo),c=corVista(o.roupa,profs.find(([r])=>r.test(orig))?.[1]||'#77816e'),cabelo=N(o.cabelo),longo=/longo|coque|rabo|tranca/.test(cabelo);
 const arm=N(nome(o.arma)),vest=N(nome(o.protecao)),bag=N(nome(o.mochila)),capuz=/capuz|drenagem/.test(vest),pose=N(o.pose),luta=/combat|ataque/.test(pose),ferido=/ferid/.test(pose),passo=/caminh|anda/.test(pose)?3:0,ombro=N(o.corpo)==='a'?20:16;
 let b='';
 if(bag&&!costas)b+=g(desenhoBolsa(bag),'transform="translate(8 27) scale(.86 1.14)"');
 b+=path(`M22 44l11 1-2 11-${2+passo} 10h-7l${1+passo}-12Z`,'#535e56')+path(`M32 43l10 1-1 10 ${passo} 10-7 2-${2+passo}-11Z`,'#394640')+rect(18-passo,64,12,6,'#38352d')+rect(17-passo,69,12,2,'#747165')+rect(33+passo,63,11,6,'#383630')+rect(32+passo,68,12,2,'#737468');
 b+=path(`M${ombro} 30l7-5 11-1 8 6-2 12-4 6-16 1-4-8Z`,c)+path('M35 26l7 4-2 16-7 2 2-11Z',shade(c,.65))+path('M22 29l4-3 3 5-6 8Z',shade(c,1.2))+path('M21 45l19-1v4l-18 2Z','#524936')+rect(29,45,4,3,'#c4ad79');
 if(/caldeir/.test(orig))b+=path('M24 29l3-3 3 7 5-7 2 1-1 7 1 15-14 2 2-16Z','#88634b')+path('M19 30l5-4 2 6-6 4-4-2Z','#a99a76');
 if(/eletric/.test(orig))b+=path('M22 28l3-2 12 17-2 4Z','#4d5142')+rect(34,41,8,9,'#b5a16d')+rect(35,43,6,2,'#606047');
 if(/ferrov/.test(orig))b+=path('M24 25l5 3 7-3-1 7-4-2-5 3Z','#c1b69c')+rect(22,43,5,8,'#5a503c')+rect(23,45,3,4,'#e8cc82');
 if(/almox/.test(orig))b+=rect(19,40,8,10,'#baa47b')+rect(34,40,8,9,'#b09b72')+rect(20,42,4,2,'#e7d7b2');
 b+=path(`M${ombro} 29l5 2-2 9-5 2-3-2Z`,c)+path('M15 39l5-1 1 7-2 3-4-1Z',/eletric/.test(orig)?'#67593c':shade(p,.79))+path(luta?'M39 28l5 1 7 4-1 5-10-1-3-5Z':'M39 29l5 1 2 9-3 4-5-4Z',shade(c,.87))+path(luta?'M49 33l4-1 3 2-1 4-6 1Z':'M41 39l5-1 2 6-2 4h-4l-2-3Z',p);
 if(vest&&!capuz)b+=g(desenhoColete(vest),'transform="translate(15 28) scale(1.02 .96)"');
 b+=rect(26,22,9,7,shade(p,.74));
 if(longo)b+=path('M21 14l17 1 2 5-1 11-6-2-11 2-3-4Z',shade(h,.82));
 b+=path('M22 12l5-5 9 1 6 6-1 7-4 6-8 1-6-4-2-6Z',p)+path('M34 10l6 2 2 4-2 8-4 3-4-1 3-4Z',shade(p,.76));
 if(!costas)b+=rect(25,18,2,2,'#36332b')+rect(35,17,2,2,'#36332b')+rect(30,24,4,1,shade(p,.66));
 if(!/careca|calvo|nenhum/.test(cabelo)){b+=path(costas?'M21 13l3-5 9-2 7 4 2 8-2 8-6 1-12-3-2-6Z':'M21 12l3-5 9-2 7 4 2 5-5-2-1 3-7-1-5 2v4l-3-2Z',h)+path('M23 11l4-3 7-1 3 2-7-1-5 4Z',shade(h,1.3));if(/coque|rabo/.test(cabelo))b+=ell(21,11,4,4,h);if(/cachead/.test(cabelo))for(const [x,y] of [[22,12],[25,9],[29,7],[33,7],[37,9],[40,12]])b+=ell(x,y,2.5,3,h);}
 if(capuz)b+=path('M18 17l2-8 9-6 9 2 6 8-1 11-4 4-1-4 2-7-4-6-9-1-4 6 1 9-5-1Z',corPeca(vest))+path('M19 27l4-4 4 5 9-1 6-4 2 6-10 5-10-2Z',shade(corPeca(vest),.78));
 if(bag&&costas)b+=g(desenhoBolsa(bag),'transform="translate(15 26) scale(1.07 1.12)"');
 if(longo&&costas&&!capuz)b+=path('M22 17l17-3 1 11-5 6-4-2-5 4-5-4Z',h);
 if(ferido)b+=path('M16 39l4-1 1 3-5 2Z','#d8c4a6')+rect(17,40,2,2,'#a15144');
 if(arm)b+=g(desenhoArma(arm),luta?'transform="translate(46 13) scale(.8 1)"':'transform="translate(40 26) scale(.71 .86)"');
 if(ferido)b=g(b,'transform="rotate(4 32 65)"');if(esq)b=g(b,'transform="translate(67 0) scale(-1 1)"');
 return ell(33,69,16,4,'#121b1970')+b;
}
const cacheChars=new Map();
export function boneco(o={}){
 const k=JSON.stringify(['origem','corpo','pele','cabelo','corCabelo','roupa','arma','protecao','mochila','direcao','pose'].map(p=>nome(o[p])));
 if(!cacheChars.has(k)){if(cacheChars.size>=256)cacheChars.delete(cacheChars.keys().next().value);cacheChars.set(k,svg(68,75,'Sobrevivente'+(o.origem?' · '+o.origem:''),pessoa(o)));}
 return cacheChars.get(k);
}
export function chefe(v){
 const i=reg(v),uniforme=['#957760','#819981','#938469','#778e9a','#9c927b'];
 let b=rect(0,0,104,92,shade(fundos[i],.56))+ell(53,52,34,32,shade(fundos[i],.78));
 b+=g(pessoa({corpo:'b',origem:['caldeireiro','trabalhador','ferroviario','eletricista','almoxarife'][i],pele:['#9ea184','#99ad95','#aca986','#99a79e','#a5aa92'][i],cabelo:'raspado',roupa:uniforme[i],pose:i===1?'ferido':'combate'}),'transform="translate(17 5)"');
 b+=[
 path('M33 32l8-7 10 11-3 12-15-6Z','#a48365')+path('M64 46l12-7 8 8-3 9-13 4Z','#ad8763'),
 path('M34 36q-8 4-5 17t-4 14m28-30q3 9 0 17t4 17m3-35q13 14 5 25','none','#7a9b7c',2.6)+path('M35 19l9-9 14 2 5 7-6-4-12 2-6 8Z','#6c8574'),
 path('M39 19l3-6 11-2 9 4 2 4-16 2-6 3Z','#a38562')+path('M63 43l9-8 4 5-9 13Z','#707f73')+line([76,39],[76,47],'#b4a17a',1.7)+rect(71,46,10,12,'#635c47')+rect(73,48,6,7,'#ffd17c'),
 path('M35 34l8-7 14 1 7 8-5 4-7-8-8 2-4 6Z','#9bafaa')+path('M44 21l14-2 3 4-4 3H44Z','#a2c9d2')+path('M66 39l5-5-1 7 6-1-8 8 1-6-4 1Z','#bbdce4'),
 path('M34 31l9-5 16 1 7 5-4 8-6-8-12 1-5 7Z','#b5a179')+path('M47 16l10-1 5 7-4 6-10-3Z','#8a8069')+rect(49,21,9,2,'#ecd59a')+path('M62 34l4-22m-4 15 7-7m-7 2 7-7','none','#bbbea2',1.3)
 ][i];
 return svg(104,92,bosses[i],b);
}
