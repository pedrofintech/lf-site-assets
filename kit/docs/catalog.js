// Apresentação dos exemplos no UI Kit. Os controlos originais mantêm os eventos do demo.
(() => {
  const page=id=>document.getElementById(id);
  const el=(tag,classes='',text='')=>{
    const node=document.createElement(tag);
    node.className=classes;
    if(text)node.textContent=text;
    return node;
  };
  function wrap(classes,...nodes){
    const box=el('div',classes);
    box.append(...nodes);
    return box;
  }
  function panel(root,title,usage,css,measure,states,...nodes){
    const card=el('article','spec');
    const head=wrap('spec-head',el('h2','',title),el('code','',css));
    const content=wrap('spec-body',...nodes);
    card.append(head,el('p','spec-use',usage),content);
    if(measure||states){
      const meta=el('dl','spec-meta');
      for(const [label,value] of [['Tamanho',measure],['Estados',states]]){
        if(value)meta.append(wrap('',el('dt','',label),el('dd','',value)));
      }
      card.append(meta);
    }
    root.append(card);
    return content;
  }
  function reset(id){
    const node=page(id);
    node.replaceChildren();
    node.classList.add('catalog');
    return node;
  }
  function byHeading(id){
    return [...page(id).querySelectorAll('h3.demo-h')].map(h=>{
      const nodes=[];
      for(let n=h.nextElementSibling;n&&!n.matches('h3.demo-h');n=n.nextElementSibling)nodes.push(n);
      return nodes;
    });
  }

  const rows=[...page('botoes').querySelectorAll('.lfk-row')];
  const buttons=reset('botoes');
  const sizes=['SM','MD','LG'];
  const stateNames=['Default','Hover','Focus','Disabled'];
  function buttonPanel(title,use,css,originals,heights,options={}){
    const {dark,icons,labels=sizes,states=stateNames}=options;
    const grid=el('div','spec-grid');
    grid.style.setProperty('--states',states.length);
    const live=wrap('lfk-row spec-live',...originals);
    live.hidden=true;
    const body=panel(buttons,title,use,css,null,null,grid,live);
    body.classList.add('spec-buttons');
    if(dark)body.classList.add('spec-dark');
    const toggle=el('button','spec-action','Experimentar');
    toggle.type='button';
    toggle.setAttribute('aria-label','Experimentar · '+title);
    body.parentNode.querySelector('.spec-head').append(toggle);
    toggle.addEventListener('click',()=>{
      live.hidden=!live.hidden;
      grid.hidden=!live.hidden;
      toggle.textContent=live.hidden?'Experimentar':'Ver estados';
      toggle.setAttribute('aria-label',toggle.textContent+' · '+title);
    });
    if(icons){
      grid.append(el('span','spec-size','Tamanho'),...states.map(s=>el('span','spec-caption',s)));
    }
    heights.forEach((height,i)=>{
      const size=el('span','spec-size',labels[i]);
      size.append(el('small','',height+' px'));
      grid.append(size);
      for(const state of states){
        const copy=originals[i].cloneNode(true);
        copy.removeAttribute('href');
        copy.removeAttribute('aria-label');
        copy.tabIndex=-1;
        copy.dataset.state=state.toLowerCase();
        if(state==='Disabled')copy.classList.add('is-disabled');
        if(!icons)copy.firstChild.textContent=state+' ';
        const sample=wrap('spec-state',copy);
        copy.inert=true;
        sample.setAttribute('role','img');
        sample.setAttribute('aria-label',title+', '+labels[i]+', '+height+' px, '+state);
        grid.append(sample);
      }
    });
    for(const node of originals){
      const disabled=node.disabled||node.classList.contains('is-disabled');
      if(disabled&&node.matches('a')){
        node.removeAttribute('href');
        node.setAttribute('aria-disabled','true');
      }
      if(!icons&&node.matches('button')){
        const setName=()=>{
          node.firstChild.textContent=(disabled?'Disabled':node.matches(':focus-visible')?'Focus':node.matches(':hover')?'Hover':'Default')+' ';
        };
        setName();
        for(const event of ['pointerenter','pointerleave','focus','blur','keydown','keyup','pointerup'])node.addEventListener(event,setName);
      }
    }
    return body.parentNode;
  }
  const mainButtons=[
    ['Principal','Destaca a ação mais importante do formulário.','.lfk-btn'],
    ['Principal em cinzento','Usa para uma ação de destaque em superfícies claras.','.lfk-btn.is-dark'],
    ['Secundário','Apresenta uma alternativa à ação principal.','.lfk-btn.is-secondary'],
    ['Sobre fundo escuro','Mantém a ação visível sobre uma superfície escura.','.lfk-btn.is-on-dark']
  ];
  mainButtons.forEach(([title,use,css],i)=>{
    const card=buttonPanel(title,use,css,[...rows[i].children],[36,40,46],{dark:i===3});
    const spacing=el('p','spec-note lf-only');
    const describeSpacing=()=>{
      const live=!card.querySelector('.spec-live').hidden;
      spacing.textContent=live
        ? 'CSS do kit · Espaço lateral por tamanho (SM 14 px, MD 18 px, LG 22 px).'
        : 'Figma · Espaço lateral por tamanho (SM 12 px, MD 16 px, LG 20 px). Em «Experimentar», o CSS do kit acrescenta 2 px de cada lado.';
    };
    describeSpacing();
    card.querySelector('.spec-action').addEventListener('click',describeSpacing);
    card.append(spacing);
    if(i===0){
      card.append(el('p','spec-note lf-only','Exceção de marca · Sobre o laranja, o branco do Figma tem contraste de 3,12:1. Em «Experimentar», o kit usa Grey 50 (2,98:1).'));
    }
  });
  const icons=[...rows[4].children],links=[...rows[5].children];
  buttonPanel('Ícone de marca','Para uma ação reconhecível sem texto visível. Inclui um nome acessível.','.lfk-btn.is-icon',[...icons.slice(0,3),icons[7]],[24,28,32],{icons:true});
  buttonPanel('Ícone em cinzento','Para ações de navegação sobre fundo claro.','.lfk-btn.is-icon.is-dark',icons.slice(3,6),[24,28,32],{icons:true});
  buttonPanel('Ícone com contorno','Agrupa ações adicionais num menu.','.lfk-btn.is-icon.is-secondary',[icons[6]],[36],{icons:true});
  buttonPanel('Ligação principal','Conduz a uma página de detalhe.','.lfk-link-btn',[links[0],links[1],links[3]],[28,32],{labels:['Base','is-lg']});
  buttonPanel('Ligação secundária','Apresenta uma ligação com seta em cinzento.','.lfk-link-btn.is-secondary',[links[2]],[28],{labels:['Base']});
  buttonPanel('Rede social','O ícone de 20 px identifica a rede de destino.','.lfk-social.is-linkedin',[links[4]],[28],{icons:true,labels:['Base'],states:['Default','Hover']});
  buttons.append(el('p','spec-note','SM usa .is-sm, MD é o tamanho base e LG usa .is-lg. As medidas indicam a altura de cada controlo.'));


  const cards=byHeading('cartoes');
  const cardRoot=reset('cartoes');
  const cardTypes=[
    ['Artigo do blog','Apresenta um artigo em formato completo ou curto, em fundo claro ou escuro.','.lfk-post','Até 302 px de largura','Default, hover e foco'],
    ['Entidade','Combina a marca, o nome e a descrição de uma entidade.','.lfk-entity','Contorno de 4 px · Interior de 20 px','Default, hover e foco'],
    ['Ícone com texto ou lista','Resume uma vantagem ou agrupa várias características.','.lfk-feature','Contorno de 4 px · Interior de 28 px','Texto ou lista'],
    ['Calculadora','Apresenta uma ferramenta e dá acesso à simulação.','.lfk-calc-card','Contorno de 8 px','Default, hover e foco'],
    ['Preço','Compara planos e destaca uma das opções.','.lfk-price','Até 480 px de largura','Normal e destacado'],
    ['Valor com variação','Associa uma métrica ao respetivo período.','.lfk-datacard','Valor em 24/32 px','Com variação'],
    ['Recurso vertical','Destaca uma coleção através da imagem de capa.','.lfk-resource','Até 296 × 464 px','Default, hover e foco'],
    ['Recurso horizontal','Combina uma imagem com a descrição e uma ligação.','.lfk-resource-row','32 px entre imagem e texto','Ligação com hover e foco'],
    ['Equipa','Identifica uma pessoa e a sua função.','.lfk-team','Até 405 px de largura','Perfil'],
    ['Cookies','Apresenta as duas decisões disponíveis com a mesma altura.','.lfk-cookies','Até 392 px de largura','Aceitar ou rejeitar']
  ];
  cards.splice(7,0,[cards[6].pop()]);
  cardTypes.forEach((info,i)=>panel(cardRoot,...info,...cards[i]));

  const fields=[...page('campos').querySelectorAll('.lfk-grid > .lfk-field')];
  const darkField=page('campos').querySelector('.demo-dark'),chips=page('d-chips');
  const inputs=reset('campos'),dropdowns=reset('dropdowns'),filters=reset('filtros');
  const pair=(...nodes)=>wrap('lfk-grid is-2 spec-pair',...nodes);
  panel(inputs,'Campo de texto','Compara os dois tamanhos e testa o foco ao escrever.','.lfk-input','MD 44 px · SM 40 px','Vazio, preenchido e com foco',pair(fields[0],fields[1]));
  panel(inputs,'Validação e bloqueio','O erro inclui uma mensagem junto ao campo. Um campo desativado não permite edição.','.lfk-field.is-error','44 px','Erro e desativado',pair(fields[2],fields[3]));
  panel(inputs,'Campo com unidade','A unidade fica visível enquanto se altera a taxa.','.lfk-input-wrap','44 px','Preenchido e com foco',fields[4]);
  panel(dropdowns,'Lista de opções','Usa as setas para percorrer a lista e Enter para confirmar a escolha.','select.lfk-input · .lfk-dd','MD 44 px · SM 36 px','Fechada, aberta, com foco e opção desativada',pair(fields[5],fields[6]));
  panel(inputs,'Área de texto','Permite escrever várias linhas e ajustar a altura.','textarea.lfk-input','128 px iniciais','Vazia, preenchida e com foco',fields[7]);
  panel(inputs,'Campo sobre fundo escuro','Usa a variante de alto contraste para formulários escuros.','.lfk-field.is-on-dark','44 px','Vazio, preenchido e com foco',darkField);
  panel(filters,'Filtros rápidos','Ativa ou desativa cada filtro de forma independente.','.lfk-chip','32 px','Inativo, hover e ativo',chips);
  const [[checks],[radios],[list],[switches]]=byHeading('escolhas');
  const segments=wrap('lfk-row',...switches.querySelectorAll('.lfk-segment'));
  const choices=reset('escolhas');
  panel(choices,'Caixas de seleção (Checkbox)','Permitem escolher várias opções. A marca horizontal indica uma seleção parcial.','.lfk-check.is-sm · .lfk-check','SM 16 px · MD 20 px','Por selecionar, selecionada, parcial e desativada',checks);
  panel(choices,'Botões de opção (Radio button)','Cada grupo permite uma única escolha.','.lfk-radio.is-sm · .lfk-radio','SM 16 px · MD 20 px','Livre, selecionado e desativado',radios);
  panel(filters,'Lista de filtros','Combina critérios e limpa a seleção num só passo.','.lfk-check-list','Caixa de 16 px','Com e sem seleção',list);
  panel(choices,'Interruptor (Switch)','Ativa ou desativa uma opção de imediato.','.lfk-switch','36 × 20 px','Desligado, ligado e desativado',switches);
  panel(choices,'Controlo segmentado (Segmented control)','Alterna entre duas opções mutuamente exclusivas.','.lfk-segment','MD 36 px · SM 34 px','Inativo, ativo e com foco',segments);
  list.querySelector('.lfk-clear').addEventListener('click',()=>list.querySelectorAll('input').forEach(n=>n.checked=false));

  const [normal,input,...category]=page('tabs').querySelectorAll('.lfk-toggle');
  const tabs=reset('tabs');
  panel(tabs,'Separador simples','Usa .is-active no separador selecionado.','.lfk-tab','36 px','Inativo, hover, foco e ativo',normal);
  panel(tabs,'Separador com ícone','Associa um ícone à opção de formulário.','.lfk-tab.is-input','44 px','Inativo, hover, foco e ativo',input);
  panel(tabs,'Categoria','Relaciona cada intervalo com a respetiva classificação.','.lfk-tab.is-cat','56 px em duas linhas','Neutro, saudável, aceitável e preocupante',...category);
  const [lightTable,darkTable]=page('tabela').querySelectorAll('.lfk-table-wrap');
  const tables=reset('tabela');
  panel(tables,'Calculadoras','Aplica .is-on à linha selecionada para manter o destaque ao passar o rato.','.lfk-table','12 px de espaço interior por célula','Normal, hover e selecionada',lightTable);
  panel(tables,'Artigos','O cabeçalho escuro distingue os títulos dos dados.','.lfk-table.is-dark','12 px de espaço interior por célula','Normal e hover',darkTable);
  const help=page('tooltip').querySelector('.lfk-row');
  const tips=reset('tooltip');
  ['Acima','Com título','Abaixo','Direita','Esquerda'].forEach((label,i)=>{
    const holder=help.children[i],trigger=holder.querySelector('.lfk-help');
    trigger.setAttribute('aria-label','Ajuda · '+label);
    holder.append(el('span','spec-tip',label));
  });
  panel(tips,'Ajuda contextual','Por defeito, a ajuda aparece acima do ícone. Acrescenta .is-bottom, .is-left ou .is-right a .lfk-help-wrap para a mostrar abaixo, à esquerda ou à direita.','.lfk-help-wrap','Ícone de 16 px · Caixa com título de 320 px','Fechada, hover e foco',help);
  const [tags,toasts,[alerts]]=byHeading('etiquetas');
  const [empty,divider,foot]=[...alerts.children].slice(-3);
  const messages=reset('etiquetas');
  panel(messages,'Etiquetas','Identificam um atributo, uma categoria ou uma novidade.','.lfk-tag','32 px · SM 20 px','Fundo claro e escuro',...tags);
  panel(messages,'Notificações','Comunicam o resultado de uma ação com um título e uma mensagem.','.lfk-toast','Até 624 px de largura','Sucesso, aviso e erro',...toasts);
  panel(messages,'Avisos','Mostram informação relevante junto do conteúdo a que se refere.','.lfk-alert','12 px de espaço interior','Informação, sucesso, aviso e erro',alerts);
  panel(messages,'Estado vazio','Indica como obter os primeiros resultados.','.lfk-empty','Altura mínima de 280 px','Sem resultados',empty);
  panel(messages,'Separador de alternativas','Distingue duas formas de concluir a mesma ação.','.lfk-or','Texto em 14/20 px',null,divider);
  panel(messages,'Nota de rodapé','Identifica a origem dos dados e a metodologia.','.lfk-foot','Texto em 12/18 px','Ligação',foot);

  const charts=[page('g-bar'),page('g-line'),page('g-donut')];
  const chartRoot=reset('graficos');
  const chartInfo=[
    ['Gráfico de barras','Compara o peso de cada parcela ao longo do tempo.','.lfk-chart','288 px de altura'],
    ['Gráfico de linha','Segue a evolução do saldo por período.','.lfk-chart','288 px de altura'],
    ['Gráfico circular','Mostra a contribuição de cada parcela para o total.','.lfk-donut','Até 312 px de diâmetro']
  ];
  charts.forEach((chart,i)=>{
    chart.querySelector('h3').textContent=['Capital investido e juros','Evolução do saldo','Composição do saldo'][i];
    panel(chartRoot,...chartInfo[i],'Gráfico e tabela',chart).classList.add('spec-chart');
  });
  const [zones,profile]=page('zonas').querySelectorAll('.lfk-card');
  const zoneRoot=reset('zonas');
  const examples=wrap('demo-zone-cards');
  zoneRoot.append(examples);
  panel(examples,'Classificação por intervalo','O marcador indica em que intervalo se encontra o valor atual.','.lfk-zones','Barra de 8 px · Marcador de 22 px','Saudável, aceitável e incomportável',zones).classList.add('spec-zones');
  panel(examples,'Medidor por segmentos','Exemplo fixo de um perfil com pontuação de 3 em 5.','.lfk-meter · .lfk-line','Rótulo e valor 14/20 px · Nota 12/18 px','Com nota, sem nota e com perda de valor',profile).classList.add('spec-zones');


  // Conteúdo de demonstração em português, sem tocar nos formatos dos valores.
  function labels(root,selector,values){
    root.querySelectorAll(selector).forEach((node,i)=>{
      if(values[i])node.firstChild.textContent=values[i];
    });
  }
  for(const id of ['c1','c1b','c5','c7','c8']){
    const field=page(id).closest('.lfk-field');
    field.querySelector('.lfk-hint').textContent=({
      c5:'Escolhe um membro da equipa.',c7:'Podes escrever várias linhas.'
    })[id]||'Usa o teu email habitual.';
  }
  labels(inputs,'.lfk-error',['Introduz um endereço de email válido.']);
  page('c2').setAttribute('aria-invalid','true');
  labels(inputs,'.lfk-label',['Email ','Email (pequeno)','Email','Desativado','Taxa','Descrição','Email']);
  labels(dropdowns,'.lfk-label',['Membro da equipa','Membro da equipa (pequeno)']);
  page('c7').placeholder='Escreve uma descrição';
  labels(inputs,'.lfk-help-box',['Email de contacto']);
  labels(list,'.lfk-check-list-title',['Tipo de conta']);
  labels(list,'.lfk-check > span',['À ordem','Poupança','Conjunta']);
  labels(switches,'.lfk-switch > span',['Notificações ','Resumo mensal','Alertas']);
  labels(switches,'.lfk-help-box',['Receber atualizações por email']);
  labels(segments,'button',['Individual','Conjunta']);
  labels(normal,'button',['Resumo','Evolução','Detalhes','Histórico']);
  labels(input,'button',['Taxa fixa ','Taxa variável ']);
  for(const [group,active] of [[chips,'is-on'],[normal,'is-active'],[input,'is-active']]){
    const reflect=()=>group.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.classList.contains(active))));
    group.addEventListener('click',reflect);
    reflect();
  }
  darkTable.querySelectorAll('td').forEach(cell=>{if(cell.textContent==='Table cell')cell.textContent='Exemplo'});
  help.querySelectorAll('.lfk-help-box').forEach(box=>{
    if(box.firstElementChild)box.replaceChildren(el('b','lfk-help-title','Taxa de esforço'),'Indica a percentagem do rendimento mensal destinada ao pagamento de prestações.');
    else box.textContent='Mais informação';
  });
  messages.querySelectorAll('.lfk-tag img').forEach(n=>n.nextSibling.textContent='Guia');
  labels(messages,'.lfk-toast-title',['Dados guardados','Alterações por guardar','Erro ao guardar']);
  labels(messages,'.lfk-toast-text',['Já podes consultar a simulação.','Guarda os dados antes de sair.','Verifica a ligação e tenta novamente.']);
})();
