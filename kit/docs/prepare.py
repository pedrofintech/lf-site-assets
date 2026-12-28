"""Regenera o documento isolado dos exemplos a partir da demonstração original."""
from pathlib import Path
from base64 import b64encode
from mimetypes import guess_type
import json
import re

root = Path(__file__).resolve().parents[1]
src = (root / 'demo.html').read_text()
def part(start, end):
    a = src.index(start)
    return src[a:src.index(end, a)]

sites = re.findall(r'data-locale="([^"]+)" data-css="([^"]+)">([^<]+)', src)
formats = re.findall(r'<option value="([^"]+)">([^<]+)', part('<select class="lfk-input lfk-native demo-locale"', '</select>'))
def embed(path):
    data=(root/path).read_bytes()
    assert data, path
    return 'data:'+guess_type(path)[0]+';base64,'+b64encode(data).decode('ascii')

def local_resources(text):
    return re.sub(r'(?<=["\(])(?:icons|img)/[\w.-]+\.(?:png|jpg|svg)(?=["\)])',
                  lambda match: embed(match[0]), text)

def style(path):
    return '<style>'+local_resources((root/path).read_text())+'</style>\n'

def script_tag(source):
    return '<script>'+source.replace('</script',r'<\/script')+'\n</script>\n'

head = part('<!doctype html>', '<!-- CSS real').replace('<html lang="pt">','<html lang="pt-PT" data-site="0">')
head += style('docs/themes.css') + style('lf-kit.css')
head += part('<style>', '  /* So para esta pagina')
styles = part('  .demo-h{', '  @media') + part('  .demo-dark{', '  .demo-bar select') + part('  .demo-charts{','  @media')
body = part('<section class="lfk lfk-hero"', '</main>') + '</main>'
body = re.sub(r'<div class="lfk-eyebrow"[^>]*>[^<]*</div>', '', body)
body = body.replace('Do design system do Figma. ', '').replace('Do design system do Figma: versão', 'Versão')
script = part('  document.querySelectorAll(\'.demo-indeterminate\')','</script>')
script = script.replace('function draw() {', 'function draw() {\n    if (!document.getElementById("graficos").offsetWidth) return;')
script = script.replace('  draw();\n\n  /* Barra', '  /* Barra')
classes = {}
for group in re.split(r'<section class="(?:lfk lfk-hero|demo-sec)" id="',body)[1:]:
    classes[group.split('"')[0]] = sorted(set(re.findall(r'\blfk-[a-z0-9-]+',group)))
assert len(classes)==16 and len(sites)==5 and len(formats)==7
# O catálogo separa os controlos da demonstração original sem duplicar os campos.
body=body.replace('<section class="demo-sec" id="escolhas">',
                  '<section class="demo-sec" id="dropdowns"></section>'
                  '<section class="demo-sec" id="filtros"></section>'
                  '<section class="demo-sec" id="escolhas">')
body=re.sub(r'(<section class="demo-sec" id="numeros">).*?</section>', r'\1</section>',body,flags=re.S)
classes['numeros']=['lfk-radio']
classes['dropdowns']=['lfk-field','lfk-label','lfk-input','lfk-hint','lfk-grid',
                      'lfk-dd','lfk-dd-toggle','lfk-dd-arrow','lfk-dd-list','lfk-dd-item','lfk-dd-native']
classes['filtros']=['lfk-check']
for topic,prefixes in [('campos',('lfk-chip',)),('escolhas',('lfk-check-list','lfk-clear'))]:
    classes['filtros'].extend(c for c in classes[topic] if c.startswith(prefixes))
    classes[topic]=[c for c in classes[topic] if not c.startswith(prefixes)]
assert len(classes)==18 and all(f'id="{key}"' in body for key in classes)
chart=(root/'docs/vendor/chart.umd.min.js').read_text().split('//# sourceMappingURL=')[0]
assert 'Chart.js v4.5.1' in chart
chart='/*\n'+(root/'docs/vendor/Chart-LICENSE.md').read_text()+'\n*/\n'+chart
# As amostras estáticas reutilizam os seletores de estado do kit apenas na documentação.
buttons=(root/'lf-kit.css').read_text().split('/* ---------- Botoes (')[1].split('/* ----------')[0]
states='\n'.join(line.replace(':hover', '[data-state="hover"]').replace(':focus-visible', '[data-state="focus"]')
                  for line in buttons.splitlines() if line.startswith('.lfk ') and (':hover' in line or ':focus-visible' in line))
html = (head + styles + '</style>' + '<style>'+local_resources(states)+'</style>' + style('docs/examples.css')
        + '</head><body><div id="stage">' + local_resources(body) + '</div>'
        + script_tag(chart) + script_tag((root/'lf-kit.js').read_text())
        + script_tag(script) + script_tag((root/'docs/catalog.js').read_text()) + '</body></html>')
# A ficha e o texto para copiar partilham a mesma fonte de instruções.
instructions=(root/'CLAUDE.md').read_text()
def implementation_guide(topic):
    guide=instructions.split(f'### {topic} na Literacia Financeira\n',1)[1].split('\n### ',1)[0].strip()
    snippet=guide.split('```html\n',1)[1].split('```',1)[0].strip()
    rows=[]
    for row in [line for line in guide.splitlines() if line.startswith('|')][2:]:
        role,cls,reference,note=[cell.strip(' `') for cell in row.strip('|').split('|')]
        rows.append(dict(role=role,cls=cls,reference=reference,note=note))
    assert rows and snippet
    return dict(guide=guide, snippet=snippet, rows=rows)

interactions = instructions.split('### Regras de interação na Literacia Financeira\n', 1)[1].split('\n### ', 1)[0].strip()
assert len(re.findall(r'^\d+\. ', interactions, re.M)) == 10
maintenance = instructions.split('### Corrigir uma página existente\n', 1)[1].split('\n## 1. ', 1)[0].strip()
record = dict(figmaText=json.loads((root/'docs/estilos-lf.json').read_text(encoding='utf-8')), maintenance=maintenance, interactions=interactions, sites=sites, formats=formats, classes=classes, html=html,
              calculator=implementation_guide('Cabeçalhos de calculadoras'),
              typography=implementation_guide('Tipografia'))
record['textStyles'] = '#### Preservar os estilos de texto\n\n' + record['typography']['guide'].split('#### Preservar os estilos de texto\n',1)[1].strip()
(root/'docs/examples.js').write_text('// Gerado por docs/prepare.py a partir de demo.html\nconst demo = '+json.dumps(record,ensure_ascii=False)+';\n')

# O ficheiro autónomo usa os mesmos exemplos e navegação que a versão de desenvolvimento.
page=(root/'index.html').read_text()
for path in ('docs/themes.css', 'docs/kit.css'):
    page=page.replace(f'<link rel="stylesheet" href="{path}">', style(path))
scripts=re.findall(r'<script defer src="([^"]+)"></script>',page)
page=re.sub(r'<script defer src="[^"]+"></script>', '',page)
inline=''.join(script_tag((root/path).read_text()) for path in scripts)
page=page.replace('</body>',inline+'</body>')
(root/'UI Kit.html').write_text(page)
# Manter os endereços guardados da edição anterior, incluindo a ficha e o site.
(root/'LF kit.html').write_text('''<!doctype html><meta charset="utf-8"><title>UI Kit</title>
<script>location.replace('UI%20Kit.html' + location.search + location.hash)</script>
<a href="UI%20Kit.html">Abrir UI Kit</a>''')

# Mantém as entradas das ferramentas de IA alinhadas com a documentação visual.
from ai import sync
sync()
