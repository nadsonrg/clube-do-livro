/* Outros formatos além do EPUB. Todos viram capítulos de texto para o mesmo leitor,
   então marcações, progresso e anti-spoiler funcionam igual.
   - PDF: texto extraído com pdf.js (imagens do PDF não entram).
   - MOBI/PRC/AZW: Mobipocket sem DRM, compressão PalmDOC ou nenhuma (Huffman não).
   - TXT: divide por "Capítulo ..." ou em partes de tamanho parecido. */
window.Formats = (() => {
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  const kind = name => (name.match(/\.(epub|pdf|mobi|prc|azw3?|txt)$/i)?.[1] || '').toLowerCase().replace(/^(prc|azw3?)$/, 'mobi');
  const ACCEPT = '.epub,.pdf,.mobi,.prc,.azw,.azw3,.txt,application/epub+zip,application/pdf,text/plain';

  async function openBuffer(buf, type, name = '') {
    if (type === 'epub') return Epub.open(buf);
    if (type === 'pdf') return pdf(buf, name);
    if (type === 'mobi') return mobi(buf, name);
    if (type === 'txt') return txt(buf, name);
    throw new Error('Formato não suportado.');
  }

  /* ---------- TXT ---------- */
  function decode(buf) {
    const u = new TextDecoder('utf-8').decode(buf);
    return (u.match(/\uFFFD/g) || []).length > 5 ? new TextDecoder('windows-1252').decode(buf) : u;
  }
  const paras = t => t.split(/\n\s*\n/).map(p => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean).map(p => `<p>${esc(p)}</p>`).join('\n');
  async function txt(buf, name) {
    let t = decode(buf).replace(/\r\n?/g, '\n');
    if (!/\n\s*\n/.test(t)) t = t.replace(/\n/g, '\n\n');
    const head = /^[ \t]*((cap[ií]tulo|chapter|parte|livro)\b[^\n]{0,80})$/gim;
    const parts = []; let last = 0, lastTitle = null, m;
    while ((m = head.exec(t))) { if (m.index > last || lastTitle) parts.push([lastTitle, t.slice(last, m.index)]); lastTitle = m[1].trim(); last = head.lastIndex; }
    parts.push([lastTitle, t.slice(last)]);
    let chapters = parts.filter(([, b]) => b.trim()).map(([ti, b], i) => ({ title: ti || (i ? `Parte ${i + 1}` : 'Início'), html: (ti ? `<h2>${esc(ti)}</h2>` : '') + paras(b) }));
    if (chapters.length < 2) chapters = chunk(t);
    const title = name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
    return Epub.fromJson({ title, author: '', chapters });
  }
  function chunk(t, size = 15000) {
    const ps = t.split(/\n\s*\n/), out = []; let cur = [], len = 0;
    for (const p of ps) { cur.push(p); len += p.length; if (len > size) { out.push(cur); cur = []; len = 0; } }
    if (cur.length) out.push(cur);
    return out.map((c, i) => ({ title: `Parte ${i + 1}`, html: paras(c.join('\n\n')) }));
  }

  /* ---------- PDF (pdf.js carregado só quando precisa) ---------- */
  const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
  const script = src => new Promise((ok, no) => { if ([...document.scripts].some(s => s.src === src)) return ok(); const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Não consegui carregar o leitor de PDF.')); document.head.append(s); });
  async function pdf(buf, name) {
    await script(PDFJS + 'pdf.min.js');
    await script(PDFJS + 'pdf.worker.min.js'); // roda na própria página (sem worker externo)
    const lib = window.pdfjsLib; lib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
    const doc = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
    const info = (await doc.getMetadata().catch(() => ({})))?.info || {};
    // texto de cada página, reconstruindo linhas e parágrafos
    const pages = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const pg = await doc.getPage(i), tc = await pg.getTextContent();
      const lines = []; let line = null;
      for (const it of tc.items) {
        if (!('str' in it)) continue;
        const y = it.transform[5], h = Math.abs(it.transform[3]) || 10;
        if (!line || Math.abs(y - line.y) > h * .5) { line = { y, h, text: '', x: it.transform[4], right: 0 }; lines.push(line); }
        line.text += it.str; line.right = Math.max(line.right, it.transform[4] + (it.width || 0));
      }
      const maxR = Math.max(...lines.map(l => l.right), 1);
      let html = '', p = '';
      lines.forEach((l, k) => {
        const t = l.text.replace(/\s+/g, ' ').trim(); if (!t) return;
        if (/^\d{1,4}$/.test(t) && (k === 0 || k === lines.length - 1)) return; // número de página
        if (t.length < 80 && /^(cap[ií]tulo|chapter|parte|livro)\b/i.test(t)) { if (p) html += `<p>${esc(p.trim())}</p>\n`; p = ''; html += `<h2>${esc(t)}</h2>\n`; return; }
        const next = lines[k + 1], gap = next ? Math.abs(l.y - next.y) : 0;
        p = p.endsWith('-') ? p.slice(0, -1) + t : p + (p ? ' ' : '') + t;
        const end = !next || gap > l.h * 1.9 || (l.right < maxR * .78 && /[.!?:»"”]$/.test(t));
        if (end) { html += `<p>${esc(p.trim())}</p>\n`; p = ''; }
      });
      pages.push(html);
    }
    // capítulos pelo sumário do PDF; sem sumário, blocos de 8 páginas
    let marks = [];
    try {
      const ol = await doc.getOutline();
      for (const o of ol || []) { let d = o.dest; if (typeof d === 'string') d = await doc.getDestination(d); if (Array.isArray(d)) marks.push({ title: o.title, page: await doc.getPageIndex(d[0]) }); }
      marks = marks.filter((m, i, a) => i === 0 || m.page > a[i - 1].page);
    } catch { marks = []; }
    let chapters;
    if (marks.length >= 2) {
      if (marks[0].page > 0) marks.unshift({ title: 'Início', page: 0 });
      chapters = marks.map((m, i) => ({ title: m.title, html: pages.slice(m.page, marks[i + 1]?.page ?? pages.length).join('') }));
    } else if ((pages.join('').match(/<h2>/g) || []).length >= 2) { // títulos "Capítulo …" no texto
      const all = pages.join(''), parts = all.split(/(?=<h2>)/);
      chapters = parts.filter(x => x.replace(/<[^>]+>/g, '').trim()).map((x, i) => ({ title: (x.match(/^<h2>([^<]*)<\/h2>/)?.[1] || (i ? `Parte ${i + 1}` : 'Início')).replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>'), html: x }));
    } else {
      chapters = []; for (let i = 0; i < pages.length; i += 8) chapters.push({ title: `Páginas ${i + 1}–${Math.min(i + 8, pages.length)}`, html: pages.slice(i, i + 8).join('') });
    }
    if (!chapters.some(c => c.html.replace(/<[^>]+>/g, '').trim())) throw new Error('Este PDF não tem texto selecionável (pode ser só imagem escaneada).');
    // capa: miniatura da primeira página
    let cover;
    try { const pg = await doc.getPage(1), vp = pg.getViewport({ scale: 360 / pg.getViewport({ scale: 1 }).width }); const c = document.createElement('canvas'); c.width = vp.width; c.height = vp.height; await pg.render({ canvasContext: c.getContext('2d'), viewport: vp }).promise; cover = await Epub.thumb(c); } catch { }
    return Epub.fromJson({ title: info.Title || name.replace(/\.[^.]+$/, ''), author: info.Author || '', chapters, cover });
  }

  /* ---------- MOBI (Mobipocket / PalmDOC) ---------- */
  function palmdoc(src) {
    const out = []; let i = 0;
    while (i < src.length) {
      const c = src[i++];
      if (c === 0 || (c >= 9 && c <= 0x7f)) out.push(c);
      else if (c <= 8) { for (let k = 0; k < c && i < src.length; k++) out.push(src[i++]); }
      else if (c >= 0xc0) out.push(32, c ^ 0x80);
      else { const v = ((c << 8) | src[i++]) & 0x3fff, dist = v >> 3, n = (v & 7) + 3; for (let k = 0; k < n; k++) out.push(out[out.length - dist]); }
    }
    return new Uint8Array(out);
  }
  function trailing(d, flags) {
    let size = d.length;
    const entry = end => { let r = 0, bit = 0, p = end; while (p > 0) { const v = d[--p]; r |= (v & 0x7f) << bit; bit += 7; if (v & 0x80 || bit >= 28) break; } return r; };
    for (let f = flags >> 1; f; f >>= 1) if (f & 1) size -= entry(size);
    if (flags & 1) size -= (d[size - 1] & 3) + 1;
    return d.subarray(0, Math.max(0, size));
  }
  async function mobi(buf, name) {
    const b = new Uint8Array(buf), v = new DataView(buf);
    if (new TextDecoder().decode(b.subarray(60, 68)) !== 'BOOKMOBI' && new TextDecoder().decode(b.subarray(60, 68)) !== 'TEXtREAd') throw new Error('Este arquivo não parece um MOBI.');
    const n = v.getUint16(76), rec = i => { const s = v.getUint32(78 + i * 8), e = i + 1 < n ? v.getUint32(78 + (i + 1) * 8) : b.length; return b.subarray(s, e); };
    const r0 = rec(0), d0 = new DataView(r0.buffer, r0.byteOffset, r0.byteLength);
    const comp = d0.getUint16(0), count = d0.getUint16(8), enc = d0.getUint16(12);
    if (enc) throw new Error('Este livro tem DRM (proteção) e não pode ser aberto.');
    if (comp === 17480) throw new Error('Este MOBI usa compressão Huffman, que ainda não abrimos. Tente um EPUB.');
    let title = name.replace(/\.[^.]+$/, ''), author = '', utf8 = true, flags = 0, firstImg = 0, coverIdx = -1;
    const isMobi = new TextDecoder().decode(r0.subarray(16, 20)) === 'MOBI';
    if (isMobi) {
      const hl = d0.getUint32(20); utf8 = d0.getUint32(28) === 65001;
      firstImg = d0.getUint32(0x6c);
      if (hl >= 0xe4) flags = d0.getUint16(0xf2);
      const no = d0.getUint32(0x54), nl = d0.getUint32(0x58); if (nl) title = new TextDecoder(utf8 ? 'utf-8' : 'windows-1252').decode(r0.subarray(no, no + nl));
      if (d0.getUint32(0x80) & 0x40) { // EXTH: autor (100), título (503), capa (201)
        let p = 16 + hl; const cnt = d0.getUint32(p + 8); p += 12;
        for (let k = 0; k < cnt && p + 8 <= r0.length; k++) {
          const t = d0.getUint32(p), l = d0.getUint32(p + 4), data = r0.subarray(p + 8, p + l);
          const str = () => new TextDecoder(utf8 ? 'utf-8' : 'windows-1252').decode(data);
          if (t === 100) author = str(); if (t === 503) title = str(); if (t === 201) coverIdx = new DataView(data.buffer, data.byteOffset).getUint32(0);
          p += l;
        }
      }
    }
    const parts = [];
    for (let i = 1; i <= count && i < n; i++) { const d = trailing(rec(i), flags); parts.push(comp === 2 ? palmdoc(d) : d); }
    const all = new Uint8Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
    let html = new TextDecoder(utf8 ? 'utf-8' : 'windows-1252').decode(all);
    // imagens: recindex aponta para os registros depois do texto
    const blobs = {};
    const img = idx => { const k = firstImg + idx - 1; if (!blobs[k] && k > 0 && k < n) { const r = rec(k); blobs[k] = URL.createObjectURL(new Blob([r])); } return blobs[k] || ''; };
    html = html.replace(/recindex=["']?0*(\d+)["']?/gi, (_, x) => `src="${img(+x)}"`);
    const chunks = html.split(/<mbp:pagebreak\s*\/?>/i).filter(c => c.replace(/<[^>]+>/g, '').trim() || /<img/i.test(c));
    const chapters = chunks.map((c, i) => { const h = c.match(/<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]>/i); return { title: h ? h[1].replace(/<[^>]+>/g, '').trim() : `Parte ${i + 1}`, html: c }; });
    let cover; if (coverIdx >= 0) try { cover = await Epub.thumb(new Blob([rec(firstImg + coverIdx)])); } catch { }
    return Epub.fromJson({ title, author, chapters: chapters.length ? chapters : [{ title, html }], cover });
  }
  return { openBuffer, kind, ACCEPT };
})();
