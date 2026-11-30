# BrokerMatch

Scripts do site [brokermatch.ae](https://www.brokermatch.ae) que vivem neste repositório.

| Ficheiro | O que faz | Onde é carregado |
| --- | --- | --- |
| `lang-switch.js` | Preenche o link e o texto do seletor de língua do cabeçalho (inglês e árabe). | Script de site no Webflow (rodapé), com URL do jsDelivr preso a um commit e hash SRI. |

## Seletor de língua

O destino do seletor vem das tags `hreflang` da própria página. Quando a página não tem versão na outra língua:

- página em árabe: vai para o mesmo caminho sem `/ar`;
- artigo ou review em inglês: vai para a lista em árabe (`/ar/articles` ou `/ar/reviews`);
- qualquer outra página em inglês: vai para a home em árabe (`/ar`).

Antes de 30 de novembro de 2026 o script construía `/ar` + caminho, que dava 404 nos 9 artigos que só existem em inglês.

Para alterar: editar o ficheiro, fazer merge, registar no Webflow uma nova versão com o SHA do commit e o novo hash SRI (`openssl dgst -sha384 -binary lang-switch.js | openssl base64 -A`) e publicar o site.
