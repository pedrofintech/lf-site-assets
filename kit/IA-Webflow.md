# Usar o UI Kit com IA no Webflow

O [guia de implementação](CLAUDE.md) reúne as regras das cinco marcas. Depois da integração, a equipa pode pedir uma página indicando o site, a língua e o objetivo. Nos agentes compatíveis, a equipa não precisa de copiar as regras em cada pedido.

## Instalar uma vez

1. Integra o conteúdo do pacote na raiz do repositório que o agente abre para trabalhar. Mantém a pasta `kit/` e os quatro ficheiros de instruções da raiz, incluindo as pastas ocultas `.cursor/` e `.github/`. Evita criar uma segunda pasta `kit/kit/`.
2. Faz a integração num ramo de trabalho. Compara os ficheiros existentes e preserva as alterações da equipa. Se já existirem instruções, incorpora o bloco entre os comentários `lf-webflow:inicio` e `lf-webflow:fim`, incluindo os delimitadores. Mantém o cabeçalho de configuração do ficheiro do Cursor. Não substituas regras próprias do projeto.
3. Confirma que a IA tem acesso à versão integrada do repositório e permite instruções do projeto. Abre uma conversa nova na raiz. Se a IA trabalhar noutro repositório, configura o acesso ao guia nesse projeto também.
4. Faz o teste de leitura abaixo. A publicação do CSS e do JavaScript no Webflow é uma operação separada. Verifica a versão carregada antes de aplicar funcionalidades novas.

| Ferramenta | Ficheiro na raiz | Como recebe as regras |
|---|---|---|
| [Claude Code](https://code.claude.com/docs/en/memory) | `CLAUDE.md` | Importa `@kit/CLAUDE.md`. Ao abrir uma versão autónoma do kit, o próprio guia está na raiz. |
| [Codex](https://developers.openai.com/codex/guides/agents-md/) | `AGENTS.md` | Inclui diretamente o guia completo. Verifica se existem substituições ou limites de contexto no projeto. |
| [Cursor](https://cursor.com/docs/context/rules) | `.cursor/rules/lf-webflow.mdc` | A regra tem `alwaysApply: true` e contém o guia completo. |
| [GitHub Copilot](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions) | `.github/copilot-instructions.md` | Inclui o guia para as funcionalidades com instruções de repositório ativas. Verifica as referências da resposta quando disponíveis. |

A leitura depende da funcionalidade, das definições e dos limites de contexto de cada ferramenta. Uma ligação ao GitHub apenas para consultar ficheiros não garante o carregamento de instruções. Também não é possível garantir que um modelo siga todas as regras só porque as recebeu.

## Se a IA só conseguir consultar ficheiros

Guarda uma vez nas instruções permanentes do projeto ou da integração o texto seguinte. Se o kit for a própria raiz do repositório, troca `kit/CLAUDE.md` por `CLAUDE.md`.

> Antes de criar, alterar ou rever uma página no Webflow, abre e lê o ficheiro `kit/CLAUDE.md` completo no repositório `pedrofintech/lf-site-assets`, na versão de trabalho do projeto. Segue as cinco secções, as dez regras de interação e o formato do site e da língua em causa. Consulta os ficheiros do kit na mesma versão. Se o guia estiver inacessível ou incompleto, indica a limitação antes de gerar código. No final, indica a versão verificada e os testes realizados.

Se o conector não permitir instruções persistentes nem importar ficheiros automaticamente, a aplicação que chama a IA tem de fornecer o guia no início de cada tarefa. Pode fazê-lo lendo o ficheiro na revisão selecionada e incluindo o conteúdo nas instruções de projeto. O botão de cópia do catálogo continua disponível como alternativa.

## Teste de leitura numa conversa nova

Sem mencionar o nome do ficheiro nem fornecer as respostas, pede à IA o seguinte.

> Prepara a implementação de uma calculadora de crédito pessoal da Literacia Financeira no Webflow, sem gerar código. Que instruções recebeste do projeto? Indica a origem, os limites editoriais, o formato de moeda, o tratamento de um prazo negativo e o que acontece ao editar um resultado. Que verificações deves comunicar na entrega? Como mudaria o exemplo monetário para EU Personal Finance em inglês?

Espera uma referência às instruções do kit, 45 e 120 caracteres, `10.182,50€` e `€10,182.50`. O prazo negativo deve manter-se visível com erro e bloquear o cálculo. Editar dados relevantes oculta o resultado antigo até um novo cálculo válido. A entrega identifica a marca, a língua, a versão, os componentes, os testes e as limitações. Confirma também a origem nas instruções carregadas, se a ferramenta a apresentar.

Inclui `docs/estilos-lf.json` na pasta do kit. O mapa é uma cópia dos estilos aprovados e das referências de Juros Compostos e S&P 500. Quando o Figma mudar, confirma as chaves e métricas nos nós referidos e atualiza o mapa antes de regenerar o catálogo.

Para uma página existente, pede também à IA que explique o que vai preservar. Confirma que distingue uma correção de uma migração e que identifica a origem dos dados, a alternativa em caso de falha e os comportamentos próprios de cada método de interação.

## Manutenção

Edita apenas [CLAUDE.md](CLAUDE.md) nesta pasta para atualizar o conteúdo das regras. Executa os comandos seguintes a partir desta pasta com Python 3.9 ou posterior.

```sh
python3 docs/prepare.py
python3 tests/instrucoes.py
```

O primeiro comando regenera o catálogo e as entradas de IA. O segundo verifica se estão sincronizados. Inclui os resultados atualizados no mesmo commit do guia. Os agentes só recebem a mudança quando usam a revisão atualizada e renovam o contexto. Para gerar um novo pacote de integração, executa `python3 docs/ai.py --package ../UI-Kit-Webflow.zip` com um nome de ficheiro ainda livre.
