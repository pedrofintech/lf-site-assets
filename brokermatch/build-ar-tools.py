#!/usr/bin/env python3
"""Gera brokermatch/ar-tools.js (so ASCII) a partir de ar-tools.src.js.

Uso: python3 brokermatch/build-ar-tools.py
O ficheiro publicado nao tem carateres arabes diretos (ficam como \\uXXXX),
para nao depender da codificacao com que o browser le o script.
"""
import os, re
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, 'ar-tools.src.js'), encoding='utf-8').read()
# cabecalho curto no ficheiro publicado
body = re.sub(r'^/\*!.*?\*/\s*', '', src, count=1, flags=re.S)
head = '/*! BrokerMatch ar-tools - gerado de brokermatch/ar-tools.src.js. Nao editar a mao. */\n'
out = []
for ch in head + body:
    o = ord(ch)
    if o < 128:
        out.append(ch)
    elif o <= 0xFFFF:
        out.append('\\u%04x' % o)
    else:
        o -= 0x10000
        out.append('\\u%04x\\u%04x' % (0xD800 + (o >> 10), 0xDC00 + (o & 0x3FF)))
open(os.path.join(here, 'ar-tools.js'), 'w', encoding='ascii', newline='\n').write(''.join(out))
print('ar-tools.js', len(''.join(out)), 'bytes')
