"""Entradas automáticas para o guia Webflow. Não escreve em ficheiros de terceiros."""
from pathlib import Path
import argparse
from zipfile import ZipFile, ZIP_DEFLATED

KIT = Path(__file__).resolve().parents[1]
START = '<!-- lf-webflow:inicio -->'
END = '<!-- lf-webflow:fim -->'
CURSOR = '.cursor/rules/lf-webflow.mdc'
COPILOT = '.github/copilot-instructions.md'
HEADER = '''---
description: Regras do UI Kit para implementar e rever páginas no Webflow
alwaysApply: true
---
'''


def entries(kit, prefix=''):
    source = prefix + 'CLAUDE.md'
    guide = (kit / 'CLAUDE.md').read_text(encoding='utf-8')
    intro = f'''## Instruções do UI Kit para Webflow

Ao implementar ou rever uma página Webflow dos cinco sites do kit, aplica o guia completo em `{source}`. Os caminhos do guia são relativos à pasta desse ficheiro. Se o contexto estiver incompleto, abre o original e lê até ao fim da secção 5. Verifica a versão publicada antes de usar funções locais.
'''
    # O texto integral evita depender de uma segunda pesquisa do agente.
    body = f'{START}\n{intro}\n<!-- Gerado a partir de {source}. Edita o original. -->\n\n{guide.rstrip()}\n{END}\n'
    if len(body.encode('utf-8')) > 32768:
        raise ValueError('AGENTS.md excede o limite habitual de 32 KiB. Revê o guia.')
    files = {'AGENTS.md': body, CURSOR: HEADER + body, COPILOT: body}
    if prefix:
        files['CLAUDE.md'] = f'{START}\n{intro}\n@{source}\n{END}\n'
    return files


def target(kit):
    # Só reconhece uma instalação na raiz se o importador gerido já existir.
    parent = kit.parent / 'CLAUDE.md'
    if kit.name == 'kit' and parent.is_file():
        text = parent.read_text(encoding='utf-8')
        if START in text and '@kit/CLAUDE.md' in text:
            return kit.parent, 'kit/'
    return kit, ''


def sync(kit=KIT, check=False):
    base, prefix = target(kit)
    updates = {}
    for rel, expected in entries(kit, prefix).items():
        path = base / rel
        if not path.resolve().is_relative_to(base.resolve()) or path.is_symlink():
            raise ValueError(f'Caminho inesperado em {path}')
        current = path.read_text(encoding='utf-8') if path.exists() else ''
        if current == expected:
            continue
        if current:
            if current.count(START) != 1 or current.count(END) != 1 or current.index(START) >= current.index(END):
                raise ValueError(f'Preserva {path} e integra o bloco do kit antes de regenerar.')
            if rel == CURSOR and not current.startswith(HEADER):
                raise ValueError(f'Confirma o cabeçalho sempre ativo de {path}')
            block = expected[expected.index(START):expected.index(END)+len(END)]
            expected = current[:current.index(START)] + block + current[current.index(END)+len(END):]
        if current == expected:
            continue
        if check:
            raise ValueError(f'Instruções ausentes ou desatualizadas em {path}')
        updates[path] = expected
    for path, content in updates.items():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content, encoding='utf-8')


def package(destination):
    # Só entram ficheiros do kit. A raiz de trabalho contém também auditorias privadas.
    sync(check=True)
    names = ['CLAUDE.md', 'README.md', 'IA-Webflow.md', 'UI Kit.html', 'LF kit.html',
             'demo.html', 'index.html', 'lf-kit.css', 'lf-kit.js',
             'tests/interacoes.html', 'tests/interacoes.js', 'tests/instrucoes.py',
             'docs/prepare.py', 'docs/ai.py', 'docs/estilos-lf.json', 'docs/vendor/Chart-LICENSE.md',
             'docs/vendor/chart.umd.min.js']
    for pattern in ['docs/*.js', 'docs/*.css', 'docs/*.svg', 'icons/*.svg', 'img/*.jpg', 'img/*.png', 'img/*.svg']:
        names.extend(str(p.relative_to(KIT)) for p in sorted(KIT.glob(pattern)) if not p.name.startswith('.'))
    if destination.suffix != '.zip' or destination.exists():
        raise ValueError('Escolhe um novo ficheiro .zip para a entrega.')
    with ZipFile(destination, 'x', ZIP_DEFLATED) as z:
        for name, content in entries(KIT, 'kit/').items():
            z.writestr(name, content.encode('utf-8'))
        for name in names:
            path = KIT / name
            if not path.resolve().is_relative_to(KIT) or path.is_symlink():
                raise ValueError(name)
            z.write(path, 'kit/' + name)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--package', type=Path)
    args = parser.parse_args()
    if args.package:
        package(args.package)
    else:
        sync(check=True)
