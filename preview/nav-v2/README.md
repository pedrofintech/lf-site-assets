# Navegação e footer v2.0: pré-visualização em staging

Protótipo em código da navegação e do footer que a Raquel desenhou no Figma
(ficheiro `RJ8apuAnvPI1ewEDSkIXr0`, nó `5783-24173`). Serve para rever o desenho no site real.
Não é código de produção e este ramo não é para fazer merge.

## Como se vê

Só funciona em `literacia-financeira-staging.webflow.io` e só com o parâmetro `lfv2` no URL.

| URL | O que faz |
|---|---|
| `?lfv2=1` | Navegação e footer novos, com as imagens do Figma no separador Créditos |
| `?lfv2=1.noimg` | O mesmo, sem imagens nas ferramentas |
| `?lfv2=1.kit` | Junta a camada do kit nas ferramentas: CSS do ramo `kit/ui-kit-raquel-dez-2026` no lugar do que a página carrega, ficheiros do ramo `calculadoras/ajustes-kit` e descrições propostas |
| `?lfv2=1.kit.azul` | O mesmo, com as ligações em `#155eef` em vez de `#2970ff` |
| `?lfv2=kit` | Só a camada do kit, com a navegação atual |
| `?lfv2=links` | Testa todos os links dos menus novos e mostra o estado de cada um |
| `?lfv2=audit` | Mede a página aberta face às regras do kit |
| `?lfv2=auditall` | Faz a mesma medição a 63 páginas, depois de clicar em Calcular. Demora 5 a 10 minutos e não conta como visitas no Analytics |
| `?lfv2=auditall.kit` | A mesma medição com a camada do kit ligada, para comparar antes e depois |
| `?lfv2=0` | Desliga |

A escolha fica guardada no separador do browser (sessionStorage), para se poder navegar pelo site.

## Como funciona

1. No Webflow há um script registado no site, `lfv2preview` (cópia em `loader.js`). Sai em todas as páginas,
   mas termina logo se o anfitrião não for o de staging ou se não houver `lfv2`.
2. Quando há, carrega `lf-nav-v2.css` e `lf-nav-v2.js` deste ramo pelo jsDelivr, com o commit fixo.
3. O script esconde a navegação e o footer atuais no browser de quem está a ver e desenha os novos.
   Os componentes do Webflow não são alterados. O pré-footer da newsletter mantém-se.

## Conteúdo dos menus

- Créditos, Comparadores, Indicadores, Recursos, Sobre e footer: textos e ordem do Figma.
- As outras categorias de Ferramentas não têm desenho. Usam os grupos e os links da navegação atual
  e descrições provisórias.
- Mais procurados: as 9 ferramentas com mais tráfego orgânico estimado pelo Ahrefs (Portugal, 26 dez 2026).

## Como se desfaz

1. No Webflow, remover o script `lfv2preview` do site e apagar o registo.
2. Publicar o subdomínio de staging.
3. Apagar este ramo.
