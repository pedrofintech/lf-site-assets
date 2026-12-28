<!-- lf-webflow:inicio -->
## Instruções do UI Kit para Webflow

Ao implementar ou rever uma página Webflow dos cinco sites do kit, aplica o guia completo em `kit/CLAUDE.md`. Os caminhos do guia são relativos à pasta desse ficheiro. Se o contexto estiver incompleto, abre o original e lê até ao fim da secção 5. Verifica a versão publicada antes de usar funções locais.

<!-- Gerado a partir de kit/CLAUDE.md. Edita o original. -->

# UI Kit para implementação no Webflow

Aplica este guia ao criar, alterar ou rever páginas, componentes, embeds e ferramentas no Webflow para Literacia Financeira, EU Personal Finance, BrokerMatch, Rahatarkus e Educação Financeira. Lê o guia até ao fim antes de gerar código. Para outros projetos, estas regras não se aplicam.

## Antes de implementar

- Identifica o site, a língua, o tipo de página e a versão do kit que a página carrega. Usa as regras comuns e apenas as variantes da marca em causa. Os títulos, a tipografia e as cores específicos da Literacia Financeira só se aplicam a essa marca.
- Consulta os ficheiros da mesma pasta deste guia. Usa `README.md` para localizar componentes, `demo.html` para exemplos de estrutura, `lf-kit.css` para estilos e `lf-kit.js` para comportamento. A documentação visual está em `UI Kit.html`. As classes de apresentação de `docs/` e o iframe do catálogo pertencem à documentação.
- Reutiliza a estrutura Webflow que já existe. Distingue as classes nativas da página dos elementos do kit. Limita as alterações à secção pedida. Preserva as fórmulas, os dados, o formato dos números e as decisões de marca. Exemplos de crédito e investimento do kit contêm dados ilustrativos.
- Se a ligação ao repositório não permitir abrir os ficheiros necessários, indica o que falta verificar. Não inventes classes, funções, endereços de parceiros ou versões publicadas.

### Corrigir uma página existente

Em manutenção, corrige pontualmente. Aplica «Preservar os estilos de texto» mesmo em páginas sem classes do kit. A tipografia aprovada no Figma prevalece sobre o CSS existente. Estas regras prevalecem sobre exemplos de raiz. Só migres ou redesenhes a pedido.

1. **Identifica o que precisa de mudar.** Antes de editar, segue o percurso original desde a entrada até ao resultado. Regista as dependências e o comportamento que já funciona. Associa cada alteração a um problema observável ou a uma regra funcional do kit. Aplica o menor ajuste possível no elemento ou na função responsável. Evita reescrever o ficheiro, reformatar blocos intactos ou substituir a página pelo exemplo do kit.
2. **Preserva a estrutura Webflow.** Mantém os embeds, a ordem e posição dos blocos, grelhas, cartões, títulos, textos válidos, dimensões, classes, identificadores, atributos e eventos usados pelos scripts. Conserva controlos, anúncios, gráficos, imagens, legendas, tabelas, exportações e partilha. Se uma correção de acessibilidade exigir alterar a marcação, limita a mudança ao elemento afetado e verifica as dependências. Se o gráfico e a tabela já coexistirem, mantém essa disposição e facilita o acesso de um ao outro sem impor separadores.
3. **Mantém a origem dos dados.** Conserva os pedidos à fonte dinâmica, os parâmetros, a atualização, a série de reserva em caso de falha e a identificação dos valores provisórios. Dados simulados ou ficheiros de teste servem apenas para responder aos pedidos originais durante os testes. Não os leias diretamente no código da página. Preserva as escolhas manuais quando a resposta chegar tarde. Se a atualização alterar os dados de um resultado visível, invalida esse resultado antes de o apresentar como atual.
4. **Preserva os comportamentos úteis.** Mantém as instruções específicas para rato, toque e teclado, com a deteção original do método de interação. Evita juntar mensagens alternativas numa só. Preserva formatos, casas decimais, unidades, fórmulas, parâmetros de ligações, estados iniciais e ações que funcionam. Ao corrigir um estado, verifica os restantes no mesmo componente.
5. **Aplica o sistema no ponto necessário.** Usa as variáveis semânticas e os componentes compatíveis no âmbito mínimo. As regras de validação, contraste, foco, resultados e acesso aos dados continuam obrigatórias. Em código existente, conserva uma implementação equivalente quando a substituição obrigaria a mudar o desenho ou quebraria uma integração. Evita estilos globais e dois scripts a tratar o mesmo evento. Se faltar uma dependência, indica o que precisa de validação em vez de remover a funcionalidade.
6. **Compara antes e depois.** Repete os mesmos dados e percursos em computador e telemóvel. Verifica a aparência, os valores, o teclado, o rato, o toque e os ficheiros exportados. Testa uma resposta atualizada, uma resposta tardia após uma escolha manual e a falha da fonte, simulando a rede fora do código da página. Revê as diferenças no código e remove mudanças sem justificação. Distingue na entrega o que corrigiste, o que preservaste e o que ficou por testar.

## 1. Carregar o kit

Confirma se o CSS e o JavaScript já são carregados pelo site. Evita duplicá-los. Quando for necessário carregá-los num embed ou no código personalizado, substitui `COMMIT` pelo identificador de uma versão publicada e verificada do repositório. Usa o mesmo identificador nos dois ficheiros. O exemplo abaixo pressupõe a pasta `kit/` em `pedrofintech/lf-site-assets` e só é utilizável depois da substituição.

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/pedrofintech/lf-site-assets@COMMIT/kit/lf-kit.css">
<script src="https://cdn.jsdelivr.net/gh/pedrofintech/lf-site-assets@COMMIT/kit/lf-kit.js"></script>
```

Usa um commit fixo e evita `@main`. O commit anterior indicado no README não é garantia de compatibilidade. Antes de usar uma API como `LFK.positiveInteger`, confirma que existe na versão que o Webflow vai carregar. Se faltar, identifica a atualização necessária e entrega o exemplo para a versão compatível. Não publiques nem troques a versão do site sem autorização.

## 2. Regras

As convenções de construção, classes, seletores, formatação e bibliotecas desta secção aplicam-se a componentes novos ou a uma migração pedida. Para manutenção, segue primeiro «Corrigir uma página existente». Usa os critérios funcionais abaixo para verificar também as implementações anteriores.

1. Envolve apenas o conteúdo do kit com a classe `lfk`, por exemplo `<div class="lfk">`. Mantém a navegação e o resto da página fora desse âmbito.
2. Usa só classes `lfk-*`. Não escrevas CSS para cores, letras, tamanhos, bordas, cantos ou espaços.
3. Se faltar mesmo uma peça: o mínimo num `<style>` com prefixo próprio, só com as variáveis do kit (`var(--lfk-brand)`, `var(--lfk-text)`, `var(--lfk-text-2)`, `var(--lfk-border-2)`, `var(--lfk-bg-2)`, `var(--lfk-r)`, `var(--lfk-fs-s)`...). Nunca cores em hexadecimal nem tamanhos de letra em px.
4. As cores vêm de cada site (o botão principal é laranja na Literacia, escuro na EUPF e BrokerMatch, azul no Rahatarkus, verde na Educação Financeira). Não as fixes.
5. Listas: `<select class="lfk-input">` normal. O `lf-kit.js` troca-o pelo dropdown das calculadoras e mantém o `<select>` com o valor e o evento `change`.
6. Gráficos: só com o `lf-kit.js` (`LFK.bar`, `LFK.line`, `LFK.donut`), dentro de um `lfk-card` com separadores Gráfico / Tabela e o menu `lfk-menu`. Não configures o Chart.js à mão.
7. Números e moeda no formato do país de cada site (tabela abaixo). Apresenta os valores com `LFK.fmt(valor)`. Para campos que aceitam decimais usa `LFK.num(texto)` após validar a entrada. Para inteiros positivos usa `data-lfk-integer` e `LFK.positiveInteger(campo)`. Trata `null` como erro. O kit escolhe o formato do site e da língua. Nunca `toFixed`, `toLocaleString` ou separadores escritos à mão. Os textos também vão na língua da página (inglês, holandês, polaco, árabe, estónio, português do Brasil). Valores nos campos com `value=""` no mesmo formato (`10.000` na Literacia, `10,000` na EUPF em inglês), não `placeholder=""`. Os campos de número levam `class="lfk-input lfk-num"`: o kit põe os milhares enquanto se escreve (`inputmode="decimal"` ou `data-decimals` para aceitar decimais, `data-max` para o máximo). Não escrevas código próprio para formatar campos.
8. Botões são `<button type="button">`; cada campo tem `<label for="...">`.
9. Links de parceiros (bancos, corretoras) **sempre** pelos `/visita/...` do site, com `rel="sponsored noopener noreferrer"` e `target="_blank"`. Nunca o link direto do parceiro: o tracking de afiliados depende disso.
10. GSAP e ScrollTrigger já existem nos sites (não os importes). Se alguma animação mudar a altura da página, chama `ScrollTrigger.refresh()` no fim.
11. Testa a 375 px de largura, num ecrã com 650 px de altura e em desktop.
12. Nos cálculos manuais usa `LFK.calc` (secção 3). Apresenta os resultados após a ação «Calcular». Ao editar dados, mantém-nos visíveis com o aviso «Resultado anterior». Mantém os filtros de atualização imediata independentes do cálculo manual.
13. Escolhe o controlo pela ação. Usa radio buttons para uma escolha exclusiva, checkboxes para opções independentes e switches para efeitos imediatos. Identifica o grupo e associa o texto clicável ao controlo. Na Literacia Financeira usa `lfk-radio is-sm` e `lfk-check is-sm` nos formulários com símbolos de 16 px e rótulos de 14/20 px.
14. Mantém o valor, a unidade, o período e os pressupostos essenciais juntos. Em filtros imediatos conserva as escolhas, permite removê-las e anuncia a contagem com a unidade ou a ausência de resultados. Confirma a ordem dos intervalos de datas e a cobertura dos dados antes de apresentar comparações.
15. Usa os mesmos dados no gráfico e na tabela semântica. Confirma os valores inicial e final e as atualizações de período nas duas vistas. Em ecrãs estreitos sinaliza as colunas fora da vista e permite deslocar apenas a tabela por teclado e toque.

### Tipografia na Literacia Financeira

Em literaciafinanceira.pt, o kit ativa a variante `lfk-literacia` automaticamente. Para a reproduzir em pré-visualização noutro domínio, usa `class="lfk lfk-literacia"` apenas no contentor da Literacia Financeira. Mantém `is-total` na linha principal dos resultados. Os valores secundários usam Inter Regular.

Usa o estilo Figma da função. Escolhe o nível HTML pela hierarquia. Reutiliza classes de `lf-kit.css` quando reproduzem esse estilo. Tiempos Headline Regular (400) nos títulos principais. Inter apenas Regular (400), Medium (500) e Semi Bold (600). Usa `lfk-line-note` sob o resultado e `lfk-small` para apoio genérico.

| Função | Classe do kit | Referência no Figma | Observações |
|---|---|---|---|
| Título de página | `lfk-title` | Headings/Display xl | Passa de 2,5 rem para 2 rem até 991 px. |
| Título de secção | `lfk-h` | Headings/Display sm | |
| Título de cartão | `lfk-h-sm` | Body/Text xl/medium | Usa Inter Medium mesmo num h2. |
| Introdução | `lfk-lead` | Body/Text lg/Regular | Passa de 1,125 rem para 1 rem até 767 px. |
| Texto corrido | `lfk-text` | Body/Text md/Regular | O espaço entre parágrafos depende do contentor. |
| Rótulo de opção | `lfk-radio is-sm` | Body/Text sm/Medium | Aplica as duas classes ao label do radio button. |
| Nota de apoio | `lfk-small` | Body/Text sm/Regular | |
| Legenda | `lfk-xs` | Body/Text xs/Regular | |
| Antetítulo | `lfk-eyebrow` | Body/Text xs/CAPS | Com raiz de 16 px, o kit usa 12/18 px e espaçamento de 0,12 px. O Figma usa 12/16 px e 0,2 px. |

Confirma as métricas no Webflow. Se uma classe partilhada divergir, limita a correção à instância.

Exemplo de página completa

O título principal é o único `h1`. Usa `h2` para as secções. Se o Webflow já incluir o `h1`, preserva esse título e omite o do exemplo. Mantém as classes e os espaçamentos existentes no Webflow.

```html
<div class="lfk">
  <h1 class="lfk-title">Simulador de poupança</h1>
  <p class="lfk-lead">Define o teu objetivo de poupança.</p>
  <h2 class="lfk-h">Quanto podes poupar?</h2>
  <p class="lfk-text">Indica quanto consegues poupar por mês.</p>
</div>
```

#### Preservar os estilos de texto

1. **Parte do Figma.** Para cada função, variante, estado e largura, identifica o estilo ligado no design system do site. Na LF lê `docs/estilos-lf.json`, mesmo sem acesso ao Figma. Cruza função e largura com nome e tamanho, distinguindo Display lg 36/48 e 32/44. Sem desenho próprio usa o componente equivalente documentado e cita a origem. Se ambíguo, mantém e assinala a dúvida.
2. **Compara com o estilo completo.** Após `document.fonts.ready`, usa `getComputedStyle` no texto. Verifica `font-family`, `font-size`, `font-weight`, `font-style`, `line-height`, `letter-spacing`, `text-transform` e `font-variant-numeric`. Confirma a fonte renderizada. `normal` não garante a métrica pedida. Respeita zoom e unidades equivalentes.
3. **Corrige só os desvios comprovados.** Inclui os que já existiam. Preserva propriedades conformes e as que o estilo não especifica. Nas calculadoras LF verifica títulos, descrições, campos, opções, botões, anúncios, resultados, resumos, notas e tabelas. No par principal usa Body/Text md/SemiBold (16/24, 600, -0,2 px) para rótulo e valor. Evita CSS global, `font: inherit` e envolver blocos existentes em `.lfk`.
4. **Repete a verificação.** Testa computador e telemóvel em repouso, hover, foco, erro, desativação e recálculo. Verifica cortes, quebras e interações. Regista por função o esperado, antes e depois, o que preservaste e o que ficou pendente. Sem navegador, compara a cascata e indica o que falta medir.

### Cabeçalhos de calculadoras na Literacia Financeira

Ao escrever ou rever uma calculadora ou um simulador, conta os caracteres do texto visível, incluindo espaços e pontuação. Estes máximos são recomendações editoriais para o cabeçalho da página, independentes do título SEO e dos títulos internos do formulário.

| Elemento | Classe | Máximo recomendado | O que escrever |
|---|---|---|---|
| Título | `lfk-title` | 45 | Identifica a ferramenta e o que permite calcular. |
| Descrição | `lfk-lead` | 120 | Explica numa frase o resultado que a pessoa vai obter. |

Evita repetir o título na descrição. Mantém as condições essenciais e coloca os detalhes junto dos campos, nos resultados ou no glossário. Se o texto ultrapassar a recomendação, reformula-o. Preserva a tipografia e permite a quebra de linha, sem truncar o texto.

Antes de entregar, verifica o cabeçalho em desktop e mobile. Indica a contagem final de cada texto e justifica eventuais exceções. Usa o nível de título adequado à página.

```html
<div class="lfk-hero-head">
  <h1 class="lfk-title">Simulador de crédito pessoal</h1>
  <p class="lfk-lead">Estima a prestação mensal e o custo total do empréstimo com base no montante e no prazo.</p>
</div>
```

### Regras de interação na Literacia Financeira

1. **Montante e prazo.** Quando o campo exigir um inteiro positivo, valida o texto antes de o formatar. Mantém entradas inválidas visíveis, explica o erro e assinala o resultado antigo. Testa escrita, colagem e mudança de moeda. Em português, `10,50` e `-6` não podem passar a `1.050` e `6`. Usa `data-lfk-integer` e `LFK.positiveInteger(campo)` na versão local. Mantém as casas decimais dos campos que as aceitam.
2. **Questionário.** Só pode existir um avanço pendente. Cancela-o quando a pessoa revê a resposta, muda de pergunta ou sai da ficha. Conserva as respostas e a pontuação.
3. **Partilha.** Só ativa a partilha se o endereço abrir a ferramenta correta e recuperar os mesmos resultados. Confirma a cópia apenas depois de ter sucesso. Se não existir destino, indica que a partilha está indisponível. Não incluas dados pessoais na ligação.
4. **Foco entre perguntas.** Ao avançar ou regressar, coloca o foco na pergunta visível e anuncia o progresso. Ao carregar a página, respeita o foco inicial.
5. **Pesquisa.** Ao cancelar, devolve o foco ao controlo de origem. Ao escolher um resultado, coloca o foco no destino.
6. **Listas e menus.** Fecha os painéis com Escape, clique no exterior ou saída da ficha. Conserva as escolhas e atualiza `aria-expanded`. Impede a seleção de opções desativadas.
7. **Ajudas.** Liga cada ícone à explicação com `aria-describedby` e `role="tooltip"`. Permite abrir por foco e rato, passar o ponteiro para a explicação e fechar com Escape sem deslocar o foco.
8. **Seleção.** Identifica o estado inicial e cada alteração. Usa `aria-pressed` nos botões de seleção. Liga cada separador ao painel com `aria-controls` e atualiza `aria-selected`. Nos separadores e menus, testa setas, Home, End, Enter e Espaço.
9. **Instruções e erros.** Liga o campo ao respetivo texto de apoio e à mensagem de erro com `aria-describedby`. Preserva as referências a unidades, assinala campos inválidos e foca o primeiro erro ao calcular.
10. **Estados dos botões.** Nos exemplos do kit, sincroniza o nome do estado com o foco visível, o rato e o bloqueio. Nas páginas finais, mantém o nome da ação. Testa a passagem do rato para o teclado e o caminho inverso.

Antes de entregar, confirma que a versão do kit carregada no Webflow suporta as funções usadas. Mantém os estilos, as fórmulas e os formatos de moeda definidos para cada site.

### Cores do texto na Literacia Financeira

Ao criar ou rever uma calculadora, consulta primeiro a página correspondente no [Figma de interfaces](https://www.figma.com/design/RJ8apuAnvPI1ewEDSkIXr0/). Usa o desenho para identificar a função do texto, o estado do componente e o fundo imediatamente atrás do texto. Consulta, por exemplo, [Juros Compostos](https://www.figma.com/design/RJ8apuAnvPI1ewEDSkIXr0/?node-id=397-3241), [S&P 500](https://www.figma.com/design/RJ8apuAnvPI1ewEDSkIXr0/?node-id=3948-5782) ou [Poupança](https://www.figma.com/design/RJ8apuAnvPI1ewEDSkIXr0/?node-id=4945-5246). Se faltar o desenho, usa o mesmo componente num contexto equivalente e indica qual foi a referência.

Aplica a variável semântica do [design system](https://www.figma.com/design/XyKuaQkA8DTmGjjg8FweQr/?node-id=126-12830) através da classe do kit. Em superfícies claras, segue esta hierarquia para texto neutro.

| Função | Variável no Figma | Variável do kit |
|---|---|---|
| Título ou valor principal | `text-primary (900)` | `--lfk-text` |
| Rótulo ou explicação | `text-secondary (700)` | `--lfk-text-2` |
| Nota de resultado ou instrução | `text-tertiary (600)` | `--lfk-text-3` |
| Texto complementar | `text-quarterary (500)` | `--lfk-text-4` |

- Para uma nota sob o resultado, reutiliza `.lfk-line-note`. Confirma que a versão carregada usa `var(--lfk-text-3)`. Se a página antiga tiver um cinzento fixo ou uma regra local que substitua a cor, corrige a origem nesse contexto. Não copies o valor da página publicada nem substituas o cinzento em todo o site.
- Para texto normal, exige pelo menos 4,5:1. Na escala LF, o quarto nível passa sobre branco, `bg-primary` e `bg-secondary`. Sobre `bg-tertiary` e `bg-quarterary`, usa o terceiro nível ou outro nível mais escuro adequado à função.
- Em superfícies escuras usa a variante `on-color` correspondente, mesmo numa página clara. Numa tabela com cabeçalho escuro e células brancas, avalia o cabeçalho e as células separadamente.
- Verifica no navegador a cor efetiva e o fundo de cada texto, incluindo transparências e estilos locais. Regista o rácio medido e indica o que ficou por testar. A exceção de marca de 2,98:1 aplica-se apenas ao botão principal laranja da Literacia Financeira.
- No questionário, usa o azul de texto `--lfk-blue` para a resposta selecionada e para «Seguinte». No aviso `lfk-alert is-err` sobre Error 50, usa Error 700. Preserva a cor do erro de campo sobre branco.

### Formato dos números em cada site

Nos campos de montante dos cinco sites, mantém a moeda em `.lfk-unit` à direita, dentro de `.lfk-input-wrap`. O valor editável contém apenas o número no formato local. Associa a unidade ao campo com `aria-describedby`. Nos resultados, tabelas, gráficos e texto, usa `LFK.fmt` com a posição e os espaços da moeda definidos abaixo. Mudar de formato preserva o valor, sem conversão cambial.

| Site | Exemplo | Formato |
|---|---|---|
| Literacia Financeira | `10.182,50€` | `pt-PT` |
| EUPF em inglês | `€10,182.50` | `en-EU` |
| EUPF em holandês (`/nl/`) | `€10.182,50` | `nl-NL` |
| EUPF em polaco (`/pl/`) | `10 182,50 zł` | `pl-PL` |
| BrokerMatch (inglês e árabe) | `AED 10,182.50` | `en-AE` / `ar-AE` |
| Rahatarkus | `10 182,50 €` | `et-EE` |
| Educação Financeira | `R$ 10.182,50` | `pt-BR` |

O kit escolhe o formato pelo domínio e pelo `lang` da página. Só para testar fora do site é que se força com `data-lfk-locale="pl-PL"` no `<div class="lfk">`. Opções úteis: `LFK.fmt(2.5, { currency: false })` dá `2,5` ou `2.5` sem moeda (para percentagens); `{ decimals: 0 }` tira as casas decimais.

## 3. Estrutura de uma calculadora

Na Literacia Financeira, segue as [recomendações para o título e a descrição](#cabeçalhos-de-calculadoras-na-literacia-financeira).

Para uma calculadora nova da Literacia Financeira, coloca o formulário num cartão e os resultados por baixo. Deixa a largura a cargo das classes do kit. Em manutenção, conserva a composição original.

Comportamento da calculadora
- Calcula apenas ao clicar em «Calcular». Ao editar dados, o `LFK.calc` mantém os resultados, mostra o aviso «Resultado anterior» e muda o botão para «Calcular novamente». O aviso sai com um novo cálculo ou ao repor os valores. Uma mudança de formato da moeda apenas reformata os valores válidos.
- Valida todos os campos relevantes. Identifica o erro junto ao campo com `lfk-error`, liga a mensagem ao input e coloca o foco no primeiro campo inválido. Devolve `false` antes de apresentar resultados.
- A versão local de `LFK.calc` escuta `input` e `change` no formulário do botão. Usa `inputs` para limitar a observação aos campos usados no cálculo. Limpar o formulário esconde os resultados e chama `onInvalidate`. Se um controlo personalizado mudar os dados, emite o evento `change` no campo correspondente. Confirma a versão carregada no Webflow antes de depender destas opções.
- Em listas, impede a seleção de opções desativadas por rato e teclado. Mantém o foco ao expandir tabelas. Usa `LFK.fmt` no gráfico, na legenda e na tabela a partir dos mesmos valores. A descrição de uma zona deve corresponder ao estado devolvido por `LFK.zones`.

```html
<section class="lfk lfk-hero">
  <div class="lfk-hero-head">
    <h1 class="lfk-title">Calculadora de ...</h1>
    <p class="lfk-lead">Uma frase sobre o que a calculadora faz.</p>
  </div>
  <div class="lfk-calc">
    <div class="lfk-calc-form"><div class="lfk-calc-inner">
      <div class="lfk-calc-title">Simulador de ...</div>
      <form class="lfk-stack is-lg" id="formulario" onsubmit="return false">
        <div class="lfk-stack">
          <div class="lfk-field">
            <label class="lfk-label" for="montante">Montante
              <span class="lfk-help-wrap"><span class="lfk-help" tabindex="0" aria-label="Ajuda"></span><span class="lfk-help-box">Explicação curta.</span></span>
            </label>
            <div class="lfk-input-wrap"><input class="lfk-input lfk-num" id="montante" name="montante" data-lfk-integer inputmode="numeric" value="10.000" required aria-describedby="erro-montante"><span class="lfk-unit">€</span></div>
            <span class="lfk-error" role="alert" id="erro-montante"></span>
          </div>
          <div class="lfk-field">
            <label class="lfk-label" for="frequencia">Frequência</label>
            <select class="lfk-input" id="frequencia" name="frequencia"><option value="12">Mensal</option><option value="1">Anual</option></select>
          </div>
        </div>
        <button type="button" class="lfk-btn is-block" id="calcular">Calcular</button>
      </form>
    </div></div>

    <div class="lfk-calc-results">
      <div class="lfk-empty" id="placeholder"><p>Preenche os dados e clica em <b>Calcular</b> para veres os resultados.</p></div>
    </div>
    <div class="lfk-calc-results" id="resultados" hidden>
      <div class="lfk-card">
        <div class="lfk-card-head"><h2 class="lfk-h-sm">Resultados</h2></div>
        <div class="lfk-kv is-total"><span>Valor final</span><span id="r-final">0,00€</span></div>
        <div class="lfk-kv"><span>Total investido</span><span id="r-investido">0,00€</span></div>
        <p class="lfk-summary" style="margin-top:1.5rem" id="r-frase"></p>
      </div>
      <!-- gráfico com tabela: ver o README ("Gráfico com tabela") -->
    </div>
  </div>
</section>

<script>
  var campo = document.getElementById("montante");
  function mostrarErro(texto) {
    campo.closest(".lfk-field").classList.toggle("is-error", !!texto);
    document.getElementById("erro-montante").textContent = texto;
    if (texto) campo.setAttribute("aria-invalid", "true");
    else campo.removeAttribute("aria-invalid");
  }
  campo.addEventListener("input", function () { mostrarErro(""); });
  LFK.calc(document.getElementById("calcular"), {
    results: "#resultados",
    empty: "#placeholder",
    run: function () {
      var montante = LFK.positiveInteger(campo);
      if (!Number.isSafeInteger(montante) || montante <= 0) {
        mostrarErro("Indica um montante inteiro superior a zero.");
        campo.focus();
        return false;
      }
      mostrarErro("");
      document.getElementById("r-final").textContent = LFK.fmt(montante * 1.05);
      /* ... restantes contas e textos, sempre com LFK.fmt ... */
    }
  });
</script>
```

O texto do placeholder vai na língua da página.

Por baixo da calculadora, as perguntas frequentes vão numa `lfk-faq` (título `lfk-title` "Glossário", cada pergunta em `lfk-faq-item` com `lfk-faq-q` e `lfk-faq-a`).

## 4. Que peça usar

| Preciso de | Usa |
|---|---|
| Campo de número com €, %, anos | `lfk-input-wrap` + `lfk-input` + `lfk-unit` |
| Escolher entre 2 a 4 opções curtas | `lfk-radios` + `lfk-radio` (com `data-lfk-desc` se cada opção tiver explicação) |
| Escolher numa lista longa | `<select class="lfk-input">` |
| Marcar uma opção num formulário | `lfk-check` (`is-sm` em listas de filtros) |
| Trocar entre vistas (Gráfico / Tabela, Mensal / Anual) | `lfk-toggle` + `lfk-tab` |
| Resultado principal e linhas de valores | `lfk-kv` (`is-total` na principal) dentro de `lfk-card` |
| Valores com uma explicação por baixo | `lfk-line` + `lfk-line-note` |
| Classificar um valor em zonas (bom / médio / mau) | `lfk-zones` + `LFK.zones(el, valor)` + `lfk-zones-result` |
| Questionário com várias perguntas seguidas | `lfk-steps` + `lfk-step` + `lfk-option`; respostas no evento `lfk:done` |
| Evolução ao longo do tempo | `LFK.bar` (empilhado) ou `LFK.line` |
| Partes de um total | `LFK.donut` + `lfk-donut-center` + `lfk-legend` |
| Tabela de valores | `LFK.table` (põe "Mostrar mais" a partir de 30 linhas) + `lfk-table-note` para a fonte |
| Descarregar / partilhar | `lfk-menu` com `data-chart`, `data-table`, `data-form`; `LFK.restore(form)` para abrir um link partilhado já calculado |
| Anúncio de um parceiro | `lfk-partner` (link pelo `/visita/`) |
| Aviso ao utilizador | `lfk-alert` (`is-warn`, `is-err`, `is-ok`) |
| Botão de ação | `lfk-btn` (principal, com a cor do site); `is-dark` ou `is-secondary` para ações secundárias; `is-sm` / `is-lg` para o tamanho |
| Botão só com ícone | `lfk-btn is-icon` com `<span class="lfk-ico-arrow"></span>` ou um `<svg>`, e `aria-label` |
| "Saber mais" / "Ver todos" com seta | `lfk-link-btn` + `<span class="lfk-btn is-icon"><span class="lfk-ico-arrow"></span></span>` |
| Botão em fundo escuro | `lfk-btn is-on-dark` |
| Lista de artigos, recursos ou pessoas | `lfk-post`, `lfk-resource` / `lfk-resource-row`, `lfk-team` (copia o HTML da secção Cartões do `demo.html`) |
| Destacar vantagens ou "para quem é" | `lfk-feature` com `lfk-checks` |
| Link para outra calculadora | `lfk-calc-card` |
| Preços ou planos | `lfk-price` (o recomendado com `is-highlight`) |
| Um valor com a variação por baixo | `lfk-datacard` |
| Ligar / desligar com efeito imediato | `lfk-switch` |
| Escolher entre 2 ou 3 opções curtas lado a lado (Mensal / Anual) | `lfk-segment` |
| Mensagem de resultado (sucesso, aviso, erro) | `lfk-toast` (`is-ok`, `is-warn`, `is-err`) |
| Índice de um artigo | `lfk-toc` com `data-lfk-spy` |
| Classificar com títulos e descrição (Saudável / Aceitável / Preocupante) | `lfk-tab is-cat` dentro de `lfk-toggle is-fill` |

## 5. Antes de entregar

- Nas alterações novas, evita `style=""` com cores ou tamanhos de letra e cores em hexadecimal. Em manutenção, confirma que cada bloco alterado corresponde a uma correção necessária.
- A ferramenta funciona em telemóvel (375 px) sem deslocar para o lado.
- Os números mantêm o formato do site e da língua. Usa `LFK.fmt` nas novas implementações. Os links de parceiros passam pelo `/visita/`.
- Ao editar um dado do cálculo manual, confirma o aviso «Resultado anterior». Testa entrada inicial, cálculo, edição, reposição, erro, correção e novo cálculo. Só uma nova ação válida atualiza o resultado. Mudar apenas a apresentação da moeda mantém os valores válidos.
- Confirma foco visível, teclado, contraste no fundo real, mensagens associadas aos campos e funcionamento das interações aplicáveis. Se alterares o kit, regenera a documentação e executa os testes indicados no README.
- Na entrega, identifica o site e a língua, a versão do kit verificada, os componentes reutilizados, os testes executados e o que ficou por validar no Webflow.
<!-- lf-webflow:fim -->
