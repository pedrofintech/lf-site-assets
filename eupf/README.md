# Cópias corrigidas de scripts da EUPF

Os scripts da EU Personal Finance vivem no repositório `franklinsilvapt-arch/eupf-site-assets`, na pasta `eupf/`. Esta pasta guarda só duas cópias com as correções do QA de 30 de novembro de 2026, enquanto essas correções não entram no repositório de origem.

| Ficheiro | Origem | O que muda |
|---|---|---|
| `i18n/mortgage.js` | `eupf/i18n/mortgage.js` no commit `ced8131` | No bloco NL, a frase de resumo só é reescrita quando o texto muda. Antes era reescrita em cada passagem do `MutationObserver` e o separador congelava ao clicar em "Berekenen" em `/nl/mortgage-calculator-euros`. |
| `calculadora-fire.js` | `eupf/calculadora-fire.js` no commit `ced8131` | Valida os campos antes de calcular (idade, rentabilidade acima de 0%, imposto abaixo de 100%, valor mensal desejado) e limita a simulação a 100 anos. Antes mostrava "NaN years old" e "€NaN" com campos vazios, e ficava num ciclo sem fim com rentabilidade a 0% ou sem investimentos. Avisos em inglês, polaco e neerlandês. |

Páginas que carregam estas cópias (custom code da página, "Before </body> tag"):

- `/mortgage-calculator-euros` (en, pl e nl): `eupf/i18n/mortgage.js`
- `/fire-calculator` (en, pl e nl): `eupf/calculadora-fire.js`

O resto dos scripts dessas páginas continua a vir do repositório de origem. Quando as duas correções forem integradas lá, as páginas voltam a apontar para esse repositório e esta pasta pode ser apagada.
