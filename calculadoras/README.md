# Ajustes das calculadoras ao UI Kit

Dois ficheiros que põem as ferramentas da Literacia Financeira de acordo com o kit sem lhes mexer por dentro.
Servem sobretudo as páginas que não usam as classes `lfk-*`, que são a maioria.

| Ficheiro | Secções | O que faz |
|---|---|---|
| `lf-ajustes-kit.css` | 1 a 12 | Cor, contraste, peso e tipo de letra. Não muda tamanhos nem espaços. |
| `lf-ajustes-kit.css` | 13 | Tamanho de letra por função, como no Figma (`kit/docs/estilos-lf.json`): título do formulário, linhas de resultado, opções e tabelas. |
| `lf-ajustes-kit.css` | 14 e 15 | Euribor hoje e orçamento familiar, as duas páginas com desenho próprio, passam às medidas do kit. No telemóvel, a coluna dos 12 meses da Euribor deixa de ficar cortada. |
| `lf-ajustes-kit.css` | 16 | Artigos: contraste da data e tabelas soltas com scroll no telemóvel. |
| `lf-ajustes-kit.js` | 1 a 6 | Campos inteiros, etiquetas, pílulas por teclado, resultado antigo, tamanho dos rádios e formato dos números. Não toca nas fórmulas. |

Cada secção pode ser apagada sem partir as outras.

## Os dois erros que justificam o JavaScript

**Vírgula nos campos inteiros.** O `calculadora-inputs.js` tira tudo o que não é algarismo. Quem escreve `1500,50` num
montante fica com `150.050` e quem escreve uma prestação de `345,67` na taxa de esforço fica com `34.567`. Com este
ficheiro o campo fica com `1.500` ou `345` e mostra uma nota a dizer que só aceita euros inteiros.

**Resultado antigo à vista.** Ao mudar um dado depois de calcular, o resultado anterior continua no ecrã como se fosse
o novo. O kit manda tirá-lo e voltar a mostrar «Preenche os dados e clica em Calcular». É o que este ficheiro faz.
Se a pessoa repuser o valor, o resultado volta.

## Carregar

No head das páginas das ferramentas (ou do site), com o commit fixo depois do merge:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/pedrofintech/lf-site-assets@COMMIT/calculadoras/lf-ajustes-kit.css">
<script defer src="https://cdn.jsdelivr.net/gh/pedrofintech/lf-site-assets@COMMIT/calculadoras/lf-ajustes-kit.js"></script>
```

Para desfazer, tiram-se as duas linhas.

## É um remendo

O guia do kit pede para corrigir cada ferramenta na origem. Um ficheiro central resolve já o que se repete em dezenas
de embeds, mas usa `!important` e fica por cima do CSS de cada um. Cada regra sai daqui quando o embed for corrigido.
