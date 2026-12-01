/* Teste do comparador com jsdom, sobre os ficheiros locais.
   Uso: npm i jsdom (numa pasta fora do repositório) e depois
        NODE_PATH=<essa pasta>/node_modules node teste-jsdom.js <pasta comparador-contas>
   Abre a lista normal, ?perfil=jovem, menor e conjunta, ?conta=empresa e os perfis eni e sociedade.
   Mostra quantas contas aparecem e quais faltam. Faltar é normal só quando a conta não tem esse
   perfil (menor ou conjunta) ou não serve esse tipo de empresa (eni ou sociedades). Sai com código 1 se houver erros. */
const http=require('http'),fs=require('fs'),path=require('path');const {JSDOM,VirtualConsole}=require('jsdom');
const ROOT=process.argv[2];
const srv=http.createServer((q,r)=>{const p=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(q.url.startsWith('/page')){r.end('<!doctype html><html><body><div id="lf-cb"></div><script src="/comparador-contas.js"></script></body></html>');return}
 fs.readFile(p,(e,b)=>{if(e){r.statusCode=404;r.end();return}r.end(b)})});
srv.listen(0,async()=>{const port=srv.address().port;const data=JSON.parse(fs.readFileSync(path.join(ROOT,'dados/contas.json')));
 let fail=0;
 for(const qs of ['','?perfil=jovem','?perfil=menor','?perfil=conjunta','?conta=empresa','?conta=empresa&perfil=eni','?conta=empresa&perfil=sociedade']){
  const errs=[];const vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(String(e.message||e)));vc.on('error',e=>errs.push(String(e)));
  const dom=await JSDOM.fromURL(`http://localhost:${port}/page${qs}`,{runScripts:'dangerously',resources:'usable',virtualConsole:vc,pretendToBeVisual:true,
   beforeParse(w){w.fetch=(u,o)=>fetch(new URL(u,w.location.href),o);}});
  await new Promise(r=>setTimeout(r,800));
  const w=dom.window;await new Promise(r=>{w.document.readyState==='complete'?r():w.addEventListener('load',r)});await new Promise(r=>setTimeout(r,1500));
  const more=w.document.querySelector('[data-all]');if(more){more.click();await new Promise(r=>setTimeout(r,300));}
  const ids=[...w.document.querySelectorAll('.cb-c')].map(e=>e.getAttribute('data-id'));
  const seg=qs.includes('empresa')?'empresa':'particular';const all=data.contas.filter(c=>c.seg===seg).map(c=>c.id);
  const missing=all.filter(i=>!ids.includes(i));
  console.log(JSON.stringify(qs||'(normal)'),'cards',ids.length,'of',all.length,'missing',missing.join(',')||'-','errors',errs.length?errs.slice(0,3):'-');
  if(errs.length)fail=1;w.close();}
 srv.close();process.exit(fail)});
