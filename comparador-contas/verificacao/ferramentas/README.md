# Ferramentas da verificação quinzenal

A tarefa agendada usa estes ficheiros nos dias 1 e 15. Também servem para uma verificação à mão.

## 1. Gerar os scripts do browser

```
python3 gerar-scripts.py <pasta temporária>
```

Escreve um script por domínio (`NN.js`) e o `indice.txt`, que diz que página abrir primeiro em cada domínio. Quando o domínio tem PDFs, abre-se um PDF: um PDF aberto diretamente não tem CSP e deixa importar o pdf.js do jsDelivr. Depois corre-se o `NN.js` com a ferramenta de JavaScript do browser.

Os sites dos bancos não respondem ao shell da tarefa, por isso tudo passa pelo browser.

## 2. Ler o resultado

Para cada fonte, o script devolve:

- `miss`: os números do texto de cada campo que não aparecem na fonte. Quase sempre são valores calculados (com IS, por mês, por ano) ou escritos de outra forma. Os restantes são mudanças a confirmar.
- `fp`: a impressão digital da fonte. Num PDF, é o texto completo. Numa página, são os valores em euros e percentagens e as frases sobre comissões, isenções, cartões e campanhas.
- `mudou`: `true` quando a impressão é diferente da guardada em `../impressoes.json`, `false` quando é igual, `null` quando ainda não havia impressão.

Uma fonte com `mudou: false` está igual à da última verificação confirmada. Uma fonte com `mudou: true` ou `null` tem de ser lida à mão, incluindo os campos só com texto ("Sim", "Grátis", "Só MB WAY").

No fim vem `novas`: as impressões desta leitura.

## 3. Guardar as impressões

Depois de rever as fontes que mudaram e de corrigir `dados/contas.json`, guarda-se cada `novas` num ficheiro JSON e corre-se:

```
python3 guardar-impressoes.py AAAA-MM-DD novas1.json novas2.json ...
```

Assim, a impressão guardada corresponde sempre a dados confirmados. O script diz quantas fontes ficaram sem impressão.

## 4. Testar o comparador

```
npm i jsdom            # numa pasta fora do repositório
NODE_PATH=<essa pasta>/node_modules node teste-jsdom.js <pasta comparador-contas>
```

Abre a lista normal, `?perfil=jovem`, `menor` e `conjunta`, `?conta=empresa` e os perfis `eni` e `sociedade`. Mostra quantas contas aparecem e quais faltam. Faltar só é normal quando a conta não tem esse perfil. Sai com erro se a página tiver erros.
