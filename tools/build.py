#!/usr/bin/env python3
"""Monta o site para publicar (pasta site/ por padrão).

- copia app/;
- escreve config.js a partir das variáveis SUPABASE_URL e SUPABASE_ANON_KEY, se existirem
  (senão usa o config.js do repositório; vazio = modo demonstração);
- recusa a chave secreta (service_role / sb_secret_), que nunca pode ir para o navegador;
- põe a política de segurança do conteúdo (CSP): o navegador só carrega scripts do próprio site
  e só conversa com o seu projeto Supabase;
- muda a versão do cache offline, para todo mundo receber a versão nova.

Uso: python3 tools/build.py [pasta_de_saida]
"""
import base64, hashlib, json, os, re, shutil, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'app'
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'site'


def fail(msg):
    sys.exit('ERRO: ' + msg)


def check_key(key):
    if key.startswith('sb_secret_'):
        fail('essa é a chave SECRETA do Supabase. Use a chave pública (publishable / anon).')
    if key.count('.') == 2:  # JWT antigo (anon / service_role)
        try:
            part = key.split('.')[1]
            payload = json.loads(base64.urlsafe_b64decode(part + '=' * (-len(part) % 4)))
        except Exception:
            fail('a chave do Supabase não parece válida.')
        if payload.get('role') != 'anon':
            fail('essa chave não é a "anon public" (role=%s). Nunca publique a service_role.' % payload.get('role'))
    elif not key.startswith('sb_publishable_'):
        fail('a chave do Supabase não parece válida (esperado: anon public ou sb_publishable_...).')
    if not re.fullmatch(r'[A-Za-z0-9._-]{20,2000}', key):
        fail('a chave do Supabase tem caracteres inesperados.')


shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(SRC, OUT, ignore=shutil.ignore_patterns('*.stub', '.DS_Store', 'Thumbs.db'))

url = os.environ.get('SUPABASE_URL', '').strip().rstrip('/')
key = os.environ.get('SUPABASE_ANON_KEY', '').strip()
cfg = OUT / 'config.js'
if url or key:
    if not (url and key):
        fail('defina as duas variáveis: SUPABASE_URL e SUPABASE_ANON_KEY.')
else:  # usa o que estiver no config.js do repositório
    txt = cfg.read_text(encoding='utf-8')
    m_url = re.search(r"supabaseUrl:\s*'([^']*)'", txt)
    m_key = re.search(r"supabaseKey:\s*'([^']*)'", txt)
    url, key = (m_url.group(1) if m_url else '').rstrip('/'), (m_key.group(1) if m_key else '')

if url:
    if not re.fullmatch(r'https://[a-z0-9-]+\.supabase\.(co|in)', url):
        fail('SUPABASE_URL inválida. Use o "Project URL", como https://abcdefgh.supabase.co')
    check_key(key)
    cfg.write_text('/* gerado por tools/build.py */\nwindow.CDL_CONFIG = %s;\n' % json.dumps({'supabaseUrl': url, 'supabaseKey': key}), encoding='utf-8')
    host = url.split('//', 1)[1]
    connect = f"'self' https://{host} wss://{host}"
    print('modo nuvem:', host)
else:
    connect = "'self'"
    print('modo demonstração (sem Supabase)')

csp = '; '.join([
    "default-src 'self'",
    "script-src 'self' https://cdnjs.cloudflare.com",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: blob:",
    f"connect-src {connect}",
    "worker-src 'self' blob: https://cdnjs.cloudflare.com",
    "manifest-src 'self'",
    "media-src 'self' blob:",
    "frame-src 'none'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
])
idx = OUT / 'index.html'
html = idx.read_text(encoding='utf-8')
if '<!--CSP-->' not in html:
    fail('index.html sem o marcador <!--CSP-->')
idx.write_text(html.replace('<!--CSP-->', f'<meta http-equiv="Content-Security-Policy" content="{csp}">'), encoding='utf-8')

# versão do cache offline = impressão digital dos arquivos
h = hashlib.sha256()
for f in sorted(OUT.rglob('*')):
    if f.is_file():
        h.update(str(f.relative_to(OUT)).encode()); h.update(f.read_bytes())
sw = OUT / 'sw.js'
sw.write_text(sw.read_text(encoding='utf-8').replace("const VERSION = 'cdl-v1';", f"const VERSION = 'cdl-{h.hexdigest()[:12]}';"), encoding='utf-8')
(OUT / '.nojekyll').write_text('')
print('site pronto em', OUT)
