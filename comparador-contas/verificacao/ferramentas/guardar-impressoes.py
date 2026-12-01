#!/usr/bin/env python3
"""Guarda em verificacao/impressoes.json as impressões digitais das fontes.

Uso: python3 guardar-impressoes.py AAAA-MM-DD novas1.json [novas2.json ...]

Cada ficheiro tem o objeto "novas" devolvido por um script do browser ({url: impressão}).
Só se guardam fontes que continuam em dados/fontes.json. Uma fonte com a mesma impressão
mantém a data em que foi vista pela primeira vez assim ("desde"). Corre-o só depois de rever
as fontes que mudaram, para a impressão guardada corresponder sempre a dados confirmados.
"""
import json, os, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
IMPR = os.path.join(AQUI, '..', 'impressoes.json')
FONTES = os.path.join(AQUI, '..', '..', 'dados', 'fontes.json')


def urls(x):
    if isinstance(x, str):
        return [x] if x.startswith('http') else []
    if isinstance(x, list):
        return [y for z in x for y in urls(z)]
    if isinstance(x, dict):
        return [y for z in x.values() for y in urls(z)]
    return []


def main():
    data, ficheiros = sys.argv[1], sys.argv[2:]
    atuais = set(urls(json.load(open(FONTES))['fontes']))
    impr = json.load(open(IMPR)) if os.path.exists(IMPR) else {}
    fontes = impr.get('fontes', {})
    novas = {}
    for f in ficheiros:
        d = json.load(open(f))
        novas.update(d.get('novas', d))
    mudaram = iguais = 0
    for u, fp in novas.items():
        if u not in atuais:
            continue
        antes = fontes.get(u)
        if antes and antes['fp'] == fp:
            antes['visto'] = data
            iguais += 1
        else:
            fontes[u] = {'fp': fp, 'desde': data, 'visto': data}
            mudaram += 1
    for u in list(fontes):
        if u not in atuais:
            del fontes[u]
    impr = {
        'nota': 'Impressão digital de cada fonte de dados/fontes.json na última verificação. '
                'PDF: texto completo. Página: valores em euros e percentagens e frases sobre comissões, '
                'isenções, cartões e campanhas. "desde": primeira verificação com esta impressão. '
                '"visto": última verificação. Gerado por ferramentas/guardar-impressoes.py.',
        'atualizado': data,
        'fontes': dict(sorted(fontes.items())),
    }
    open(IMPR, 'w').write(json.dumps(impr, ensure_ascii=False, indent=1) + '\n')
    faltam = sorted(atuais - set(fontes))
    print('iguais: %d, novas ou mudadas: %d, sem impressão: %d' % (iguais, mudaram, len(faltam)))
    for u in faltam:
        print('  sem impressão:', u)


if __name__ == '__main__':
    main()
