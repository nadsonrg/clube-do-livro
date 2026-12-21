/* Leitor de EPUB do Clube do Livro.
   - Abre o EPUB com JSZip, lê o OPF (spine) e o sumário (nav ou ncx).
   - Limpa o XHTML de cada capítulo (sem scripts, estilos ou eventos).
   - Posição = (capítulo, deslocamento em caracteres do texto do capítulo).
     Isso independe de fonte, tamanho e tela, como a CFI do EPUB. */
window.Epub = (() => {
  const OK = new Set(['P','DIV','SPAN','EM','I','B','STRONG','BR','H1','H2','H3','H4','H5','H6','BLOCKQUOTE','UL','OL','LI','IMG','SUP','SUB','SMALL','HR','SECTION','ARTICLE','A','FIGURE','FIGCAPTION','CITE','Q','PRE','CODE','TABLE','TBODY','TR','TD','TH','THEAD','ABBR','U','S']);
  const dir = p => p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '';
  const join = (base, rel) => {
    const out = [];
    for (const s of (base + rel).split('/')) { if (s === '..') out.pop(); else if (s && s !== '.') out.push(s); }
    return out.join('/');
  };
  const xml = s => new DOMParser().parseFromString(s, 'application/xml');
  const q = (doc, tag) => [...doc.getElementsByTagNameNS('*', tag)];

  async function open(buf) {
    const zip = await JSZip.loadAsync(buf);
    const cont = xml(await zip.file('META-INF/container.xml').async('string'));
    const opfPath = q(cont, 'rootfile')[0].getAttribute('full-path');
    const base = dir(opfPath);
    const opf = xml(await zip.file(opfPath).async('string'));
    const meta = n => (q(opf, n)[0]?.textContent || '').trim();
    const man = {};
    for (const it of q(opf, 'item')) man[it.getAttribute('id')] = { href: join(base, decodeURIComponent(it.getAttribute('href'))), type: it.getAttribute('media-type'), props: it.getAttribute('properties') || '' };
    const spine = q(opf, 'itemref').map(r => man[r.getAttribute('idref')]).filter(x => x && /html/.test(x.type));
    // sumário
    const labels = {};
    const navItem = Object.values(man).find(m => m.props.includes('nav'));
    try {
      if (navItem) {
        const nd = new DOMParser().parseFromString(await zip.file(navItem.href).async('string'), 'application/xhtml+xml');
        for (const a of q(nd, 'a')) { const h = join(dir(navItem.href), decodeURIComponent((a.getAttribute('href') || '').split('#')[0])); if (!labels[h]) labels[h] = a.textContent.replace(/\s+/g, ' ').trim(); }
      } else {
        const ncx = Object.values(man).find(m => /ncx/.test(m.type));
        if (ncx) {
          const nd = xml(await zip.file(ncx.href).async('string'));
          for (const np of q(nd, 'navPoint')) { const src = q(np, 'content')[0]?.getAttribute('src') || ''; const h = join(dir(ncx.href), decodeURIComponent(src.split('#')[0])); if (!labels[h]) labels[h] = q(np, 'text')[0]?.textContent.trim(); }
        }
      }
    } catch (e) { console.warn('sumário', e); }
    const book = { zip, title: meta('title') || 'Sem título', author: meta('creator') || '', chapters: [], blobs: {} };
    try { book.cover = await findCover(zip, opf, man, base, spine); } catch (e) { console.warn('capa', e); }
    // capítulos: limpa e mede o texto
    for (const it of spine) {
      const f = zip.file(it.href); if (!f) continue;
      const html = await clean(book, await f.async('string'), it.href);
      const tmp = document.createElement('div'); tmp.innerHTML = html;
      const text = tmp.textContent;
      if (!text.trim() && !tmp.querySelector('img')) continue;
      // a página de capa já vira a capa do livro: não precisa ser um capítulo
      if (book.cover && !book.chapters.length && text.trim().length < 40 && tmp.querySelectorAll('img').length <= 1) continue;
      let title = labels[it.href] || tmp.querySelector('h1,h2,h3')?.textContent.replace(/\s+/g, ' ').trim() || '';
      book.chapters.push({ href: it.href, html, len: text.length, title });
    }
    book.chapters.forEach((c, i) => { if (!c.title) c.title = 'Parte ' + (i + 1); });
    let acc = 0; for (const c of book.chapters) { c.start = acc; acc += c.len; }
    book.total = acc || 1;
    return book;
  }

  // capa: cover-image (EPUB 3), <meta name="cover"> (EPUB 2), <guide type="cover">, página de capa, ou imagem chamada "cover"/"capa"
  async function findCover(zip, opf, man, base, spine) {
    const items = Object.values(man), isImg = m => m && /^image\//.test(m.type);
    const mc = q(opf, 'meta').find(m => m.getAttribute('name') === 'cover')?.getAttribute('content');
    let href = items.find(m => m.props.split(/\s+/).includes('cover-image'))?.href
      || (isImg(man[mc]) && man[mc].href) || (mc && items.find(m => isImg(m) && m.href.endsWith(mc))?.href);
    const fromPage = async ph => {
      const f = zip.file(ph); if (!f) return null;
      const d = new DOMParser().parseFromString(await f.async('string'), 'text/html');
      if ((d.body?.textContent || '').trim().length > 300) return null;
      const src = d.querySelector('img')?.getAttribute('src') || [...d.getElementsByTagName('image')].map(i => i.getAttribute('xlink:href') || i.getAttribute('href'))[0];
      return src ? join(dir(ph), decodeURIComponent(src.split('#')[0])) : null;
    };
    if (!href) { const g = q(opf, 'reference').find(r => /cover/i.test(r.getAttribute('type') || '')); if (g) { const ph = join(base, decodeURIComponent(g.getAttribute('href').split('#')[0])); href = man && isImg(items.find(m => m.href === ph)) ? ph : await fromPage(ph); } }
    if (!href) { const c = items.find(m => /html/.test(m.type) && /cover|capa/i.test(m.href)); if (c) href = await fromPage(c.href); }
    if (!href && spine[0]) href = await fromPage(spine[0].href);
    if (!href) href = items.find(m => isImg(m) && /cover|capa|front/i.test(m.href))?.href;
    if (!href || !zip.file(href)) return undefined;
    const type = items.find(m => m.href === href)?.type || (/\.png$/i.test(href) ? 'image/png' : /\.svg$/i.test(href) ? 'image/svg+xml' : /\.gif$/i.test(href) ? 'image/gif' : /\.webp$/i.test(href) ? 'image/webp' : 'image/jpeg');
    return thumb(new Blob([await zip.file(href).async('arraybuffer')], { type }));
  }

  // miniatura da capa (JPEG pequeno, cabe no armazenamento do aparelho). Usa <img>, que funciona no Safari/iPad também.
  const loadImage = blob => new Promise((ok, no) => { const u = URL.createObjectURL(blob), i = new Image(); i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 1000); }; i.onerror = () => { URL.revokeObjectURL(u); no(new Error('imagem inválida')); }; i.src = u; });
  async function thumb(src, w = 480) {
    const img = src instanceof HTMLCanvasElement ? src : await loadImage(src);
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height; if (!iw || !ih) throw new Error('imagem vazia');
    const c = document.createElement('canvas'); c.width = Math.min(w, iw); c.height = Math.round(ih * c.width / iw);
    const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .85);
  }

  async function clean(book, src, href) {
    let doc = new DOMParser().parseFromString(src, 'application/xhtml+xml');
    if (doc.querySelector('parsererror')) doc = new DOMParser().parseFromString(src, 'text/html');
    const body = doc.body || q(doc, 'body')[0]; if (!body) return '';
    const out = document.createElement('div');
    const walk = (n, into) => {
      for (const c of [...n.childNodes]) {
        if (c.nodeType === 3) { into.appendChild(document.createTextNode(c.nodeValue)); continue; }
        if (c.nodeType !== 1) continue;
        const tag = c.localName.toUpperCase();
        if (['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','FORM','INPUT','BUTTON','LINK','META','SVG','VIDEO','AUDIO'].includes(tag)) continue;
        if (!OK.has(tag)) { walk(c, into); continue; }
        const el = document.createElement(tag === 'A' ? 'span' : tag);
        if (tag === 'IMG') {
          const s = c.getAttribute('src') || c.getAttribute('recindex') || '';
          if (/^blob:/.test(s)) el.setAttribute('src', s); else if (s) el.dataset.src = join(dir(href), decodeURIComponent(s));
          el.alt = c.getAttribute('alt') || '';
        }
        const cls = (c.getAttribute('class') || '').split(/\s+/).filter(x => x === 'num');
        if (cls.length) el.className = cls.join(' ');
        into.appendChild(el); walk(c, el);
      }
    };
    walk(body, out);
    // imagens do EPUB viram blob: (permitido no app)
    for (const img of out.querySelectorAll('img[data-src]')) {
      const p = img.dataset.src;
      if (!book.blobs[p] && book.zip) { const f = book.zip.file(p); if (f) book.blobs[p] = URL.createObjectURL(await f.async('blob')); }
      if (book.blobs[p]) img.setAttribute('src', book.blobs[p]); else img.remove();
      img.removeAttribute('data-src');
    }
    return out.innerHTML;
  }

  // Livro já dividido em capítulos (JSON) — passa pela mesma limpeza do EPUB.
  async function fromJson(data) {
    const book = { title: data.title, author: data.author, chapters: [], blobs: {}, cover: data.cover };
    for (const c of data.chapters) {
      const html = await clean(book, '<html><body>' + c.html + '</body></html>', '');
      const tmp = document.createElement('div'); tmp.innerHTML = html;
      if (!tmp.textContent.trim() && !tmp.querySelector('img')) continue;
      book.chapters.push({ html, len: tmp.textContent.length, title: c.title });
    }
    let acc = 0; for (const c of book.chapters) { c.start = acc; acc += c.len; }
    book.total = acc || 1; return book;
  }

  /* ---------- texto <-> DOM ---------- */
  function texts(root) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentNode.closest('.bdg,.r-x') ? 2 : 1 });
    const a = []; let n; while ((n = w.nextNode())) a.push(n); return a;
  }
  function offsetOf(root, node, off) {
    if (node.nodeType !== 3) { // ponto entre elementos: converte para o primeiro texto depois
      const r = document.createRange(); r.setStart(node, off); r.collapse(true);
      let acc = 0; for (const t of texts(root)) { const tr = document.createRange(); tr.selectNodeContents(t); if (r.compareBoundaryPoints(Range.START_TO_START, tr) <= 0) return acc; acc += t.length; } return acc;
    }
    let acc = 0; for (const t of texts(root)) { if (t === node) return acc + off; acc += t.length; } return acc;
  }
  function pointAt(root, offset) {
    let acc = 0; const ts = texts(root);
    for (const t of ts) { if (offset <= acc + t.length) return [t, Math.max(0, offset - acc)]; acc += t.length; }
    const last = ts[ts.length - 1]; return last ? [last, last.length] : [root, 0];
  }
  function rangeOf(root, s, e) { const r = document.createRange(); r.setStart(...pointAt(root, s)); r.setEnd(...pointAt(root, e)); return r; }
  // Âncora robusta: tenta o deslocamento salvo; se o texto não bate, procura a citação.
  function locate(text, a) {
    if (a.start != null && text.slice(a.start, a.end) === a.quote) return [a.start, a.end];
    const norm = s => s.replace(/\s+/g, ' ');
    let k = text.indexOf(a.quote);
    if (k < 0) { const nt = norm(text), nq = norm(a.quote); k = nt.indexOf(nq); if (k < 0) return null; return [k, k + nq.length]; }
    return [k, k + a.quote.length];
  }
  // Envolve um intervalo em <mark>, dividindo os nós de texto.
  function wrap(root, s, e, make) {
    const marks = []; let acc = 0;
    for (const t of texts(root)) {
      const ts = acc, te = acc + t.length; acc = te;
      if (te <= s || ts >= e || !t.nodeValue.trim() && t.parentNode === root) continue;
      let node = t; const a = Math.max(s, ts) - ts, b = Math.min(e, te) - ts;
      if (b <= a) continue;
      if (a > 0) node = node.splitText(a);
      if (b - a < node.length) node.splitText(b - a);
      const m = make(); node.parentNode.insertBefore(m, node); m.appendChild(node); marks.push(m);
    }
    return marks;
  }
  return { open, fromJson, thumb, texts, offsetOf, pointAt, rangeOf, locate, wrap };
})();
