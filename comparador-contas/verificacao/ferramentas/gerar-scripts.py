#!/usr/bin/env python3
"""Gera os scripts do browser para a verificação quinzenal do comparador de contas.

Uso: python3 gerar-scripts.py PASTA_DE_SAIDA

Para cada domínio das fontes (dados/fontes.json) escreve PASTA/NN.js e PASTA/indice.txt.
O indice.txt diz, por domínio, que página abrir primeiro no browser (um PDF do próprio domínio
quando existe, porque os PDFs abertos diretamente não têm CSP e deixam importar o pdf.js).
Depois de abrir essa página, corre-se o NN.js com a ferramenta de JavaScript do browser.

Cada script devolve, por fonte:
- st, tipo e tamanho do texto
- miss: os números do texto de cada campo (t, premio, tags, perfis) que não aparecem na fonte.
  Quase sempre são valores calculados (com IS, por mês, por ano) ou escritos de outra forma.
  Os outros têm de ser vistos à mão.
- fp: a impressão digital da fonte (ver README da pasta)
- mudou: true quando fp é diferente da guardada em verificacao/impressoes.json, null quando
  ainda não havia impressão. Uma fonte que mudou tem de ser lida à mão, incluindo os campos
  só com texto ("Sim", "Grátis", etc.).
No fim devolve "novas": as impressões a guardar em impressoes.json com guardar-impressoes.py.
"""
import json, os, re, sys
from urllib.parse import urlparse

AQUI = os.path.dirname(os.path.abspath(__file__))
DADOS = os.path.join(AQUI, '..', '..', 'dados')
IMPR = os.path.join(AQUI, '..', 'impressoes.json')

NUM = re.compile(r'(\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+,\d+|\d+)\s*(€|%)?')


def numeros(s):
    out = set()
    for m in NUM.finditer(s):
        n, u = m.group(1), m.group(2)
        if '/' in s[max(0, m.start() - 1):m.start()] or s[m.end():m.end() + 1] == '/':
            continue  # partes de datas
        if ',' not in n and '.' not in n and (not u or int(n) < 10):
            continue  # inteiros pequenos sem unidade dão falsos alarmes
        out.add(n + (u or ''))
    return sorted(out)


def urls(x):
    if isinstance(x, str):
        return [x] if x.startswith('http') else []
    if isinstance(x, list):
        return [y for z in x for y in urls(z)]
    if isinstance(x, dict):
        return [y for z in x.values() for y in urls(z)]
    return []


RUNNER = r"""const J=%(jobs)s,FP=%(fp)s;window.__T=window.__T||{};
const P='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/build/';
function hh(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0')}
async function tx(u){const r=await fetch(u,{credentials:'include'});const b=await r.arrayBuffer();const hd=String.fromCharCode(...new Uint8Array(b.slice(0,5)));
if(hd.startsWith('%%PDF')){const pj=await import(P+'pdf.min.mjs');pj.GlobalWorkerOptions.workerSrc=P+'pdf.worker.min.mjs';const d=await pj.getDocument({data:b}).promise;let s='';for(let i=1;i<=d.numPages;i++){const c=await (await d.getPage(i)).getTextContent();s+=c.items.map(x=>x.str).join(' ')+'\n'}return [r.status,'pdf',s,s]}
const h=new TextDecoder().decode(b);const d=new DOMParser().parseFromString(h,'text/html');d.querySelectorAll('script,style,noscript,svg').forEach(e=>e.remove());const v=d.body?d.body.textContent:'';return [r.status,'html',v+' '+h,v]}
function fpr(k,v){v=v.replace(/\s+/g,' ').trim();if(k==='pdf')return 'p'+hh(v);const n=[...new Set(v.match(/[0-9][0-9.,]*\s?(€|%%|EUR)/g)||[])].sort().join('|');const f=[...new Set(v.split(/(?<=[.!?])\s+/).filter(x=>/comiss|isen|gr[áa]t|TANB|cart[ãa]o|manuten|campanha|oferta/i.test(x)&&x.length<400))].sort().join('|');return 'h'+hh(n)+hh(f)}
function has(s,t){t=t.replace(/[€%%]/g,'');const f=new Set([t,t.replace(/\./g,''),t.replace(/\./g,' '),t.replace(/\./g,'').replace(',','.'),t.replace(/\./g,'#').replace(',','.').replace(/#/g,',')]);for(const x of f){const re=new RegExp('(^|[^0-9.,])'+x.replace(/[.]/g,'\\.')+'(?![0-9]|[.,][0-9]*[1-9])');if(re.test(s))return true}return false}
const out={},novas={};for(const [u,js] of Object.entries(J)){try{const [st,k,s0,vis]=await tx(u);const s=s0.replace(/ | /g,' ').replace(/\s+/g,' ');window.__T[u]=s;const miss=[];for(const [a,f,ts] of js){const m=ts.filter(t=>!has(s,t));if(m.length)miss.push(a+'.'+f+': '+m.join(' '))}const fp=st===200?fpr(k,vis):null;if(fp)novas[u]=fp;out[u]={st,k,len:s.length,miss,fp,mudou:fp&&FP[u]?fp!==FP[u]:null}}catch(e){out[u]={erro:String(e).slice(0,150)}}}
out.novas=novas;out"""


def main():
    saida = sys.argv[1]
    os.makedirs(saida, exist_ok=True)
    F = json.load(open(os.path.join(DADOS, 'fontes.json')))['fontes']
    D = json.load(open(os.path.join(DADOS, 'contas.json')))['contas']
    impr = json.load(open(IMPR)).get('fontes', {}) if os.path.exists(IMPR) else {}
    jobs = {}
    for c in D:
        a = c['id']
        fo = F.get(a, {})
        itens = [(k, v.get('v', '') + ' | ' + v.get('s', '')) for k, v in c['t'].items()]
        if c.get('premio'):
            itens.append(('premio', c['premio']['t'] + ' | ' + c['premio']['s']))
        for t in c.get('tags', []):
            itens.append(('tags', t['t'] + ' | ' + t.get('s', '')))
        for p, pv in (c.get('perfis') or {}).items():
            itens.append(('perfis.' + p, json.dumps(pv, ensure_ascii=False)))
        for k, txt in itens:
            for u in urls(fo.get(k)):
                jobs.setdefault(u, []).append([a, k, numeros(txt)])
        # fontes sem números a procurar entram na mesma, para guardar a impressão
        for u in urls(fo):
            jobs.setdefault(u, [])
    por_dominio = {}
    for u, j in jobs.items():
        p = urlparse(u)
        por_dominio.setdefault(p.scheme + '://' + p.netloc, {})[u] = j
    linhas = []
    for i, (o, v) in enumerate(sorted(por_dominio.items())):
        pdf = [u for u in v if '.pdf' in u.lower() or 'getContent' in u]
        abrir = (pdf or sorted(v))[0]
        fp = {u: impr[u]['fp'] for u in v if u in impr}
        js = RUNNER % {'jobs': json.dumps(v, ensure_ascii=False, separators=(',', ':')),
                       'fp': json.dumps(fp, separators=(',', ':'))}
        open(os.path.join(saida, '%02d.js' % i), 'w').write(js)
        linhas.append('%02d  %s  fontes=%d  abrir=%s' % (i, o, len(v), abrir))
    open(os.path.join(saida, 'indice.txt'), 'w').write('\n'.join(linhas) + '\n')
    print('\n'.join(linhas))
    print('%d fontes em %d domínios' % (len(jobs), len(por_dominio)))


if __name__ == '__main__':
    main()
