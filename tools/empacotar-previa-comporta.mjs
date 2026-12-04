import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,relative,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const raiz=fileURLToPath(new URL('../',import.meta.url)), imports={};
const key=f=>'ddq/'+relative(raiz,f).replaceAll('\\','/');
async function include(f){const id=key(f);if(Object.hasOwn(imports,id))return;imports[id]='';const refs=new Set(),src=(await readFile(f,'utf8')).replace(/(\b(?:from|import)\s*['"])(\.[^'"]+)(['"])/g,(_,a,p,b)=>{const o=resolve(dirname(f),p);if(relative(raiz,o).startsWith('..'))throw Error(p);refs.add(o);return a+key(o)+b;});imports[id]='data:text/javascript;base64,'+Buffer.from(src).toString('base64');for(const r of refs)await include(r);}
const js=resolve(raiz,'jogo/previa-comporta.js'),out=resolve(process.argv[2]||'Depois-da-Comporta-Previa.html');await include(js);const html=(await readFile(resolve(raiz,'jogo/previa-comporta.html'),'utf8')).replace('<script type="module" src="./previa-comporta.js"></script>',()=>'<script type="importmap">'+JSON.stringify({imports})+'</script><script type="module">import "'+key(js)+'"</script>');await mkdir(dirname(out),{recursive:true});await writeFile(out,html);console.log(out);
