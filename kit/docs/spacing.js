'use strict';
// Coleção 3. Spacing do ficheiro LF. Preservar os nomes originais para cópia, incluindo a grafia de 14xl.
const lfSpacingScale=[
  ["spacing-none (0px)",0],
  ["spacing-xxs (2px)",2],
  ["spacing-xs (4px)",4],
  ["spacing-sm (6px)",6],
  ["spacing-md (8px)",8],
  ["spacing-lg (10px)",10],
  ["spacing-xl (12px)",12],
  ["spacing-2xl (16px)",16],
  ["spacing-3xl (20px)",20],
  ["spacing-4xl (24px)",24],
  ["spacing-5xl (32px)",32],
  ["spacing-6xl (40px)",40],
  ["spacing-7xl (48px)",48],
  ["spacing-8xl (64px)",64],
  ["spacing-9xl (80px)",80],
  ["spacing-10xl (96px)",96],
  ["spacing-11xl (128px)",128],
  ["spacing-12xl (160px)",160],
  ["spacing-13xl (192px)",192],
  ["spacing-14xl 224px)",224]
];
// Seleção de medidas presentes nas classes comuns, sem criar variáveis de marca.
const sharedSpacing=[0,2,4,6,7,8,10,12,16,20,24,28,32,40,48,56,64,80].map(px=>['',px]);
function spacingTerms(isLF){
  return (isLF?lfSpacingScale:sharedSpacing).map(([name,px])=>`${name} ${px} px ${px}px ${px/16}rem`).join(' ');
}
function spacingScale(isLF){
  const values=isLF?lfSpacingScale:sharedSpacing;
  const title=isLF?'Escala do Figma':'Medidas do kit';
  return `<section class="spacing">
    <h2 class="subhead">${title}</h2>
    <p>${isLF?'Seleciona uma variável para copiar o nome completo. ':''}Os valores em rem têm como base 16 px.</p>
    <div class="type-grid space-scale"><table aria-label="${title}">
      <thead><tr>${isLF?'<th scope="col">Variável</th>':''}<th scope="col">Píxeis</th><th scope="col">Rem</th><th scope="col">Medida real</th></tr></thead>
      <tbody>${values.map(([name,px])=>`<tr>
        ${name?`<th scope="row"><button data-copy="${name}" aria-label="Copiar nome de ${name.split(' ')[0]}"><code>${name.split(' ')[0]}</code>${icon('copy')}</button></th>`:''}
        ${isLF?`<td>${px} px</td>`:`<th scope="row">${px} px</th>`}<td>${px/16}rem</td>
        <td><span class="space-track" aria-hidden="true"><span style="width:${px}px"></span></span></td>
      </tr>`).join('')}</tbody>
    </table></div></section>`;
}
