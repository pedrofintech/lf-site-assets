# BrokerMatch

Scripts do site [brokermatch.ae](https://www.brokermatch.ae) que vivem neste repositório.

| Ficheiro | O que faz | Onde é carregado |
| --- | --- | --- |
| `lang-switch.js` | Preenche o link e o texto do seletor de língua do cabeçalho (inglês e árabe). | Script de site no Webflow (rodapé), com URL do jsDelivr preso a um commit e hash SRI. |
| `ar-tools.js` | Põe em árabe os resultados das 11 ferramentas nas páginas `/ar/` (frases, tabelas, legendas e texto dos gráficos). | Script de página no Webflow (rodapé) nas 11 ferramentas, com URL do jsDelivr preso a um commit e hash SRI. |

## Seletor de língua

O destino do seletor vem das tags `hreflang` da própria página. Quando a página não tem versão na outra língua:

- página em árabe: vai para o mesmo caminho sem `/ar`;
- artigo ou review em inglês: vai para a lista em árabe (`/ar/articles` ou `/ar/reviews`);
- qualquer outra página em inglês: vai para a home em árabe (`/ar`).

Antes de 30 de novembro de 2026 o script construía `/ar` + caminho, que dava 404 nos 9 artigos que só existem em inglês.

Para alterar: editar o ficheiro, fazer merge, registar no Webflow uma nova versão com o SHA do commit e o novo hash SRI (`openssl dgst -sha384 -binary lang-switch.js | openssl base64 -A`) e publicar o site.

## Ferramentas em árabe

Os scripts das ferramentas são os mesmos nas páginas em inglês e em árabe e escrevem os resultados em inglês. O `ar-tools.js` corre só nestas 11 páginas `/ar/` e traduz o que eles escrevem:

`compound-interest-calculator`, `sip-calculator`, `sp500-calculator`, `fire-calculator`, `fixed-deposit-calculator-uae`, `dbr-calculator-uae`, `car-loan-calculator-uae`, `personal-loan-calculator-uae`, `mortgage-calculator-uae`, `petrol-prices-uae` e `eibor-rate-today`.

Como funciona:

- textos fixos (cabeçalhos de tabela, legendas, avisos): dicionário inglês para árabe;
- frases com números: regras que mantêm os valores e trocam o texto, com os plurais árabes certos (por exemplo 3 أشهر, 12 شهرًا);
- valores em dirhams: "AED 1,000" passa a "1,000 درهم";
- gráficos: o texto desenhado no canvas passa pelo mesmo dicionário.

O script só escreve quando o texto muda e trabalha em passagens espaçadas de 60 ms, por isso não bloqueia a página. Se outro script reescrever o mesmo texto sem parar, faz pausas de 5 segundos e desiste à quinta.

Ficheiros:

- `ar-tools.src.js`: fonte, com o árabe legível. É aqui que se edita.
- `ar-tools.js`: ficheiro publicado, só com carateres ASCII. Gera-se com `python3 brokermatch/build-ar-tools.py`.
- `ar-tools.test.js`: testes. Correm com `node brokermatch/ar-tools.test.js` e têm de acabar em `FAILS: 0`.

Para acrescentar um texto: pôr a frase em inglês e a tradução no dicionário da página (`XP`) ou no comum (`X`), correr o build e os testes, fazer merge, registar no Webflow uma nova versão com o SHA do commit e o novo hash SRI (`openssl dgst -sha384 -binary ar-tools.js | openssl base64 -A`) e publicar o site só para os domínios próprios.

As traduções foram escritas a 30 de novembro de 2026 e ainda não foram revistas por um falante nativo.

