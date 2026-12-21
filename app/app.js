/* Clube do Livro — protótipo navegável.
   Dados ficam neste aparelho (localStorage + IndexedDB). Os outros membros são simulados.
   Na próxima etapa esta camada de dados (S, save) passa para o Supabase. */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const H = 3600e3;

/* ---------- ícones (traço, estilo das artes) ---------- */
const P = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.6c2.6-.2 4.7 1.4 5.5 4.4"/>',
  book: '<path d="M2 5.5C4.5 4 8 4 12 6c4-2 7.5-2 10-.5V19c-2.5-1.5-6-1.5-10 .5-4-2-7.5-2-10-.5z"/><path d="M12 6v13.5"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  shelf: '<path d="M3 20h18"/><rect x="4" y="5" width="3.5" height="15" rx="1"/><rect x="8.5" y="3" width="3.5" height="17" rx="1"/><path d="M14 6.6l3.3-.9 3.2 13.6-3.3.8z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1"/><circle cx="3.5" cy="12" r="1"/><circle cx="3.5" cy="18" r="1"/>',
  aa: '<path d="M3 19l5-13 5 13M4.8 14.5h6.4"/><path d="M14.5 19l3.2-8.5L21 19M15.6 16h4.2"/>',
  note: '<path d="M5 3h10l4 4v14H5z"/><path d="M8 11h8M8 15h8M8 7h4"/>',
  pen: '<path d="M14 4l6 6L9 21H3v-6z"/><path d="M12 6l6 6"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.5"/>',
  heart: '<path d="M12 20s-8-4.8-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6.2-8 11-8 11z"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
  send: '<path d="M4 12l16-8-6 17-3-7z"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  out: '<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  bm: '<path d="M6 3h12v18l-6-4.5L6 21z"/>',
  pencil: '<path d="M4 20l1-5L16 4l4 4L9 19z"/><path d="M14 6l4 4"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
  play: '<path d="M7 4.5v15l13-7.5z"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

/* ---------- dados ---------- */
const KEY = 'cdl.v1';
const COLORS = ['#3C5A6E', '#C85A32', '#4E6E58', '#9B4D6C', '#B07D2B', '#5C4B8A', '#2F7A78', '#A2453C'];
const REACTS = ['❤️', '😂', '😮', '😢', '👏', '🤔'];
const HL = { amarelo: '#f2c94c', verde: '#7fb38a', azul: '#7ea6c4', rosa: '#e79aa6' };
const TYPE = { highlight: 'Destaque', comment: 'Comentário', attention: 'Atenção', reaction: 'Reação', underline: 'Lápis', strike: 'Riscado' };
const listPt = a => { try { return new Intl.ListFormat('pt-BR', { type: 'conjunction' }).format(a); } catch { return a.join(', '); } };

function seed() {
  const now = Date.now();
  const names = ['Rafael', 'Lucas', 'Paulo', 'Juliana', 'Bia', 'Marcos', 'Diego', 'Carla'];
  const pct = [78, 12, 34, 41, 27, 55, 22, 63];
  const members = names.map((n, i) => ({ id: 'm' + (i + 1), name: n, img: `img/m${i + 1}.jpg`, color: COLORS[i], now: i === 4 || i === 7, seen: now - [5, 30, 2, 1, 0, 9, 50, 0][i] * H * .4 }));
  const progress = {}; members.forEach((m, i) => progress[m.id] = { dom: { pct: pct[i], pos: null, at: m.seen } });
  const mk = (id, userId, ch, quote, type, text, h, reactions = {}, replies = [], color) => ({ id, bookId: 'dom', userId, ch, quote, start: null, end: null, type, text, color, at: now - h * H, reactions, replies });
  const rp = (userId, text, h) => ({ id: uid(), userId, text, at: now - h * H });
  return {
    v: 1, me: null, admin: true, spoil: false,
    club: { name: 'Clube do Livro', code: 'MACHADO1899', meet: { date: '2027-01-09', time: '19:30', place: 'Local a combinar' } },
    members,
    books: [
      { id: 'dom', title: 'Dom Casmurro', author: 'Machado de Assis', year: 1899, src: 'books/dom-casmurro.json', color: '#3C5A6E', art: 'sea', month: 'Dezembro 2026', blurb: 'Bentinho, já velho, tenta "atar as duas pontas da vida" e contar sua história com Capitu, a menina dos olhos de ressaca.' },
      { id: 'ali', title: 'O Alienista', author: 'Machado de Assis', year: 1882, color: '#C85A32', art: 'moon', month: 'Novembro 2026', blurb: 'O doutor Simão Bacamarte abre a Casa Verde em Itaguaí e decide estudar a loucura a fundo.' },
      { id: 'ira', title: 'Iracema', author: 'José de Alencar', year: 1865, color: '#4E6E58', art: 'books', month: 'Outubro 2026', blurb: 'A lenda do Ceará: Iracema, a virgem dos lábios de mel, e o guerreiro português Martim.' },
      { id: 'cor', title: 'O Cortiço', author: 'Aluísio Azevedo', year: 1890, color: '#262320', art: 'flying', month: 'Setembro 2026', blurb: 'A vida fervilhante de um cortiço no Rio de Janeiro do século XIX.' },
    ],
    monthBook: 'dom', progress,
    marks: [
      mk('k1', 'm3', 0, 'falou da lua e dos ministros', 'comment', 'A ironia começa logo na primeira página: "da lua e dos ministros". Machado não perdoa ninguém.', 26, { '😂': ['m5', 'm8'], '👏': ['m4'] }, [rp('m8', 'E o apelido nasce de um cochilo no trem!', 25)]),
      mk('k2', 'm5', 0, 'Continue, disse eu accordando.', 'highlight', '', 20, {}, [], HL.amarelo),
      mk('k3', 'm4', 1, 'atar as duas pontas da vida, e restaurar na velhice a adolescencia', 'comment', 'Para mim essa frase é a chave do livro inteiro.', 30, { '❤️': ['m3', 'm6', 'm8'], '🤔': ['m2'] }, [rp('m6', 'Concordo. E ele mesmo admite logo depois que não conseguiu.', 28), rp('m3', 'Guardem essa para o encontro!', 27)]),
      mk('k4', 'm7', 7, 'A vida é uma opera', 'comment', 'Guardem essa metáfora: o capítulo seguinte desenvolve tudo.', 10, { '👏': ['m4'] }),
      mk('k5', 'm8', 24, 'São assim de cigana obliqua e dissimulada', 'attention', 'Atenção: quem descreve a Capitu aqui é o José Dias, não o narrador. Reparem sempre em quem está falando.', 6, { '🤔': ['m3', 'm6'], '❤️': ['m4'] }, [rp('m6', 'Boa! Isso muda a leitura.', 5)]),
      mk('k6', 'm6', 32, 'olhos de ressaca', 'comment', 'A imagem mais bonita do livro até agora.', 4, { '❤️': ['m1', 'm8'] }),
      mk('k7', 'm1', 112, 'embargos de terceiro', 'attention', 'Reparem em quem aparece nessa visita e em como o narrador conta a cena…', 2, { '😮': ['m8'] }),
    ],
    notices: [
      { id: 'n1', icon: 'book', t: 'Livro de dezembro: Dom Casmurro', d: 'Leitura conjunta até o encontro de janeiro.', at: now - 72 * H },
      { id: 'n2', icon: 'spark', t: 'Meta da semana: chegar ao capítulo 60', d: 'Quem passar, cuidado com spoilers nos comentários.', at: now - 30 * H },
    ],
    set: {},
    last: {},
  };
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null; }
if (!S || S.v !== 1) S = seed();
S.books.forEach(b => { if (b.src === 'books/dom-casmurro.epub') b.src = 'books/dom-casmurro.json'; });
// preferências novas entram sem apagar o que já foi salvo
S.set = { theme: 'light', font: 'Literata', size: 19, lh: 1.6, margin: 1, bright: 100, mode: 'paged', anim: 'curl', live: true, presence: true, statL: 'chap', statR: 'pct', ...S.set };
S.bm ||= []; S.seenAtt ||= {}; S.hist ||= {}; S.stats ||= { ms: {}, days: {} }; S.club.started ||= Date.now() - 20 * 864e5;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };

const me = () => S.members.find(m => m.id === S.me);
const mem = id => S.members.find(m => m.id === id) || { id, name: '?', color: '#999' };
const av = (m, cls = '') => m.img ? `<span class="av ${cls}" style="--c:${m.color};background-image:url(${esc(m.img)})" title="${esc(m.name)}"></span>` : `<span class="av ${cls}" style="--c:${m.color}" title="${esc(m.name)}">${esc(m.name[0] || '?')}</span>`;
const book = id => S.books.find(b => b.id === id);
const prog = (uidv, bid) => S.progress[uidv]?.[bid] || { pct: 0, pos: 0 };
function ago(t) {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 1) return 'agora'; if (m < 60) return `há ${m} min`;
  const h = Math.round(m / 60); if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24); return d === 1 ? 'ontem' : `há ${d} dias`;
}
const fmtTime = mins => mins < 60 ? `${Math.max(1, Math.round(mins))} min` : `${Math.floor(mins / 60)}h ${String(Math.round(mins % 60)).padStart(2, '0')}min`;
const CPM = 1300; // caracteres lidos por minuto (média)

/* ---------- livros: arquivo embutido ou enviado (IndexedDB) ---------- */
const idb = (() => {
  let dbp; const db = () => dbp ||= new Promise((ok, no) => { const r = indexedDB.open('cdl', 1); r.onupgradeneeded = () => r.result.createObjectStore('books'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const tx = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('books', mode); const r = f(t.objectStore('books')); t.oncomplete = () => ok(r.result); t.onerror = () => no(t.error); }); };
  return { put: (k, v) => tx('readwrite', s => s.put(v, k)), get: k => tx('readonly', s => s.get(k)) };
})();
const LOADED = {};
function loadBook(id) {
  return LOADED[id] ||= (async () => {
    const b = book(id);
    let bk;
    if (b.src && b.src.endsWith('.json')) bk = await Epub.fromJson(await (await fetch(b.src)).json());
    else {
      const buf = b.src ? await (await fetch(b.src)).arrayBuffer() : b.idb ? await idb.get(b.id) : null;
      if (!buf) throw new Error('Arquivo deste livro não está neste aparelho.');
      bk = await Formats.openBuffer(buf, b.type || 'epub', b.title);
    }
    b.meta = { total: bk.total, ch: bk.chapters.map(c => ({ t: c.title, s: c.start, l: c.len })) };
    resolveMarks(id, bk);
    // progresso de exemplo em % vira posição no texto
    for (const u in S.progress) { const p = S.progress[u][id]; if (p && p.pos == null) p.pos = Math.round(p.pct / 100 * bk.total); }
    save();
    return bk;
  })();
}
function resolveMarks(bid, bk) {
  for (const m of S.marks) {
    if (m.bookId !== bid || m.pos != null) continue;
    const c = bk.chapters[m.ch]; if (!c) continue;
    const d = document.createElement('div'); d.innerHTML = c.html;
    const hit = Epub.locate(d.textContent, m);
    if (hit) { [m.start, m.end] = hit; m.pos = c.start + m.start; }
  }
}
const chapAt = (b, pos) => { const ch = b.meta?.ch || []; let i = 0; while (i < ch.length - 1 && ch[i + 1].s <= pos) i++; return i; };
const chapLabel = (b, pos) => b.meta ? `Cap. ${chapAt(b, pos) + 1} de ${b.meta.ch.length}` : '';
const myMax = bid => Math.max(prog(S.me, bid).max || 0, prog(S.me, bid).pos || 0);
const isSpoiler = m => !S.spoil && m.userId !== S.me && m.pos != null && m.pos > myMax(m.bookId) + 400;

/* ---------- capa ---------- */
const coverText = (b, extra) => `<div class="cover" style="--cv:${b.color}">${extra}<div class="ct">${esc(b.title)}</div><div class="ca">${esc(b.author)}</div>${b.year ? `<div class="cy">${b.year}</div>` : ''}</div>`;
const cover = (b, extra = '') => { const img = b.coverImg || (b.art && `img/${b.art}.jpg`); return img ? `<div class="cover img" style="--cv:${b.color}">${extra}<img src="${esc(img)}" alt="Capa de ${esc(b.title)}" draggable="false"></div>` : coverText(b, extra); };

/* ---------- folhas e aviso ---------- */
let sheetEl, scrimEl;
function sheet(html, onClose) {
  closeSheet(true);
  scrimEl = document.createElement('div'); scrimEl.className = 'scrim';
  sheetEl = document.createElement('div'); sheetEl.className = 'sheet'; sheetEl.setAttribute('role', 'dialog');
  sheetEl.innerHTML = `<div class="grab"></div><button class="ib x" data-close aria-label="Fechar">${ic('x')}</button>${html}`;
  document.body.append(scrimEl, sheetEl);
  scrimEl.onclick = () => closeSheet();
  sheetEl.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeSheet(); });
  sheetEl._close = onClose;
  requestAnimationFrame(() => { scrimEl.classList.add('on'); sheetEl.classList.add('on'); });
  return sheetEl;
}
function closeSheet(now) {
  if (!sheetEl) return;
  const s = sheetEl, c = scrimEl; sheetEl = scrimEl = null;
  s._close?.();
  if (now) { s.remove(); c.remove(); return; }
  s.classList.remove('on'); c.classList.remove('on'); setTimeout(() => { s.remove(); c.remove(); }, 300);
}
let toastT;
function toast(html, live) {
  if (live && !S.set.live) return;
  let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); document.body.append(t); }
  t.innerHTML = html; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200);
}

/* ================= TELAS ================= */
const app = $('#app');
const ROUTES = ['inicio', 'grupo', 'atividade', 'estante', 'admin'];
let route = 'inicio';
function go(r) { location.hash = r; }
function shell(body) {
  const m = me();
  const tab = (r, label, icon) => `<a href="#${r}" class="${route === r ? 'on' : ''}">${ic(icon)}<span>${label}</span></a>`;
  app.innerHTML = `<header class="top"><span class="logo brand" role="img" aria-label="Clube do Livro"></span><span class="grow"></span>
    <button class="ib" id="bell" aria-label="Avisos">${ic('bell')}<span class="pip"></span></button>
    ${S.admin ? `<button class="ib" id="adm" aria-label="Administração" ${route === 'admin' ? 'style="color:var(--acc)"' : ''}>${ic('gear')}</button>` : ''}
    <button class="ib" id="prof" aria-label="Meu perfil">${av(m, 'sm')}</button></header>
    <main>${body}</main>
    <nav class="tabs">${tab('inicio', 'Início', 'home')}${tab('grupo', 'Grupo', 'users')}<a href="#ler" class="read"><span class="dot">${ic('book')}</span><span>Ler</span></a>${tab('atividade', 'Atividade', 'chat')}${tab('estante', 'Estante', 'shelf')}</nav>`;
  $('#bell').onclick = showNotices; $('#adm') && ($('#adm').onclick = () => go('admin')); $('#prof').onclick = showProfile;
}

/* ---------- 1. Entrada ---------- */
function viewEntry() {
  app.innerHTML = `<div class="entry">
    <span class="logo" role="img" aria-label="Clube do Livro"></span>
    <div class="hero" role="img" aria-label="Ilustração de uma leitora numa poltrona"></div>
    <h1>Quem lê vive muitas vidas.</h1>
    <div class="hand">Clube do Livro</div>
    <p class="lead">Seu leitor de EPUB e clube de leitura, tudo em um só lugar. A entrada é só por convite.</p>
    <form id="f1" novalidate>
      <label class="l" for="code">Código ou link do convite</label>
      <input class="f" id="code" autocomplete="off" autocapitalize="characters" placeholder="Ex.: MACHADO1899" value="${esc(inviteCode)}">
      <div class="err" id="e1"></div>
      <button class="btn wide">Continuar ${ic('arrow')}</button>
      <p class="tiny muted" style="text-align:center">Protótipo: use o código <b>MACHADO1899</b>.</p>
    </form>
    <form id="f2" class="hide" novalidate>
      <label class="l">Quem é você no clube?</label>
      <div class="who">${S.members.map(m => `<button type="button" data-id="${m.id}" aria-pressed="false"><img src="${esc(m.img)}" alt="">${esc(m.name)}</button>`).join('')}</div>
      <label class="l" for="nm">Seu nome</label><input class="f" id="nm" autocomplete="name">
      <label class="l" for="em">E-mail</label><input class="f" id="em" type="email" autocomplete="email" placeholder="voce@exemplo.com">
      <label class="l" for="pw">Crie uma senha</label><input class="f" id="pw" type="password" autocomplete="new-password" placeholder="Mínimo de 6 caracteres">
      <label class="chk"><input type="checkbox" id="isadm" checked> Sou o administrador do clube</label>
      <div class="err" id="e2"></div>
      <button class="btn wide">Entrar no clube</button>
      <p class="tiny muted" style="text-align:center">Neste protótipo os dados ficam só neste aparelho; a senha não é guardada. Nomes dos membros são de exemplo.</p>
    </form></div>`;
  let pick = null;
  $('#f1').onsubmit = e => {
    e.preventDefault();
    const v = $('#code').value.trim().toUpperCase().replace(/^.*[?#&]C(ODIGO)?=/, '');
    if (v !== S.club.code) { $('#e1').textContent = 'Código inválido. Confira o convite com o administrador.'; return; }
    $('#f1').classList.add('hide'); $('#f2').classList.remove('hide');
  };
  $('.who').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    $$('.who button').forEach(x => x.setAttribute('aria-pressed', x === b)); pick = b.dataset.id;
    $('#nm').value = mem(pick).name;
  };
  $('#f2').onsubmit = e => {
    e.preventDefault();
    const nm = $('#nm').value.trim(), em = $('#em').value.trim(), pw = $('#pw').value;
    const err = !pick ? 'Escolha seu personagem.' : nm.length < 2 ? 'Digite seu nome.' : !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em) ? 'Digite um e-mail válido.' : pw.length < 6 ? 'A senha precisa de pelo menos 6 caracteres.' : '';
    if (err) { $('#e2').textContent = err; return; }
    S.me = pick; mem(pick).name = nm.slice(0, 40); mem(pick).email = em; S.admin = $('#isadm').checked; mem(pick).now = false; save();
    go('inicio'); render();
    toast(`Bem-vindo ao clube, ${esc(nm)}!`);
  };
}

/* ---------- 2. Início ---------- */
function viewHome() {
  const b = book(S.monthBook), p = prog(S.me, b.id), pos = p.pos || 0;
  const left = b.meta ? (b.meta.total - pos) / CPM : 0;
  const others = S.members.filter(m => m.id !== S.me).sort((x, y) => prog(y.id, b.id).pct - prog(x.id, b.id).pct);
  const reading = S.members.filter(m => m.now && m.id !== S.me);
  const avg = Math.round(S.members.reduce((a, m) => a + prog(m.id, b.id).pct, 0) / S.members.length);
  const mt = S.club.meet, md = new Date(mt.date + 'T12:00'), days = Math.round((md - new Date(new Date().toDateString())) / 864e5);
  const recent = S.marks.filter(m => m.bookId === b.id && m.userId !== S.me && !isSpoiler(m)).sort((x, y) => y.at - x.at).slice(0, 2);
  shell(`
    <div class="card month">
      <button class="cvbtn" data-openbook aria-label="Abrir ${esc(b.title)}">${cover(b)}</button>
      <div>
        <div class="muted small">Leitura do mês · ${esc(b.month || '')}</div>
        <h3>${esc(b.title)}</h3><div class="by">${esc(b.author)}</div>
        <div class="kpi"><span>${p.pct >= 100 ? 'Lido' : 'Lendo'}</span><b>${Math.floor(p.pct)}%</b></div>
        <div class="bar"><i style="width:${p.pct}%"></i></div>
        <div class="muted tiny">${chapLabel(b, pos)}${left > 0 ? ` · faltam ${fmtTime(left)}` : ''}</div>
        <button class="btn wide" data-openbook style="margin-top:14px">${p.pct > 0 ? 'Continuar lendo' : 'Começar a ler'} ${ic('arrow')}</button>
      </div>
    </div>
    <div class="meet"><div class="d"><b>${md.getDate()}</b><span>${md.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span></div>
      <div><b>Encontro do mês</b><div class="small" style="opacity:.85">${md.toLocaleDateString('pt-BR', { weekday: 'long' })}, ${esc(mt.time)} · ${esc(mt.place)}</div><div class="tiny" style="opacity:.75">${days > 0 ? `faltam ${days} dias` : days === 0 ? 'é hoje!' : 'já aconteceu'}</div></div></div>
    <div class="sec"><h2>O grupo</h2><a href="#grupo">Ver todos</a></div>
    <div class="card"><div class="nowrow">${reading.length ? `<span class="avs">${reading.map(m => av(m, 'sm')).join('')}</span><span class="live">${esc(listPt(reading.map(m => m.name)))} ${reading.length > 1 ? 'estão' : 'está'} lendo agora</span>` : '<span class="muted small">Ninguém lendo agora</span>'}<span class="grow"></span><span class="muted small">média <b>${avg}%</b></span></div>
      <div class="grp-mini">${others.slice(0, 4).map(m => { const q = prog(m.id, b.id); return `<div class="grp-row" style="--c:${m.color}">${av(m, 'sm')}<div><div style="display:flex;justify-content:space-between"><span>${esc(m.name)}</span><span class="muted tiny">${chapLabel(b, q.pos || 0)}</span></div><div class="bar"><i style="width:${q.pct}%"></i></div></div><b>${Math.floor(q.pct)}%</b></div>`; }).join('')}</div></div>
    <div class="sec"><h2>Avisos recentes</h2></div>
    <div class="card">${noticesHtml(4)}</div>
    ${recent.length ? `<div class="sec"><h2>Novas marcações</h2><a href="#atividade">Ver atividade</a></div>${recent.map(actCard).join('')}` : ''}
  `);
  bindActs();
}
function noticesList() {
  const b = book(S.monthBook);
  const fromMarks = S.marks.filter(m => m.userId !== S.me && !isSpoiler(m)).map(m => ({ icon: m.type === 'attention' ? 'alert' : 'chat', t: `${mem(m.userId).name} ${{ attention: 'marcou "atenção"', highlight: 'destacou um trecho', reaction: 'reagiu a um trecho', underline: 'sublinhou a lápis', strike: 'riscou um trecho' }[m.type] || (m.link ? 'deixou um vídeo num trecho' : 'comentou um trecho')}`, d: `${b.title} · ${chapLabel(b, m.pos || 0)}`, at: m.at, mark: m.id }));
  const replies = S.marks.filter(m => m.userId === S.me).flatMap(m => m.replies.filter(r => r.userId !== S.me).map(r => ({ icon: 'chat', t: `${mem(r.userId).name} respondeu seu comentário`, d: r.text, at: r.at, mark: m.id })));
  return [...S.notices, ...fromMarks, ...replies].sort((a, b) => b.at - a.at);
}
function noticesHtml(n) {
  return noticesList().slice(0, n).map(x => `<div class="notice" ${x.mark ? `data-mark="${x.mark}" style="cursor:pointer"` : ''}><span class="ic">${ic(x.icon)}</span><div><b>${esc(x.t)}</b><div class="small muted">${esc(x.d)}</div><div class="tiny muted">${ago(x.at)}</div></div></div>`).join('') || '<p class="muted">Nada por aqui ainda.</p>';
}
const prefToggles = () => `<div class="toggle"><span>Avisos ao vivo<br><span class="tiny muted">"Bia chegou ao capítulo 12", respostas…</span></span><input type="checkbox" class="sw" data-pref="live" ${S.set.live ? 'checked' : ''}></div>
  <div class="toggle"><span>Mostrar quem está na mesma página<br><span class="tiny muted">no leitor</span></span><input type="checkbox" class="sw" data-pref="presence" ${S.set.presence ? 'checked' : ''}></div>`;
const bindPrefs = el => $$('[data-pref]', el).forEach(i => i.onchange = () => { S.set[i.dataset.pref] = i.checked; save(); if (R.open) afterMove(R.anchor); });
function showNotices() {
  const s = sheet(`<h3>Avisos</h3><div class="card" style="box-shadow:none;padding:0 4px">${noticesHtml(20)}</div>
    <div class="optl">Preferências</div>${prefToggles()}
    <p class="tiny muted">Notificações no celular (fora do app) entram quando o app for hospedado.</p>`);
  bindPrefs(s);
  s.addEventListener('click', e => { const n = e.target.closest('[data-mark]'); if (n) showMark(n.dataset.mark); });
}
// foto de perfil: recorta no centro e reduz para caber no aparelho
async function photoFrom(file) {
  const img = await createImageBitmap(file);
  const c = document.createElement('canvas'), n = 256, side = Math.min(img.width, img.height);
  c.width = c.height = n; c.getContext('2d').drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, n, n);
  return c.toDataURL('image/jpeg', .85);
}
function showProfile() {
  const m = me(), b = book(S.monthBook), p = prog(S.me, b.id);
  const mine = S.marks.filter(x => x.userId === S.me);
  const s = sheet(`<div class="prof">
      <label class="ph" for="ph" title="Trocar foto">${av(m, 'xl')}<span class="phb">${ic('pen')}</span><input type="file" id="ph" accept="image/*"></label>
      <div><h3>${esc(m.name)}</h3><div class="muted small">${S.admin ? 'Administrador' : 'Membro'}${m.email ? ' · ' + esc(m.email) : ''}</div><label class="link" for="ph" style="cursor:pointer">Trocar foto</label></div></div>
    <div class="optl">Ou escolha uma ilustração</div>
    <div class="picks">${S.members.map((x, i) => `<button data-pick="img/m${i + 1}.jpg" aria-label="Ilustração ${i + 1}"><img src="img/m${i + 1}.jpg" alt=""></button>`).join('')}<button data-pick="" aria-label="Usar só a inicial" class="ini" style="--c:${m.color}">${esc(m.name[0])}</button></div>
    <div class="kpi" style="margin:18px 0 6px"><span>${esc(b.title)}</span><b>${Math.floor(p.pct)}%</b></div><div class="bar"><i style="width:${p.pct}%"></i></div>
    <div class="mystats">${[['Marcações', mine.length], ['Comentários', mine.filter(x => x.text).length], ['Marcadores', S.bm.filter(x => x.bookId === b.id).length], ['Tempo lendo', fmtTime(Object.values(S.stats.ms[b.id] || {}).reduce((a, v) => a + v, 0) / 60000 || 0)]].map(([k, v]) => `<div><b>${v}</b><span>${k}</span></div>`).join('')}</div>
    <button class="btn slate wide" id="card">${ic('spark')} Ver meu card de leitura</button>
    <div class="optl">Preferências</div>${prefToggles()}
    <button class="btn ghost wide" id="logout">${ic('out')} Sair</button>
    <button class="link" id="reset" style="display:block;margin:16px auto 0">Recomeçar o protótipo do zero</button>`);
  bindPrefs(s);
  const setImg = v => { me().img = v; save(); toast('Foto atualizada.'); closeSheet(true); render(); showProfile(); };
  $('#ph', s).onchange = async e => { const f = e.target.files[0]; if (!f) return; try { setImg(await photoFrom(f)); } catch { toast('Não consegui abrir essa imagem.'); } };
  $('.picks', s).onclick = e => { const b = e.target.closest('[data-pick]'); if (b) setImg(b.dataset.pick); };
  $('#card', s).onclick = () => { closeSheet(true); celebrate(S.monthBook, false); };
  $('#logout', s).onclick = () => { S.me = null; save(); closeSheet(true); render(); };
  $('#reset', s).onclick = () => { if ($('#reset', s).dataset.ok) { localStorage.removeItem(KEY); location.hash = ''; location.reload(); } else { $('#reset', s).dataset.ok = 1; $('#reset', s).textContent = 'Toque de novo para apagar tudo'; } };
}

/* ---------- 4. Grupo ---------- */
function viewGroup() {
  const b = book(S.monthBook);
  const list = [...S.members].sort((x, y) => prog(y.id, b.id).pct - prog(x.id, b.id).pct);
  const ticks = [0, 25, 50, 75, 100];
  // distribui as alturas para os avatares não se sobreporem
  const placed = []; const pins = list.map(m => { const pc = prog(m.id, b.id).pct; let lvl = 0; while (placed.some(p => p.lvl === lvl && Math.abs(p.pc - pc) < 9)) lvl++; placed.push({ pc, lvl }); return { m, pc, lvl: lvl % 2 }; });
  shell(`
    <div class="sec" style="margin-top:8px"><h2>Quem está onde</h2><span class="muted small">${esc(b.title)}</span></div>
    <div class="card"><div class="track">
      ${ticks.map(t => `<span class="tk" style="left:${t}%"></span><span class="tl" style="left:${clamp(t, 4, 96)}%">${t}%</span>`).join('')}
      ${pins.map(({ m, pc, lvl }) => `<div class="pin ${m.id === S.me ? 'me' : ''}" style="left:${clamp(pc, 3, 97)}%;top:${lvl ? 0 : 42}px;--h:${lvl ? 54 : 12}px;--c:${m.color}">${av(m)}</div>`).join('')}
    </div><p class="tiny muted" style="margin:4px 0 0">Média do grupo: ${Math.round(list.reduce((a, m) => a + prog(m.id, b.id).pct, 0) / list.length)}% · ${list.filter(m => prog(m.id, b.id).pct >= 100).length} terminaram</p></div>
    <div class="sec"><h2>Membros</h2><span class="muted small">${S.members.length} pessoas</span></div>
    <div class="card">${list.map(m => { const q = prog(m.id, b.id); return `<div class="mem" style="--c:${m.color}">${av(m)}<div><b>${esc(m.name)}${m.id === S.me ? ' (você)' : ''}</b><div class="small muted">${m.now || m.id === S.me && R.open ? '<span class="live">lendo agora</span>' : `visto ${ago(q.at || m.seen || Date.now())}`} · ${chapLabel(b, q.pos || 0)}</div><div class="bar"><i style="width:${q.pct}%"></i></div>${memberStats(m.id)}</div><span class="pc">${Math.floor(q.pct)}%</span></div>`; }).join('')}</div>
    <p class="tiny muted">Nomes dos membros são de exemplo; o administrador ajusta em Administração.</p>`);
}

function countsOf(id) {
  const mk = S.marks.filter(x => x.userId === id);
  return {
    comentarios: mk.filter(x => x.text).length,
    destaques: mk.filter(x => x.type === 'highlight' || x.type === 'underline' || x.type === 'strike').length,
    atencao: mk.filter(x => x.type === 'attention').length,
    reacoes: S.marks.reduce((a, x) => a + Object.values(x.reactions).filter(v => v.includes(id)).length, 0),
    respostas: S.marks.reduce((a, x) => a + x.replies.filter(r => r.userId === id).length, 0),
  };
}
function memberStats(id) {
  const c = countsOf(id), L = [['comentarios', 'comentário', 'comentários'], ['destaques', 'destaque', 'destaques'], ['atencao', 'atenção', 'atenções'], ['reacoes', 'reação', 'reações'], ['respostas', 'resposta', 'respostas']];
  const items = L.filter(([k]) => c[k]).map(([k, a, b]) => `<span><b>${c[k]}</b> ${c[k] > 1 ? b : a}</span>`);
  return `<div class="mstats">${items.join('') || '<span class="muted">nenhuma interação ainda</span>'}</div>`;
}

/* ---------- 5. Atividade ---------- */
let actFilter = 'all';
function actCard(m) {
  const u = mem(m.userId), b = book(m.bookId), sp = isSpoiler(m);
  const nr = Object.values(m.reactions).reduce((a, x) => a + x.length, 0);
  const top = Object.entries(m.reactions).filter(([, v]) => v.length).map(([k]) => k).slice(0, 3).join('');
  return `<article class="card act ${sp ? 'veil' : ''}" style="--c:${m.type === 'highlight' ? m.color || u.color : m.type === 'attention' ? '#d4562a' : u.color}">
    <div class="hd">${av(u, 'sm')}<div class="grow"><b>${esc(u.name)}</b> <span class="tiny muted">${ago(m.at)}</span><div class="tiny muted">${esc(b.title)} · ${chapLabel(b, m.pos || 0)}</div></div><span class="tag ${m.type}">${TYPE[m.type]}</span></div>
    <blockquote class="quote">${esc(m.quote)}</blockquote>${m.text ? `<p class="cm">${esc(m.text)}</p>` : ''}${sp ? '' : linkCard(m.link)}
    ${sp ? `<div class="vmsg"><div>Marcação à frente de onde você está<br><button class="btn sm ghost" data-unveil="${m.id}" style="margin-top:8px">${ic('eye')} Mostrar mesmo assim</button></div></div>` : ''}
    <div class="ft">${nr ? `<span>${top} ${nr}</span>` : ''}${m.replies.length ? `<span>${m.replies.length} ${m.replies.length > 1 ? 'respostas' : 'resposta'}</span>` : ''}<span class="grow"></span>
      <button class="link" data-open="${m.id}">Conversa</button><button class="link" data-goto="${m.id}">Ir ao trecho ${ic('arrow').replace('<svg', '<svg style="width:15px;height:15px;vertical-align:-3px"')}</button></div>
  </article>`;
}
function bindActs() {
  $('main').onclick = e => {
    const ob = e.target.closest('[data-openbook]'); if (ob) { openBookAnim(ob.closest('.month')?.querySelector('.cover') || ob); return; }
    const t = e.target.closest('[data-open],[data-goto],[data-unveil],[data-mark]'); if (!t) return;
    if (t.dataset.unveil) { t.closest('.veil').classList.remove('veil'); t.closest('.vmsg').remove(); }
    else if (t.dataset.goto) gotoMark(t.dataset.goto);
    else showMark(t.dataset.open || t.dataset.mark);
  };
}
let actTab = 'feed';
const actTabs = () => `<div class="seg" style="margin:4px 0 12px"><button data-tab="feed" aria-pressed="${actTab === 'feed'}">Comentários e marcas</button><button data-tab="linha" aria-pressed="${actTab === 'linha'}">Linha do tempo</button></div>`;
function bindTabs() { $('main .seg').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { actTab = b.dataset.tab; viewActivity(); } }; }
function viewActivity() {
  if (actTab === 'linha') return viewTimeline();
  const F = { all: 'Tudo', comment: 'Comentários', attention: 'Atenção', highlight: 'Destaques', mine: 'Minhas' };
  const list = S.marks.filter(m => actFilter === 'all' || (actFilter === 'mine' ? m.userId === S.me : m.type === actFilter)).sort((a, b) => b.at - a.at);
  const hidden = list.filter(isSpoiler).length;
  shell(`<div class="sec" style="margin-top:8px"><h2>Atividade do clube</h2></div>${actTabs()}
    <div class="chips">${Object.entries(F).map(([k, v]) => `<button data-f="${k}" aria-pressed="${actFilter === k}">${v}</button>`).join('')}</div>
    <div class="toggle"><span>Mostrar marcações à frente de mim${hidden ? ` <span class="muted small">(${hidden} ocultas)</span>` : ''}</span><input type="checkbox" class="sw" id="spoil" ${S.spoil ? 'checked' : ''}></div>
    ${list.map(actCard).join('') || '<div class="card"><p class="muted" style="margin:0">Nenhuma marcação aqui ainda. Selecione um trecho no leitor para começar.</p></div>'}`);
  $('.chips').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { actFilter = b.dataset.f; viewActivity(); } };
  $('#spoil').onchange = e => { S.spoil = e.target.checked; save(); viewActivity(); };
  bindActs(); bindTabs();
}

/* ---------- Linha do tempo (time-lapse) ---------- */
const hash = (n, salt = 0) => { let x = Math.sin(n * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };
// progresso de cada pessoa ao longo do mês: o seu vem do histórico real; o dos outros é simulado
function pctAt(uidv, bid, t) {
  const now = prog(uidv, bid).pct;
  if (uidv === S.me) {
    const h = S.hist[bid] || []; const T = S.club.started + t * (Date.now() - S.club.started);
    let v = 0; for (const [at, pc] of h) if (at <= T) v = pc; return t >= 1 ? now : v;
  }
  const k = .6 + hash(+uidv.replace(/\D/g, '') || 1, 3) * .9;
  return now * Math.pow(t, k);
}
function viewTimeline() {
  const b = book(S.monthBook); if (!b.meta) { shell(actTabs() + '<p class="muted">Abrindo o livro…</p>'); bindTabs(); return; }
  const total = b.meta.total, chs = b.meta.ch;
  const marks = S.marks.filter(m => m.bookId === b.id && m.pos != null);
  // tempo por capítulo (min): o seu é medido; o do grupo é de exemplo neste protótipo
  const mine = S.stats.ms[b.id] || {};
  const club = chs.map((c, i) => { const f = .7 + hash(i, 1) * .9 + marks.filter(m => m.ch === i).length * .3; return { i, min: c.l / CPM * f, f }; });
  const reached = club.filter(c => chs[c.i].s < Math.max(...S.members.map(m => prog(m.id, b.id).pos || 0)));
  const slow = [...reached].sort((a, z) => z.f - a.f)[0], fast = [...reached].sort((a, z) => a.f - z.f)[0];
  const talk = Object.entries(marks.reduce((a, m) => (a[m.ch] = (a[m.ch] || 0) + 1 + m.replies.length, a), {})).sort((a, z) => z[1] - a[1])[0];
  const pauser = S.members.filter(m => m.id !== S.me).map(m => ({ m, h: hash(+m.id.slice(1), 7) })).sort((a, z) => z.h - a.h)[0];
  const pauseCh = Math.floor(hash(+pauser.m.id.slice(1), 9) * Math.max(1, chapAt(b, prog(pauser.m.id, b.id).pos || 0)));
  const myLong = Object.entries(mine).sort((a, z) => z[1] - a[1])[0];
  const chName = i => `Cap. ${i + 1}${chs[i] ? ' · ' + esc(chs[i].t.replace(/^[IVXLC]+\.\s*/, '')) : ''}`;
  const facts = [
    slow && ['Onde o clube mais demorou', chName(slow.i), `~${fmtTime(slow.min)} em média`],
    fast && ['Lido mais rápido', chName(fast.i), `~${fmtTime(fast.min)} em média`],
    talk && ['Capítulo mais comentado', chName(+talk[0]), `${talk[1]} marcações e respostas`],
    pauser && ['Pausa mais longa numa página', `${esc(pauser.m.name)} · ${chName(pauseCh)}`, `parou ~${Math.round(8 + pauser.h * 30)} min`],
    myLong && ['Seu capítulo mais demorado', chName(+myLong[0]), fmtTime(myLong[1] / 60000)],
  ].filter(Boolean);
  const ticks = [0, .25, .5, .75, 1].map(f => ({ f, ch: chapAt(b, f * total * .999) + 1 }));
  shell(`<div class="sec" style="margin-top:8px"><h2>Atividade do clube</h2></div>${actTabs()}
    <div class="card tl">
      <div class="tl-head"><button class="btn sm" id="tlplay">${ic('spark')} Ver o time-lapse</button><span class="tl-date" id="tldate">hoje</span></div>
      <div class="tl-track" id="tltrack">
        <div class="tl-axis"></div>
        ${ticks.map(t => `<span class="tl-tick" style="left:${t.f * 100}%">cap. ${t.ch}</span>`).join('')}
        ${marks.map(m => { const u = mem(m.userId), sp = isSpoiler(m); return `<button class="tl-m t-${m.type}${sp ? ' lock' : ''}" data-tm="${m.id}" style="left:${m.pos / total * 100}%;--c:${m.type === 'attention' ? '#d4562a' : u.color}" aria-label="${sp ? 'Marcação à frente' : esc(u.name) + ': ' + TYPE[m.type]}">${sp ? '' : `<span class="av sm" style="--c:${u.color};${u.img ? `background-image:url(${esc(u.img)})` : ''}">${u.img ? '' : esc(u.name[0])}</span>`}</button>`; }).join('')}
        ${S.members.map(m => `<span class="tl-a${m.id === S.me ? ' me' : ''}" data-ta="${m.id}" style="left:${prog(m.id, b.id).pct}%">${av(m, 'sm')}</span>`).join('')}
      </div>
      <input type="range" id="tlrange" min="0" max="1000" value="1000" aria-label="Momento do mês">
      <div class="tl-legend"><span><i style="background:var(--slate)"></i>comentário</span><span><i style="background:#d4562a"></i>atenção</span><span><i style="background:var(--forest)"></i>destaque</span><span><i style="background:#8a6d3b"></i>reação</span></div>
    </div>
    <div class="sec"><h2>Curiosidades da leitura</h2></div>
    <div class="facts">${facts.map(([k, v, d]) => `<div class="card fact"><span class="muted tiny">${k}</span><b>${v}</b><span class="small muted">${d}</span></div>`).join('')}</div>
    <p class="tiny muted">Tempos do grupo e pausas são de exemplo neste protótipo; os seus são medidos de verdade enquanto você lê.</p>`);
  bindTabs();
  const start = S.club.started, span = Date.now() - start;
  const draw = t => {
    for (const el of $$('[data-ta]')) el.style.left = clamp(pctAt(el.dataset.ta, b.id, t), 0, 100) + '%';
    for (const el of $$('[data-tm]')) { const m = marks.find(x => x.id === el.dataset.tm); el.classList.toggle('on', pctAt(m.userId, b.id, t) * total / 100 >= m.pos - 50 || t >= 1); }
    $('#tldate').textContent = t >= 1 ? 'hoje' : new Date(start + t * span).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' });
    $('#tlrange').value = Math.round(t * 1000);
  };
  draw(1);
  $('#tlrange').oninput = e => { cancelAnimationFrame(tlRaf); draw(e.target.value / 1000); };
  $('#tlplay').onclick = () => {
    cancelAnimationFrame(tlRaf); const t0 = performance.now(), dur = 9000;
    const step = now => { const t = Math.min(1, (now - t0) / dur); draw(t); if (t < 1 && $('#tltrack')) tlRaf = requestAnimationFrame(step); };
    tlRaf = requestAnimationFrame(step);
  };
  $('#tltrack').onclick = e => { const t = e.target.closest('[data-tm]'); if (t) showMark(t.dataset.tm); };
}
let tlRaf;

/* ---------- 6. Estante ---------- */
function viewShelf() {
  shell(`<div class="sec" style="margin-top:8px"><h2>Estante do clube</h2><span class="muted small">${S.books.length} livros</span></div>
    <div class="shelf">${S.books.map(b => `<button data-b="${b.id}">${cover(b, b.id === S.monthBook ? '<span class="ribbon">DO MÊS</span>' : '')}<div class="meta"><b>${esc(b.title)}</b><span class="muted">${esc(b.month || 'Na estante')}</span></div></button>`).join('')}</div>
    <p class="tiny muted" style="margin-top:22px">Só livros de domínio público. Os livros anteriores são exemplos; neste protótipo só Dom Casmurro e os EPUBs que o administrador enviar abrem no leitor.</p>`);
  $('.shelf').onclick = e => { const t = e.target.closest('[data-b]'); if (t) showBook(t.dataset.b); };
}
function showBook(id) {
  const b = book(id), can = !!(b.src || b.idb), p = prog(S.me, id);
  const done = S.members.filter(m => prog(m.id, id).pct >= 100).length;
  const s = sheet(`<div style="display:grid;grid-template-columns:110px minmax(0,1fr);gap:16px;align-items:start"><div style="font-size:15px">${cover(b)}</div>
    <div><h3>${esc(b.title)}</h3><div class="muted">${esc(b.author)}${b.year ? `, ${b.year}` : ''}</div><div class="small muted" style="margin-top:6px">${esc(b.month || 'Na estante')}${b.meta ? ` · ${b.meta.ch.length} capítulos · ~${fmtTime(b.meta.total / CPM)} de leitura` : ''}</div></div></div>
    ${b.blurb ? `<p>${esc(b.blurb)}</p>` : ''}
    ${p.pct ? `<div class="kpi"><span>Seu progresso</span><b>${Math.floor(p.pct)}%</b></div><div class="bar" style="margin-bottom:14px"><i style="width:${p.pct}%"></i></div>` : ''}
    ${done ? `<p class="small muted">${done} ${done > 1 ? 'membros terminaram' : 'membro terminou'}.</p>` : ''}
    ${can ? `<button class="btn wide" id="rd">${p.pct ? 'Continuar lendo' : 'Abrir no leitor'}</button>` : '<p class="small muted">O arquivo deste livro não está neste protótipo.</p>'}
    ${S.admin && can && id !== S.monthBook ? '<button class="btn ghost wide" id="mk" style="margin-top:10px">Definir como livro do mês</button>' : ''}`);
  $('#rd', s) && ($('#rd', s).onclick = () => { closeSheet(true); openReader(id); });
  $('#mk', s) && ($('#mk', s).onclick = () => setMonth(id));
}
function setMonth(id) {
  const b = book(id); S.monthBook = id;
  b.month ||= new Date().toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase()).replace(' de ', ' ');
  S.notices.push({ id: uid(), icon: 'book', t: `Novo livro do mês: ${b.title}`, d: `Escolhido por ${me().name}.`, at: Date.now() });
  save(); closeSheet(); render(); toast(`${esc(b.title)} agora é o livro do mês.`);
}

/* ---------- 7. Administração ---------- */
function viewAdmin() {
  if (!S.admin) { go('inicio'); return; }
  const link = `${location.origin}${location.pathname}#convite-${S.club.code}`;
  shell(`<div class="adm">
    <div class="sec" style="margin-top:8px"><h2>Administração</h2></div>
    <div class="card"><b>Subir livro</b><p class="small muted" style="margin:4px 0 12px">Só domínio público. O arquivo é aberto e conferido aqui mesmo.</p>
      <label class="drop" for="up">${ic('upload').replace('<svg', '<svg style="width:28px;height:28px;margin:0 auto 6px;display:block"')}<b>Escolher livro</b><div class="small muted" id="upmsg">EPUB, PDF, MOBI ou TXT · ou arraste para cá</div><input type="file" id="up" accept="${Formats.ACCEPT}"></label></div>
    <div class="sec"><h2>Livro do mês</h2></div>
    <div class="card"><div class="row"><select class="f" id="mb">${S.books.filter(b => b.src || b.idb).map(b => `<option value="${b.id}" ${b.id === S.monthBook ? 'selected' : ''}>${esc(b.title)} — ${esc(b.author)}</option>`).join('')}</select><button class="btn sm" id="mbs">Trocar</button></div></div>
    <div class="sec"><h2>Encontro</h2></div>
    <div class="card"><div class="row"><input class="f" type="date" id="md" value="${S.club.meet.date}"><input class="f" type="time" id="mt" value="${S.club.meet.time}" style="max-width:130px"></div>
      <input class="f" id="mp" style="margin-top:10px" value="${esc(S.club.meet.place)}" placeholder="Local"><button class="btn sm" id="ms" style="margin-top:10px">Salvar encontro</button></div>
    <div class="sec"><h2>Aviso para o grupo</h2></div>
    <div class="card"><textarea class="f" id="nt" placeholder="Ex.: Quem já passou do capítulo 60, cuidado com spoilers!" maxlength="280"></textarea><button class="btn sm" id="nts" style="margin-top:10px">Publicar aviso</button></div>
    <div class="sec"><h2>Convite</h2></div>
    <div class="card"><div class="code" id="cd">${esc(S.club.code)}</div><p class="small muted">Mande o código ou o link. Só entra quem tem o convite.</p>
      <div class="row"><button class="btn sm slate" id="cp">${ic('copy')} Copiar convite</button><button class="btn sm ghost" id="ng">Gerar novo código</button></div></div>
    <div class="sec"><h2>Membros</h2><span class="muted small">${S.members.length}</span></div>
    <div class="card">${S.members.map(m => `<div class="mem" style="grid-template-columns:auto minmax(0,1fr) auto">${av(m)}<div><input class="f" data-nm="${m.id}" value="${esc(m.name)}" aria-label="Nome de ${esc(m.name)}" maxlength="40" style="min-height:40px"></div>${m.id === S.me ? '<span class="tiny muted">você</span>' : `<button class="ib" data-rm="${m.id}" aria-label="Remover ${esc(m.name)}">${ic('trash')}</button>`}</div>`).join('')}</div>
  </div>`);
  const up = $('#up'), drop = $('.drop');
  const handle = async f => {
    if (!f) return; const msg = $('#upmsg');
    const type = Formats.kind(f.name);
    if (!type || f.size > 40e6) { msg.textContent = 'Escolha um EPUB, PDF, MOBI ou TXT de até 40 MB.'; return; }
    msg.textContent = 'Abrindo e conferindo…';
    try {
      const buf = await f.arrayBuffer(); const bk = await Formats.openBuffer(buf.slice(0), type, f.name);
      if (!bk.chapters.length) throw new Error('vazio');
      const id = 'b' + uid(); await idb.put(id, buf);
      S.books.push({ id, type, coverImg: bk.cover, title: (bk.title || f.name).slice(0, 120), author: (bk.author || 'Autor desconhecido').slice(0, 80), idb: true, color: COLORS[S.books.length % COLORS.length], art: ['books', 'moon', 'sea', 'flying'][S.books.length % 4] });
      save(); toast(`"${esc(bk.title)}" foi para a estante (${bk.chapters.length} capítulos).`); viewAdmin();
    } catch (e) { console.error(e); msg.textContent = /DRM|Huffman|PDF|MOBI|selecionável/.test(e.message) ? e.message : 'Não consegui abrir este arquivo. Ele pode estar protegido (DRM) ou danificado.'; }
  };
  up.onchange = () => handle(up.files[0]);
  drop.ondragover = e => { e.preventDefault(); drop.style.borderColor = 'var(--acc)'; };
  drop.ondrop = e => { e.preventDefault(); handle(e.dataTransfer.files[0]); };
  $('#mbs').onclick = () => $('#mb').value !== S.monthBook && setMonth($('#mb').value);
  $('#ms').onclick = () => { S.club.meet = { date: $('#md').value || S.club.meet.date, time: $('#mt').value || S.club.meet.time, place: $('#mp').value.trim().slice(0, 80) || 'Local a combinar' }; save(); toast('Encontro salvo.'); };
  $('#nts').onclick = () => { const t = $('#nt').value.trim(); if (!t) return; S.notices.push({ id: uid(), icon: 'bell', t: `Aviso de ${me().name}`, d: t.slice(0, 280), at: Date.now() }); save(); $('#nt').value = ''; toast('Aviso publicado para o grupo.'); };
  $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(`Você foi convidado para o ${S.club.name}! Código: ${S.club.code}\n${link}`); toast('Convite copiado.'); } catch { toast('Não deu para copiar. Código: ' + esc(S.club.code)); } };
  $('#ng').onclick = () => { S.club.code = Array.from({ length: 8 }, () => 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random() * 31 | 0]).join(''); save(); $('#cd').textContent = S.club.code; toast('Novo código gerado. O antigo deixou de valer.'); };
  $$('[data-nm]').forEach(i => i.onchange = () => { const v = i.value.trim(); if (v) { mem(i.dataset.nm).name = v.slice(0, 40); save(); toast('Nome atualizado.'); } });
  $('main').onclick = e => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    if (!b.dataset.ok) { b.dataset.ok = 1; b.style.color = '#c0392b'; b.setAttribute('aria-label', 'Toque de novo para confirmar'); toast(`Toque de novo para remover ${esc(mem(b.dataset.rm).name)}.`); return; }
    const n = mem(b.dataset.rm).name; S.members = S.members.filter(m => m.id !== b.dataset.rm); save(); viewAdmin(); toast(`${esc(n)} foi removido do clube.`);
  };
}

/* ---------- marcação: conversa, reações, respostas ---------- */
function showMark(id) {
  const m = S.marks.find(x => x.id === id); if (!m) return;
  const u = mem(m.userId), b = book(m.bookId);
  if (isSpoiler(m) && !m._seen) {
    const s = sheet(`<h3>Marcação à frente</h3><p class="muted">${esc(u.name)} marcou um trecho em ${chapLabel(b, m.pos)}, depois de onde você parou. Abrir pode estragar surpresas.</p><button class="btn wide" id="sv">${ic('eye')} Mostrar mesmo assim</button>`);
    $('#sv', s).onclick = () => { m._seen = true; showMark(id); }; return;
  }
  const draw = () => {
    const rs = REACTS.map(r => { const who = m.reactions[r] || []; return `<button data-r="${r}" class="${who.includes(S.me) ? 'mine' : ''}" title="${esc(who.map(w => mem(w).name).join(', '))}">${r}${who.length ? `<b>${who.length}</b>` : ''}</button>`; }).join('');
    return `<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px">${av(u)}<div style="flex:1"><b>${esc(u.name)}</b><div class="tiny muted">${ago(m.at)} · ${chapLabel(b, m.pos || 0)}</div></div><span class="tag ${m.type}">${TYPE[m.type]}</span></div>
      <blockquote class="quote" style="--c:${m.type === 'attention' ? '#d4562a' : m.color || u.color}">${esc(m.quote)}</blockquote>
      ${m.text ? `<p style="font-size:17px">${esc(m.text)}</p>` : ''}${linkCard(m.link)}
      <div class="reacts">${rs}</div>
      <div id="reps">${m.replies.map(r => `<div class="reply">${av(mem(r.userId), 'sm')}<div><b class="small">${esc(mem(r.userId).name)}</b> <span class="tiny muted">${ago(r.at)}</span><p>${esc(r.text)}</p></div></div>`).join('')}</div>
      <form id="rf" style="display:flex;gap:8px;margin-top:10px"><input class="f" id="rt" placeholder="Responder…" maxlength="300" autocomplete="off"><button class="btn" aria-label="Enviar resposta" style="padding:0 14px">${ic('send')}</button></form>
      <div style="display:flex;gap:16px;margin-top:14px">${R.open ? '' : `<button class="link" id="gm">Ir ao trecho</button>`}${m.userId === S.me ? `<button class="link" id="dl" style="color:#c0392b">Apagar marcação</button>` : ''}</div>`;
  };
  const s = sheet(`<div id="mk">${draw()}</div>`);
  const bind = () => {
    $('#rf', s).onsubmit = e => { e.preventDefault(); const t = $('#rt', s).value.trim(); if (!t) return; m.replies.push({ id: uid(), userId: S.me, text: t.slice(0, 300), at: Date.now() }); save(); redraw(); simReply(m); };
    $('#gm', s) && ($('#gm', s).onclick = () => gotoMark(id));
    $('#dl', s) && ($('#dl', s).onclick = () => { S.marks = S.marks.filter(x => x !== m); save(); closeSheet(); refreshAfterMarks(); toast('Marcação apagada.'); });
  };
  const redraw = () => { $('#mk', s).innerHTML = draw(); bind(); refreshAfterMarks(true); };
  s.addEventListener('click', e => { const r = e.target.closest('[data-r]'); if (!r) return; const k = r.dataset.r, a = m.reactions[k] ||= []; const i = a.indexOf(S.me); i < 0 ? (a.push(S.me), burst(k)) : a.splice(i, 1); save(); redraw(); });
  bind();
}
function refreshAfterMarks(soft) {
  if (R.open) { if (!soft) R.rerender(); }
  else if (['inicio', 'atividade'].includes(route) && !soft) render();
}
function gotoMark(id) { const m = S.marks.find(x => x.id === id); if (!m) return; closeSheet(true); m._seen = true; openReader(m.bookId, { ch: m.ch, off: m.start ?? 0, flash: id }); }

/* ================= LEITOR (tela principal) ================= */
const R = { open: false };
async function openReader(bid = S.monthBook, target) {
  if (R.open) closeReader(true);
  Object.assign(R, { open: true, bid, ch: 0, page: 0, pages: 1, busy: false });
  const b = book(bid);
  const el = document.createElement('div'); el.id = 'reader';
  el.innerHTML = `
    <div class="r-top"><button class="ib" id="rx" aria-label="Voltar">${ic('back')}</button>
      <div class="r-title"><b id="rct">${esc(b.title)}</b><span id="rcs">${esc(b.author)}</span></div>
      <button class="ib" id="rbm" aria-label="Marcar esta página" aria-pressed="false">${ic('bm')}</button><button class="ib" id="rtoc" aria-label="Capítulos e marcadores">${ic('list')}</button><button class="ib" id="rset" aria-label="Ajustes de leitura">${ic('aa')}</button></div>
    <div class="r-grp" id="rgrp" title="Progresso do grupo"></div>
    <div class="r-view" id="rview"><div class="r-page" id="rpage"><div class="r-content" id="rc"></div></div><div class="r-ribbon" id="rrib"></div><div class="r-here" id="rhere" aria-live="polite"></div><div class="r-dim" id="rdim"></div><div class="r-load" id="rload">Abrindo o livro…</div></div>
    <div class="r-bot"><div class="meta"><button class="stat" id="rpg" aria-label="Trocar informação">&nbsp;</button><button class="stat" id="rpct" aria-label="Trocar informação">&nbsp;</button></div>
      <input type="range" id="rsl" min="0" max="1000" value="0" aria-label="Posição no livro">
      <div class="acts"><button class="ib" id="rnotes">${ic('note')} Notas do capítulo</button><button class="ib" id="rmode">${ic('moon')} <span id="rthm"></span></button></div></div>`;
  document.body.append(el); document.body.style.overflow = 'hidden';
  R.el = el; R.view = $('#rview'); R.pageEl = $('#rpage'); R.c = $('#rc');
  if (location.hash !== '#ler') history.pushState(null, '', '#ler');
  $('#rx').onclick = () => closeReader();
  $('#rbm').onclick = toggleBookmark;
  $('#rpg').onclick = () => { const o = ['chap', 'book', 'chleft', 'loc']; S.set.statL = o[(o.indexOf(S.set.statL) + 1) % o.length]; save(); afterMove(R.anchor); };
  $('#rpct').onclick = () => { const o = ['pct', 'left', 'chnum']; S.set.statR = o[(o.indexOf(S.set.statR) + 1) % o.length]; save(); afterMove(R.anchor); };
  R.lastT = Date.now();
  $('#rtoc').onclick = showToc; $('#rset').onclick = showSettings; $('#rnotes').onclick = showChapterNotes; $('#rgrp').onclick = showGroupSheet;
  $('#rmode').onclick = () => { const order = ['light', 'sepia', 'dark']; S.set.theme = order[(order.indexOf(S.set.theme) + 1) % 3]; save(); applySettings(); };
  const sl = $('#rsl');
  sl.oninput = () => { const pos = sl.value / 1000 * R.bk.total; $('#rpg').textContent = `Ir para ${chapLabel(b, pos)}`; };
  sl.onchange = () => goPos(Math.min(R.bk.total - 1, Math.round(sl.value / 1000 * R.bk.total)));
  bindGestures();
  me().now = true;
  try { R.bk = await loadBook(bid); }
  catch (e) { $('#rload').textContent = e.message; return; }
  if (!R.open) return;
  $('#rload').remove();
  applySettings(false);
  const p = prog(S.me, bid);
  if (target) await show(target.ch, target.off, target.flash);
  else { const pos = p.pos || 0; const ch = chapAt(b, pos); await show(ch, pos - R.bk.chapters[ch].start); }
  R.ro = new ResizeObserver(onResize); R.ro.observe(R.view);
  addEventListener('keydown', onKey);
  document.addEventListener('selectionchange', onSel);
}
function closeReader(silent) {
  if (!R.open) return;
  trackTime(); savePos(R.anchor); R.open = false; me() && (me().now = false); save();
  R.ro?.disconnect(); removeEventListener('keydown', onKey); document.removeEventListener('selectionchange', onSel);
  R.el.remove(); document.body.style.overflow = ''; hideSel(); closeSheet(true);
  if (!silent) { if (location.hash === '#ler') history.length > 1 && S.last.route ? go(S.last.route) : go('inicio'); render(); }
}
const FONTS = { Literata: '"Literata",Georgia,serif', Lora: '"Lora",Georgia,serif', Atkinson: '"Atkinson Hyperlegible",system-ui,sans-serif', Inter: '"Inter",system-ui,sans-serif' };
function applySettings(keep = true) {
  const s = S.set, el = R.el; if (!el || !R.open) return;
  const off = keep && R.bk ? (R.anchor ?? firstOffset()) : null;
  el.dataset.rt = s.theme;
  const W = R.view.clientWidth, mPx = [12, 22, 38][s.margin] + Math.max(0, (W - 680) / 2);
  el.style.setProperty('--rf', FONTS[s.font]);
  el.style.setProperty('--rs', s.size + 'px');
  el.style.setProperty('--rl', s.lh);
  el.style.setProperty('--rm', mPx + 'px');
  el.style.setProperty('--pv', s.mode === 'paged' ? '22px' : '12px');
  el.classList.toggle('paged', s.mode === 'paged'); el.classList.toggle('scroll', s.mode === 'scroll');
  $('#rdim').style.opacity = (100 - s.bright) / 100 * .7;
  $('#rthm').textContent = { light: 'Claro', sepia: 'Sépia', dark: 'Escuro', forest: 'Verde' }[s.theme];
  if (off != null) { render1(R.ch); toOffset(off); afterMove(off); }
}
function onResize() { if (!R.open) return; const w = R.view.clientWidth + 'x' + R.view.clientHeight; if (w === R.size) return; const first = !R.size; R.size = w; if (first) return; clearTimeout(R.rt); R.rt = setTimeout(() => applySettings(), 150); }
function onKey(e) { if (sheetEl || e.target.closest('input,textarea')) return; if (e.key === 'ArrowRight' || e.key === 'PageDown' || e.key === ' ') { e.preventDefault(); turn(1); } if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); turn(-1); } if (e.key === 'Escape') closeReader(); }

// desenha um capítulo, com as marcas do grupo dentro do texto
function render1(ch) {
  R.ch = ch; const c = R.bk.chapters[ch], last = ch === R.bk.chapters.length - 1;
  const scroll = S.set.mode === 'scroll';
  R.c.innerHTML = (scroll && ch > 0 ? `<p class="endch"><button class="btn sm ghost" data-chg="-1">${ic('back')} ${esc(R.bk.chapters[ch - 1].title)}</button></p>` : '') + c.html +
    (scroll ? (last ? '<p class="endch">Fim</p>' : `<p class="endch"><button class="btn sm" data-chg="1">Próximo: ${esc(R.bk.chapters[ch + 1].title)}</button></p>`) : `<p class="endch">${last ? 'Fim' : '❦'}<span id="rsent"></span></p>`);
  R.text = Epub.texts(R.c).map(t => t.nodeValue).join('');
  decorate();
  R.c.style.transform = '';
  layout();
}
function decorate() {
  const list = S.marks.filter(m => m.bookId === R.bid && m.ch === R.ch).sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
  for (const m of list) {
    const hit = Epub.locate(R.text, m); if (!hit) continue;
    [m.start, m.end] = hit; m.pos = R.bk.chapters[R.ch].start + m.start;
    const u = mem(m.userId), veiled = isSpoiler(m) && !m._seen;
    const fresh = R.fresh === m.id || R.drawAtt === m.id;
    const els = Epub.wrap(R.c, hit[0], hit[1], () => { const k = document.createElement('mark'); k.dataset.m = m.id; k.className = `t-${m.type}${veiled ? ' veiled' : ''}${fresh ? ' drawn' : ''}${R.holdAtt === m.id ? ' hold' : ''}`; if (m.type === 'highlight') k.style.setProperty('--mc', m.color || u.color); return k; });
    if (!els.length) continue;
    const bd = document.createElement('span'); bd.className = 'bdg' + (m.type === 'attention' ? ' att' : '') + (m.link ? ' vid' : '') + (veiled ? ' lock' : '') + (fresh ? ' pop' : ''); bd.dataset.m = m.id; bd.style.setProperty('--c', u.color);
    bd.setAttribute('role', 'button'); bd.setAttribute('aria-label', `Marcação de ${u.name}`);
    if (u.img) bd.style.backgroundImage = `url(${u.img})`; else bd.dataset.i = u.name[0];
    els[els.length - 1].after(bd);
  }
}
function layout() {
  if (S.set.mode !== 'paged') { R.pages = 1; return; }
  const W = R.view.clientWidth, m = parseFloat(R.el.style.getPropertyValue('--rm'));
  R.W = W; R.el.style.setProperty('--cw', (W - 2 * m) + 'px');
  const sent = $('#rsent', R.c); if (!sent) { R.pages = 1; return; }
  const x = sent.getBoundingClientRect().left - R.c.getBoundingClientRect().left;
  R.pages = Math.max(1, Math.floor(x / W) + 1);
}
function setPage(p) { R.page = clamp(p, 0, R.pages - 1); if (S.set.mode === 'paged') R.c.style.transform = `translateX(${-R.page * R.W}px)`; }
// posição do primeiro caractere visível (independe de fonte/tela)
function firstOffset(pg, below = 0) {
  const paged = S.set.mode === 'paged', cr = R.c.getBoundingClientRect();
  const edge = paged ? (pg ?? R.page) * R.W : R.pageEl.scrollTop - parseFloat(getComputedStyle(R.pageEl).paddingTop) + below;
  const coord = r => paged ? r.left - cr.left : r.bottom - cr.top;
  let acc = 0; const rg = document.createRange();
  for (const t of Epub.texts(R.c)) {
    rg.selectNodeContents(t); const rs = [...rg.getClientRects()];
    if (rs.length && rs.some(r => coord(r) > edge + 1 && (paged ? coord(r) < edge + R.W : true))) {
      let lo = 0, hi = t.length - 1;
      while (lo < hi) { const mid = (lo + hi) >> 1; rg.setStart(t, mid); rg.setEnd(t, mid + 1); const r = rg.getBoundingClientRect(); if (coord(r) > edge + (paged ? -1 : 1)) hi = mid; else lo = mid + 1; }
      return acc + lo;
    }
    acc += t.length;
  }
  return 0;
}
// primeiro caractere com caixa na tela a partir do deslocamento (pula espaços entre parágrafos)
function rectAt(off) {
  let acc = 0; const rg = document.createRange();
  for (const t of Epub.texts(R.c)) {
    if (acc + t.length > off) {
      for (let i = Math.max(0, off - acc); i < t.length; i++) { rg.setStart(t, i); rg.setEnd(t, i + 1); const r = rg.getBoundingClientRect(); if (r.width || r.height) return r; }
    }
    acc += t.length;
  }
  return null;
}
function toOffset(off) {
  const r = off > 0 ? rectAt(off) : null;
  if (S.set.mode === 'paged') {
    if (!r) { setPage(0); return; }
    setPage(Math.floor((r.left + 1 - R.c.getBoundingClientRect().left) / R.W));
  } else {
    R.pageEl.scrollTop = r ? R.pageEl.scrollTop + r.top - R.pageEl.getBoundingClientRect().top - 30 : 0;
  }
}
async function show(ch, off = 0, flash) {
  render1(ch); toOffset(off); afterMove(off);
  if (flash) { const k = $(`mark[data-m="${flash}"]`, R.c); if (k) { k.classList.add('flash'); setTimeout(() => k.classList.remove('flash'), 3500); } }
}
function goPos(pos) { const ch = chapAt(book(R.bid), pos); show(ch, pos - R.bk.chapters[ch].start); }
function savePos(keepOff) {
  if (!R.bk) return;
  const off = keepOff ?? firstOffset(), c = R.bk.chapters[R.ch];
  R.anchor = off;
  let pos = c.start + off;
  const atEnd = R.ch === R.bk.chapters.length - 1 && (S.set.mode === 'paged' ? R.page >= R.pages - 1 : R.pageEl.scrollTop + R.pageEl.clientHeight >= R.pageEl.scrollHeight - 40);
  const pct = atEnd ? 100 : Math.min(99.9, pos / R.bk.total * 100);
  const p = (S.progress[S.me] ||= {})[R.bid] ||= {};
  Object.assign(p, { pos, pct, ch: R.ch, off, at: Date.now(), max: Math.max(p.max || 0, pos) });
  S.last.route = route; save();
  return p;
}
function afterMove(keepOff) {
  const p = savePos(keepOff), b = book(R.bid), c = R.bk.chapters[R.ch];
  $('#rct').textContent = c.title; $('#rcs').textContent = `${b.title} · cap. ${R.ch + 1} de ${R.bk.chapters.length}`;
  const paged = S.set.mode === 'paged';
  // estatísticas no estilo Kindle (toque para trocar)
  const cpp = paged ? c.len / R.pages : Math.max(400, c.len * R.pageEl.clientHeight / Math.max(1, R.pageEl.scrollHeight));
  const bookPages = Math.max(1, Math.round(R.bk.total / cpp)), cur = Math.min(bookPages, Math.floor(p.pos / cpp) + 1);
  const off = p.pos - c.start, chLeft = Math.max(0, c.len - off) / CPM, left = (R.bk.total - p.pos) / CPM;
  $('#rpg').textContent = { chap: paged ? `Pág. ${R.page + 1} de ${R.pages} no capítulo` : `Capítulo ${R.ch + 1} de ${R.bk.chapters.length}`, book: `Pág. ${cur} de ${bookPages} do livro`, chleft: `Faltam ${fmtTime(chLeft)} no capítulo`, loc: `Posição ${p.pos.toLocaleString('pt-BR')} de ${R.bk.total.toLocaleString('pt-BR')}` }[S.set.statL] || '';
  $('#rpct').textContent = p.pct >= 100 ? 'Fim do livro' : { pct: `${Math.floor(p.pct)}% do livro`, left: `Faltam ${fmtTime(left)} no livro`, chnum: `Cap. ${R.ch + 1} de ${R.bk.chapters.length}` }[S.set.statR] || '';
  $('#rsl').value = Math.round(p.pct * 10);
  drawGroupStrip();
  R.range = pageRange();
  updatePresence(); updateBookmark();
  if (keepOff == null) { trackTime(); checkAttention(); }
  if (p.pct >= 100 && !p.done) { p.done = Date.now(); save(); setTimeout(() => celebrate(R.bid, true), 700); }
}
// tempo de leitura real (pausas longas não contam)
function trackTime() {
  const now = Date.now(), dt = now - (R.lastT || now); R.lastT = now;
  if (dt > 1500 && dt < 180000) {
    const bm = S.stats.ms[R.bid] ||= {}; bm[R.lastCh ?? R.ch] = (bm[R.lastCh ?? R.ch] || 0) + dt;
    const d = new Date().toLocaleDateString('pt-BR'); S.stats.days[d] = (S.stats.days[d] || 0) + dt;
  }
  R.lastCh = R.ch;
  const h = S.hist[R.bid] ||= [], p = prog(S.me, R.bid), l = h[h.length - 1];
  if (!l || now - l[0] > 5 * 60000 || Math.abs(p.pct - l[1]) > 1) { h.push([now, p.pct]); if (h.length > 400) h.splice(0, h.length - 400); }
  save();
}
// quem do clube está nesta mesma página
function updatePresence() {
  const el = $('#rhere'); if (!el || !R.range) return;
  const c = R.bk.chapters[R.ch], [a, b] = R.range;
  const here = S.set.presence ? S.members.filter(m => m.id !== S.me && (prog(m.id, R.bid).pos ?? -1) >= c.start + a && prog(m.id, R.bid).pos < c.start + b) : [];
  const key = here.map(m => m.id).join();
  if (key === R.hereKey) return; R.hereKey = key;
  if (!here.length) { el.classList.remove('on'); return; }
  el.innerHTML = `<span class="avs">${here.slice(0, 3).map(m => av(m, 'sm')).join('')}</span><span>${esc(listPt(here.map(m => m.name)))} ${here.length > 1 ? 'estão' : 'está'} nesta página</span>`;
  el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
}
// marcador de página
function bmHere() { const [a, b] = R.range || [0, 0]; return S.bm.find(x => x.bookId === R.bid && x.ch === R.ch && x.off >= a && x.off < b); }
function updateBookmark() { const on = !!bmHere(); $('#rbm').setAttribute('aria-pressed', on); $('#rbm').classList.toggle('on', on); $('#rrib').classList.toggle('on', on); }
function toggleBookmark() {
  const h = bmHere();
  if (h) { S.bm = S.bm.filter(x => x !== h); toast('Marcador removido.'); }
  else {
    const [a] = R.range; const snip = R.text.slice(a, a + 90).replace(/\s+/g, ' ').trim();
    S.bm.push({ id: uid(), bookId: R.bid, ch: R.ch, off: a, pos: R.bk.chapters[R.ch].start + a, at: Date.now(), snip });
    toast('Página marcada. Seus marcadores ficam em Capítulos.');
  }
  save(); updateBookmark();
}
// ao chegar num trecho com "atenção": alerta na tela, depois o risco aparece
function checkAttention() {
  if (!R.range) return;
  const [a, b] = R.range;
  const m = S.marks.find(x => x.bookId === R.bid && x.ch === R.ch && x.type === 'attention' && x.userId !== S.me && !S.seenAtt[x.id] && x.start >= a && x.start < b && !(isSpoiler(x) && !x._seen));
  if (!m) return;
  S.seenAtt[m.id] = 1; save();
  const u = mem(m.userId), els = $$(`mark[data-m="${m.id}"]`, R.c);
  els.forEach(e => e.classList.add('hold'));
  const ov = document.createElement('div'); ov.className = 'att-alert';
  ov.innerHTML = `<div class="att-box"><span class="att-ic">${ic('alert')}</span><b>Atenção!</b><span>${av(u, 'sm')} ${esc(u.name)} marcou um trecho nesta página</span>${m.text ? `<em>“${esc(m.text.slice(0, 110))}${m.text.length > 110 ? '…' : ''}”</em>` : ''}</div>`;
  R.view.append(ov);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setTimeout(() => { ov.remove(); els.forEach(e => e.classList.remove('hold')); }, 1800); return; }
  setTimeout(() => { ov.classList.add('out'); els.forEach(e => { e.classList.remove('hold'); e.classList.add('drawn'); }); setTimeout(() => ov.remove(), 500); }, 2100);
  ov.onclick = () => { ov.remove(); els.forEach(e => { e.classList.remove('hold'); e.classList.add('drawn'); }); };
}
function drawGroupStrip() {
  const b = book(R.bid), mine = prog(S.me, R.bid).pct;
  $('#rgrp').innerHTML = `<span class="fill" style="width:${mine}%"></span>` + S.members.filter(m => m.id !== S.me).map(m => { const pc = prog(m.id, b.id).pct; return av(m, 'sm').replace('class="av sm"', `class="av sm" style="left:${clamp(pc, 2, 98)}%;--c:${m.color};${m.img ? `background-image:url(${m.img})` : ''}"`); }).join('') +
    av(me(), 'sm me').replace('class="av sm me"', `class="av sm me" style="left:${clamp(mine, 2, 98)}%;--c:${me().color};${me().img ? `background-image:url(${me().img})` : ''}"`);
}
function pageRange() {
  const len = R.bk.chapters[R.ch].len, a = R.anchor ?? firstOffset();
  if (S.set.mode === 'paged') return [a, R.page + 1 < R.pages ? firstOffset(R.page + 1) : len + 1];
  const b = firstOffset(null, R.pageEl.clientHeight - 40); return [a, b > a ? b : len + 1];
}
window.__cdl = { R, S, show: (c, o) => show(c, o), firstOffset: () => firstOffset(), toOffset: o => toOffset(o) };
R.rerender = () => { const off = R.anchor ?? firstOffset(); render1(R.ch); toOffset(off); afterMove(off); };

// virada de página com animação: deslizar, folhear (curl), esmaecer ou nenhuma
async function turn(dir) {
  if (!R.bk || R.busy || S.set.mode !== 'paged') return;
  hideSel(); getSelection().removeAllRanges();
  let np = R.page + dir, nch = R.ch;
  const lastCh = R.bk.chapters.length - 1;
  if (np < 0) { if (R.ch === 0) return nudge(dir); nch--; }
  else if (np >= R.pages) { if (R.ch === lastCh) { nudge(dir); toast('Você chegou ao fim do livro. Que tal comentar no grupo?'); return; } nch++; }
  const style = S.set.anim, reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let ov = null;
  if (style !== 'none' && !reduce) { ov = R.pageEl.cloneNode(true); ov.removeAttribute('id'); ov.classList.add('r-ov'); $$('[id]', ov).forEach(x => x.removeAttribute('id')); R.view.append(ov); }
  if (nch !== R.ch) { render1(nch); setPage(dir > 0 ? 0 : R.pages - 1); } else setPage(np);
  afterMove();
  if (!ov) return;
  R.busy = true;
  const ease = 'cubic-bezier(.3,.7,.25,1)';
  try {
    if (style === 'slide') {
      await Promise.all([ov.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-dir * 100}%)` }], { duration: 320, easing: ease }).finished,
        R.pageEl.animate([{ transform: `translateX(${dir * 100}%)` }, { transform: 'translateX(0)' }], { duration: 320, easing: ease }).finished]);
    } else if (style === 'cinema') { // o texto da nova página surge de cima para baixo, linha a linha
      const cu = document.createElement('div'); cu.className = 'r-curtain'; R.view.append(cu);
      ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' });
      await cu.animate([{ transform: 'translateY(-12%)' }, { transform: 'translateY(100%)' }], { duration: 1300, easing: 'cubic-bezier(.45,.1,.4,1)', fill: 'forwards' }).finished;
      cu.remove();
    } else if (style === 'zoom') {
      await Promise.all([ov.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.08)' }], { duration: 340, easing: ease }).finished,
        R.pageEl.animate([{ opacity: .3, transform: 'scale(.94)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 380, easing: ease }).finished]);
    } else if (style === 'fade') {
      await ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' }).finished;
    } else { // curl: a folha gira pela lombada, com sombra
      R.view.classList.add('curl');
      let leaf = ov;
      if (dir < 0) { leaf = R.pageEl.cloneNode(true); leaf.removeAttribute('id'); leaf.classList.add('r-ov'); $$('[id]', leaf).forEach(x => x.removeAttribute('id')); leaf.style.zIndex = 5; R.view.append(leaf); }
      leaf.style.transformOrigin = 'left center'; leaf.style.backfaceVisibility = 'hidden';
      const sh = document.createElement('div'); sh.className = 'shade'; sh.style.background = 'linear-gradient(to left,rgb(0 0 0/.28),rgb(0 0 0/.06) 35%,transparent 60%)'; leaf.append(sh);
      const under = document.createElement('div'); under.className = 'shade'; under.style.cssText = 'z-index:3;background:linear-gradient(to right,rgb(0 0 0/.22),transparent 55%)'; R.view.append(under);
      const fr = dir > 0 ? [{ transform: 'rotateY(0deg)', boxShadow: '0 0 0 rgb(0 0 0/0)' }, { transform: 'rotateY(-100deg)', boxShadow: '-20px 0 40px rgb(0 0 0/.25)' }] : [{ transform: 'rotateY(-100deg)', boxShadow: '-20px 0 40px rgb(0 0 0/.25)' }, { transform: 'rotateY(0deg)', boxShadow: '0 0 0 rgb(0 0 0/0)' }];
      const o = { duration: 620, easing: 'cubic-bezier(.45,.05,.35,1)' };
      await Promise.all([leaf.animate(fr, o).finished, sh.animate(dir > 0 ? [{ opacity: 0 }, { opacity: 1 }] : [{ opacity: 1 }, { opacity: 0 }], o).finished, under.animate(dir > 0 ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 0 }, { opacity: 1 }], o).finished]);
      if (leaf !== ov) leaf.remove(); under.remove(); R.view.classList.remove('curl');
    }
  } catch { }
  ov.remove(); R.busy = false;
}
function nudge(dir) { R.pageEl.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-dir * 14}px)` }, { transform: 'translateX(0)' }], { duration: 260 }); }

function bindGestures() {
  let sx, sy, st, swiped = false;
  R.view.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; st = Date.now(); swiped = false; });
  R.view.addEventListener('pointerup', e => {
    if (sx == null || S.set.mode !== 'paged') return;
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3 && Date.now() - st < 700 && getSelection().isCollapsed) { swiped = true; turn(dx < 0 ? 1 : -1); }
  });
  R.view.addEventListener('click', e => {
    const chg = e.target.closest('[data-chg]'); if (chg) { const n = R.ch + +chg.dataset.chg; render1(n); toOffset(0); afterMove(); return; }
    if (swiped) { swiped = false; return; }
    const mk = e.target.closest('mark[data-m],.bdg'); if (mk && getSelection().isCollapsed) { const m = S.marks.find(x => x.id === mk.dataset.m); if (m && m.type === 'reaction' && !mk.classList.contains('veiled')) burst(Object.keys(m.reactions).find(k => m.reactions[k].length) || '❤️'); showMark(mk.dataset.m); return; }
    if (!getSelection().isCollapsed) return;
    const r = R.view.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    if (S.set.mode === 'paged' && x < .28) turn(-1); else if (S.set.mode === 'paged' && x > .72) turn(1); else R.el.classList.toggle('chrome-off');
  });
  R.pageEl.addEventListener('scroll', () => { clearTimeout(R.st); R.st = setTimeout(() => S.set.mode === 'scroll' && afterMove(), 250); hideSel(); }, { passive: true });
}

/* ---------- seleção de trecho: destacar, comentar, atenção, reagir ---------- */
let selT, selMenu;
function onSel() { clearTimeout(selT); selT = setTimeout(checkSel, 220); }
function checkSel() {
  const s = getSelection();
  if (!R.open || !s.rangeCount || s.isCollapsed || sheetEl) { hideSel(); return; }
  const rg = s.getRangeAt(0); if (!R.c.contains(rg.commonAncestorContainer)) { hideSel(); return; }
  let a = Epub.offsetOf(R.c, rg.startContainer, rg.startOffset), b = Epub.offsetOf(R.c, rg.endContainer, rg.endOffset);
  while (a < b && /\s/.test(R.text[a])) a++; while (b > a && /\s/.test(R.text[b - 1])) b--;
  if (b - a < 2) { hideSel(); return; }
  R.sel = { a, b, quote: R.text.slice(a, b).replace(/\s+/g, ' ').slice(0, 600) };
  showSel(rg.getBoundingClientRect());
}
function showSel(r) {
  if (!selMenu) {
    selMenu = document.createElement('div'); selMenu.id = 'selmenu';
    selMenu.innerHTML = Object.entries(HL).map(([k, v]) => `<button class="dot" data-hl="${k}" style="--d:${v}" aria-label="Destacar em ${k}"></button>`).join('') +
      `<span class="sep"></span><button data-a="comment">${ic('pen')}Comentar</button><button data-a="attention">${ic('alert')}Atenção</button><button data-a="react">${ic('heart')}Reagir</button><button data-a="pencil">${ic('pencil')}Lápis</button><button data-a="video">${ic('play')}Vídeo</button><button data-a="look">${ic('search')}Pesquisar</button><button data-a="copy">${ic('copy')}Copiar</button>`;
    selMenu.addEventListener('pointerdown', e => e.preventDefault());
    selMenu.addEventListener('click', onSelAction);
  }
  if (selMenu.dataset.emo || selMenu.dataset.pen) { selMenu.remove(); selMenu = null; return showSel(r); }
  R.el.append(selMenu); selMenu.classList.remove('emo-mode');
  const vr = R.el.getBoundingClientRect(), mw = Math.min(selMenu.offsetWidth || 330, vr.width - 16);
  let top = r.bottom - vr.top + 12; if (top + 64 > vr.height - 10) top = r.top - vr.top - 64;
  selMenu.style.top = Math.max(8, top) + 'px';
  selMenu.style.left = clamp(r.left + r.width / 2 - vr.left, mw / 2 + 8, vr.width - mw / 2 - 8) + 'px';
}
function hideSel() { selMenu?.remove(); }
function addMark(o) {
  R.fresh = null;
  const m = { id: uid(), bookId: R.bid, userId: S.me, ch: R.ch, start: R.sel.a, end: R.sel.b, quote: R.sel.quote, pos: R.bk.chapters[R.ch].start + R.sel.a, at: Date.now(), reactions: {}, replies: [], text: '', ...o };
  S.marks.push(m); save(); getSelection().removeAllRanges(); hideSel(); R.fresh = m.id; R.rerender(); setTimeout(() => { if (R.fresh === m.id) R.fresh = null; }, 1500); return m;
}
function onSelAction(e) {
  const t = e.target.closest('button'); if (!t || !R.sel) return;
  if (t.dataset.hl) { addMark({ type: 'highlight', color: HL[t.dataset.hl] }); toast('Trecho destacado. O grupo vê sua marca aqui.'); return; }
  const a = t.dataset.a;
  if (a === 'copy') { navigator.clipboard?.writeText(`"${R.sel.quote}" (${book(R.bid).title}, ${book(R.bid).author})`).then(() => toast('Trecho copiado.'), () => toast('Não deu para copiar.')); hideSel(); return; }
  if (a === 'react') { selMenu.innerHTML = REACTS.map(r => `<button class="emo" data-emo="${r}" aria-label="Reagir com ${r}">${r}</button>`).join(''); selMenu.dataset.emo = 1; return; }
  if (t.dataset.emo) { addMark({ type: 'reaction', reactions: { [t.dataset.emo]: [S.me] } }); selMenu.remove(); selMenu = null; burst(t.dataset.emo); toast(`Reação ${t.dataset.emo} deixada no trecho.`); return; }
  if (a === 'pencil') { selMenu.innerHTML = `<button data-pen="underline"><span class="pen-u">Sublinhar</span></button><button data-pen="strike"><span class="pen-s">Riscar</span></button>`; selMenu.dataset.pen = 1; return; }
  if (t.dataset.pen) { addMark({ type: t.dataset.pen }); selMenu.remove(); selMenu = null; toast(t.dataset.pen === 'strike' ? 'Trecho riscado a lápis.' : 'Trecho sublinhado a lápis.'); return; }
  if (a === 'look') { lookup(R.sel.quote); return; }
  composer(a === 'video' ? 'comment' : a, a === 'video');
}
const VHOSTS = /(^|\.)(youtube\.com|youtu\.be|instagram\.com|tiktok\.com|vimeo\.com)$/i;
function cleanLink(v) {
  v = (v || '').trim(); if (!v) return '';
  if (!/^https?:\/\//i.test(v)) v = 'https://' + v;
  try { const u = new URL(v); return u.protocol === 'https:' && VHOSTS.test(u.hostname) ? u.href : null; } catch { return null; }
}
function linkHost(h) { const n = new URL(h).hostname.replace(/^www\.|^m\./, ''); return { 'youtu.be': 'YouTube', 'youtube.com': 'YouTube', 'instagram.com': 'Instagram', 'tiktok.com': 'TikTok', 'vimeo.com': 'Vimeo' }[n] || n; }
const linkCard = h => h ? `<a class="vlink" href="${esc(h)}" target="_blank" rel="noopener noreferrer"><span class="vi">${ic('play')}</span><span><b>Vídeo no ${esc(linkHost(h))}</b><span class="tiny muted">${esc(h.replace(/^https:\/\/(www\.)?/, '').slice(0, 48))}</span></span></a>` : '';
function composer(type, video) {
  const sel = R.sel; hideSel();
  const s = sheet(`<h3>${type === 'attention' ? 'Marcar "atenção"' : 'Comentar trecho'}</h3>
    <blockquote class="quote" style="margin:10px 0 14px">${esc(sel.quote)}</blockquote>
    <div class="seg" role="group" aria-label="Tipo"><button data-t="comment" aria-pressed="${type === 'comment'}">Comentário</button><button data-t="attention" aria-pressed="${type === 'attention'}">Atenção</button></div>
    <label class="l" for="ctext">Seu comentário <span class="muted">(opcional em "atenção")</span></label>
    <textarea class="f" id="ctext" maxlength="600" placeholder="${type === 'attention' ? 'Por que esse trecho merece atenção?' : 'O que você achou desta passagem?'}"></textarea>
    <label class="l" for="clink">Link de vídeo <span class="muted">(YouTube, Instagram, TikTok ou Vimeo; opcional)</span></label>
    <input class="f" id="clink" inputmode="url" autocomplete="off" placeholder="https://youtu.be/…">
    <p class="tiny muted">Quem ainda não chegou aqui não vê sua marcação (anti-spoiler).</p>
    <button class="btn wide" id="csave">Publicar no grupo</button>`);
  let ty = type;
  $('.seg', s).onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; ty = b.dataset.t; $$('.seg button', s).forEach(x => x.setAttribute('aria-pressed', x === b)); };
  setTimeout(() => $(video ? '#clink' : '#ctext', s)?.focus(), 300);
  $('#csave', s).onclick = () => {
    const text = $('#ctext', s).value.trim(), link = cleanLink($('#clink', s).value);
    if (link === null) { $('#clink', s).focus(); toast('Esse link não parece ser do YouTube, Instagram, TikTok ou Vimeo.'); return; }
    if (ty === 'comment' && !text && !link) { $('#ctext', s).focus(); $('#ctext', s).placeholder = 'Escreva algo para comentar (ou use Destacar).'; return; }
    R.sel = sel; closeSheet(true); addMark({ type: ty, text: text.slice(0, 600), ...(link ? { link } : {}) });
    toast(ty === 'attention' ? 'Marca de atenção publicada.' : 'Comentário publicado no grupo.');
  };
}

/* ---------- folhas do leitor ---------- */
function showToc() {
  const b = book(R.bid);
  const at = {}; S.members.filter(m => m.id !== S.me).forEach(m => { const c = chapAt(b, prog(m.id, b.id).pos || 0); (at[c] ||= []).push(m); });
  const cnt = {}; S.marks.filter(m => m.bookId === R.bid && !isSpoiler(m)).forEach(m => cnt[m.ch] = (cnt[m.ch] || 0) + 1);
  const bms = S.bm.filter(x => x.bookId === R.bid).sort((x, y) => x.pos - y.pos);
  const s = sheet(`<div class="seg" style="margin:0 0 12px"><button data-tt="c" aria-pressed="true">Capítulos</button><button data-tt="m" aria-pressed="false">Marcadores${bms.length ? ` (${bms.length})` : ''}</button></div>
  <div data-pane="m" hidden>${bms.length ? `<div class="toc">${bms.map(x => `<a href="#" data-bm="${x.id}"><span class="n bmn">${ic('bm')}</span><span class="t">${esc(chapLabel(book(R.bid), x.pos))}<span class="tiny muted" style="display:block">“${esc((x.snip || '').slice(0, 70))}…” · ${ago(x.at)}</span></span><button class="ib sm" data-bmx="${x.id}" aria-label="Remover marcador">${ic('x')}</button></a>`).join('')}</div>` : `<p class="muted">Nenhum marcador ainda. Toque no ${ic('bm').replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px"')} no alto do leitor para marcar a página.</p>`}</div>
  <div data-pane="c"><p class="small muted" style="margin:0 0 6px">Os rostos mostram onde cada membro está.</p><div class="toc">${R.bk.chapters.map((c, i) => `<a href="#" data-ch="${i}" class="${i === R.ch ? 'cur' : ''}"><span class="n">${i + 1}</span><span class="t">${esc(c.title.replace(/^[IVXLC]+\.\s*/, ''))}${cnt[i] ? ` <span class="tiny muted">· ${cnt[i]} ${cnt[i] > 1 ? 'notas' : 'nota'}</span>` : ''}</span><span class="avs">${(at[i] || []).slice(0, 3).map(m => av(m, 'sm')).join('')}</span></a>`).join('')}</div></div>`);
  s.querySelector('.cur')?.scrollIntoView({ block: 'center' });
  s.addEventListener('click', e => {
    const tt = e.target.closest('[data-tt]'); if (tt) { $$('[data-tt]', s).forEach(x => x.setAttribute('aria-pressed', x === tt)); $$('[data-pane]', s).forEach(p => p.hidden = p.dataset.pane !== tt.dataset.tt); return; }
    const bx = e.target.closest('[data-bmx]'); if (bx) { e.preventDefault(); S.bm = S.bm.filter(x => x.id !== bx.dataset.bmx); save(); bx.closest('a').remove(); updateBookmark(); return; }
    const bm = e.target.closest('[data-bm]'); if (bm) { e.preventDefault(); const x = S.bm.find(y => y.id === bm.dataset.bm); closeSheet(); show(x.ch, x.off); return; }
    const a = e.target.closest('[data-ch]'); if (!a) return; e.preventDefault(); closeSheet(); show(+a.dataset.ch, 0); });
}
function showChapterNotes() {
  const list = S.marks.filter(m => m.bookId === R.bid && m.ch === R.ch).sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
  const s = sheet(`<h3>Notas do clube</h3><p class="small muted" style="margin:0 0 12px">${esc(R.bk.chapters[R.ch].title)}</p>
    ${list.map(actCard).join('') || '<p class="muted">Ninguém marcou este capítulo ainda. Selecione um trecho para ser a primeira pessoa.</p>'}`);
  s.addEventListener('click', e => {
    const t = e.target.closest('[data-open],[data-goto],[data-unveil]'); if (!t) return;
    if (t.dataset.unveil) { t.closest('.veil').classList.remove('veil'); t.closest('.vmsg').remove(); return; }
    const id = t.dataset.open || t.dataset.goto; const m = S.marks.find(x => x.id === id);
    if (t.dataset.goto) { closeSheet(); m._seen = true; R.rerender(); toOffset(m.start); afterMove(); const k = $(`mark[data-m="${id}"]`, R.c); k?.classList.add('flash'); } else showMark(id);
  });
}
function showGroupSheet() {
  const b = book(R.bid);
  const list = [...S.members].sort((x, y) => prog(y.id, b.id).pct - prog(x.id, b.id).pct);
  sheet(`<h3>Progresso do grupo</h3>${list.map(m => { const q = prog(m.id, b.id); return `<div class="mem" style="--c:${m.color}">${av(m)}<div><b>${esc(m.name)}${m.id === S.me ? ' (você)' : ''}</b><div class="small muted">${m.now ? '<span class="live">lendo agora</span> · ' : ''}${chapLabel(b, q.pos || 0)}</div><div class="bar"><i style="width:${q.pct}%"></i></div></div><span class="pc">${Math.floor(q.pct)}%</span></div>`; }).join('')}`);
}
function showSettings() {
  const s = S.set;
  const seg = (k, opts) => `<div class="seg" data-k="${k}">${opts.map(([v, l]) => `<button data-v="${v}" aria-pressed="${String(s[k]) === String(v)}">${l}</button>`).join('')}</div>`;
  const el = sheet(`<h3>Ajustes de leitura</h3>
    <div class="optl">Tema</div>${seg('theme', [['light', 'Claro'], ['sepia', 'Sépia'], ['dark', 'Escuro'], ['forest', 'Verde']])}
    <div class="optl">Fonte</div>${seg('font', [['Literata', 'Literata'], ['Lora', 'Lora'], ['Atkinson', 'Legível'], ['Inter', 'Sans']])}
    <div class="optl"><span>Tamanho</span><span id="szv">${s.size}px</span></div><input type="range" id="sz" min="14" max="30" value="${s.size}" aria-label="Tamanho da letra">
    <div class="optl">Espaçamento entre linhas</div>${seg('lh', [[1.4, 'Justo'], [1.6, 'Normal'], [1.85, 'Amplo']])}
    <div class="optl">Margens</div>${seg('margin', [[0, 'Estreita'], [1, 'Média'], [2, 'Larga']])}
    <div class="optl"><span>Brilho</span><span id="brv">${s.bright}%</span></div><input type="range" id="br" min="35" max="100" value="${s.bright}" aria-label="Brilho">
    <div class="optl">Modo de leitura</div>${seg('mode', [['paged', 'Páginas'], ['scroll', 'Rolagem']])}
    <div class="optl">Virada de página</div><div class="seg seg3" data-k="anim">${[['curl', 'Folhear'], ['slide', 'Deslizar'], ['cinema', 'Cinema'], ['zoom', 'Zoom'], ['fade', 'Esmaecer'], ['none', 'Nenhuma']].map(([v, l]) => `<button data-v="${v}" aria-pressed="${s.anim === v}">${l}</button>`).join('')}</div>
    <div class="optl">Avisos</div>${prefToggles()}
    <div class="toggle" style="margin-top:16px;background:var(--bg)"><span>Mostrar marcações à frente de mim</span><input type="checkbox" class="sw" id="sp" ${S.spoil ? 'checked' : ''}></div>`);
  el.addEventListener('click', e => {
    const b = e.target.closest('.seg button'); if (!b) return; const k = b.parentNode.dataset.k;
    const v = b.dataset.v; s[k] = isNaN(+v) ? v : +v;
    $$('button', b.parentNode).forEach(x => x.setAttribute('aria-pressed', x === b)); save(); applySettings();
  });
  $('#sz', el).oninput = e => { s.size = +e.target.value; $('#szv', el).textContent = s.size + 'px'; save(); applySettings(); };
  $('#br', el).oninput = e => { s.bright = +e.target.value; $('#brv', el).textContent = s.bright + '%'; $('#rdim').style.opacity = (100 - s.bright) / 100 * .7; save(); };
  $('#sp', el).onchange = e => { S.spoil = e.target.checked; save(); R.rerender(); };
  bindPrefs(el);
}

/* ---------- efeitos: chuva de reações ---------- */
function burst(emo) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const box = document.createElement('div'); box.className = 'burst'; box.setAttribute('aria-hidden', 'true');
  const n = reduce ? 1 : 28, W = innerWidth, H = innerHeight;
  for (let i = 0; i < n; i++) {
    const e = document.createElement('span'); e.textContent = emo;
    const size = reduce ? 90 : 26 + Math.random() * 42; e.style.fontSize = size + 'px';
    e.style.left = (reduce ? W / 2 - size / 2 : Math.random() * (W - size)) + 'px'; e.style.top = H + 'px';
    box.append(e);
    const dx = (Math.random() - .5) * 140, rot = (Math.random() - .5) * 70, up = H * (.55 + Math.random() * .5);
    e.animate(reduce ? [{ transform: `translateY(${-H / 2}px) scale(.6)`, opacity: 0 }, { transform: `translateY(${-H / 2}px) scale(1)`, opacity: 1, offset: .3 }, { transform: `translateY(${-H / 2}px) scale(1)`, opacity: 0 }]
      : [{ transform: 'translate(0,0) rotate(0) scale(.6)', opacity: 0 }, { opacity: 1, offset: .12 }, { transform: `translate(${dx}px,${-up}px) rotate(${rot}deg) scale(1)`, opacity: 1, offset: .75 }, { transform: `translate(${dx * 1.3}px,${-up - 80}px) rotate(${rot * 1.4}deg) scale(1.05)`, opacity: 0 }],
      { duration: reduce ? 1100 : 1500 + Math.random() * 900, delay: reduce ? 0 : Math.random() * 450, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
  }
  document.body.append(box); setTimeout(() => box.remove(), 3000);
}
function confetti() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box = document.createElement('div'); box.className = 'burst'; box.setAttribute('aria-hidden', 'true');
  const cols = ['#C85A32', '#3C5A6E', '#4E6E58', '#f2c94c', '#e79aa6'], W = innerWidth, H = innerHeight;
  for (let i = 0; i < 90; i++) {
    const e = document.createElement('i'); e.style.background = cols[i % cols.length];
    e.style.left = W / 2 + 'px'; e.style.top = H * .35 + 'px'; box.append(e);
    const a = Math.random() * Math.PI * 2, v = 120 + Math.random() * Math.max(W, H) * .5;
    e.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * v}px,${Math.sin(a) * v - 120}px) rotate(${Math.random() * 720}deg)`, opacity: 1, offset: .5 }, { transform: `translate(${Math.cos(a) * v * 1.2}px,${Math.sin(a) * v + H * .6}px) rotate(${Math.random() * 1080}deg)`, opacity: 0 }],
      { duration: 2200 + Math.random() * 1200, easing: 'cubic-bezier(.15,.6,.4,1)', fill: 'both' });
  }
  document.body.append(box); setTimeout(() => box.remove(), 3800);
}

/* ---------- pesquisar um trecho ---------- */
function lookup(q) {
  q = q.replace(/[“”"«»]/g, '').replace(/^[\s.,;:!?¿¡—–-]+|[\s.,;:!?¿¡—–-]+$/g, '').slice(0, 200);
  hideSel();
  const e = encodeURIComponent(q), few = q.split(/\s+/).length <= 3, slug = encodeURIComponent(q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-'));
  const L = (href, name, sub, icn) => `<a class="look" href="${href}" target="_blank" rel="noopener noreferrer"><span class="li">${icn}</span><span><b>${name}</b><span class="tiny muted">${sub}</span></span></a>`;
  sheet(`<h3>Pesquisar</h3><blockquote class="quote" style="margin:8px 0 14px">${esc(q)}</blockquote>
    ${few ? `<div class="optl">Dicionário</div><div class="looks">
      ${L(`https://www.dicio.com.br/${slug}/`, 'Dicio', 'significado e sinônimos', 'Aa')}
      ${L(`https://dicionario.priberam.org/${encodeURIComponent(q.toLowerCase())}`, 'Priberam', 'dicionário da língua', 'Pb')}
      ${L(`https://pt.wiktionary.org/wiki/${encodeURIComponent(q.toLowerCase())}`, 'Wikcionário', 'origem da palavra', 'W')}</div>` : ''}
    <div class="optl">Saber mais</div><div class="looks">
      ${L(`https://pt.wikipedia.org/w/index.php?search=${e}`, 'Wikipédia', 'enciclopédia', 'W')}
      ${L(`https://translate.google.com/?sl=pt&tl=en&text=${e}&op=translate`, 'Tradutor', 'Google Tradutor', '文')}
      ${L(`https://www.google.com/search?q=${e}`, 'Pesquisar na web', 'Google', 'G')}</div>
    <div class="optl">Imagens</div><div class="looks">
      ${L(`https://www.google.com/search?tbm=isch&q=${e}`, 'Google Imagens', 'fotos e ilustrações', '▦')}
      ${L(`https://br.pinterest.com/search/pins/?q=${e}`, 'Pinterest', 'referências visuais', 'P')}</div>
    <p class="tiny muted" style="margin-top:12px">Abre em outra aba. ${few ? '' : 'Para o dicionário, selecione até 3 palavras.'}</p>`);
}

/* ---------- abrir o livro (capa cresce e abre) ---------- */
async function openBookAnim(from) {
  const b = book(S.monthBook), img = from?.tagName === 'IMG' ? from : from?.querySelector?.('img');
  const r = img?.getBoundingClientRect();
  if (!r || !r.width || matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return openReader(b.id);
  const bg = { light: '#fbf7f0', sepia: '#f1e4cc', dark: '#1b1917', forest: '#e8efe6' }[S.set.theme] || '#fbf7f0';
  const ov = document.createElement('div'); ov.className = 'bookfly'; ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML = `<div class="bf-page" style="background:${bg}"><i></i><i></i><i></i><i></i><i></i></div><div class="bf-cover"><img src="${esc(img.currentSrc || img.src)}" alt=""></div>`;
  Object.assign(ov.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  document.body.append(ov);
  const W = innerWidth, H = innerHeight, s = Math.min(W * .7 / r.width, H * .62 / r.height);
  const mid = `translate(${W / 2 - r.left - s * r.width / 2}px,${H / 2 - r.top - s * r.height / 2}px) scale(${s})`;
  const ease = 'cubic-bezier(.3,.75,.25,1)';
  await ov.animate([{ transform: 'none' }, { transform: mid }], { duration: 480, easing: ease, fill: 'forwards' }).finished;
  $('.bf-cover', ov).animate([{ transform: 'rotateY(0)' }, { transform: 'rotateY(-165deg)' }], { duration: 620, easing: 'cubic-bezier(.45,.05,.3,1)', fill: 'forwards' });
  await new Promise(res => setTimeout(res, 330));
  await ov.animate([{ transform: mid }, { transform: `translate(${-r.left}px,${-r.top}px) scale(${W / r.width},${H / r.height})` }], { duration: 420, easing: ease, fill: 'forwards' }).finished;
  await openReader(b.id);
  ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).finished.then(() => ov.remove());
}

/* ---------- terminou o livro: parabéns + imagem para compartilhar ---------- */
const loadImg = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
function readStats(bid) {
  const b = book(bid), p = prog(S.me, bid), ms = Object.values(S.stats.ms[bid] || {}).reduce((a, x) => a + x, 0);
  const h = S.hist[bid] || [], first = h[0]?.[0] || S.club.started;
  const mine = S.marks.filter(m => m.bookId === bid && m.userId === S.me);
  return { b, p, mins: ms / 60000 || (b.meta ? b.meta.total * p.pct / 100 / CPM : 0), days: Math.max(1, Math.round(((p.done || Date.now()) - first) / 864e5)), marks: mine.length, comments: mine.filter(m => m.text).length };
}
async function shareCard(bid) {
  const st = readStats(bid), b = st.b, me = mem(S.me), done = st.p.pct >= 100;
  try { await Promise.all(['700 64px "Playfair Display"', '600 56px Caveat', '500 30px Inter', '700 30px Inter'].map(f => document.fonts.load(f))); } catch { }
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
  x.fillStyle = '#F5EFE6'; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = '#C85A32'; x.beginPath(); x.arc(980, 120, 260, 0, 7); x.fill();
  x.fillStyle = '#3C5A6E'; x.beginPath(); x.arc(-30, 1380, 130, 0, 7); x.fill();
  x.fillStyle = '#4E6E58'; x.beginPath(); x.arc(1110, 1380, 110, 0, 7); x.fill();
  const logo = await loadImg('img/logo.png');
  if (logo) { const t = document.createElement('canvas'); t.width = 150; t.height = Math.round(150 * logo.height / logo.width); const tx = t.getContext('2d'); tx.drawImage(logo, 0, 0, t.width, t.height); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = '#262320'; tx.fillRect(0, 0, t.width, t.height); x.drawImage(t, 80, 70); }
  x.fillStyle = '#262320'; x.font = '700 34px Inter'; x.fillText('Clube do Livro', 250, 125);
  x.fillStyle = '#262320'; x.font = '600 84px Caveat'; x.fillText(done ? 'Terminei!' : 'Estou lendo…', 80, 290);
  const cv = await loadImg(b.coverImg || `img/${b.art}.jpg`);
  const cw = 420, ch = 630, cx = 330, cy = 340;
  x.save(); x.shadowColor = 'rgba(40,25,10,.35)'; x.shadowBlur = 50; x.shadowOffsetY = 24; x.fillStyle = '#3C5A6E'; x.fillRect(cx, cy, cw, ch); x.restore();
  if (cv) { const r = Math.max(cw / cv.width, ch / cv.height), w = cv.width * r, h = cv.height * r; x.save(); x.beginPath(); x.rect(cx, cy, cw, ch); x.clip(); x.drawImage(cv, cx + (cw - w) / 2, cy + (ch - h) / 2, w, h); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(cx, cy, 10, ch); x.restore(); }
  x.textAlign = 'center'; x.fillStyle = '#262320';
  let size = 64; x.font = `700 ${size}px "Playfair Display"`; while (x.measureText(b.title).width > 920 && size > 36) x.font = `700 ${size -= 4}px "Playfair Display"`;
  x.fillText(b.title, 540, 1050);
  x.fillStyle = '#6b5f52'; x.font = '500 32px Inter'; x.fillText(b.author, 540, 1100);
  const items = done ? [[st.days + (st.days > 1 ? ' dias' : ' dia'), 'de leitura'], [fmtTime(st.mins), 'lendo'], [String(st.marks), st.marks === 1 ? 'marcação' : 'marcações']] : [[Math.floor(st.p.pct) + '%', 'lido'], [chapLabel(b, st.p.pos || 0).replace('Cap. ', 'cap. '), 'onde estou'], [String(st.marks), st.marks === 1 ? 'marcação' : 'marcações']];
  items.forEach(([v, l], i) => { const ix = 220 + i * 320; x.fillStyle = '#C85A32'; x.font = '700 42px Inter'; x.fillText(v, ix, 1195); x.fillStyle = '#6b5f52'; x.font = '500 26px Inter'; x.fillText(l, ix, 1235); });
  x.fillStyle = '#262320'; x.font = '500 28px Inter'; x.fillText(`${me.name}${b.month ? ' · ' + b.month : ''}`, 540, 1305); x.textAlign = 'left';
  return c;
}
async function celebrate(bid = S.monthBook, auto) {
  const st = readStats(bid), done = st.p.pct >= 100;
  if (auto) confetti();
  const s = sheet(`<div class="congrats">${done ? `<div class="cg-big">Parabéns!</div><p>Você terminou <b>${esc(st.b.title)}</b>. ${st.days} ${st.days > 1 ? 'dias' : 'dia'}, ${fmtTime(st.mins)} de leitura e ${st.marks} ${st.marks === 1 ? 'marcação' : 'marcações'} pelo caminho.</p>` : `<h3>Seu card de leitura</h3><p class="muted small">Mostre ao clube como vai a leitura.</p>`}
    <div class="cg-img"><div class="muted small">Montando a imagem…</div></div>
    <p class="tiny muted cg-tip">No celular: toque e segure a imagem para salvar ou compartilhar no Instagram e no WhatsApp.</p>
    <div class="cg-btns"><button class="btn" id="cgcopy">${ic('copy')} Copiar imagem</button>
    <a class="btn ghost" id="cgwa" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(done ? `Terminei "${st.b.title}", de ${st.b.author}, no nosso Clube do Livro! 📚` : `Estou lendo "${st.b.title}" no Clube do Livro: ${Math.floor(st.p.pct)}% 📖`)}">${ic('share')} WhatsApp</a></div></div>`);
  let canvas;
  try { canvas = await shareCard(bid); } catch (e) { if (s.isConnected) $('.cg-img', s).innerHTML = '<p class="muted small">Não deu para montar a imagem.</p>'; return; }
  if (!s.isConnected) return;
  const url = canvas.toDataURL('image/png');
  $('.cg-img', s).innerHTML = `<img src="${url}" alt="Card: ${esc(st.b.title)}, ${done ? 'leitura concluída' : Math.floor(st.p.pct) + '% lido'}">`;
  $('#cgcopy', s).onclick = () => {
    if (!navigator.clipboard?.write || !window.ClipboardItem) return toast('Toque e segure a imagem para salvar.');
    canvas.toBlob(bl => navigator.clipboard.write([new ClipboardItem({ 'image/png': bl })]).then(() => toast('Imagem copiada. Cole no WhatsApp ou no Instagram.'), () => toast('Não deu para copiar. Toque e segure a imagem para salvar.')), 'image/png');
  };
  if (done && auto) S.notices.unshift({ icon: 'book', t: 'Você terminou o livro do mês!', d: st.b.title, at: Date.now() }), save();
}

/* ---------- simulação: o grupo "vivo" ---------- */
function simTick() {
  if (!S.me) return;
  const b = book(S.monthBook); if (!b.meta) return;
  const pool = S.members.filter(m => m.id !== S.me);
  if (Math.random() < .25) { const m = pool[Math.random() * pool.length | 0]; m.now = !m.now; }
  for (const m of pool.filter(x => x.now)) {
    const p = S.progress[m.id]?.[b.id]; if (!p || p.pct >= 100) continue;
    const before = chapAt(b, p.pos);
    p.pos = Math.min(b.meta.total, p.pos + 1500 + Math.random() * 2500); p.pct = Math.min(100, p.pos / b.meta.total * 100); p.at = Date.now(); m.seen = Date.now();
    const after = chapAt(b, p.pos);
    if (after > before && Math.random() < .5) toast(`${av(m, 'sm')} ${esc(m.name)} chegou ao capítulo ${after + 1}`, true);
  }
  save();
  if (R.open) { drawGroupStrip(); updatePresence(); } else if (route === 'grupo' && !sheetEl) viewGroup();
}
function simReply(m) {
  if (m.userId !== S.me && Math.random() < .5) return;
  const others = S.members.filter(x => x.id !== S.me && x.now !== undefined);
  const who = others[Math.random() * others.length | 0]; if (!who) return;
  const lines = ['Boa observação!', 'Não tinha reparado nisso.', 'Vamos levar isso para o encontro.', 'Concordo totalmente.', 'Hmm, eu li de outro jeito…'];
  setTimeout(() => { m.replies.push({ id: uid(), userId: who.id, text: lines[Math.random() * lines.length | 0], at: Date.now() }); save(); toast(`${av(who, 'sm')} ${esc(who.name)} respondeu você`, true); }, 6000 + Math.random() * 6000);
}

/* ---------- roteador ---------- */
function render() {
  if (!S.me) { if (R.open) closeReader(true); viewEntry(); return; }
  const h = location.hash.slice(1);
  if (h === 'ler') { if (!R.open) openReader(); return; }
  if (R.open) closeReader(true);
  route = ROUTES.includes(h) ? h : 'inicio';
  S.last.route = route;
  ({ inicio: viewHome, grupo: viewGroup, atividade: viewActivity, estante: viewShelf, admin: viewAdmin })[route]();
  scrollTo(0, 0);
}
addEventListener('visibilitychange', () => { if (document.hidden && R.open) savePos(R.anchor); });
addEventListener('hashchange', () => { closeSheet(true); render(); });
// link de convite: #convite-CODIGO
let inviteCode = '';
if (location.hash.startsWith('#convite-')) { inviteCode = decodeURIComponent(location.hash.slice(9)).toUpperCase().slice(0, 20); history.replaceState(null, '', location.pathname); }

(async () => {
  try { await loadBook(S.monthBook); } catch (e) { console.warn(e); }
  $('#splash')?.remove();
  render();
  setInterval(simTick, 9000);
})();
}
