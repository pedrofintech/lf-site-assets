# Ajustes das calculadoras ao UI Kit

Dois ficheiros que põem as ferramentas da Literacia Financeira de acordo com o kit sem lhes mexer por dentro.
Servem as páginas que não usam as classes `lfk-*`, que são a maioria.

| Ficheiro | O que faz |
|---|---|
| `lf-ajustes-kit.css` | Cor, contraste e peso de letra. Não toca em tamanhos, espaços nem estrutura. |
| `lf-ajustes-kit.js` | Campos inteiros, etiquetas dos campos e pílulas por teclado. Não toca nas fórmulas. |

## O erro que justifica o JavaScript

O `calculadora-inputs.js` tira tudo o que não é algarismo. Quem escreve `1500,50` num montante fica com `150.050`
e quem escreve uma prestação de `345,67` na taxa de esforço fica com `34.567`. Com este ficheiro o campo fica
com `1.500` ou `345` e mostra uma nota a dizer que só aceita euros inteiros.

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
