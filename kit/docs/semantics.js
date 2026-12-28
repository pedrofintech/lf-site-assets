'use strict';
// Cada entrada indica a aplicação, o sufixo Webflow publicado e o sufixo do kit.
// Só há correspondência quando a função é a mesma, independentemente do HEX.
const semanticGroups = {
  Text:['Texto',{
    'text-primary':['Títulos e valores principais','text-primary','text'],
    'text-secondary':['Rótulos e texto corrente','text-secondary','text-2'],
    'text-tertiary':['Notas de apoio','text-tertiary','text-3'],
    'text-quarterary':['Texto complementar','text-color-quarterary','text-4'],
    'text-placeholder':['Exemplos em campos vazios','text-placeholder','placeholder'],
    'text-disabled':['Texto desativado','text-disabled','disabled-text'],
    'text-blue-primary':['Informação em azul','text-blue','blue'],
    'text-success-primary':['Confirmações','text-success-700','ok'],
    'text-warning-primary':['Mensagens de aviso','text-warning-700','warn','#93370D'],
    'text-error-primary':['Mensagens de erro',null,'err-600'],
    'text-primary-on-brand':['Texto sobre a cor de marca'],
    'text-white':['Texto branco','text-white'],
    'text-on-color-primay':['Texto principal sobre cor','text-on-color-primary','on-brand'],
    'text-on-color-secondary':['Texto secundário sobre cor','text-on-color-secondary'],
    'text-on-color-tertiary':['Notas sobre cor','text-on-color-tertiary','tooltip-text'],
    'text-on-color-quarterary':['Texto complementar sobre cor','text-on-color-quarterary'],
    'text-on-color-disabled':['Texto desativado sobre cor'],
    'text-error-primary-on-color':['Erros sobre cor']
  }],
  Link:['Ligações',{
    'link-default':['Ligação em repouso','text-link','link'],
    'link-hover':['Ao passar o rato']
  }],
  Background:['Fundos',{
    'bg-primary':['Fundo da página','bg-primary','surface'],
    'bg-secondary':['Superfície secundária','bg-secondary','bg-2'],
    'bg-tertiary':['Superfície terciária','bg-tertiary','bg-3'],
    'bg-quarterary':['Seleção em cinzento','bg-quarterary-200'],
    'bg-white':['Superfície branca','bg-white','bg'],
    'bg-brand':['Ação principal','bg-brand','brand'],
    'bg-accent-blue':['Destaque azul'],
    'bg-soft-blue':['Informação sobre azul claro','bg-soft-blue','blue-soft'],
    'bg-disabled':['Controlo desativado'],
    'bg-disabled-soft':['Campo desativado','bg-disabled-soft','disabled-bg'],
    'bg-overlay-dark':['Sobreposição escura','bg-overlay-darkbg'],
    'bg-primary-dark':['Fundo escuro principal','bg-primary-dark','tooltip'],
    'bg-secondary-dark':['Fundo escuro secundário'],
    'bg-tertiary-dark':['Fundo escuro terciário']
  }],
  Border:['Contornos',{
    'border-primary':['Campos e controlos','border-primary','border'],
    'border-secondary':['Divisórias','border-secondary','border-2'],
    'border-tertiary':['Divisórias subtis','border-tertiary','border-3'],
    'border-hover':['Ao passar o rato','border-hover','border-hover'],
    'border-focus':['Anel de foco','border-focus','focus'],
    'border-focus-dark':['Campo com foco','border-focus-dark','focus-border'],
    'border-disabled':['Controlo desativado','border-disabled','disabled-border'],
    'border-error':['Campo com erro','border-error','err-border'],
    'border-error-focus':['Erro com foco'],
    'border blue':['Destaque azul','border-blue'],
    'border-on-color-primary':['Contorno principal sobre cor','border-on-color-primary'],
    'border-on-color-secondary':['Contorno secundário sobre cor','border-on-color-secondary'],
    'border-on-color-tertiary':['Contorno subtil sobre cor','border-on-color-tertiary'],
    'border-focus-on-color':['Foco sobre cor','border-focus-on-color'],
    'border-error-on-color':['Erro sobre cor']
  }],
  Icon:['Ícones',{
    'icon-grey-base':['Ícone neutro','icon-grey-base','icon-hover'],
    'icon-grey-light':['Ícone discreto','icon-grey-light','icon'],
    'icon-grey-dark':['Ícone de destaque'],
    'icon-dark-secondary':['Ícone secundário','icon-dark-secondary'],
    'icon-brand':['Ícone de marca'],
    'icon-on-brand':['Ícone sobre a cor de marca'],
    'icon-blue':['Informação'],
    'icon-disabled':['Ícone desativado'],
    'icon-disabled-soft':['Ícone desativado suave','icon-disabled-soft'],
    'icon-on-color-primary':['Ícone principal sobre cor'],
    'icon-on-color-secondary':['Ícone secundário sobre cor'],
    'icon-on-color-tertiary':['Ícone subtil sobre cor'],
    'icon-error':['Erro'],
    'icon-error-on-color':['Erro sobre cor'],
    'icon-success':['Sucesso'],
    'icon-success-light-mode':['Sucesso em fundo claro'],
    'icon-warning':['Aviso']
  }]
};
const semanticRows = Object.entries(semanticGroups).flatMap(([group,[title,uses]])=>
  Object.entries(uses).map(([key,[use,web,kit,diff]])=>{
    const name=Object.keys(colors[group]).find(s=>s.split(' (')[0]===key);
    const [alias,hex]=colors[group][name];
    const css=[web&&'--colors--'+web,kit&&'--lfk-'+kit].filter(Boolean);
    return {group,title,use,name,alias,hex,css,diff,terms:[title,use,name,alias,hex,...css,diff].join(' ')};
  })
);
const semanticTerms=semanticRows.map(r=>r.terms).join(' ');
function semanticRow({group,use,name,alias,hex,css,diff}){
  const copyButton=value=>`<button data-copy="${value}" aria-label="Copiar ${value}" title="Copiar ${value}">${value}</button>`;
  const dark=/on-color|white/.test(name)&&group!=='Background';
  const base=name.includes('on-brand')?colors.Brand[500]:dark?colors.Grey[950]:'#fff';
  const sample={Icon:icon('search'),Text:'Aa',Link:'Aa',Border:'<i></i>',Background:''}[group];
  return `<tr><th scope="row"><div><span class="sem-sample sem-${group}" aria-hidden="true" style="--fg:${hex};--bg:${base}">${sample}</span>${use}</div></th>
    <td>${copyButton(name)}<small>${alias}</small></td>
    <td>${copyButton(hex)}</td><td>${css.map(copyButton).join('')||'<small>Sem correspondência</small>'}
    ${diff?`<strong>Webflow e kit · ${diff}</strong>`:''}</td></tr>`;
}
function semantics(){
  return `<p class="hint">Escolhe a cor pela sua função. Seleciona o nome, o HEX ou a variável CSS para copiar.</p>
    <div class="sem-tools"><label>${icon('search')}<input type="search" id="sem-query" aria-label="Filtrar cores semânticas" placeholder="Pesquisar por uso, variável ou HEX"></label>
    <select id="sem-group" aria-label="Grupo de cores"><option value="">Todos os grupos</option>${Object.entries(semanticGroups).map(([k,[title]])=>`<option value="${k}">${title}</option>`).join('')}</select>
    <span role="status" id="sem-count">${semanticRows.length} variáveis</span></div>
    ${Object.entries(semanticGroups).map(([key,[title]])=>`<section class="sem-section"><h2 class="subhead" id="sem-${key}">${title}</h2>
      <table aria-labelledby="sem-${key}"><thead><tr><th>Aplicação</th><th>Variável Figma</th><th>HEX</th><th>Webflow / UI Kit</th></tr></thead>
      <tbody>${semanticRows.filter(r=>r.group===key).map(semanticRow).join('')}</tbody></table></section>`).join('')}
    <p class="hint" id="sem-empty" hidden>Sem resultados. Experimenta outra pesquisa ou seleciona todos os grupos.</p>`;
}
document.addEventListener('input',event=>{
  if(!event.target.matches('#sem-query,#sem-group'))return;
  const group=$('#sem-group').value, words=normalize($('#sem-query').value).split(/\s+/);
  let count=0;
  document.querySelectorAll('.sem-section tbody tr').forEach((row,i)=>{
    const item=semanticRows[i];
    row.hidden=!!(group&&group!==item.group)||!words.every(w=>normalize(item.terms).includes(w));
    if(!row.hidden)count++;
  });
  document.querySelectorAll('.sem-section').forEach(section=>section.hidden=!section.querySelector('tbody tr:not([hidden])'));
  $('#sem-count').textContent=count+(count===1?' variável':' variáveis');
  $('#sem-empty').hidden=!!count;
});
