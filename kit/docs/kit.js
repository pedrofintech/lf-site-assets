'use strict';
const $ = selector => document.querySelector(selector);
// A navegação mantém o cinzento de texto do LF ao trocar o site dos exemplos.
document.documentElement.style.setProperty('--lf-text-primary',colors.Text['text-primary (900)'][1]);
document.documentElement.style.setProperty('--colors--bg-quarterary',colors.Background['bg-quarterary (200)'][1]);
const groups = ['','Foundations','Componentes','Secções'];
const topics = [
  ['introducao','Introdução','Consulta os estilos e testa os componentes e as secções para Webflow.','início começar getting started ver site recursos'],
  ['cores','Cores','Consulta a paleta, escolhe a variável certa e verifica o contraste do texto.','paleta marca cinzentos azul verde vermelho amarelo cores semânticas'],
  ['tipografia','Tipografia','Tiempos Headline dá destaque aos títulos. Inter acompanha a leitura, os valores e os controlos.','fontes tipo letra tamanho inter tiempos headline'],
  ['espacamento','Espaçamento','Compara as medidas de espaçamento em píxeis e rem.','spacing escala margens padding gap distâncias'],
  ['botoes','Botões','Compara tamanhos e estados. Usa «Experimentar» para testar com o rato ou a tecla Tab.','button links'],
  ['cartoes','Cartões','Artigos, entidades, recursos e outros blocos de conteúdo reutilizáveis.','cards preços equipa cookies artigo'],
  ['campos','Inputs','Campos de texto e de números, com exemplos de ajuda, validação e erro.','campos e listas input textarea unidade formulário'],
  ['dropdowns','Dropdowns','Listas de seleção para escolher uma opção de cada vez.','dropdown select listas de opções menus suspensos seletores select.lfk-input'],
  ['filtros','Filtros','Filtros rápidos e listas de seleção para combinar critérios.','filtros rápidos chips filter limpar filtros lista de filtros'],
  ['escolhas','Controlos de seleção','Usa botões de opção para uma escolha única e caixas de seleção para combinar critérios.','checkbox caixas de seleção radio button botões de opção interruptores switch segmentos controlo segmentado segmented control'],
  ['tabs','Separadores','Alterna entre vistas do mesmo conteúdo sem perder o contexto.','tabs tabulação'],
  ['tabela','Tabelas','Compara o cabeçalho claro das calculadoras com o cabeçalho escuro dos artigos.','tabela colunas linhas'],
  ['tooltip','Tooltips','Ajuda contextual em diferentes posições. Passa o cursor ou usa a tecla Tab para experimentar.','tooltip ajuda'],
  ['etiquetas','Etiquetas e avisos','Estados, notificações e mensagens junto à ação ou ao resultado.','toasts badge alerta erros'],
  ['graficos','Gráficos','Explora barras, linhas e um gráfico circular. Cada exemplo inclui uma vista em tabela.','charts donut linha barras'],
  ['zonas','Barra com zonas','Experimenta a taxa de esforço e consulta o exemplo de um perfil com notas de apoio.','slider percentagem taxa esforço perfil medidor por segmentos linhas de resultado com nota lfk-line lfk-line-label lfk-line-value lfk-line-note'],
  ['calculadora','Calculadora','Exemplo de composição de um formulário e de um resumo de resultados. Os dados são ilustrativos.','simulador de exemplo crédito pessoal'],
  ['banner','Banner publicitário','Duas formas de integrar uma comunicação comercial numa página.','banner de parceiro anúncio publicidade'],
  ['indice','Índice do artigo','Navegação entre os tópicos de um artigo, com opções de partilha.','navegação artigo partilhar'],
  ['numeros','Moeda','Como apresentar valores com duas casas decimais e posicionar o símbolo da moeda.','currency moedas formato dos números símbolos posição separadores milhares casas decimais'],
  ['questionario','Questionário','Escolhe uma resposta em cada passo para experimentar o percurso até ao resultado.','passos perfil perguntas'],
  ['faq','FAQ e glossário','Respostas a perguntas frequentes, definições e fórmulas de apoio.','perguntas frequentes glossario']
].map(([id,title,lead,aliases])=>{
  const section=['calculadora','banner','indice','numeros','questionario','faq'].includes(id);
  return {id,title,lead,aliases,group:groups[id==='introducao'?0:section?3:demo.classes[id]?2:1]};
});
const colorPages = [
  ['cores','Paleta','paleta escala hexadecimal'],
  ['cores/semantica','Cores semânticas','tokens variaveis texto fundo'],
  ['cores/acessibilidade','Acessibilidade do texto','contraste AA WCAG claro escuro combinações a evitar exceção de marca botão laranja']
];
const paths = {
  globe:'<circle cx="12" cy="12" r="9.5"/><ellipse cx="12" cy="12" rx="4" ry="9.5"/><path d="M2.5 12h19"/>',
  figma:'<path d="M12 2H8.67a3.33 3.33 0 0 0 0 6.66H12m0-6.66h3.33a3.33 3.33 0 0 1 0 6.66H12M8.67 8.66a3.34 3.34 0 0 0 0 6.68H12M12 2v16.67a3.33 3.33 0 1 1-3.33-3.33"/><circle cx="15.33" cy="12" r="3.33"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.8"/><path d="m16 16 5 5"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',menu:'<path d="M3 6h18M3 12h18M3 18h18"/>',
  right:'<path d="m9 6 6 6-6 6"/>',left:'<path d="m15 6-6 6 6 6"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v10a1 1 0 0 0 1 1h1"/>'
};
const icon = key => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[key]}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const nav=$('#navigation'), menu=$('#drawer'), search=$('#searchBox'), query=$('#query');
nav.innerHTML=groups.map(g=>`<section>${g?`<h2>${g}</h2>`:''}${
  topics.filter(t=>t.group===g).map(t=>`<a href="#${t.id}">${t.title}</a>`).join('')
}</section>`).join('');
function revealTopic(active){
  const rail=$('#rail');
  const bounds=rail.getBoundingClientRect();
  const top=active.closest('section').getBoundingClientRect().top;
  const link=active.getBoundingClientRect();
  const start=link.bottom-top<=bounds.height-12?top:link.top;
  if(start<bounds.top+6)rail.scrollTop+=start-bounds.top-6;
  else if(link.bottom>bounds.bottom-6)rail.scrollTop+=link.bottom-bounds.bottom+6;
}
const mobile=matchMedia('(max-width: 800px)');
function placeNav(){
  if(menu.open) menu.close();
  (mobile.matches ? menu : $('#rail')).append(nav);
}
mobile.addEventListener('change',placeNav);
placeNav();
$('#openMenu').onclick=()=>{
  menu.showModal();
  $('#openMenu').setAttribute('aria-expanded','true');
  nav.querySelector('[aria-current]')?.scrollIntoView({block:'nearest'});
};
menu.onclose=()=>$('#openMenu').setAttribute('aria-expanded','false');
for(const box of [menu,search]){
  box.querySelector('[data-icon="close"]').onclick=()=>box.close();
  box.onclick=e=>{
    if(e.target!==box) return;
    const rect=box.getBoundingClientRect();
    if(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)box.close();
  };
}
const normalize = str=>str.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
const index = topics.concat(colorPages.slice(1).map(([id,title,aliases])=>({id,title,aliases,group:'Cores'})));
const suggestions=topics.filter(t=>['cores','botoes','calculadora'].includes(t.id));
const currencyTerms = {
  'pt-PT':'euro EUR € português Portugal',
  'en-EU':'euro EUR € inglês neerlandês holandês polaco zloty złoty PLN zł',
  'en-AE':'dirham AED inglês árabe',
  'et-EE':'euro EUR € estónio',
  'pt-BR':'real reais BRL R$ português Brasil'
};
function results(){
  const term=normalize(query.value).replace(/^\.(?=lfk-)/,'');
  const terms=term.split(/\s+/);
  $('#clear').hidden=!query.value;
  const pages=site===0?index.concat(typeSearch):index;
  const hits=term?pages.filter(t=>{
    const tokens=t.id==='espacamento'?spacingTerms(site===0):
      t.id==='introducao'?[siteNames[site],site===0?'figma design system':''].join(' '):
      t.id==='numeros'?currencyTerms[demo.sites[site][0]]:
      t.id==='cores/semantica'&&site===0?semanticTerms:
      t.id==='calculadora'&&site===0?'título títulos descrição descrições introdução cabeçalho h1 limite máximo de caracteres texto IA regras de interação validação teclado foco':'';
    const words=normalize([t.title,t.group,t.aliases,t.id,tokens,...(demo.classes[t.id]||[])].join(' '));
    return terms.every(term=>words.includes(term));
  }):suggestions;
  if(term){
    const rank=t=>normalize(t.title)===term?3:(demo.classes[t.id]||[]).includes(term)?2:normalize(t.aliases).includes(term)?1:0;
    hits.sort((a,b)=>rank(b)-rank(a));
  }
  const label=term?'':'<p class="suggestions">Sugestões</p>';
  $('#matches').innerHTML=label+hits.map(t=>`<a href="${route(t.id)}"><span>${t.title}</span>${t.group?`<small>${t.group}</small>`:''}</a>`).join('') || '<p>Sem resultados. Experimenta «botões» ou «contraste».</p>';
  $('#count').textContent=hits.length===1?'1 resultado':hits.length+' resultados';
  $('#matches').scrollTop=0;
}
let searchOrigin;
search.addEventListener('close',()=>{
  const origin=searchOrigin;
  searchOrigin=null;
  if(origin?.isConnected && origin.getClientRects().length)origin.focus({preventScroll:true});
});
function openSearch(pointer=false){
  if(search.open)return;
  searchOrigin=document.activeElement===frame?frame.contentDocument.activeElement:null;
  if(ready)frame.contentWindow.LFK.leave();
  if(menu.open)menu.close();
  search.classList.toggle('pointer',pointer);
  query.value='';results();search.showModal();query.focus();
}
$('#openSearch').onclick=e=>openSearch(e.detail>0);
search.onpointerdown=()=>search.classList.add('pointer');
if(!/Mac|iPhone|iPad/.test(navigator.platform))$('kbd').textContent='Ctrl K';
$('#clear').onclick=()=>{query.value='';results();query.focus();};
query.oninput=results;
function shortcut(e){
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openSearch();}
}
document.addEventListener('keydown',shortcut);
search.addEventListener('keydown',e=>{
  if(['Tab','ArrowDown','ArrowUp'].includes(e.key))search.classList.remove('pointer');
  const items=[$('#query'),...document.querySelectorAll('#matches a')];
  let i=items.indexOf(e.target);
  if(e.key==='Enter'&&i===0){e.preventDefault();items[1]?.click();}
  if(i>=0&&['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();items[(items.length+i+(e.key==='ArrowDown'?1:-1))%items.length].focus();
  }
});
const guideEscape=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const guideAction=(key,label)=>`<button class="type-action" data-guide-copy="${key}">${icon('copy')}${label}</button>`;
let noticeTimer;
async function copy(value,message){
  try{
    await navigator.clipboard.writeText(value);
    $('#notice').textContent=message||value+' copiado';
  }catch{
    if(message){
      const fallback=$('#guideCopyFallback');
      fallback.hidden=false;
      fallback.value=value;
      fallback.select();
      $('#notice').textContent='Texto selecionado. Usa o atalho de cópia.';
    }else $('#notice').textContent='Copia este valor: '+value;
  }
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>$('#notice').textContent='',2500);
}
document.addEventListener('click',e=>{
  const source=e.target.closest('[data-guide-copy]')?.dataset.guideCopy;
  if(source==='guide'||source==='snippet'){
    const guide=current.id==='calculadora'?demo.calculator:demo.typography;
    const value=guide===demo.calculator && source==='guide'?
      '### Corrigir uma página existente\n\n'+demo.maintenance+'\n\n'+demo.textStyles+'\n\n### Cabeçalhos de calculadoras\n\n'+guide.guide+'\n\n### Regras de interação\n\n'+demo.interactions:guide[source];
    const withStyles=source==='guide' && site===0;
    copy(withStyles?value+'\n\n'+calculatorTypeRules():value,source==='guide'?'Regras copiadas':'HTML copiado');
    return;
  }
  const button=e.target.closest('[data-copy]');
  if(button)copy(button.dataset.copy);
  const link=e.target.closest('a[href^="#"]');
  if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(menu.open)menu.close();
  if(search.open){searchOrigin=null;search.close();}
  if(link.hash==='#conteudo'){e.preventDefault();$('h1').focus();return;}
  if(link.hash===location.hash){e.preventDefault();render(true);}
});

function contrast(a,b){
  const lum = hex=>hex.slice(1).match(/../g).reduce((sum,pair,i)=>{
    const x=parseInt(pair,16)/255;
    return sum+[0.2126,0.7152,0.0722][i]*(x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4);
  },0);
  const x=lum(a),y=lum(b);
  return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05);
}
const ratio = n=>n.toFixed(2).replace('.',',')+':1';
function swatches(name,entries){
  return `<section class="scale"><h2>${name}</h2><div class="strip" style="--n:${entries.length}">${entries.map(([key,hex])=>
    `<button data-copy="${hex}" aria-label="Copiar ${name} ${key}, ${hex}" style="--swatch:${hex};--ink:${contrast(hex,'#FFFFFF')>4.5?'white':'#121721'}"><span>${icon('copy')}</span>${key}<b>${hex}</b></button>`).join('')}</div></section>`;
}
function palette(){
  function scale(name,entries,layout=''){
    const columns=layout==='ramp'?Object.keys(colors.Brand).length:entries.length;
    const buttons=entries.map(([key,hex])=>{
      const ink=contrast(hex,'#FFFFFF')>=4.5?'white':'#121721';
      return `<button data-copy="${hex}" data-tone="${key}" aria-label="Copiar ${name} ${key}, ${hex}">
        <span style="--swatch:${hex};--ink:${ink}">${icon('copy')}</span><strong>${key}</strong><code>${hex}</code>
      </button>`;
    }).join('');
    return `<section class="scale"><h2>${name}</h2><div class="strip ${layout}" style="--n:${columns}">${buttons}</div></section>`;
  }
  const ramp=(title,key)=>scale(title,Object.entries(colors[key]),'ramp');
  const accents=['Green','Yellow','Purple','Blue','Orange'].map((key,i)=>
    scale(['Verde','Amarelo','Roxo','Azul','Laranja'][i],['light','base','dark'].map((k,j)=>
      [['Claro','Base','Escuro'][j],colors['Accent colors'][key+'/'+k]]))).join('');
  return '<div class="lf-palette"><p class="hint">Seleciona uma cor para copiar o código HEX.</p>'+
    scale('Base',[['Branco',colors.Base.white],['Preto',colors.Base.black]],'ramp')+
    ramp('Marca','Brand')+ramp('Cinzentos','Grey')+ramp('Azul','Blue')+
    '<h2 class="subhead">Estados</h2>'+ramp('Sucesso','Success')+ramp('Aviso','Warning')+ramp('Erro','Error')+
    '<h2 class="subhead">Cores de destaque</h2><div class="accents">'+accents+'</div></div>';
}
function sample(role,fg,bg,text,token=''){
  const n=contrast(fg,bg);
  return `<div class="pair">
    <div class="specimen" style="color:${fg};background:${bg}">${text}</div>
    <div><strong>${role}</strong><small>${token?token+' · ':''}${fg} sobre ${bg}</small></div>
    <div class="result"><strong>${ratio(n)}</strong><small class="${n>=4.5?'ok':'fail'}">${n>=4.5?'Cumpre AA':n>=3?'Apenas texto grande':'Não cumpre AA'}</small></div>
  </div>`;
}
function accessibility(){
  const white=colors.Base.white,dark=colors.Grey[950],grey=colors.Grey;
  return `<p class="hint">O contraste depende da cor do texto e do fundo imediato. Para cumprir o <a href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html" target="_blank" rel="noopener">nível AA das WCAG</a>, usa pelo menos <strong>4,5:1</strong> no texto normal e <strong>3:1</strong> no texto grande (24 px ou 18,67 px a negrito).</p>
  <h2 class="subhead" data-anchor="claro" tabindex="-1">Fundo claro</h2>
  ${sample('Valor principal',grey[900],white,'1 250,00 €','--lfk-text')}
  ${sample('Rótulo',grey[700],white,'Pensão mensal','--lfk-text-2')}
  ${sample('Nota de apoio',grey[600],white,'Antes de impostos','--lfk-text-3')}
  ${sample('Texto complementar',grey[500],white,'Exemplo ilustrativo','--lfk-text-4')}
  ${sample('Informação',colors.Blue[600],white,'Ver detalhes','--lfk-blue')}
  ${sample('Erro',colors.Error[600],white,'Revê o montante','--lfk-err-600')}
  ${sample('Aviso',colors.Warning[700],white,'Prazo a terminar','Warning/700')}
  ${sample('Sucesso',colors.Success[700],white,'Dados guardados','--lfk-ok')}
  <h2 class="subhead" data-anchor="escuro" tabindex="-1">Fundo escuro</h2>
  ${sample('Título',grey[50],dark,'Poupança','Grey/50')}
  ${sample('Cabeçalho de tabela',grey[100],dark,'Total de juros','Grey/100')}
  ${sample('Ajuda contextual',grey[300],dark,'Inclui os juros','--lfk-tooltip-text')}
  ${sample('Texto complementar',grey[400],dark,'Estimativa anual','Grey/400')}
  ${sample('Erro',colors.Error[400],dark,'Revê o montante','Error/400')}
  <h2 class="subhead" data-anchor="evitar" tabindex="-1">Combinações a evitar</h2>
  <p>Na calculadora da reforma, a nota de apoio perde contraste sobre branco. Usa <code>--lfk-text-3</code> nesse fundo. O mesmo cinzento da auditoria é legível numa superfície escura.</p>
  ${sample('Nota da reforma','#98A2B3',white,'Antes de impostos')}
  ${sample('Mesmo texto em fundo escuro','#98A2B3',dark,'Antes de impostos')}
  ${sample('Ligação em texto normal',colors.Blue[500],white,'Ver detalhes','--lfk-link')}
  <p>O azul das ligações fica abaixo de 4,5:1 sobre branco. Para texto normal neste fundo, o azul 600 é uma alternativa com contraste suficiente.</p>
  <h2 class="subhead" data-anchor="marca" tabindex="-1">Exceção de marca</h2>
  ${sample('Botão principal',grey[50],colors.Brand[500],'Calcular','--lfk-on-brand')}
  <p>O botão laranja com texto branco mantém-se por decisão de marca. O rácio histórico de <strong>2,98:1</strong> corresponde ao branco do kit (Grey 50) sobre Brand 500. Esta exceção não se aplica a ligações, avisos ou legendas.</p>
  <p class="hint">Os rácios usam cores opacas em sRGB e são apresentados com duas casas decimais. A avaliação usa o valor sem arredondamento e aplica-se apenas a cada par.</p>`;
}
// As escalas do Figma disponíveis no kit são do LF. Nos outros sites,
// mostrar apenas variáveis presentes na respetiva folha Webflow.
function siteColors(page){
  const style=getComputedStyle(document.documentElement);
  const read=key=>{
    const value=style.getPropertyValue('--colors--'+key).trim();
    return value==='white'?'#FFFFFF':value.toUpperCase();
  };
  const button=read('button-primary-green')?'button-primary-green':'bg-brand';
  const sets=[
    ['Marca e ações',[[button,'Botão','--lfk-brand'],['text-on-color-primary','Sobre a marca','--lfk-on-brand'],['text-link','Ligação','--lfk-link']]],
    ['Texto',[['text-primary','Principal','--lfk-text'],['text-secondary','Secundário','--lfk-text-2'],['text-tertiary','Terciário','--lfk-text-3'],['text-color-quarterary','Complementar','--lfk-text-4']]],
    ['Fundos',[['bg-white','Branco','--lfk-bg'],['bg-primary','Principal','--lfk-surface'],['bg-secondary','Secundário','--lfk-bg-2'],['bg-tertiary','Terciário','--lfk-bg-3'],['bg-primary-dark','Escuro','--lfk-tooltip']]],
    ['Contornos',[['border-primary','Principal','--lfk-border'],['border-secondary','Secundário','--lfk-border-2'],['border-tertiary','Terciário','--lfk-border-3']]]
  ];
  const source=`<p class="hint">Cores disponíveis na folha de estilos do Webflow de ${siteNames[site]}.</p>`;
  if(page===2){
    const text=sets[1][1].concat([['text-link','Ligação','--lfk-link']]);
    const pairs=(rows,bg)=>rows.filter(([key])=>read(key)).map(([key,title,token])=>
      sample(title,read(key),read(bg),'Ver detalhes',token)).join('');
    return source+'<h2 class="subhead" data-anchor="claro">Fundo claro</h2>'+pairs(text,'bg-white')+
      '<h2 class="subhead" data-anchor="escuro">Fundo escuro</h2>'+
      pairs([['text-on-color-primary','Principal'],['text-on-color-secondary','Secundário'],['text-on-color-tertiary','Ajuda contextual','--lfk-tooltip-text']],'bg-primary-dark')+
      '<h2 class="subhead" data-anchor="marca">Botão principal</h2>'+
      sample('Botão principal',read('text-on-color-primary'),read(button),'Calcular','--lfk-on-brand');
  }
  return source+sets.map(([title,rows])=>{
    const entries=rows.filter(([key])=>read(key));
    if(page===0)return swatches(title,entries.map(([key,label])=>[label,read(key)]));
    return `<section><h2 class="subhead">${title}</h2><div class="tokens">${entries.map(([key,label,token])=>{
      const hex=read(key),name='--colors--'+key;
      return `<div><span class="dot" style="background:${hex}"></span>
        <div><button data-copy="${name}">${name}</button><small>${label}</small></div>
        <button data-copy="${hex}">${hex}</button><button class="code" data-copy="${token}">${token}</button></div>`;
    }).join('')}</div></section>`;
  }).join('');
}
function introduction(){
  const resource=(href,label,symbol)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${icon(symbol)}${label}<span class="sr"> (abre num novo separador)</span></a>`;
  const sections=[
    ['cores','Cores','Consulta a paleta, as cores semânticas e o contraste do texto.'],
    ['botoes','Botões','Compara tamanhos e estados ou testa um botão.'],
    ['calculadora','Calculadora','Experimenta o formulário e vê os resultados no formato da moeda do site.']
  ];
  return `<div class="intro-links">
    ${resource(siteUrls[demo.sites[site][0]],'Visitar '+siteNames[site],'globe')}
    ${site===0?resource('https://www.figma.com/design/XyKuaQkA8DTmGjjg8FweQr/LF-%E2%80%93-Design-system?node-id=126-12830','Design system no Figma','figma'):''}
  </div>
  <h2 class="subhead">Explorar o kit</h2>
  <ul class="intro-topics">${sections.map(([key,title,description])=>
    `<li><a href="#${key}">${title}${icon('right')}</a><span>${description}</span></li>`).join('')}</ul>`;
}
function foundation(id,route){
  if(id==='introducao')return introduction();
  if(id==='cores'){
    const page=colorPages.find(([key])=>key===route)||colorPages[0];
    const area=colorPages.indexOf(page);
    return '<nav class="tabs" aria-label="Áreas de cores">'+colorPages.map(([key,title])=>
      `<a href="#${key}" ${key===page[0]?'aria-current="page"':''}>${title}</a>`).join('')+'</nav>'+
      (site?siteColors(area):[palette,semantics,accessibility][area]());
  }
  if(id==='espacamento')return spacingScale(site===0);
  if(id==='tipografia'){
    const rows=[
      ['Título de página','Tiempos Headline','40/54','Simulador de poupança','lfk-title'],
      ['Título de secção','Tiempos Headline','24/36','Quanto podes poupar?','lfk-h'],
      ['Título de cartão','Inter Medium','20/30','Resultados','lfk-h-sm'],
      ['Introdução','Inter','18/26','Define o teu objetivo de poupança.','lfk-lead'],
      ['Texto corrido','Inter','16/24','Indica quanto consegues poupar por mês.','lfk-text'],
      ['Rótulo de opção','Inter Medium','14/20','Reforço mensal','lfk-radio is-sm'],
      ['Nota de apoio','Inter','14/20','Os valores são estimativas.','lfk-small'],
      ['Legenda','Inter','12/18','Valores mensais','lfk-xs']
    ];
    if(site===0)return lfTypography(route,rows);
    const classes=rows.map(([name,font,size,text,cls])=>{
      const [fs,lh]=size.split('/');
      return `<div class="type"><div><strong>${name}</strong><small>${font} · ${size} px</small><code>${cls}</code></div><div style="font:${font.includes('Medium')?500:400} ${fs/16}rem/${lh/fs} var(--${font.startsWith('Inter')?'sans':'serif'})">${text}</div></div>`;
    }).join('');
    return '<h2 class="subhead">Escala partilhada pelos cinco sites</h2><p>As medidas indicam o tamanho e a altura da linha em píxeis na versão para computador. Escolhe o nível do título pela hierarquia do conteúdo.</p>'+classes;
  }

}
const frame=$('#preview'), siteTabs=$('#siteTabs');
const siteNames=['Literacia Financeira','EU Personal Finance','BrokerMatch','Rahatarkus','Educação Financeira'];
const siteUrls={
  'pt-PT':'https://www.literaciafinanceira.pt/',
  'en-EU':'https://www.eupersonalfinance.eu/',
  'en-AE':'https://www.brokermatch.ae/',
  'et-EE':'https://www.e-rahatarkus.ee/',
  'pt-BR':'https://educacaofinanceirabrasil.com.br/'
};
const siteKeys=['','eu-personal-finance','brokermatch','rahatarkus','educacao-financeira'];
let current, ready=false, site=0;
// O fragmento também funciona ao abrir o HTML autónomo a partir do disco.
// As ligações anteriores, sem prefixo de site, continuam a abrir o LF.
function route(path,which=site){
  return '#'+(siteKeys[which]?siteKeys[which]+'/':'')+path;
}
function readRoute(){
  const parts=location.hash.slice(1).split('/');
  const which=siteKeys.indexOf(parts[0]);
  if(which>0)parts.shift();
  return {site:Math.max(which,0),path:parts.join('/')||'introducao'};
}
function updateLinks(){
  for(const a of document.querySelectorAll('header a[href^="#"],.layout a[href^="#"],#drawer a[href^="#"]')){
    a.dataset.path??=a.hash.slice(1);
    a.setAttribute('href',route(a.dataset.path));
  }
}
siteTabs.innerHTML=siteNames.map((name,i)=>
  `<button role="tab" id="site-${i}" aria-controls="sitePanel">${name}</button>`).join('');
const tabs=[...siteTabs.children];
tabs.forEach((tab,i)=>{
  tab.onclick=()=>{if(i!==site)location.hash=route(readRoute().path,i);};
  tab.onkeydown=e=>{
    const next={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1}[e.key];
    if(next===undefined)return;
    e.preventDefault();
    tabs[next].focus();
    tabs[next].click();
  };
});
function selectSite(i){
  const tabFocused=siteTabs.contains(document.activeElement);
  site=i;
  document.documentElement.dataset.site=site;
  tabs.forEach((tab,n)=>{
    tab.tabIndex=n===site?0:-1;
    tab.setAttribute('aria-selected',String(n===site));
  });
  $('#sitePanel').setAttribute('aria-labelledby',tabs[i].id);
  if(tabFocused)tabs[i].focus({preventScroll:true});
  if(ready)syncPreview();
}
// O motor do kit é a fonte dos símbolos, separadores e espaços de cada exemplo.
const selectedLocales = demo.sites.map(([locale])=>locale);
function renderCurrency(defaultLocale){
  const doc=frame.contentDocument, {LFK}=frame.contentWindow;
  const panel=doc.getElementById('numeros');
  const labels={
    'pt-PT':'Português',
    'en-EU':'Inglês',
    'nl-NL':'Neerlandês',
    'pl-PL':'Polaco',
    'en-AE':'Inglês e árabe',
    'et-EE':'Estónio',
    'pt-BR':'Português do Brasil'
  };
  const locales=defaultLocale==='en-EU'?[defaultLocale,'nl-NL','pl-PL']:[defaultLocale];
  const selectable=locales.length>1;
  const separator=char=>char==='.'?'Ponto':char===','?'Vírgula':'Espaço';
  const rows=locales.map(locale=>{
    const language=selectable?`<label class="lfk-radio is-sm">
      <input type="radio" name="currency-format" value="${locale}" ${locale===selectedLocales[site]?'checked':''}>
      <span>${labels[locale]}</span></label>`:labels[locale];
    const value=LFK.fmt(10182.5,{locale,decimals:2});
    const number=LFK.fmt(10182.5,{locale,decimals:2,currency:false});
    const symbol=value.replace(number,'');
    const position=value.startsWith(number)?'Depois':'Antes';
    return `<tr><th scope="row">${language}</th>
      <td class="money-value">${value}</td><td>${separator(number[2])}</td><td>${separator(number.at(-3))}</td>
      <td>${position}, ${symbol.trim()===symbol?'sem':'com'} espaço</td></tr>`;
  }).join('');
  panel.innerHTML=`<div class="money-scroll"><table aria-label="Moeda em ${siteNames[site]}">
    <thead><tr><th scope="col">Idioma</th><th scope="col">Exemplo</th><th scope="col">Milhares</th>
    <th scope="col">Decimais</th><th scope="col">Posição da moeda</th></tr></thead>
    <tbody>${rows}</tbody></table></div>
    ${selectable?'<p class="money-note">Escolhe o idioma para aplicar o formato aos exemplos deste site. O valor não é convertido.</p>':''}
    ${rows.includes('\u00a0')?'<p class="money-note">Usa espaços inseparáveis nos formatos com espaço.</p>':''}`;
}
function initCurrency(){
  const doc=frame.contentDocument, panel=doc.getElementById('numeros');
  panel.addEventListener('change',e=>{
    if(e.target.name==='currency-format')applyFormat(e.target.value);
  });
  panel.addEventListener('click',e=>{
    const row=e.target.closest('tbody tr');
    if(row&&!e.target.closest('label')&&!doc.getSelection()?.toString())row.querySelector('input')?.click();
  });
}
function applyFormat(locale){
  selectedLocales[site]=locale;
  frame.contentWindow.setLocale(locale);
}
function rulesList(text){
  return text.split('\n').filter(line=>/^\d+\. /.test(line)).map(line=>
    '<li>'+guideEscape(line.replace(/^\d+\. /,'')).replace(/\*\*(.*?)\*\*/g,'<strong>$1</strong>').replace(/`([^`]+)`/g,'<code>$1</code>')+'</li>').join('');
}
function calculatorTypeRules(){
  const describe=ref=>{
    const s=lfTextStyles.find(s=>s.name===ref.estilo&&s.size===ref.px);
    return s.name+' ('+s.family+' '+s.weight+', '+s.size+'/'+s.line+' px, '+s.spacing+' px)';
  };
  return ['#### Estilos Figma das calculadoras LF','S&P 500 e Juros Compostos. Computador e telemóvel, respetivamente. Um único estilo aplica-se a ambos.',
    ...demo.figmaText.funcoes.map(r=>[r.funcao,...new Set([describe(r.desktop),describe(r.mobile)])].join(' | '))].join('\n');
}
function textStyleGuidance(){
  return `<details class="interaction-guide">
    <summary>${guideEscape(demo.textStyles.split('\n')[0].replace(/^#### /,''))}</summary>
    <ol>${rulesList(demo.textStyles)}</ol>
  </details>`;
}
function calculatorGuidance(){
  const items=demo.calculator.rows.map(row=>`<div>
    <h3>${guideEscape(row.role)} · Até ${guideEscape(row.reference)} caracteres</h3>
    <p>${guideEscape(row.note)}</p>
  </div>`).join('');
  return `<section class="type-usage calc-guide" aria-labelledby="calc-heading">
    <div class="type-bar"><h2 id="calc-heading">Título e descrição</h2>${guideAction('guide','Copiar regras para IA')}</div>
    <div class="calc-pair">${items}</div>
    <p>Conta os espaços e a pontuação. Se ultrapassares o máximo recomendado, reformula o texto sem reduzir a letra nem cortar frases.</p>
    <p>Em 12 páginas do Figma, a média foi de 32 caracteres no título e 104 na descrição.</p>
    <details class="interaction-guide">
      <summary>Ver as 10 regras de interação para IA</summary>
      <ol>${rulesList(demo.interactions)}</ol>
    </details>
    <details class="interaction-guide">
      <summary>Corrigir uma página existente</summary>
      <p>${guideEscape(demo.maintenance.split('\n')[0])}</p>
      <ol>${rulesList(demo.maintenance)}</ol>
    </details>
    ${textStyleGuidance()}
    <textarea id="guideCopyFallback" aria-label="Texto para copiar" rows="6" readonly hidden></textarea>
  </section>`;
}
function syncCalculatorHeading(doc){
  const calc=doc.getElementById('calculadora');
  const sample=doc.createElement('template');
  sample.innerHTML=demo.calculator.snippet;
  const formTitle=calc.querySelector('.lfk-calc-title');
  formTitle.dataset.original??=formTitle.textContent;
  formTitle.textContent=site===0?'Dados do empréstimo':formTitle.dataset.original;
  for(const {cls} of demo.calculator.rows){
    const target=calc.querySelector('.'+cls);
    target.dataset.original??=target.textContent;
    target.textContent=site===0?sample.content.querySelector('.'+cls).textContent:target.dataset.original;
  }
  if(site===0){
    const hint=doc.createElement('p');
    hint.className='lfk-hint';
    hint.textContent=calc.querySelector('.lfk-lead').dataset.original;
    formTitle.append(hint);
  }
}
function syncPreview(){
  frame.contentDocument.documentElement.dataset.site=site;
  frame.contentWindow.LFK.theme();
  syncCalculatorHeading(frame.contentDocument);
  const defaultLocale=demo.sites[site][0];
  renderCurrency(defaultLocale);
  applyFormat(selectedLocales[site]);
}
function showExample(){
  if(!ready||$('#examples').hidden)return;
  const doc=frame.contentDocument;
  doc.querySelectorAll('#stage section.active').forEach(el=>el.classList.remove('active'));
  doc.getElementById(current.id).classList.add('active');
  frame.title='Exemplos de '+current.title;
  if(current.id==='graficos')frame.contentWindow.draw();
  measure();
}
function measure(){
  if(!ready || $('#examples').hidden)return;
  const stage=frame.contentDocument.getElementById('stage');
  let height=stage.getBoundingClientRect().height;
  for(const popup of stage.querySelectorAll('.lfk-dd.is-open .lfk-dd-list,.lfk-menu [role="menu"],.lfk-help-box')){
    if(popup.offsetHeight)height=Math.max(height,popup.getBoundingClientRect().bottom+12);
  }
  frame.style.height=Math.ceil(height)+'px';
}
function startPreview(){
  function initialize(){
    const doc=frame.contentDocument;
    if(ready||!doc?.getElementById('stage'))return;
    if(!frame.contentWindow.LFK||!frame.contentWindow.Chart){
      $('#loading').textContent='Não foi possível iniciar os exemplos do kit. Volta a abrir o ficheiro local.';
      return;
    }
    // O fundo da página continua atrás da pré-visualização, sem alterar os componentes.
    doc.documentElement.style.backgroundColor='transparent';
    doc.body.style.backgroundColor='transparent';
    doc.addEventListener('keydown',shortcut);
    doc.addEventListener('click',e=>{
      if(e.target.closest('a[href^="#"]'))e.preventDefault();
      const toggle=e.target.closest('.lfk-table-more button');
      if(toggle&&!e.detail){
        // A tabela altera a altura do iframe antes de a página conseguir revelar o botão.
        measure();
        requestAnimationFrame(()=>{
          if(doc.activeElement!==toggle)return;
          const rect=toggle.getBoundingClientRect();
          const top=frame.getBoundingClientRect().top+rect.top;
          const first=$('header').offsetHeight+16,last=innerHeight-rect.height-16;
          window.scrollBy(0,top-Math.max(first,Math.min(last,top)));
        });
      }
      if(e.target.closest('#calcular'))requestAnimationFrame(()=>{
        const res=doc.querySelector('#d-res');
        if(!res.hidden)window.scrollBy(0,frame.getBoundingClientRect().top+res.getBoundingClientRect().top-$('header').offsetHeight-18);
      });
    });
    doc.querySelectorAll('.lfk-table-wrap').forEach(el=>el.tabIndex=0);
    new ResizeObserver(measure).observe(doc.getElementById('stage'));
    new MutationObserver(measure).observe(doc.getElementById('stage'),{
      attributes:true,attributeFilter:['aria-expanded','hidden'],subtree:true
    });
    initCurrency();
    ready=true;$('#loading').hidden=true;
    syncPreview();
    showExample();
  }
  frame.addEventListener('load',initialize);
  frame.addEventListener('kit-ready',initialize,{once:true});
  frame.srcdoc=demo.html.replace('</body>','<script>document.addEventListener("DOMContentLoaded",()=>frameElement.dispatchEvent(new Event("kit-ready")))<\/script></body>');
}
function render(moveFocus,siteChange=false){
  const [id,area,anchor]=readRoute().path.split('/');
  current=topics.find(t=>t.id===id)||topics[0];
  const i=topics.indexOf(current);
  const title=$('h1'), article=$('#foundation');
  document.title=current.title+' · '+siteNames[site]+' · UI Kit';
  title.textContent=current.id==='introducao'?siteNames[site]:current.title;
  const lfType=site===0&&current.id==='tipografia';
  $('main').classList.toggle('lf-type',lfType);
  $('main').classList.toggle('intro',current.id==='introducao');
  $('.lead').textContent=current.id==='espacamento'&&site!==0?'Compara os espaçamentos usados nas classes comuns do kit.':lfType?'Consulta os estilos do Figma ou abre Aplicação para escolher a classe do kit.':current.lead;
  $('#group').textContent=current.group;
  $('#group').hidden=$('#group').nextElementSibling.hidden=!current.group;
  $('#topic').textContent=current.title;
  nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const active=nav.querySelector('[data-path="'+current.id+'"]')||nav.querySelector('[href="#'+current.id+'"]');
  active.setAttribute('aria-current','page');
  if(!siteChange&&!mobile.matches)revealTopic(active);
  const adj=[topics[i-1],topics[i+1]];
  $('#pager').innerHTML=adj.map((t,j)=>t?`<a href="#${t.id}" class="${j?'next':'prev'}" rel="${j?'next':'prev'}" aria-label="${j?'Seguinte':'Anterior'}, ${t.title}">${icon(j?'right':'left')}<span>${t.title}</span></a>`:'').join('');
  const example=!!demo.classes[current.id];
  const lfCalc=site===0&&current.id==='calculadora';
  article.hidden=example&&!lfCalc;
  $('main').classList.toggle('lf-colors',site===0&&current.id==='cores');
  $('#examples').hidden=!example;
  article.innerHTML=lfCalc?calculatorGuidance():!example?foundation(current.id,[current.id,area].filter(Boolean).join('/')):'';
  if(example&&!frame.hasAttribute('srcdoc'))startPreview();
  if(example)showExample();
  updateLinks();
  if(siteChange)return;
  window.scrollTo(0,0);
  const target=[...article.querySelectorAll('[data-anchor]')].find(el=>el.dataset.anchor===anchor);
  if(target)target.scrollIntoView({block:'start'});
  if(moveFocus||target)(target||title).focus({preventScroll:true});
}
history.scrollRestoration='manual';
let lastPath;
function navigate(){
  const next=readRoute();
  if(next.path.startsWith('espacamento/')){
    next.path='espacamento';
    history.replaceState(null,'',route(next.path,next.site));
  }
  const changed=next.site!==site;
  if(ready)frame.contentWindow.LFK.leave();
  if(!current||changed)selectSite(next.site);
  const sameTopic=changed&&next.path===lastPath;
  render(!!current&&!sameTopic,sameTopic);
  lastPath=next.path;
}
window.addEventListener('hashchange',navigate);
navigate();
