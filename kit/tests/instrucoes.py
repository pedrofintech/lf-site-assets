"""Verificação local, sem modelo nem ligação à rede. Executar com Python 3.9+."""
from pathlib import Path
import re
import sys
import json

kit = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(kit / 'docs'))
from ai import COPILOT, CURSOR, sync, target

def check(ok, label):
    if not ok:
        raise ValueError(label)

sync(kit, check=True)
root, prefix = target(kit)
guide = (kit / 'CLAUDE.md').read_text(encoding='utf-8')
if prefix:
    check('@kit/CLAUDE.md' in (root / 'CLAUDE.md').read_text(encoding='utf-8'), 'Importação do Claude Code')
check(not (root / 'AGENTS.override.md').exists(), 'Verificar precedência de AGENTS.override.md')
for rel in ('AGENTS.md', COPILOT, CURSOR):
    body = (root / rel).read_text(encoding='utf-8')
    check(body.count(guide.strip()) == 1, 'Guia completo em ' + rel)
    if rel == CURSOR:
        check(body.startswith('---\n') and 'alwaysApply: true' in body.split('---')[1], 'Ativação do Cursor')
    if rel == 'AGENTS.md':
        check(len(body.encode('utf-8')) <= 32768, 'Limite de AGENTS.md')
for name in ['README.md','demo.html','lf-kit.js','lf-kit.css','UI Kit.html','IA-Webflow.md','tests/interacoes.html']:
    check((kit / name).is_file(), name)
check(re.findall(r'^## (\d+)\.', guide, re.M) == list('12345'), 'Secções de implementação')
for brand in ['Literacia Financeira','EU Personal Finance','BrokerMatch','Rahatarkus','Educação Financeira']:
    check(brand in guide, brand)
for example in ['10.182,50€','€10,182.50','€10.182,50','10 182,50 zł','AED 10,182.50','10 182,50 €','R$ 10.182,50']:
    check('`'+example+'`' in guide, example)
data = (kit / 'docs/examples.js').read_text(encoding='utf-8')
demo = json.loads(data.split('const demo = ',1)[1].strip().rstrip(';'))
check('spacing' not in demo and '### Espaçamento na Literacia Financeira' not in guide, 'Ficha antiga de espaçamento')
for topic in ['calculator','typography']:
    headings = re.findall(r'<h([1-6])\b',demo[topic]['snippet'])
    check(headings and headings[0]=='1' and headings.count('1')==1, 'Título principal no HTML de '+topic)
    check(demo[topic]['guide'] in guide, topic)
check(demo['interactions'] in guide and len(re.findall(r'^\d+\. ',demo['interactions'],re.M)) == 10, 'Interações')
check(demo['maintenance'] in guide and len(re.findall(r'^\d+\. ',demo['maintenance'],re.M)) == 6, 'Manutenção')
checks = demo['textStyles']
check(checks in demo['typography']['guide'] and len(re.findall(r'^\d+\. ',checks,re.M)) == 4, 'Preservação dos estilos de texto')
for prop in ('font-family','font-size','font-weight','font-style','line-height','letter-spacing','text-transform','font-variant-numeric','normal','getComputedStyle','document.fonts.ready'):
    check('`'+prop+'`' in checks, 'Verificação de tipografia em falta para ' + prop)
ref = json.loads((kit/'docs/estilos-lf.json').read_text(encoding='utf-8'))
check('docs/estilos-lf.json' in checks and demo['figmaText'] == ref, 'Mapa Figma ausente ou desatualizado')
styles = {(s['name'],s['size']):s for s in ref['estilos']}
check(len(styles) == len(ref['estilos']) == 41 and len(ref['funcoes']) == 21, 'Rever cobertura dos estilos LF')
check(all(s['style'] in (['Regular'] if s['family']=='Tiempos Headline' else ['Regular','Medium','Semi Bold']) for s in styles.values()), 'Peso não aprovado')
for role in ref['funcoes']:
    for variant in ('desktop','mobile'):
        point = role[variant]
        style = styles[(point['estilo'], point['px'])]
        check(point['no'] and point['frame'] in ref['origem'] and style['key'], role['funcao'])
        if role['funcao']=='Valor do resultado principal':
            check((style['size'],style['line'],style['style'],style['spacing'])==(16,24,'Semi Bold',-0.2), 'Resultado principal')
for required in ('estrutura Webflow', 'fonte dinâmica', 'série de reserva', 'rato, toque e teclado', 'resposta tardia'):
    check(required in demo['maintenance'], 'Manutenção sem ' + required)
embedded = data.replace('</script', r'<\/script')
check(embedded in (kit/'UI Kit.html').read_text(encoding='utf-8'), 'Catálogo autónomo desatualizado')
check('Mudar um campo não mexe nos resultados' not in guide and 'LFK.positiveInteger' in guide,'Regras de cálculo')
print('OK. Quatro entradas, cinco secções, cinco marcas, sete formatos, dez regras e catálogo sincronizados.')
