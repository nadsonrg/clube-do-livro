#!/usr/bin/env python3
"""Baixa os posts mais recentes do Instagram do clube para dentro do site publicado.

O feed vem do Behold (behold.so), que lê o Instagram pela API oficial depois que a dona
da conta autoriza uma vez. A URL do feed fica na variável BEHOLD_FEED_URL do repositório
(Settings → Secrets and variables → Actions → Variables).

Roda no GitHub Actions, uma vez por dia e a cada publicação:
- busca o feed JSON (1 acesso por dia, bem abaixo do limite do plano grátis);
- copia as fotos para site/insta/, assim o app não depende de sites de fora
  (a política de segurança continua só com o próprio site) e funciona offline;
- escreve site/insta/feed.json só com o necessário.
Se algo der errado, avisa no log e o site é publicado mesmo assim (o app mostra só o link do perfil).

Uso: python3 tools/insta.py [pasta_do_site]
"""
import json, os, re, sys, urllib.request
from pathlib import Path

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else 'site') / 'insta'
URL = os.environ.get('BEHOLD_FEED_URL', '').strip()
MAX = 9
UA = {'User-Agent': 'clube-do-livro-build/1.0'}


def get(url, limit):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=30) as r:
        data = r.read(limit + 1)
    if len(data) > limit:
        raise ValueError('resposta grande demais')
    return data


def pick_img(p):
    sizes = p.get('sizes') or {}
    for k in ('medium', 'large', 'small', 'full'):
        u = (sizes.get(k) or {}).get('mediaUrl')
        if u:
            return u
    if p.get('mediaType') == 'VIDEO':
        return p.get('thumbnailUrl')
    return p.get('mediaUrl') or p.get('thumbnailUrl')


def main():
    if not URL:
        print('insta: BEHOLD_FEED_URL não configurada; pulando.')
        return
    if not re.fullmatch(r'https://feeds\.behold\.so/[A-Za-z0-9_-]{6,80}', URL):
        print('insta: BEHOLD_FEED_URL não parece um feed do Behold (https://feeds.behold.so/...); pulando.')
        return
    raw = json.loads(get(URL, 3_000_000))
    posts = raw.get('posts') if isinstance(raw, dict) else raw
    if not isinstance(posts, list):
        raise ValueError('formato de feed inesperado')
    OUT.mkdir(parents=True, exist_ok=True)
    out = []
    for p in posts:
        if len(out) >= MAX:
            break
        link = str(p.get('permalink') or '')
        if not re.match(r'https://(www\.)?instagram\.com/', link):
            continue
        img = pick_img(p)
        if not img or not str(img).startswith('https://'):
            continue
        try:
            data = get(img, 4_000_000)
        except Exception as e:  # uma foto que falha não derruba as outras
            print('insta: foto não baixou:', e)
            continue
        if not (data[:3] == b'\xff\xd8\xff' or data[:8] == b'\x89PNG\r\n\x1a\n' or data[8:12] == b'WEBP'):
            continue
        ext = 'png' if data[:4] == b'\x89PNG' else 'webp' if data[8:12] == b'WEBP' else 'jpg'
        name = f'{len(out) + 1}.{ext}'
        (OUT / name).write_bytes(data)
        cap = str(p.get('prunedCaption') or p.get('caption') or '')
        out.append({
            'url': link,
            'img': f'insta/{name}',
            'cap': cap[:300],
            'at': str(p.get('timestamp') or '')[:25],
            'type': str(p.get('mediaType') or '')[:20],
        })
    user = raw.get('username') if isinstance(raw, dict) else None
    feed = {'user': str(user or 'umblogeumlivro')[:40], 'posts': out}
    (OUT / 'feed.json').write_text(json.dumps(feed, ensure_ascii=False), encoding='utf-8')
    print(f'insta: {len(out)} posts salvos.')


if __name__ == '__main__':
    try:
        main()
    except Exception as e:
        print('insta: não foi possível atualizar o feed agora:', e)
