"""Gera um EPUB 3 limpo de Dom Casmurro (Machado de Assis, 1899, dominio publico)
a partir do HTML do Projeto Gutenberg (via GITenberg). Uso: python3 build_epub.py entrada.htm saida.epub [capa.jpg]"""
import re, sys, zipfile, html

src = open(sys.argv[1], encoding="utf-8").read()
body = src[src.index('<h5><a name="I" id="I">'):src.index('<h4>FIM</h4>')]
parts = re.split(r'<h5><a name="([IVXLC]+)" id="[IVXLC]+">[IVXLC]+</a></h5>', body)[1:]
chapters = []
for num, chunk in zip(parts[0::2], parts[1::2]):
    m = re.search(r'<h4>(.*?)</h4>', chunk, re.S)
    title = re.sub(r'<[^>]+>', '', m.group(1)).strip()
    text = chunk[m.end():]
    text = re.sub(r'<a [^>]*>(.*?)</a>', r'\1', text, flags=re.S)
    text = re.sub(r'<(?!/?(p|i|em|b|br|blockquote|div)\b)[^>]+>', '', text)
    text = re.sub(r'<(p|div|blockquote)\s[^>]*>', r'<\1>', text)
    text = re.sub(r'\s*\r?\n\s*', ' ', text).replace('</p> <p>', '</p>\n<p>')
    text = html.unescape(text).replace('&', '&amp;').replace('&amp;amp;', '&amp;')
    chapters.append((num, title, text.strip()))
print(len(chapters), "capitulos")

def xhtml(n, num, title, text):
    return f'''<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="pt" xml:lang="pt">
<head><meta charset="utf-8"/><title>{num}. {html.escape(title)}</title><link rel="stylesheet" href="style.css"/></head>
<body><section epub:type="chapter" id="c{n}"><h2><span class="num">{num}</span> {html.escape(title)}</h2>
{text}
</section></body></html>'''

COVER = sys.argv[3] if len(sys.argv) > 3 else None
uid = "urn:uuid:7b1c3c9e-1899-4d0c-9a55-dom-casmurro"
manifest = "\n".join(f'<item id="c{i}" href="c{i}.xhtml" media-type="application/xhtml+xml"/>' for i in range(len(chapters)))
spine = "\n".join(f'<itemref idref="c{i}"/>' for i in range(len(chapters)))
opf = f'''<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="uid" xml:lang="pt">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="uid">{uid}</dc:identifier><dc:title>Dom Casmurro</dc:title><dc:creator>Machado de Assis</dc:creator>
<dc:language>pt</dc:language><dc:date>1899</dc:date><dc:rights>Dominio publico</dc:rights><dc:source>Projeto Gutenberg #55752</dc:source>
<meta property="dcterms:modified">2026-12-21T00:00:00Z</meta></metadata>
<manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>
<item id="css" href="style.css" media-type="text/css"/>
{'<item id="cover-img" href="cover.jpg" media-type="image/jpeg" properties="cover-image"/>' if COVER else ''}
{manifest}</manifest><spine>{spine}</spine></package>'''
nav = '''<?xml version="1.0" encoding="utf-8"?><!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="pt"><head><title>Indice</title></head>
<body><nav epub:type="toc"><h1>Indice</h1><ol>''' + "".join(
    f'<li><a href="c{i}.xhtml">{n}. {html.escape(t)}</a></li>' for i, (n, t, _) in enumerate(chapters)) + '</ol></nav></body></html>'
css = "h2{font-size:1.25em;margin:1em 0 1.2em;text-align:center;font-weight:600}h2 .num{display:block;font-size:.8em;opacity:.55;letter-spacing:.05em}p{margin:0;text-indent:1.4em;text-align:justify}h2+p{text-indent:0}"

with zipfile.ZipFile(sys.argv[2], "w") as z:
    z.writestr("mimetype", "application/epub+zip", compress_type=zipfile.ZIP_STORED)
    z.writestr("META-INF/container.xml", '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>', compress_type=zipfile.ZIP_DEFLATED)
    z.writestr("OEBPS/content.opf", opf, compress_type=zipfile.ZIP_DEFLATED)
    z.writestr("OEBPS/nav.xhtml", nav, compress_type=zipfile.ZIP_DEFLATED)
    z.writestr("OEBPS/style.css", css, compress_type=zipfile.ZIP_DEFLATED)
    if COVER:
        z.write(COVER, "OEBPS/cover.jpg", compress_type=zipfile.ZIP_STORED)
    for i, (n, t, txt) in enumerate(chapters):
        z.writestr(f"OEBPS/c{i}.xhtml", xhtml(i, n, t, txt), compress_type=zipfile.ZIP_DEFLATED)
