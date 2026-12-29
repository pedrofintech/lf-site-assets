'use strict';
// Abrir por HTTP local. Cada execução parte do HTML autónomo acabado de gerar.
const kit = document.querySelector('#kit');
const statusText = document.querySelector('#status');
const results = document.querySelector('#results');
const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
function assert(ok, message) { if (!ok) throw new Error(message); }
async function until(predicate) {
  for (let i=0; i<100; i++) {
    if (predicate()) return;
    await delay(30);
  }
  throw new Error('Tempo excedido. '+predicate);
}
async function test(name, fn) {
  const li = document.createElement('li');
  results.append(li);
  try {
    await fn();
    li.textContent = 'Passou. '+name;
  } catch (error) {
    li.dataset.error = '';
    li.textContent = 'Falhou. '+name+' ('+error.message+')';
  }
}
function key(el, key, ctrlKey=false) {
  el.dispatchEvent(new KeyboardEvent('keydown', {key, ctrlKey, bubbles:true, cancelable:true}));
}
function enter(el, value) {
  el.value = value;
  el.dispatchEvent(new InputEvent('input',{data:value,inputType:'insertFromPaste',bubbles:true}));
}
async function run() {
  const doc = kit.contentDocument;
  const outer = s => doc.querySelector(s);
  await until(()=>outer('#preview')?.contentDocument?.querySelector('#calculadora.active #calc'));
  const preview = outer('#preview').contentDocument;
  const get = s => preview.querySelector(s);
  const all = s => Array.from(preview.querySelectorAll(s));
  const style = selector=>preview.defaultView.getComputedStyle(get(selector));
  const size = (selector,px,line,weight)=>{
    const s=style(selector);
    assert(s.fontSize===px+'px' && s.lineHeight===line+'px' && s.fontWeight===String(weight),'Tipografia de '+selector);
  };
  async function go(id) {
    outer('#navigation a[data-path="'+id+'"]').click();
    await until(()=>get('#'+id+'.active'));
  }
  statusText.textContent = 'A testar…';
  const amount=get('#d-montante'), months=get('#d-prazo'), calculate=get('#calcular');
  await test('1. Entradas inválidas, correção e sete formatos de moeda', async()=>{
    async function selectSite(index){
      const tab=outer('#site-'+index);
      tab.click();
      await until(()=>tab.getAttribute('aria-selected')==='true');
      assert(all('#numeros tbody tr').length===(index===1?3:1),'Linhas de outro site');
      assert(all('#numeros input').length===(index===1?3:0),'Seleção de idioma indevida');
    }
    for (const [a,b] of [['10,50','-6'],['-10','10,5'],['0',''],['abc','1.23'],['1,000','-6']]) {
      enter(amount,a); enter(months,b); calculate.click();
      assert(amount.value===a && months.value===b && get('#d-res').hidden,'Conversão indevida');
      assert(preview.activeElement===amount && all('#calc [aria-invalid=true]').length===2,'Validação ou foco');
    }
    await go('numeros'); await selectSite(1); await go('calculadora');
    enter(months,'60'); calculate.click();
    assert(amount.value==='1,000' && get('#d-res').hidden,'Entrada reinterpretada após mudança de moeda');
    enter(amount,'10000'); calculate.click();
    const rate=get('#c4');
    enter(rate,'2.50');
    enter(get('#c1'),'teste@example.com');
    const formats=[
      [0,'pt-PT','10.182,50€','10.000','212,47€'],
      [1,'en-EU','€10,182.50','10,000','€212.47'],
      [1,'nl-NL','€10.182,50','10.000','€212,47'],
      [1,'pl-PL','10 182,50 zł','10 000','212,47 zł'],
      [2,'en-AE','AED 10,182.50','10,000','AED 212.47'],
      [3,'et-EE','10 182,50 €','10 000','212,47 €'],
      [4,'pt-BR','R$ 10.182,50','10.000','R$ 212,47']
    ];
    for (const [site,locale,example,input,payment] of formats) {
      await go('numeros'); await selectSite(site);
      const row=site===1?get('#numeros input[value="'+locale+'"]').closest('tr'):get('#numeros tbody tr');
      assert(row.querySelector('.money-value').textContent===example,'Exemplo '+locale);
      size('#numeros thead th',site===0?14:13,20,500);
      assert(get('#calculadora').classList.contains('lfk-literacia')===(site===0),'Variante da calculadora '+locale);
      row.querySelector('.money-value').click();
      assert(preview.body.dataset.lfkLocale===locale && outer('#site-'+site).getAttribute('aria-selected')==='true','Idioma '+locale);
      const dot=locale==='en-EU'||locale==='en-AE';
      const decimal=dot?'.':',';
      assert(rate.value==='2'+decimal+'50' && get('#c3').value==='2'+decimal+'5','Taxa '+locale);
      assert(get('#c1').value==='teste@example.com','Email editado '+locale);
      assert(get('#c1b').value===(site?'maria@example.com':'maria@literaciafinanceira.com'),'Email de exemplo '+locale);
      assert(get('#cartoes').textContent.includes('Pedro Braz')===(site===0) &&
        !!get('#cartoes .lfk-team-img img')===(site===0) &&
        get('#etiquetas').textContent.includes('Banco de Portugal')===(site===0) &&
        !!get('#banner .demo-xtb')===(site===0) &&
        get('#banner').textContent.includes('XTB')===(site===0),'Identidade '+locale);
      const symbol=example.replace(/[0-9.,\s]/g,'');
      const hosts=["www.literaciafinanceira.pt","www.eupersonalfinance.eu","www.brokermatch.ae","www.e-rahatarkus.ee","educacaofinanceirabrasil.com.br"];
      outer('#navigation a[data-path="introducao"]').click();
      await until(()=>outer('.intro-links'));
      const visit=outer('.intro-links a');
      assert(outer('#navigation a[data-path="espacamento"]') && !outer('header a[target]'),'Navegação');
      assert(!!outer('.intro-links a[href^="https://www.figma.com/"]')===(site===0),'Figma da marca');
      assert(visit.href==='https://'+hosts[site]+'/' && visit.target==='_blank' &&
        visit.relList.contains('noopener') && visit.textContent.includes(outer('#site-'+site).textContent),'Ver site '+locale);
      outer('#navigation a[data-path="espacamento"]').click();
      await until(()=>outer('.space-scale'));
      const scale=Array.from(outer('.space-scale tbody').rows);
      assert(scale.length===(site?18:20) && !!outer('.space-scale [data-copy]')===(site===0),'Escala da marca');
      for(const row of scale){
        const px=parseFloat(row.cells[site?0:1].textContent);
        assert(parseFloat(row.cells[site?1:2].textContent)*16===px && row.querySelector('.space-track span').getBoundingClientRect().width===px,'Medida real '+px);
      }
      const money=value=>example.replace(/10[.,\s]182.50/,value);
      await go('calculadora');
      const unit=get('#montante-moeda');
      const box=amount.getBoundingClientRect(), pos=unit.getBoundingClientRect();
      const padding=parseFloat(preview.defaultView.getComputedStyle(amount).paddingRight);
      assert(unit.textContent===symbol && pos.width>0 && pos.right<box.right &&
        pos.left>=box.right-padding && box.right-pos.right<=16,'Unidade à direita '+locale);
      const group=input[2];
      assert(get('#cartoes .lfk-price-value').textContent===money('120') &&
        get('#cartoes .lfk-datacard-num').textContent==='+0'+decimal+'22%','Cartões '+locale);
      assert(get('#tabela tbody td:nth-child(2)').textContent===money('11'+group+'200'+decimal+'00') &&
        get('#tabela .lfk-cell-help .lfk-help'),'Tabela e ajuda '+locale);
      assert(get('#questionario [data-demo-money]').textContent===money('8'+group+'120'+decimal+'00') &&
        get('#questionario .is-down .lfk-line-value').textContent==='-18'+decimal+'8%','Questionário '+locale);
      assert(get('#d-profile [data-demo-money]').textContent===money('8'+group+'120'+decimal+'00') &&
        get('#d-profile .is-down .lfk-line-value').textContent==='-18'+decimal+'8%','Perfil '+locale);
      assert(get('#d-res .lfk-partner-small').textContent.includes(money('20'+group+'000')) &&
        get('#d-res .lfk-partner-title').textContent.includes('4'+decimal+'5%'),'Anúncio '+locale);
      await go('graficos');
      assert(get('#d-saldo-total').textContent===example && get('#t-donut').textContent.includes(example),'Gráfico ou tabela '+locale);
      await go('calculadora');
      assert(amount.value===input && !get('#d-res').hidden && get('#r-prest').textContent===payment,'Cálculo '+locale);
    }
    await go('numeros'); await selectSite(1);
    assert(get('#numeros input:checked').value==='pl-PL','Idioma escolhido durante a sessão');
    get('#numeros input[value="en-EU"]').click();
    await selectSite(0); await go('calculadora');
    assert(get('#r-prest').textContent==='212,47€','Prestação');
    enter(months,'48');
    assert(!get('#d-res').hidden && get('#d-res > .lfk-stale') && calculate.textContent==='Calcular novamente','Aviso de resultado anterior');
    enter(months,'60'); assert(!get('#d-res > .lfk-stale') && calculate.textContent==='Calcular','Aviso depois de repor os valores');
    enter(months,'-6'); calculate.click(); assert(get('#d-res > .lfk-stale') && !get('#d-res').hidden,'Aviso com dados inválidos');
    enter(months,'60'); calculate.click();
    await go('campos'); enter(rate,'12,5'); assert(rate.value==='12,5','Taxa decimal');
    await selectSite(2);
    enter(rate,rate.value+'0');
    assert(rate.value==='12.50','Taxa editada após mudar de tab');
    await selectSite(0);
    assert(rate.value==='12,50','Precisão da taxa ao regressar à LF');
    // Colar com o ponto a fazer de vírgula: um ou dois dígitos depois do ponto são cêntimos.
    for (const [pasted,expected] of [['1500.50','1.500,50'],['1,500.50','1.500,50'],['0.5','0,5'],['1.500','1.500'],['1.500,50','1.500,50'],['1500,50','1.500,50']]) {
      enter(rate,pasted); assert(rate.value===expected,'Colar '+pasted+' deu '+rate.value);
    }
    enter(rate,'12,50');
  });
  const active = () => get('.lfk-step.is-current');
  const answer = i => { const b=active().querySelectorAll('button')[i]; b.focus(); b.click(); };
  await test('2. Avanço único, regresso rápido e saída da ficha', async()=>{
    await go('questionario');
    answer(0); await go('faq'); await delay(350); await go('questionario');
    assert(active().dataset.name==='prazo' && active().querySelector('[aria-pressed=true]') &&
      get('.lfk-steps-top').textContent.includes('33%') && !get('#d-steps .is-next').hidden,
      'Resposta, progresso e navegação depois de sair');
    answer(0); answer(2);
    await until(()=>active().dataset.name==='fundo');
    answer(1); get('#d-steps .is-back').click();
    await delay(350);
    assert(active().dataset.name==='prazo','Avanço após Anterior');
    assert(active().querySelectorAll('[aria-pressed=true]').length===1,'Resposta perdida');
    answer(1); await go('faq'); await delay(350); await go('questionario');
    assert(active().dataset.name==='prazo','Avanço fora da ficha');
  });
  await test('3. Partilha indisponível, cópia recusada e destino válido', async()=>{
    await go('graficos');
    const unavailable=all('#graficos [data-lfk-action=share]');
    assert(unavailable.length===3 && unavailable.every(b=>b.getAttribute('aria-disabled')==='true'),'Partilha sem destino');
    unavailable.forEach(b=>b.click());
    assert(!get('#graficos .is-done'),'Falso sucesso');
    const share=document.querySelector('#sharing [data-lfk-action=share]');
    const descriptor=Object.getOwnPropertyDescriptor(navigator,'clipboard');
    let copied;
    try {
      Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw new Error('Recusado');}}});
      share.click(); await until(()=>share.textContent.includes('Não foi possível'));
      assert(!share.classList.contains('is-done'),'Recusa ignorada');
      navigator.clipboard.writeText=async url=>{copied=url;};
      share.click(); await until(()=>share.classList.contains('is-done'));
      assert(copied===location.origin+location.pathname+'?prazo=60','Destino incorreto');
    } finally {
      if (descriptor) Object.defineProperty(navigator,'clipboard',descriptor);
      else delete navigator.clipboard;
    }
  });
  await test('4. Foco na pergunta apresentada', async()=>{
    await go('questionario');
    answer(0); await until(()=>active().dataset.name==='fundo');
    assert(preview.activeElement===active().querySelector('.lfk-label'),'Avanço automático');
    for (const selector of ['.is-back','.is-next']) {
      const button=get('#d-steps '+selector); button.focus(); button.click();
      assert(preview.activeElement===active().querySelector('.lfk-label'),selector);
    }
  });
  await test('5. Cancelamento da pesquisa e escolha de um resultado', async()=>{
    await go('calculadora'); amount.focus(); key(amount,'k',true);
    assert(outer('#searchBox').open,'Atalho');
    outer('#searchBox').close();
    await until(()=>preview.activeElement===amount && doc.activeElement===outer('#preview'));
    key(amount,'k',true); enter(outer('#query'),'botões'); outer('#matches a').click();
    await until(()=>get('#botoes.active') && doc.activeElement===outer('h1'));
  });
  await test('6. Fecho de listas e menus ao sair', async()=>{
    for (const [id,selector] of [['dropdowns','.lfk-dd-toggle'],['graficos','.lfk-menu-toggle']]) {
      await go(id); const b=get('#'+id+' '+selector); b.click();
      assert(b.getAttribute('aria-expanded')==='true','Não abriu');
      await go('faq'); await go(id);
      assert(b.getAttribute('aria-expanded')==='false','Ficou aberto');
    }
  });
  await test('7. Dez explicações com foco, descrição e Escape', async()=>{
    let count=0;
    for (const id of ['tooltip','tabela','escolhas','campos','calculadora']) {
      await go(id);
      for(const b of all('#'+id+' .lfk-help')) {
        const box=b.parentElement.querySelector('.lfk-help-box');
        b.focus();
        assert(box.offsetWidth && box.id===b.getAttribute('aria-describedby') && box.getAttribute('role')==='tooltip',id+' ao abrir');
        key(b,'Escape');
        assert(!box.offsetWidth && preview.activeElement===b,id+' ao fechar');
        count++;
      }
    }
    assert(count===10,'Número de ajudas '+count);
  });
  await test('8. Separadores, painéis, menus e botões de seleção', async()=>{
    await go('graficos');
    for(const id of ['bar','line','donut']) {
      const root='#g-'+id+' ', tabs=all(root+'[role=tab]');
      assert(tabs.length===2 && tabs[0].getAttribute('aria-selected')==='true','Seleção inicial');
      for(const [k,i] of [['ArrowRight',1],['ArrowLeft',0],['End',1],['Home',0]]) {
        key(tabs[1-i],k);
        const panel=preview.getElementById(tabs[i].getAttribute('aria-controls'));
        assert(preview.activeElement===tabs[i] && tabs[i].tabIndex===0 && !panel.hidden && panel.getAttribute('aria-labelledby')===tabs[i].id,k);
      }
      const menu=get(root+'.lfk-menu-toggle'), items=all(root+'[role=menuitem]');
      menu.click(); key(items[0],'ArrowDown'); assert(preview.activeElement===items[1],'Seta no menu');
      key(items[1],'Escape'); assert(preview.activeElement===menu && menu.getAttribute('aria-expanded')==='false','Escape no menu');
    }
    for(const group of all('.lfk-segment,#d-toggle')) {
      const buttons=Array.from(group.querySelectorAll('button'));
      assert(buttons.every(b=>b.hasAttribute('aria-pressed')),'Estado inicial');
      for(const b of buttons) {
        b.click();
        assert(b.getAttribute('aria-pressed')==='true' && group.querySelectorAll('[aria-pressed=true]').length===1,'Seleção exclusiva');
      }
    }
  });
  await test('9. Foco único e mensagens de apoio e erro', async()=>{
    await go('campos');
    for (const input of all('#c1,#c2,#c7,#c8')) {
      input.focus();
      const style=preview.defaultView.getComputedStyle(input);
      await until(()=>style.boxShadow!=='none' && style.outlineStyle==='none');
      assert(preview.activeElement===input,'Foco no campo '+input.id);
    }
    for (const input of all('#c1,#c1b,#c2,#c7,#c8,#c5,#d-montante,#d-prazo')) {
      const field=input.closest('.lfk-field'), control=field.querySelector('.lfk-dd-toggle') || input;
      const note=field.querySelector('.lfk-hint,.lfk-error');
      assert(note.id && control.getAttribute('aria-describedby').split(' ').includes(note.id),input.id);
    }
  });
  await test('10. Nome do estado nos botões interativos', async()=>{
    await go('botoes');
    const toggle=get('#botoes .spec-action'); toggle.click();
    const buttons=all('#botoes .spec-live button:not(:disabled):not(.is-icon)');
    assert(buttons.length===12,'Variantes de texto');
    for(const button of buttons) {
      button.focus(); key(button,' ');
      assert(button.textContent.trim()===(button.matches(':focus-visible')?'Focus':button.matches(':hover')?'Hover':'Default'),'Nome divergente');
    }
    toggle.click();
  });
  await test('11. Barra com zonas e limites da taxa de esforço', async()=>{
    await go('zonas');
    const narrow=preview.defaultView.matchMedia('(max-width:767px)').matches;
    size('#d-zones-val',narrow?16:18,narrow?24:32,600);
    assert(style('#d-zones-val').letterSpacing==='-0.2px','Espaçamento da percentagem');
    size('#d-zones-text',14,20,400);
    size('#d-profile .lfk-line-note',12,18,400);
    assert(all('#d-profile .lfk-line').length===3 && all('#d-meter').length===1,'Linhas e pontuação independente');
    assert(style('#d-profile .lfk-line-label').color!==style('#d-profile .lfk-line-note').color,'Contraste entre rótulo e nota');
    const slider=get('#d-zones-range');
    const top=slider.getBoundingClientRect().top;
    for (const n of [0,35,36,45,46,60,100,46,45,36,35,0,60]) {
      enter(slider,String(n));
      const label=n<=35?'Saudável':n<=45?'Aceitável':'Incomportável';
      assert(get('#d-zones-word').textContent===label.toLowerCase(),'Classificação a '+n+'%');
      assert(slider.getAttribute('aria-valuetext')===n+'%, '+label,'Valor acessível a '+n+'%');
      assert(get('#d-zones-val').textContent===n+'%' && get('#d-zones .lfk-zones-tip').textContent===n+'%','Marcador a '+n+'%');
      assert(get('#d-zones-text').textContent.includes('novo crédito')===(n>45),'Nota a '+n+'%');
      assert(slider.getBoundingClientRect().top===top,'Posição do controlo a '+n+'%');
      assert(all('#d-profile .lfk-meter .is-on').length===3 && get('#d-profile [role="meter"]').getAttribute('aria-valuenow')==='3','Perfil fixo a '+n+'%');
    }
  });
  await test('12. Tipografia e contraste de texto nas composições da Literacia Financeira', async()=>{
    const narrow=preview.defaultView.matchMedia('(max-width:767px)').matches;
    const ctx=preview.createElement('canvas').getContext('2d',{willReadFrequently:true});
    ctx.canvas.width=ctx.canvas.height=1;
    function luminance(){
      const rgb=ctx.getImageData(0,0,1,1).data.slice(0,3);
      return rgb.reduce((sum,c,i)=>{
        const x=c/255;
        return sum+[.2126,.7152,.0722][i]*(x<=.04045?x/12.92:((x+.055)/1.055)**2.4);
      },0);
    }
    function contrast(selector){
      const el=get(selector);
      assert(el.getClientRects().length && style(selector).visibility==='visible','Texto oculto '+selector);
      const layers=[];
      for(let node=el;node;node=node.parentElement) layers.unshift(preview.defaultView.getComputedStyle(node).backgroundColor);
      for(const color of ['white',...layers]){ctx.fillStyle=color;ctx.fillRect(0,0,1,1);}
      const bg=luminance();
      ctx.fillStyle=style(selector).color;ctx.fillRect(0,0,1,1);
      const fg=luminance();
      const ratio=(Math.max(bg,fg)+.05)/(Math.min(bg,fg)+.05);
      assert(ratio>=4.5,'Contraste de '+selector+' ('+ratio.toFixed(2)+':1)');
    }
    await go('calculadora');
    size('.lfk-calc-title',narrow?18:20,narrow?26:30,500);
    size('#d-res .lfk-h-sm',narrow?18:20,narrow?26:30,500);
    size('#r-prest',16,24,600);
    for(const id of ['#r-custo','#r-mtic'])size(id,16,24,400);
    await go('faq');
    size('.lfk-faq .lfk-title',32,44,400);
    size('.lfk-faq-q',narrow?16:18,narrow?24:26,600);
    await go('graficos');
    size('#d-saldo-total',24,32,500);
    size('#d-capital-peso',11,16,500);
    assert(style('.lfk-legend-name').letterSpacing==='-0.2px','Espaçamento da legenda');
    await go('filtros');
    assert(style('#d-chips .lfk-chip').letterSpacing==='-0.2px','Espaçamento do filtro');
    await go('etiquetas');
    contrast('.lfk-alert.is-err');
    await go('questionario');
    size('.lfk-steps-top',14,20,400);
    size('#questionario .lfk-subtitle',14,20,500);
    const current=active();
    answer(0); await until(()=>active()!==current);
    get('#d-steps .is-back').click();
    await until(()=>active()===current);
    contrast('.lfk-step.is-current .lfk-option[aria-pressed=true]');
    contrast('#d-steps .is-next');
  });
  const total=results.children.length, errors=results.querySelectorAll('[data-error]').length;
  statusText.textContent=(total-errors)+' de '+total+' grupos passaram.';
}
kit.addEventListener('load',()=>run().catch(error=>{statusText.textContent=error.message;}),{once:true});
kit.src='../UI%20Kit.html#calculadora';
