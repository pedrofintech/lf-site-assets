'use strict';
// A documentação e as instruções de IA partilham a referência Figma.
const lfTextStyles = demo.figmaText.estilos.map(s=>({
  ...s,weight:{Regular:400,Medium:500,'Semi Bold':600}[s.style]
}));

const typePages = [
  {id:'tipografia',title:'Títulos',aliases:'headings display tiempos headline',styles:lfTextStyles.filter(s=>s.name.startsWith('Headings/'))},
  {id:'tipografia/body',title:'Body',aliases:'inter texto corrido parágrafo regular medium semi bold',styles:lfTextStyles.filter(s=>s.name.startsWith('Body/')&&!s.caps)},
  {id:'tipografia/caps',title:'Text Caps',aliases:'inter maiúsculas uppercase',styles:lfTextStyles.filter(s=>s.caps)}
];
const applicationPage={
  id:'tipografia/aplicacao',title:'Aplicação',styles:[],
  aliases:['classes regras IA Webflow HTML CSS lfk-line-note',...demo.typography.rows.map(r=>r.role+' '+r.cls)].join(' ')
};
typePages.push(applicationPage);
const typeSearch=typePages.map(({id,title,aliases,styles})=>({
  id,title,group:'Tipografia',aliases:[aliases,...styles.map(s=>s.name)].join(' ')
}));

function typographyTable(styles,label,example){
  const px=n=>String(n).replace('.',',')+' px';
  const groups=new Map();
  for(const s of [...styles].sort((a,b)=>b.size-a.size||a.line-b.line||a.weight-b.weight)){
    const key=s.size+'/'+s.line;
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(s);
  }
  const headings=['Estilo e amostra','Tamanho','Altura de linha','Peso','Espaçamento entre letras'];
  return `<div class="type-grid"><table aria-label="${label}">
    <thead><tr>${headings.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead>
    ${Array.from(groups.values(),rows=>`<tbody>${rows.map(s=>{
      const font=s.family==='Inter'?'sans':'serif';
      const style=`font:${s.weight} ${s.size}px/${s.line}px var(--${font});letter-spacing:${s.spacing}px;text-transform:${s.caps?'uppercase':'none'}`;
      const name=s.name==='Headings/Display lg'?`${s.name} (${s.size}/${s.line})`:s.name;
      return `<tr><th scope="row">
        <button data-copy="${s.name}" aria-label="Copiar nome do estilo ${name}">${name} ${icon('copy')}</button>
        <span class="type-sample" style="${style}">${example}</span></th>
        <td>${px(s.size)}</td><td>${px(s.line)}${s.paragraph?`<small>Parágrafo +${px(s.paragraph)}</small>`:''}</td>
        <td>${s.style} <span>${s.weight}</span></td><td>${px(s.spacing)}</td></tr>`;
    }).join('')}</tbody>`).join('')}
  </table></div>`;
}

function lfTypography(path,rows){
  const page=typePages.find(p=>p.id===path)||typePages[0];
  const nav=`<nav class="tabs" aria-label="Áreas de tipografia">${typePages.map(p=>
    `<a href="#${p.id}" ${p===page?'aria-current="page"':''}>${p.title}</a>`).join('')}</nav>`;
  if(page===applicationPage)return nav+typographyUsage(rows);
  const heading=page===typePages[0], body=page===typePages[1];
  const family=heading?'Tiempos Headline':'Inter';
  const note=heading?'Os títulos principais usam apenas Regular (400). Distingue os dois Display lg pelas medidas 36/48 e 32/44 px.':
    body?'Usa Regular (400), Medium (500) e Semi Bold (600). Em Text lg block e Text md, deixa 20 px entre parágrafos.':
    'Os cinco estilos usam maiúsculas. Em Text CAPS Medium, o espaçamento entre letras é de 1 px.';
  return `${nav}<section><h2 class="subhead">${family}</h2><p>${note}</p>
    ${typographyTable(page.styles,page.title,heading?'Poupança':'Poupança mensal')}</section>`;
}

function typographyUsage(rows){
  const samples=new Map(rows.map(([, , ,text,cls])=>[cls,text]));
  samples.set('lfk-eyebrow','Poupança mensal');
  return `<section class="type-usage">
    <div class="type-bar"><h2>Classes para o Webflow</h2>${guideAction('guide','Copiar regras para IA')}</div>
    <p>Dentro de <code>.lfk</code>, escolhe a classe pela função do texto. A classe controla a aparência. A hierarquia da página determina o nível do título.</p>
    ${textStyleGuidance()}
    <textarea id="guideCopyFallback" aria-label="Texto para copiar" rows="6" readonly hidden></textarea>
    <div class="type-grid"><table aria-label="Aplicação da tipografia">
      <thead><tr><th scope="col">Função e exemplo</th><th scope="col">Classe do kit</th><th scope="col">Referência no Figma</th></tr></thead>
      <tbody>${demo.typography.rows.map(({role,cls,reference,note})=>`<tr>
        <th scope="row">${guideEscape(role)}<small>${guideEscape(samples.get(cls)||'')}</small></th>
        <td><button data-copy="${guideEscape(cls)}" aria-label="Copiar classe ${guideEscape(cls)}"><code>${guideEscape(cls)}</code>${icon('copy')}</button></td>
        <td>${guideEscape(reference)}${note?`<small>${guideEscape(note)}</small>`:''}</td>
      </tr>`).join('')}</tbody>
    </table></div>
    <p>Para uma nota sob o resultado, usa <code>lfk-line-note</code>. Reserva <code>lfk-small</code> para notas de apoio gerais.</p>
    <div class="type-bar"><h2>Exemplo de página</h2>${guideAction('snippet','Copiar HTML')}</div>
    <p>Se o Webflow já incluir o título principal, mantém esse h1 e omite o do exemplo.</p>
    <pre><code>${guideEscape(demo.typography.snippet)}</code></pre>
  </section>`;
}
