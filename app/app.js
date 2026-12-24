/* Clube do Livro.
   Sem config.js preenchido: modo demonstração (dados neste aparelho, outros membros simulados).
   Com config.js (Supabase): login por convite, dados do clube na nuvem e tempo real (cloud.js). */
{
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const H = 3600e3;

/* ---------- ícones (traço, estilo das artes) ---------- */
const P = {
  grid: '<rect x="4" y="4" width="6.5" height="7" rx="1"/><rect x="13.5" y="4" width="6.5" height="7" rx="1"/><rect x="4" y="13" width="6.5" height="7" rx="1"/><rect x="13.5" y="13" width="6.5" height="7" rx="1"/>',
  star: '<path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.5l-5.1 2.7 1-5.6-4.1-4 5.7-.8z"/>',
  chart: '<path d="M4 20h16M7 16v-5M12 16V7M17 16v-8"/>',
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
  eyeoff: '<path d="M3 3l18 18M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.7 8.5 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  full: '<path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/>',
  unfull: '<path d="M9 4v5H4M20 9h-5V4M15 20v-5h5M4 15h5v5"/>',
  pause: '<path d="M7 4.5h3.5v15H7zM13.5 4.5H17v15h-3.5z"/>',
  share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
};
const ic = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

/* ---------- dados ---------- */
const CFG = window.CDL_CONFIG || {};
const CLOUD = !!(CFG.supabaseUrl && CFG.supabaseKey && /^https:\/\/[^\s/]+/.test(CFG.supabaseUrl));
const KEY = CLOUD ? 'cdl.c1' : 'cdl.v1';
const COLORS = ['#3C5A6E', '#C85A32', '#4E6E58', '#9B4D6C', '#B07D2B', '#5C4B8A', '#2F7A78', '#A2453C'];
const REACTS = ['❤️', '😂', '😮', '😢', '👏', '🤔', '🔥', '😱'];
const EMOJIS = {
  'Rostos': '😂 🤣 😊 🥹 😍 🥰 😘 😮 😱 😳 🤯 😢 😭 😤 😡 🤔 🧐 🙄 😏 😬 🤭 🫢 😅 🥲 🤩 😎 🫠 😴 🥱 🤢 😈 🤡'.split(' '),
  'Gestos': '👏 🙌 👍 👎 🙏 🫶 💪 🤝 🤌 ✌️ 👀 ✍️ 🫡 🤦 🤷 💃'.split(' '),
  'Corações': '❤️ 🧡 💛 💚 💙 💜 🤎 🖤 🤍 💔 ❤️‍🔥 💘'.split(' '),
  'Do livro': '📚 📖 🔖 ✨ 🔥 💡 🎭 🌹 🌊 🌙 ⭐ ☕ 🍷 ⚡ 💀 👻 🕯️ 🗝️ 💍 ⚖️ 🎩 🐦 🌧️ 🏛️'.split(' '),
};
// escolhedor de emoji completo (abre por cima, devolve a escolha)
function emojiPicker(onPick) {
  const s = sheet(`<h3>Escolha uma reação</h3><div class="emotabs">${Object.keys(EMOJIS).map((k, i) => `<button data-et="${i}" aria-pressed="${!i}">${k}</button>`).join('')}</div>
    <div class="emogrid">${Object.entries(EMOJIS).map(([k, v], i) => `<div data-ep="${i}" ${i ? 'hidden' : ''}>${v.map(e => `<button data-pick="${e}" aria-label="${e}">${e}</button>`).join('')}</div>`).join('')}</div>`);
  s.addEventListener('click', e => {
    const t = e.target.closest('[data-et]'); if (t) { $$('[data-et]', s).forEach(x => x.setAttribute('aria-pressed', x === t)); $$('[data-ep]', s).forEach(x => x.hidden = x.dataset.ep !== t.dataset.et); return; }
    const p = e.target.closest('[data-pick]'); if (p) { closeSheet(true); onPick(p.dataset.pick); }
  });
}
const HL = { amarelo: '#f2c94c', verde: '#7fb38a', azul: '#7ea6c4', rosa: '#e79aa6' };
const TYPE = { highlight: 'Destaque', comment: 'Comentário', attention: 'Atenção', reaction: 'Reação', underline: 'Sublinhado', strike: 'Riscado', draw: 'Desenho' };
const VERB = { highlight: 'destacou', comment: 'comentou', attention: 'pediu atenção', reaction: 'reagiu', underline: 'sublinhou', strike: 'riscou', draw: 'desenhou na página' };
const TCOLOR = { attention: '#d4562a', comment: '#3C5A6E', reaction: '#b5832c', underline: '#6f655a', strike: '#6f655a', draw: '#4E6E58' };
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
      { id: 'dom', title: 'Dom Casmurro', author: 'Machado de Assis', year: 1899, src: 'books/dom-casmurro.json', coverImg: 'img/capa-dom.jpg', color: '#3C5A6E', month: 'Dezembro 2026', blurb: 'Bentinho, já velho, tenta "atar as duas pontas da vida" e contar sua história com Capitu, a menina dos olhos de ressaca.' },
      { id: 'ali', title: 'O Alienista', author: 'Machado de Assis', year: 1882, color: '#C85A32', month: 'Novembro 2026', blurb: 'O doutor Simão Bacamarte abre a Casa Verde em Itaguaí e decide estudar a loucura a fundo.' },
      { id: 'ira', title: 'Iracema', author: 'José de Alencar', year: 1865, color: '#4E6E58', month: 'Outubro 2026', blurb: 'A lenda do Ceará: Iracema, a virgem dos lábios de mel, e o guerreiro português Martim.' },
      { id: 'cor', title: 'O Cortiço', author: 'Aluísio Azevedo', year: 1890, color: '#7a3b2e', month: 'Setembro 2026', blurb: 'A vida fervilhante de um cortiço no Rio de Janeiro do século XIX.' },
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
// notas e ata de exemplo (só no protótipo)
function demoRates() {
  S.demoRates = 1; const t = Date.now(), R5 = (u, stars, text, fav, h) => ({ stars, text, fav, at: t - h * H });
  const bk = id => S.books.find(b => b.id === id), ali = bk('ali'), ira = bk('ira'), cor = bk('cor');
  if (ali) { S.ratings.ali = { m1: R5('m1', 5, 'Machado rindo da ciência e da vaidade. Curto e afiado.', 'Bacamarte se internando sozinho no fim.', 400), m3: R5('m3', 4, 'Divertido, mas o meio arrasta um pouco.', '', 380), m4: R5('m4', 5, 'Melhor discussão que tivemos até agora.', '"A razão é o perfeito equilíbrio de todas as faculdades."', 390), m6: R5('m6', 4, '', 'A revolta dos Canjicas.', 370), m8: R5('m8', 3, 'Esperava mais da Casa Verde.', '', 360) }; ali.notes ||= 'Encontro na casa da Juliana, 7 presentes.\nDiscutimos quem é o louco de verdade e a crítica à ciência do século XIX.\nDecisão: o próximo livro será Dom Casmurro.'; }
  if (ira) S.ratings.ira = { m2: R5('m2', 3, 'Linguagem difícil no começo, depois flui.', 'A descrição de Iracema na primeira página.', 900), m5: R5('m5', 4, 'Bonito, poético, triste.', 'Moacir, o filho do sofrimento.', 880), m7: R5('m7', 2, 'Romântico demais para mim.', '', 870) };
  if (ira) S.votes.push({ id: uid(), bookId: 'ira', memberId: null, name: 'Fernanda', stars: 4.5, text: 'Saiu do clube depois, mas foi quem mais defendeu o livro.', fav: '' }, { id: uid(), bookId: 'ira', memberId: 'm6', name: 'Marcos', stars: 3.8, text: '', fav: '' });
  if (cor) S.ratings.cor = { m1: R5('m1', 5, 'O cortiço é o personagem principal. Genial.', 'João Romão contando moedas.', 1500), m3: R5('m3', 4, '', 'A festa no cortiço.', 1490), m5: R5('m5', 4, 'Forte e incômodo.', '', 1480), m6: R5('m6', 5, 'Leitura obrigatória.', 'Rita Baiana dançando.', 1470) };
}
// estado vazio do modo nuvem (preenchido pelo servidor depois do login)
const blank = () => ({ v: 1, me: null, admin: false, spoil: false, club: { name: 'Clube do Livro', meet: { date: '', time: '', place: '' }, started: Date.now() }, members: [], books: [], monthBook: null, progress: {}, marks: [], notices: [], set: {}, last: {} });
let S;
try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null; }
if (!S || S.v !== 1) S = CLOUD ? blank() : seed();
S.books.forEach(b => { if (b.src === 'books/dom-casmurro.epub') b.src = 'books/dom-casmurro.json'; if (b.id === 'dom' && !b.coverImg) b.coverImg = 'img/capa-dom.jpg'; if (b.id === 'cor' && b.color === '#262320') b.color = '#7a3b2e'; });
// preferências novas entram sem apagar o que já foi salvo
S.set = { ui: 'dark', theme: 'light', font: 'Literata', size: 19, lh: 1.6, margin: 1, bright: 100, mode: 'paged', anim: 'slide', live: true, presence: true, statL: 'chap', statR: 'pct', ...S.set };
// uma vez só: todo mundo começa no Natal escuro (depois cada um muda como quiser)
if (!S.set.look2612) { S.set.ui = 'dark'; S.set.season = true; S.set.fx = true; S.set.look2612 = 1; }
if ((S.set.animV || 0) < 3) { S.set.anim = 'slide'; S.set.animV = 3; }
const fixState = () => { S.ratings ||= {}; S.votes ||= []; if (!CLOUD && !S.demoRates) demoRates(); S.bm ||= []; S.seenAtt ||= {}; S.hist ||= {}; S.stats ||= { ms: {}, days: {} }; S.club.started ||= Date.now() - 20 * 864e5; };
fixState();
let cloud = null;
const saveLocal = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
const save = () => { saveLocal(); cloud?.queue(); };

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
      let buf = b.src ? await (await fetch(b.src)).arrayBuffer() : (b.idb || b.filePath) ? await idb.get(b.id).catch(() => null) : null;
      if (!buf && b.filePath && cloud) {
        try { buf = await cloud.download(b.filePath); } catch (e) { console.warn(e); throw new Error(navigator.onLine ? 'Não consegui baixar este livro agora.' : 'Sem internet: este livro ainda não foi baixado neste aparelho.'); }
        idb.put(b.id, buf.slice(0)).catch(() => { });
      }
      if (!buf) throw new Error('Arquivo deste livro não está neste aparelho.');
      bk = await Formats.openBuffer(buf, b.type || 'epub', b.title);
    }
    if (bk.cover && !b.coverImg) b.coverImg = bk.cover; // capa do próprio arquivo
    b.meta = { total: bk.total, ch: bk.chapters.map(c => ({ t: c.title, s: c.start, l: c.len })) };
    resolveMarks(id, bk);
    // progresso de exemplo em % vira posição no texto
    for (const u in S.progress) { const p = S.progress[u][id]; if (p && p.pos == null) p.pos = Math.round(p.pct / 100 * bk.total); }
    saveLocal();
    return bk;
  })().catch(e => { delete LOADED[id]; throw e; });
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
// capa sem imagem: capa tipográfica, como um livro de tecido (nunca uma figura aleatória)
const coverText = (b, extra) => `<div class="cover typo" style="--cv:${b.color}">${extra}<div class="cf"><div class="ca">${esc(b.author)}</div><div class="orn">✦</div><div class="ct">${esc(b.title)}</div>${b.year ? `<div class="cy">${b.year}</div>` : ''}</div></div>`;
const cover = (b, extra = '') => { const img = b.coverImg; return img ? `<div class="cover img" style="--cv:${b.color}">${extra}<img src="${esc(img)}" alt="Capa de ${esc(b.title)}" draggable="false"></div>` : coverText(b, extra); };

/* ---------- folhas e aviso ---------- */
let sheetEl, scrimEl;
// em tela cheia só aparece o que está dentro do elemento em tela cheia: folhas, avisos e efeitos vão para lá
const layer = () => document.fullscreenElement || document.webkitFullscreenElement || document.body;
function sheet(html, onClose) {
  closeSheet(true);
  scrimEl = document.createElement('div'); scrimEl.className = 'scrim';
  sheetEl = document.createElement('div'); sheetEl.className = 'sheet'; sheetEl.setAttribute('role', 'dialog');
  sheetEl.innerHTML = `<div class="grab"></div><button class="ib x" data-close aria-label="Fechar">${ic('x')}</button>${html}`;
  layer().append(scrimEl, sheetEl);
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
  if (uiStale) setTimeout(refreshUI, 60);
  if (now) { s.remove(); c.remove(); return; }
  s.classList.remove('on'); c.classList.remove('on'); setTimeout(() => { s.remove(); c.remove(); }, 300);
}
let toastT;
function toast(html, live) {
  if (live && !S.set.live) return;
  let t = $('.toast'); if (!t) { t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); }
  if (t.parentNode !== layer()) layer().append(t);
  t.innerHTML = html; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3200);
}

/* ================= TELAS ================= */
const app = $('#app');
// abertura: a logo fica até a primeira tela estar pronta e some devagar (nunca deixa a tela em branco)
function hideSplash() {
  const el = document.getElementById('splash'); if (!el || el.dataset.out) return;
  el.dataset.out = 1; el.classList.add('out'); setTimeout(() => el.remove(), 450);
}
setTimeout(hideSplash, 15000);
const ROUTES = ['inicio', 'grupo', 'atividade', 'estante', 'admin'];
let route = 'inicio';
function go(r) { location.hash = r; }
function shell(body) {
  const m = me();
  const tab = (r, label, icon) => `<a href="#${r}" class="${route === r ? 'on' : ''}">${ic(icon)}<span>${label}</span></a>`;
  requestAnimationFrame(hideSplash);
  if (route !== FX.route || !FX.raf) { FX.route = route; setTimeout(() => seasonFx(), 500); }
  app.innerHTML = `<header class="top"><span class="logo-w"><span class="logo brand" role="img" aria-label="Clube do Livro"></span>${seasonOrn()}</span><span class="grow"></span>
    <button class="ib" id="bell" aria-label="Avisos">${ic('bell')}<span class="pip"></span></button>
    ${S.admin ? `<button class="ib" id="adm" aria-label="Administração" ${route === 'admin' ? 'style="color:var(--acc)"' : ''}>${ic('gear')}</button>` : ''}
    <button class="ib" id="prof" aria-label="Meu perfil">${av(m, 'sm')}</button></header>
    <main>${body}</main>
    <nav class="tabs">${tab('inicio', 'Início', 'home')}${tab('grupo', 'Grupo', 'users')}<a href="#ler" class="read"><span class="dot">${ic('book')}</span><span>Ler</span></a>${tab('atividade', 'Atividade', 'chat')}${tab('estante', 'Estante', 'shelf')}</nav>`;
  $('#bell').onclick = showNotices; $('#adm') && ($('#adm').onclick = () => go('admin')); $('#prof').onclick = showProfile;
}

/* ---------- tela cheia ---------- */
const standalone = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone === true;
const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
async function toggleFull(el = document.documentElement) {
  try {
    if (isFull()) { await (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
    const req = el.requestFullscreen || el.webkitRequestFullscreen;
    if (req) { await req.call(el, { navigationUI: 'hide' }); return; }
  } catch (e) { console.warn('tela cheia', e); }
  fullHelp();
}
// cartão "instale o app": iPhone (Tela de Início) e Android (APK ou instalar pelo Chrome)
const APK_URL = 'https://github.com/nadsonrg/clube-do-livro/releases/latest/download/clube-do-livro.apk';
let installEvt = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; });
const isIOS = () => /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installCard() {
  if (standalone() || window.CDLAndroid || S.set.instHide || window.top !== window) return '';
  const and = /Android/i.test(navigator.userAgent);
  if (!isIOS() && !and) return '';
  return `<div class="card inst" id="inst"><button class="ib x" data-inst="hide" aria-label="Fechar">×</button>
    <b>Instale o Clube do Livro</b>
    ${isIOS() ? `<ol class="steps"><li>Toque em <b>Compartilhar</b> (o quadrado com a seta para cima) na barra do Safari.</li><li>Role e escolha <b>Adicionar à Tela de Início</b>.</li><li>Abra pelo ícone: tela cheia, sem a barra do navegador, e funciona sem internet.</li></ol>`
      : `<p class="small muted" style="margin:4px 0 12px">Abre em tela cheia, com ícone, e lê sem internet.</p>
      <a class="btn wide" href="${APK_URL}" rel="noopener">Baixar o app para Android</a>
      <button class="btn ghost wide" data-inst="pwa" style="margin-top:8px">Ou instalar pelo Chrome</button>
      <p class="tiny muted" style="margin-top:8px">Ao abrir o arquivo baixado, o Android pede para permitir a instalação. É o mesmo app do site.</p>`}</div>`;
}
document.addEventListener('click', async e => {
  const t = e.target.closest('[data-inst]'); if (!t) return;
  if (t.dataset.inst === 'hide') { S.set.instHide = true; save(); $('#inst')?.remove(); return; }
  if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice; installEvt = null; if (r.outcome === 'accepted') $('#inst')?.remove(); }
  else fullHelp();
});
// posição de cada aparelho (fica só neste aparelho): serve para perceber que você leu mais em outro
const devKey = () => 'cdl.dev.' + (S.me || '');
function devGet(bid) { try { return JSON.parse(localStorage.getItem(devKey()) || '{}')[bid] || null; } catch { return null; } }
function devSet(bid, v) { try { const all = JSON.parse(localStorage.getItem(devKey()) || '{}'); all[bid] = v; localStorage.setItem(devKey(), JSON.stringify(all)); } catch { } }
// "Ir para a página mais recente", como no Kindle
function offerJump() {
  if (!R.open || !R.jump) return;
  const b = book(R.bid), pos = R.jump.pos, pct = Math.min(100, Math.floor(pos / R.bk.total * 100));
  let ch = 0; const cs = R.bk.chapters; while (ch < cs.length - 1 && cs[ch + 1].start <= pos) ch++;
  $('#rsync')?.remove();
  const el = document.createElement('div'); el.id = 'rsync'; el.className = 'r-sync'; el.setAttribute('role', 'alert');
  el.innerHTML = `<div><b>Você leu mais em outro aparelho</b><span>${R.cpp ? `Página ${Math.floor(pos / R.cpp) + 1} do livro · ` : ''}cap. ${ch + 1} de ${cs.length} · ${pct}%</span></div>
    <div class="r-sync-b"><button class="btn sm ghost" id="rsyncno">Ficar aqui</button><button class="btn sm" id="rsyncgo">${R.cpp ? `Ir para a página ${Math.floor(pos / R.cpp) + 1}` : 'Ir para lá'} ${ic('arrow')}</button></div>`;
  R.el.append(el);
  $('#rsyncgo', el).onclick = () => { const t = R.jump?.pos ?? pos; R.jump = null; el.remove(); goPos(Math.min(R.bk.total - 1, t)); toast(`Pronto: ${pct}% do livro.`); };
  $('#rsyncno', el).onclick = () => stayHere();
}
function stayHere() { R.jump = null; $('#rsync')?.remove(); if (R.open && R.bk) { savePos(R.anchor); } }
// tela acesa enquanto lê: libera depois de 15 min sem virar página nem tocar (a pessoa saiu)
let wakeL = null, wakeT;
async function setAwake(on) {
  try { window.CDLAndroid?.keepAwake?.(!!on); } catch { }
  try {
    if (on && !wakeL && navigator.wakeLock && document.visibilityState === 'visible') { wakeL = await navigator.wakeLock.request('screen'); wakeL.addEventListener('release', () => { wakeL = null; }); }
    else if (!on && wakeL) { const w = wakeL; wakeL = null; await w.release(); }
  } catch { }
}
function keepAwake() { if (!R.open) return; setAwake(true); clearTimeout(wakeT); wakeT = setTimeout(() => setAwake(false), 15 * 60000); }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && R.open) keepAwake(); });
// ao abrir o leitor: tenta tela cheia sozinho (sem mostrar ajuda se o aparelho não deixar, como no iPhone)
// iPhone/iPad: a tela cheia do Safari põe uma faixa cinza por cima do topo; o app instalado já ocupa a tela toda
const IOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// a faixa da hora/bateria acompanha a cor de fundo (do leitor ou do app)
// o Android só entende a cor da faixa em #rrggbb: converte rgb() e color(srgb …)
function hexColor(c) {
  c = (c || '').trim(); if (/^#[0-9a-f]{3,8}$/i.test(c)) return c;
  const n = (c.match(/[\d.]+/g) || []).map(Number); if (n.length < 3) return c;
  const f = c.startsWith('color(') ? 255 : 1;
  return '#' + n.slice(0, 3).map(v => Math.round(Math.min(255, v * f)).toString(16).padStart(2, '0')).join('');
}
function setBar(color, reader) {
  const m = document.querySelector('meta[name="theme-color"]'); color = hexColor(color);
  if (m && color) m.content = color;
  // o iOS 26 pinta a faixa da hora a partir do fundo da página: html e body acompanham a cor do leitor
  document.documentElement.style.background = color || '';
  document.body.style.background = reader && color ? color : '';
}
function autoFull(el) {
  if (IOS || isFull() || window.top !== window) return;
  const req = el.requestFullscreen || el.webkitRequestFullscreen; if (!req) return;
  try { const r = req.call(el, { navigationUI: 'hide' }); r?.catch?.(() => { }); } catch { }
}
// some com as barras do leitor depois de alguns segundos; tocar no meio da página mostra de novo
function chromeSoon(ms = 2500) {
  clearTimeout(R.cht);
  R.cht = setTimeout(() => {
    if (!R.open || !R.el) return;
    if (sheetEl || R.drawing || Date.now() - (R.barT || 0) < 4000) return chromeSoon(2500);
    R.el.classList.add('chrome-off');
  }, ms);
}
function fullHelp() {
  if (standalone()) return toast('O app já está em tela cheia.');
  const ios = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  sheet(`<h3>Ler em tela cheia</h3>
    <p>${ios ? 'No iPhone e no iPad, o Safari só abre em tela cheia quando o Clube do Livro está instalado na tela de início. Assim some a barra do navegador e a página não fica presa.' : 'Este navegador não deixou abrir em tela cheia. Instalando o app, ele abre sempre sem a barra do navegador.'}</p>
    <ol class="steps">${ios ? '<li>Toque em <b>Compartilhar</b> (o quadrado com a seta) na barra do Safari.</li><li>Escolha <b>Adicionar à Tela de Início</b>.</li><li>Abra pelo ícone do Clube do Livro.</li>' : '<li>Abra o menu do navegador (⋮).</li><li>Escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li><li>Abra pelo ícone do Clube do Livro.</li>'}</ol>`);
}
const syncFullBtns = () => $$('#rfs,#tlfs').forEach(b => { b.innerHTML = ic(isFull() ? 'unfull' : 'full'); b.setAttribute('aria-label', isFull() ? 'Sair da tela cheia' : 'Tela cheia'); });
document.addEventListener('fullscreenchange', syncFullBtns); document.addEventListener('webkitfullscreenchange', syncFullBtns);

/* ---------- 1. Entrada ---------- */
function viewEntry() {
  requestAnimationFrame(hideSplash);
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
  shell(`${seasonHello()}<div class="hgrid"><div class="hcol">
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
    ${installCard()}
    <div class="meet"><div class="d"><b>${md.getDate()}</b><span>${md.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '')}</span></div>
      <div><b>Encontro do mês</b><div class="small" style="opacity:.85">${md.toLocaleDateString('pt-BR', { weekday: 'long' })}, ${esc(mt.time)} · ${esc(mt.place)}</div><div class="tiny" style="opacity:.75">${days > 0 ? `faltam ${days} dias` : days === 0 ? 'é hoje!' : 'já aconteceu'}</div></div></div>
    </div><div class="hcol">
    <div class="sec"><h2>O grupo</h2><a href="#grupo">Ver todos</a></div>
    <div class="card"><div class="nowrow">${reading.length ? `<span class="avs">${reading.map(m => av(m, 'sm')).join('')}</span><span class="live">${esc(listPt(reading.map(m => m.name)))} ${reading.length > 1 ? 'estão' : 'está'} lendo agora</span>` : '<span class="muted small">Ninguém lendo agora</span>'}<span class="grow"></span><span class="muted small">média <b>${avg}%</b></span></div>
      <div class="grp-mini">${others.slice(0, 4).map(m => { const q = prog(m.id, b.id); return `<div class="grp-row" style="--c:${m.color}">${av(m, 'sm')}<div><div style="display:flex;justify-content:space-between"><span>${esc(m.name)}</span><span class="muted tiny">${chapLabel(b, q.pos || 0)}</span></div><div class="bar"><i style="width:${q.pct}%"></i></div></div><b>${Math.floor(q.pct)}%</b></div>`; }).join('')}</div></div>
    <div class="sec"><h2>Avisos recentes</h2></div>
    <div class="card">${noticesHtml(4)}</div>
    ${recent.length ? `<div class="sec"><h2>Novas marcações</h2><a href="#atividade">Ver atividade</a></div>${recent.map(actCard).join('')}` : ''}
  </div></div>
  <div id="insta">${instaHtml()}</div>`);
  bindActs(); loadInsta(); bindHello();
}
/* ---------- Instagram do clube: os posts chegam todo dia pelo build (tools/insta.py) ---------- */
const IG_USER = 'umblogeumlivro';
let igFeed = (() => { try { return JSON.parse(localStorage.getItem('cdl.ig') || 'null'); } catch { return null; } })(), igAt = 0;
function instaHtml() {
  const u = igFeed?.user || IG_USER, posts = (igFeed?.posts || []).filter(p => /^https:\/\/(www\.)?instagram\.com\//.test(p.url) && /^insta\/\d+\.(jpg|png|webp)$/.test(p.img));
  const prof = `https://www.instagram.com/${encodeURIComponent(u)}/`;
  return `<div class="sec"><h2>No Instagram</h2><a href="${prof}" target="_blank" rel="noopener noreferrer">@${esc(u)}</a></div>
  <div class="card igcard">
    ${posts.length ? `<div class="iggrid">${posts.slice(0, posts.length >= 3 ? Math.min(9, posts.length - posts.length % 3) : posts.length).map(p => `<a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer" aria-label="Abrir post no Instagram${p.cap ? ': ' + esc(p.cap.slice(0, 80)) : ''}"><img src="${esc(p.img)}" alt="" loading="lazy">${p.type === 'VIDEO' ? `<span class="igv">${ic('play')}</span>` : p.type === 'CAROUSEL_ALBUM' ? '<span class="igv igc"></span>' : ''}</a>`).join('')}</div>` : ''}
    <a class="igfoot" href="${prof}" target="_blank" rel="noopener noreferrer"><span class="igdot"></span><span><b>@${esc(u)}</b><span class="tiny muted">${posts.length ? 'Posts novos aparecem aqui todo dia' : 'Dicas de leitura, resenhas e novidades'}</span></span><span class="btn sm">Ver perfil</span></a>
  </div>`;
}
async function loadInsta() {
  if (Date.now() - igAt < 10 * 60e3) return; igAt = Date.now();
  try {
    const r = await fetch('insta/feed.json', { cache: 'no-cache' }); if (!r.ok) return;
    const f = await r.json(); if (!f || !Array.isArray(f.posts)) return;
    igFeed = { user: String(f.user || IG_USER).slice(0, 40), posts: f.posts.slice(0, 9).map(p => ({ url: String(p.url || ''), img: String(p.img || ''), cap: String(p.cap || '').slice(0, 300), type: String(p.type || '') })) };
    localStorage.setItem('cdl.ig', JSON.stringify(igFeed));
    const el = $('#insta'); if (el) el.innerHTML = instaHtml();
  } catch { }
}
function noticesList() {
  const b = book(S.monthBook);
  const fromMarks = S.marks.filter(m => m.userId !== S.me && !isSpoiler(m)).map(m => ({ icon: m.type === 'attention' ? 'alert' : 'chat', t: `${mem(m.userId).name} ${{ attention: 'marcou "atenção"', highlight: 'destacou um trecho', reaction: 'reagiu a um trecho', underline: 'sublinhou a lápis', strike: 'riscou um trecho', draw: 'desenhou na página' }[m.type] || (m.link ? 'deixou um vídeo num trecho' : 'comentou um trecho')}`, d: `${b.title} · ${chapLabel(b, m.pos || 0)}`, at: m.at, mark: m.id }));
  const replies = S.marks.filter(m => m.userId === S.me).flatMap(m => m.replies.filter(r => r.userId !== S.me).map(r => ({ icon: 'chat', t: `${mem(r.userId).name} respondeu seu comentário`, d: r.text, at: r.at, mark: m.id })));
  return [...S.notices, ...fromMarks, ...replies].sort((a, b) => b.at - a.at);
}
function noticesHtml(n) {
  return noticesList().slice(0, n).map(x => `<div class="notice" ${x.mark ? `data-mark="${x.mark}" style="cursor:pointer"` : ''}><span class="ic">${ic(x.icon)}</span><div><b>${esc(x.t)}</b><div class="small muted">${esc(x.d)}</div><div class="tiny muted">${ago(x.at)}</div></div></div>`).join('') || '<p class="muted">Nada por aqui ainda.</p>';
}
const prefToggles = () => `<div class="toggle"><span>Avisos ao vivo<br><span class="tiny muted">"Bia chegou ao capítulo 12", respostas…</span></span><input type="checkbox" class="sw" data-pref="live" ${S.set.live ? 'checked' : ''}></div>
  <div class="toggle"><span>Mostrar quem está na mesma página<br><span class="tiny muted">no leitor${CLOUD ? '; desligado, você também não aparece' : ''}</span></span><input type="checkbox" class="sw" data-pref="presence" ${S.set.presence ? 'checked' : ''}></div>`;
const bindPrefs = el => $$('[data-pref]', el).forEach(i => i.onchange = () => { S.set[i.dataset.pref] = i.checked; save(); if (i.dataset.pref === 'presence') cloud?.setPresence(i.checked); if (R.open) afterMove(R.anchor); });
function showNotices() {
  const s = sheet(`<h3>Avisos</h3><div class="card" style="box-shadow:none;padding:0 4px">${noticesHtml(20)}</div>
    <div class="optl">Preferências</div>${prefToggles()}
    <p class="tiny muted">${CLOUD ? 'Os avisos chegam enquanto o app está aberto.' : 'Notificações no celular (fora do app) entram quando o app for hospedado.'}</p>`);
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
const picksHtml = cur => `<div class="picks">${Array.from({ length: 8 }, (x, i) => { const v = `img/m${i + 1}.jpg`; return `<button data-pick="${v}" aria-label="Ilustração ${i + 1}" aria-pressed="${cur === v}"><img src="${v}" alt=""></button>`; }).join('')}</div>`;
// admin escolhe a ilustração de um membro (para quem tem dificuldade)
function pickFor(id) {
  const m = mem(id);
  const s = sheet(`<h3>Ilustração de ${esc(m.name)}</h3><p class="small muted">Toque na ilustração que combina com a pessoa.</p>${picksHtml(m.img)}`);
  $('.picks', s).onclick = async e => {
    const b = e.target.closest('[data-pick]'); if (!b) return;
    const v = b.dataset.pick;
    if (id === S.me) { me().img = v; save(); }
    else if (CLOUD) { try { await cloud.admin.setAvatar(id, v); } catch (x) { console.warn(x); return toast('Não deu certo agora. Tente de novo.'); } m.img = v; saveLocal(); }
    else { m.img = v; save(); }
    closeSheet(true); toast(`Ilustração de ${esc(m.name)} trocada.`); viewAdmin();
  };
}
// troca de senha (no perfil, ou obrigatória quando a conta foi criada pelo admin com senha temporária)
function askNewPw(first) {
  const t = sheet(`<h3>${first ? 'Crie sua senha' : 'Trocar senha'}</h3>${first ? '<p class="small muted">Você entrou com a senha temporária que o administrador mandou. Escolha uma senha só sua.</p>' : ''}
    <form id="pwf"><input class="f" type="password" id="pw1" minlength="8" maxlength="72" placeholder="Senha nova (mínimo 8)" autocomplete="new-password" required>
    <input class="f" type="password" id="pw2" maxlength="72" placeholder="Repita a senha nova" autocomplete="new-password" style="margin-top:8px" required><button class="btn wide" id="pws" style="margin-top:12px">Salvar senha nova</button></form>
    ${first ? '<button class="link" data-close style="display:block;margin:14px auto 0">Depois</button>' : ''}`);
  $('#pwf', t).onsubmit = e => {
    e.preventDefault(); const a = $('#pw1', t).value;
    if (a.length < 8) return toast('Use pelo menos 8 caracteres.');
    if (a !== $('#pw2', t).value) return toast('As duas senhas estão diferentes.');
    busy($('#pws', t), async () => { const { error } = await cloud.auth.newPassword(a); if (error) { toast(cloud.auth.msg(error)); return; } closeSheet(); toast('Senha nova salva. Use ela das próximas vezes.'); });
  };
}
function showProfile() {
  const m = me(), b = book(S.monthBook), p = prog(S.me, b.id);
  const mine = S.marks.filter(x => x.userId === S.me);
  const s = sheet(`<div class="prof">
      <label class="ph" for="ph" title="Trocar foto">${av(m, 'xl')}<span class="phb">${ic('pen')}</span><input type="file" id="ph" accept="image/*"></label>
      <div><h3>${esc(m.name)}</h3><div class="muted small">${S.admin ? 'Administrador' : 'Membro'}${(CLOUD ? myEmail : m.email) ? ' · ' + esc(CLOUD ? myEmail : m.email) : ''}</div><label class="link" for="ph" style="cursor:pointer">Trocar foto</label></div></div>
    <div class="optl">Ou escolha uma ilustração</div>
    ${picksHtml(m.img)}
    <label class="l" for="pnm" style="margin-top:14px">Seu nome no clube</label><input class="f" id="pnm" maxlength="40" value="${esc(m.name)}" autocomplete="name">
    <div class="kpi" style="margin:18px 0 6px"><span>${esc(b.title)}</span><b>${Math.floor(p.pct)}%</b></div><div class="bar"><i style="width:${p.pct}%"></i></div>
    <div class="mystats">${[['Marcações', mine.length], ['Comentários', mine.filter(x => x.text).length], ['Marcadores', S.bm.filter(x => x.bookId === b.id).length], ['Tempo lendo', fmtTime(Object.values(S.stats.ms[b.id] || {}).reduce((a, v) => a + v, 0) / 60000 || 0)]].map(([k, v]) => `<div><b>${v}</b><span>${k}</span></div>`).join('')}</div>
    <div class="optl" style="margin-top:16px">Também estou lendo</div>
    ${alsoOf(m).length ? alsoChips(alsoOf(m)) : '<p class="small muted" style="margin:0">Livros que você lê em paralelo ao do clube.</p>'}
    <button class="btn ghost wide" id="alsoEd" style="margin:10px 0 12px">${ic(alsoOf(m).length ? 'pen' : 'plus')} ${alsoOf(m).length ? 'Editar lista' : 'Adicionar livro'}</button>
    <button class="btn slate wide" id="card">${ic('spark')} Ver meu card de leitura</button>
    ${lookToggles()}
    <div class="optl">Preferências</div>${prefToggles()}
    ${CLOUD ? `<button class="btn ghost wide" id="pwd" style="margin-bottom:10px">${ic('pen')} Trocar senha</button>` : ''}
    <button class="btn ghost wide" id="logout">${ic('out')} Sair</button>
    ${CLOUD ? (S.admin ? '' : '<button class="link" id="leave" style="display:block;margin:16px auto 0;color:#c0392b">Sair do clube e apagar meus dados</button>') : '<button class="link" id="reset" style="display:block;margin:16px auto 0">Recomeçar o protótipo do zero</button>'}`);
  bindPrefs(s); bindLook(s);
  $('#pwd', s) && ($('#pwd', s).onclick = () => askNewPw());
  const setImg = v => { me().img = v; save(); toast('Foto atualizada.'); closeSheet(true); render(); showProfile(); };
  $('#ph', s).onchange = async e => { const f = e.target.files[0]; if (!f) return; try { setImg(await photoFrom(f)); } catch { toast('Não consegui abrir essa imagem.'); } };
  $('.picks', s).onclick = e => { const b = e.target.closest('[data-pick]'); if (b) setImg(b.dataset.pick); };
  $('#card', s).onclick = () => { closeSheet(true); celebrate(S.monthBook, false); };
  $('#alsoEd', s).onclick = () => editAlso();
  $('#pnm', s).onchange = e => { const v = e.target.value.replace(/\s+/g, ' ').trim().slice(0, 40); if (v.length < 2) { e.target.value = me().name; return toast('O nome precisa de pelo menos 2 letras.'); } me().name = v; save(); toast('Nome atualizado.'); };
  $('#logout', s).onclick = () => { closeSheet(true); if (CLOUD) return logout(); S.me = null; save(); render(); };
  $('#leave', s) && ($('#leave', s).onclick = async () => {
    const b = $('#leave', s); if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Toque de novo: suas marcações, respostas e progresso serão apagados'; return; }
    try { await cloud.auth.leave(); closeSheet(true); toast('Você saiu do clube.'); logout(); } catch (e) { console.warn(e); toast('Não deu para sair agora. Tente de novo.'); }
  });
  $('#reset', s) && ($('#reset', s).onclick = () => { if ($('#reset', s).dataset.ok) { localStorage.removeItem(KEY); location.hash = ''; location.reload(); } else { $('#reset', s).dataset.ok = 1; $('#reset', s).textContent = 'Toque de novo para apagar tudo'; } });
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
    ${alsoSection()}
    ${CLOUD ? '' : '<p class="tiny muted">Nomes dos membros são de exemplo; o administrador ajusta em Administração.</p>'}`);
  $$('[data-also-ed]').forEach(b => b.onclick = editAlso);
}

/* ---------- "também estou lendo": outras leituras de cada membro, sem progresso ---------- */
const alsoOf = m => (Array.isArray(m?.also) ? m.also : []).filter(o => o && o.t);
const alsoChips = list => `<div class="also">${list.map(o => `<span class="also-b"><b>${esc(o.t)}</b>${o.a ? `<i>${esc(o.a)}</i>` : ''}</span>`).join('')}</div>`;
function alsoSection() {
  const ppl = [...S.members].sort((x, y) => (y.id === S.me) - (x.id === S.me) || alsoOf(y).length - alsoOf(x).length).filter(m => alsoOf(m).length || m.id === S.me);
  const mine = alsoOf(me());
  return `<div class="sec"><h2>Também estão lendo</h2><span class="muted small">fora do livro do mês</span></div>
    <div class="card">${ppl.map(m => `<div class="also-row" style="--c:${m.color}">${av(m)}<div><b>${esc(m.name)}${m.id === S.me ? ' (você)' : ''}</b>
      ${alsoOf(m).length ? alsoChips(alsoOf(m)) : '<div class="small muted" style="margin-top:2px">Conte o que mais você anda lendo: ajuda o clube a conhecer o gosto de cada um.</div>'}
      ${m.id === S.me ? `<button class="link small" data-also-ed style="margin-top:6px">${mine.length ? 'Editar minha lista' : '+ Adicionar livro'}</button>` : ''}</div></div>`).join('')}
      ${ppl.length < 2 ? '<p class="tiny muted" style="margin:8px 0 0">Quando outros membros contarem o que estão lendo, aparece aqui.</p>' : ''}</div>`;
}
function editAlso() {
  const draw = () => {
    const list = alsoOf(me());
    $('#also-l', s).innerHTML = list.length ? list.map((o, i) => `<div class="also-it"><div><b>${esc(o.t)}</b>${o.a ? `<div class="small muted">${esc(o.a)}</div>` : ''}</div><button class="ib" data-rm-also="${i}" aria-label="Tirar ${esc(o.t)} da lista">${ic('x')}</button></div>`).join('') : '<p class="small muted" style="margin:6px 0">Nenhum livro ainda.</p>';
    $('#also-f', s).hidden = list.length >= 12;
  };
  const put = list => { me().also = list; save(); draw(); };
  const s = sheet(`<h3 style="margin:0 0 4px">Também estou lendo</h3>
    <p class="small muted" style="margin:0 0 12px">Livros que você lê em paralelo ao do clube. Só o título e o autor, sem porcentagem. Todo o clube vê.</p>
    <div id="also-l"></div>
    <form id="also-f" autocomplete="off" style="margin-top:12px"><input class="f" id="also-t" maxlength="120" placeholder="Título do livro" required>
      <input class="f" id="also-a" maxlength="80" placeholder="Autor (opcional)" style="margin-top:8px">
      <button class="btn wide" style="margin-top:10px">${ic('plus')} Adicionar</button></form>`, () => { if (route === 'grupo' && !R.open) viewGroup(); });
  draw();
  $('#also-f', s).onsubmit = e => {
    e.preventDefault();
    const t = $('#also-t', s).value.replace(/\s+/g, ' ').trim().slice(0, 120), a = $('#also-a', s).value.replace(/\s+/g, ' ').trim().slice(0, 80);
    if (!t) return;
    const list = alsoOf(me());
    if (list.some(o => o.t.toLowerCase() === t.toLowerCase())) return toast('Esse livro já está na lista.');
    put([...list, a ? { t, a } : { t }].slice(0, 12)); $('#also-t', s).value = ''; $('#also-a', s).value = ''; $('#also-t', s).focus();
  };
  $('#also-l', s).onclick = e => { const b = e.target.closest('[data-rm-also]'); if (b) put(alsoOf(me()).filter((_, i) => i !== +b.dataset.rmAlso)); };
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
function inkPreview(m, h = 120) {
  if (!m.ink?.length) return '';
  // usa a posição do traço na tela (st.v, em "em"), que guarda a relação entre traços
  const all = [];
  const pts = m.ink.map(st => { const P = st.v || st.pts; all.push(...P); return P; });
  const xs = all.map(p => p[0]), ys = all.map(p => p[1]), pad = 1;
  const x0 = Math.min(...xs) - pad, y0 = Math.min(...ys) - pad, w = Math.max(4, Math.max(...xs) - x0 + pad), hh = Math.max(2, Math.max(...ys) - y0 + pad);
  const paths = m.ink.map((st, i) => { const t = INK[st.tool] || INK.pen; return `<path d="${pathD(pts[i], p => [+(p[0] - x0).toFixed(2), +(p[1] - y0).toFixed(2)])}" fill="none" stroke="${/^#[0-9a-f]{6}$/i.test(st.color) ? st.color : '#C85A32'}" stroke-width="${Math.max(.12, t.w)}" stroke-opacity="${t.op}" stroke-linecap="round" stroke-linejoin="round"/>`; }).join('');
  return `<div class="inkprev"><svg viewBox="0 0 ${w.toFixed(2)} ${hh.toFixed(2)}" style="max-height:${h}px" preserveAspectRatio="xMidYMid meet">${paths}</svg></div>`;
}
function actCard(m) {
  const u = mem(m.userId), b = book(m.bookId), sp = isSpoiler(m);
  const nr = Object.values(m.reactions).reduce((a, x) => a + x.length, 0);
  const top = Object.entries(m.reactions).filter(([, v]) => v.length).sort((a, z) => z[1].length - a[1].length).map(([k]) => k).slice(0, 3);
  const c = m.type === 'highlight' ? m.color || u.color : TCOLOR[m.type] || u.color;
  const chs = b.meta?.ch[m.ch]?.t?.replace(/^[IVXLC]+\.\s*/, '');
  const verb = m.link && m.type === 'comment' ? 'compartilhou um vídeo' : VERB[m.type] || 'marcou';
  return `<article class="post ${m.type}${sp ? ' veil' : ''}" style="--c:${c}">
    <header>${av(u)}<div class="who"><div><b>${esc(u.name)}</b> <span class="verb">${verb}</span></div><div class="where">${ago(m.at)} · ${chapLabel(b, m.pos || 0)}${chs ? ` · ${esc(chs)}` : ''}</div></div>${m.type === 'attention' ? `<span class="att-tag">${ic('alert')}Atenção</span>` : m.type === 'reaction' && top[0] ? `<span class="re-tag">${top[0]}</span>` : ''}</header>
    ${sp ? `<button class="spoil" data-unveil="${m.id}">${ic('eye')}<span><b>Trecho mais à frente</b><span>Você ainda não chegou em ${chapLabel(b, m.pos || 0).toLowerCase()}. Toque para revelar.</span></span></button>`
      : `${inkPreview(m)}<blockquote class="q${m.type === 'highlight' ? ' hl' : ''}"><span>${esc(m.quote)}</span></blockquote>${m.text ? `<p class="txt">${esc(m.text)}</p>` : ''}${linkCard(m.link)}`}
    <footer>${nr ? `<span class="rx">${top.join('')}<b>${nr}</b></span>` : ''}<button class="pb" data-open="${m.id}" aria-label="Conversa">${ic('chat')}${m.replies.length ? `<b>${m.replies.length}</b>` : '<span>Responder</span>'}</button><span class="grow"></span>
      ${sp ? '' : `<button class="pb" data-share="${m.id}" aria-label="Compartilhar">${ic('share')}</button>`}<button class="pb go" data-goto="${m.id}" aria-label="Ir ao trecho">Ler ${ic('arrow')}</button></footer>
  </article>`;
}
function bindActs() {
  $('main').onclick = e => {
    const ob = e.target.closest('[data-openbook]'); if (ob) { openBookAnim(ob.closest('.month')?.querySelector('.cover') || ob); return; }
    const sh = e.target.closest('[data-share]'); if (sh) { shareMark(sh.dataset.share); return; }
    const t = e.target.closest('[data-open],[data-goto],[data-unveil],[data-mark]'); if (!t) return;
    if (t.dataset.unveil) { const m = S.marks.find(x => x.id === t.dataset.unveil); if (m) m._seen = true; const card = t.closest('.post'); card.outerHTML = actCard(m); }
    else if (t.dataset.goto) gotoMark(t.dataset.goto);
    else showMark(t.dataset.open || t.dataset.mark);
  };
}
let actTab = 'linha';
const actTabs = () => `<div class="seg acttabs"><button data-tab="linha" aria-pressed="${actTab === 'linha'}">${ic('spark')}Linha do tempo</button><button data-tab="feed" aria-pressed="${actTab === 'feed'}">${ic('chat')}Conversas</button></div>`;
function dayLabel(t) { const d = new Date(t), n = new Date(); const diff = Math.round((new Date(n.toDateString()) - new Date(d.toDateString())) / 864e5); return diff === 0 ? 'Hoje' : diff === 1 ? 'Ontem' : diff < 7 ? d.toLocaleDateString('pt-BR', { weekday: 'long' }) : d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' }); }
function bindTabs() { $('main .seg').onclick = e => { const b = e.target.closest('[data-tab]'); if (b) { actTab = b.dataset.tab; viewActivity(); } }; }
function viewActivity() {
  if (actTab === 'bm') actTab = 'linha'; // marcadores agora ficam no fim da linha do tempo
  if (actTab === 'linha') return viewTimeline();
  const F = { all: 'Tudo', comment: 'Comentários', attention: 'Atenção', highlight: 'Destaques', reaction: 'Reações', pencil: 'Lápis', mine: 'Minhas' };
  const fit = m => actFilter === 'all' || (actFilter === 'mine' ? m.userId === S.me : actFilter === 'pencil' ? ['underline', 'strike', 'draw'].includes(m.type) : m.type === actFilter);
  const all = S.marks.filter(fit).sort((a, b) => b.at - a.at);
  const hidden = all.filter(m => isSpoiler(m) && !m._seen).length;
  const list = S.spoil ? all : all.filter(m => !isSpoiler(m) || m._seen);
  const cnt = k => S.marks.filter(m => k === 'all' || (k === 'mine' ? m.userId === S.me : k === 'pencil' ? ['underline', 'strike', 'draw'].includes(m.type) : m.type === k)).length;
  let last = '', feed = '';
  for (const m of list) { const d = dayLabel(m.at); if (d !== last) { feed += `<h4 class="day">${d}</h4>`; last = d; } feed += actCard(m); }
  shell(`<div class="acthead"><h2>Atividade</h2>${actTabs()}</div>
    <div class="filters"><div class="chips">${Object.entries(F).map(([k, v]) => `<button data-f="${k}" aria-pressed="${actFilter === k}">${v}<span>${cnt(k)}</span></button>`).join('')}</div>
      <button class="spbtn${S.spoil ? ' on' : ''}" id="spoil" aria-pressed="${S.spoil}" title="Mostrar marcações à frente de mim">${ic('eye')}<span>${S.spoil ? 'Mostrando tudo' : hidden ? `${hidden} à frente` : 'Sem spoilers'}</span></button></div>
    <div class="feed">${feed || '<div class="empty">Nenhuma marcação aqui ainda.<br><span class="muted small">Selecione um trecho no leitor para começar a conversa.</span></div>'}</div>`);
  $('.chips').onclick = e => { const b = e.target.closest('[data-f]'); if (b) { actFilter = b.dataset.f; viewActivity(); } };
  $('#spoil').onclick = () => { S.spoil = !S.spoil; save(); viewActivity(); };
  bindActs(); bindTabs();
}

/* ---------- Marcadores fora do leitor ---------- */
function bmSection() {
  const ids = [...new Set(S.bm.map(x => x.bookId))].filter(id => S.books.some(b => b.id === id))
    .sort((a, z) => (z === S.monthBook) - (a === S.monthBook) || Math.max(...S.bm.filter(x => x.bookId === z).map(x => x.at)) - Math.max(...S.bm.filter(x => x.bookId === a).map(x => x.at)));
  const cards = ids.map(id => {
    const b = book(id), bms = S.bm.filter(x => x.bookId === id).sort((x, y) => x.pos - y.pos);
    const total = b.meta?.total || Math.max(1, ...bms.map(x => x.pos + 1));
    return `<section class="card bmcard"><div class="bmcard-h"><div><h3>${esc(b.title)}</h3><span class="tiny muted">${bms.length} ${bms.length > 1 ? 'marcadores' : 'marcador'}${b.meta ? ` · você está em ${Math.floor(prog(S.me, id).pct || 0)}%` : ''}</span></div><button class="btn sm ghost" data-open="${id}">${ic('book')}Abrir</button></div>
      ${bmBook(b, bms, (prog(S.me, id).pos || 0) / total, total)}<div class="toc">${bms.map(bmRow).join('')}</div></section>`;
  }).join('');
  return `<div class="sec" id="bmsec"><h2>Marcadores</h2></div>
    <div id="bmlist">${cards || `<div class="empty">Nenhum marcador ainda.<br><span class="muted small">No leitor, toque no ${ic('bm').replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px"')} lá em cima para marcar a página. Ele aparece aqui também.</span></div>`}</div>`;
}
function bindBm() {
  $('#bmlist')?.addEventListener('click', e => {
    const bx = e.target.closest('[data-bmx]'); if (bx) { e.preventDefault(); e.stopPropagation(); S.bm = S.bm.filter(x => x.id !== bx.dataset.bmx); save(); const y = scrollY; viewActivity(); scrollTo(0, y); toast('Marcador removido.'); return; }
    const o = e.target.closest('[data-open]'); if (o) { openReader(o.dataset.open); return; }
    const bm = e.target.closest('[data-bm]'); if (bm) { e.preventDefault(); const x = S.bm.find(y => y.id === bm.dataset.bm); if (x) openReader(x.bookId, { ch: x.ch, off: x.off }); }
  });
}

/* ---------- Linha do tempo (time-lapse) ---------- */
const hash = (n, salt = 0) => { let x = Math.sin(n * 12.9898 + salt * 78.233) * 43758.5453; return x - Math.floor(x); };
// progresso de cada pessoa ao longo do mês: o seu vem do histórico real; o dos outros é simulado
function pctAt(uidv, bid, t) {
  const now = prog(uidv, bid).pct;
  if (uidv === S.me || CLOUD) {
    if (t >= 1) return now;
    const h = (uidv === S.me ? S.hist[bid] : S.histAll?.[bid]?.[uidv]) || []; const T = S.club.started + t * (Date.now() - S.club.started);
    let v = 0; for (const [at, pc] of h) if (at <= T) v = pc; return v;
  }
  const k = .6 + hash(+uidv.replace(/\D/g, '') || 1, 3) * .9;
  return now * Math.pow(t, k);
}
function viewTimeline() {
  const b = book(S.monthBook); if (!b.meta) { shell(`<div class="acthead"><h2>Atividade</h2>${actTabs()}</div><p class="muted">Abrindo o livro…</p>${bmSection()}`); bindTabs(); bindBm(); return; }
  const total = b.meta.total, chs = b.meta.ch;
  const marks = S.marks.filter(m => m.bookId === b.id && m.pos != null);
  // tempo por capítulo (min): o seu é medido; o do grupo é de exemplo neste protótipo
  const mine = S.stats.ms[b.id] || {};
  const club = chs.map((c, i) => { const f = .7 + hash(i, 1) * .9 + marks.filter(m => m.ch === i).length * .3; return { i, min: c.l / CPM * f, f }; });
  const reached = club.filter(c => chs[c.i].s < Math.max(...S.members.map(m => prog(m.id, b.id).pos || 0)));
  const slow = [...reached].sort((a, z) => z.f - a.f)[0], fast = [...reached].sort((a, z) => a.f - z.f)[0];
  const talk = Object.entries(marks.reduce((a, m) => (a[m.ch] = (a[m.ch] || 0) + 1 + m.replies.length, a), {})).sort((a, z) => z[1] - a[1])[0];
  const pauser = S.members.filter(m => m.id !== S.me).map(m => ({ m, h: hash(+m.id.slice(1), 7) })).sort((a, z) => z.h - a.h)[0];
  const pauseCh = pauser ? Math.floor(hash(+pauser.m.id.slice(1), 9) * Math.max(1, chapAt(b, prog(pauser.m.id, b.id).pos || 0))) : 0;
  const myLong = Object.entries(mine).sort((a, z) => z[1] - a[1])[0];
  const chName = i => `Cap. ${i + 1}${chs[i] ? ' · ' + esc(chs[i].t.replace(/^[IVXLC]+\.\s*/, '')) : ''}`;
  const facts = [
    !CLOUD && slow && ['Onde o clube mais demorou', chName(slow.i), `~${fmtTime(slow.min)} em média`],
    !CLOUD && fast && ['Lido mais rápido', chName(fast.i), `~${fmtTime(fast.min)} em média`],
    talk && ['Capítulo mais comentado', chName(+talk[0]), `${talk[1]} marcações e respostas`],
    !CLOUD && pauser && ['Pausa mais longa numa página', `${esc(pauser.m.name)} · ${chName(pauseCh)}`, `parou ~${Math.round(8 + pauser.h * 30)} min`],
    myLong && ['Seu capítulo mais demorado', chName(+myLong[0]), fmtTime(myLong[1] / 60000)],
  ].filter(Boolean);
  const ticks = [0, .25, .5, .75, 1].map(f => ({ f, ch: chapAt(b, f * total * .999) + 1 }));
  const lane = m => (S.members.indexOf(m) % 3);
  shell(`<div class="acthead"><h2>Atividade</h2>${actTabs()}</div>
    <section class="tlx" id="tlx">
      <div class="tlx-top">
        <div class="tlx-when"><b id="tldate">Agora</b><span id="tlday" class="muted small">ao vivo</span></div>
        <div class="tlx-ctl"><button class="tlx-play" id="tlplay" aria-label="Reproduzir o mês">${ic('play')}</button><button class="tlx-speed" id="tlspd" aria-label="Velocidade">1×</button><button class="tlx-speed" id="tlfs" aria-label="Tela cheia">${ic('full')}</button></div>
      </div>
      <div class="tlx-stage" id="tlstage">
        <div class="tlx-world" id="tlworld">
          <div class="tlx-sky"></div>
          ${chs.map(c => `<span class="tlx-ch" style="left:${c.s / total * 100}%;width:${c.l / total * 100}%"></span>`).join('')}
          <div class="tlx-road"></div>
          ${ticks.map(t => `<span class="tlx-tick" style="left:${t.f * 100}%">cap. ${t.ch}</span>`).join('')}
          ${marks.map(m => { const u = mem(m.userId), sp = isSpoiler(m) && !m._seen; return `<button class="tlx-pin t-${m.type}${sp ? ' lock' : ''}" data-tm="${m.id}" style="left:${m.pos / total * 100}%;--c:${m.type === 'attention' ? '#d4562a' : m.type === 'highlight' ? m.color || u.color : u.color}" aria-label="${sp ? 'Marcação à frente' : esc(u.name) + ': ' + TYPE[m.type]}"><i>${sp ? '' : m.type === 'attention' ? '!' : m.type === 'reaction' ? Object.keys(m.reactions).find(k => m.reactions[k].length) || '♥' : ''}</i></button>`; }).join('')}
          ${S.members.map(m => `<span class="tlx-a l${lane(m)}${m.id === S.me ? ' me' : ''}" data-ta="${m.id}" style="left:${prog(m.id, b.id).pct}%"><span class="walk">${av(m, 'sm')}</span><span class="nm">${esc(m.id === S.me ? 'você' : m.name.split(' ')[0])}</span></span>`).join('')}
        </div>
        <div class="tlx-bubbles" id="tlbub"></div>
        <div class="tlx-zoom" id="tlzoom" hidden></div>
        <div class="tlx-hint" id="tlhint">${ic('arrow')} Arraste para voltar no tempo · toque num balão para ver</div>
      </div>
      <input type="range" id="tlrange" class="tlx-range" min="0" max="1000" value="1000" aria-label="Momento do mês">
      <div class="tlx-scale"><span>${new Date(S.club.started).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' })}</span><span>hoje</span></div>
      <div class="tl-legend"><span><i style="background:var(--slate)"></i>comentário</span><span><i style="background:#d4562a"></i>atenção</span><span><i style="background:var(--forest)"></i>destaque</span><span><i style="background:#b5832c"></i>reação</span></div>
    </section>
    <div class="sec"><h2>Curiosidades da leitura</h2></div>
    <div class="facts">${facts.map(([k, v, d]) => `<div class="card fact"><span class="muted tiny">${k}</span><b>${v}</b><span class="small muted">${d}</span></div>`).join('')}</div>
    <p class="tiny muted">${CLOUD ? 'Seu tempo de leitura é medido enquanto você lê e só você vê.' : 'Tempos do grupo e pausas são de exemplo neste protótipo; os seus são medidos de verdade enquanto você lê.'}</p>
    ${bmSection()}`);
  bindTabs(); bindBm();
  const start = S.club.started, span = Date.now() - start, days = Math.max(1, Math.round(span / 864e5));
  const stage = $('#tlstage'), world = $('#tlworld'), bub = $('#tlbub'), zoomEl = $('#tlzoom');
  const prevOn = {}, prevX = {};
  let T = 1, playing = false, speed = 1, zoomed = false, last = 0;
  const bubble = m => {
    const u = mem(m.userId), sp = isSpoiler(m) && !m._seen, x = m.pos / total * 100;
    const el = document.createElement('button'); el.className = `tlx-bub t-${m.type} l${lane(u)}`; el.dataset.tm = m.id;
    el.style.left = clamp(x, 8, 92) + '%'; el.style.setProperty('--tail', (x - clamp(x, 8, 92)) * stage.clientWidth / 100 + 'px');
    el.style.setProperty('--c', m.type === 'attention' ? '#d4562a' : u.color);
    const what = sp ? 'marcou um trecho mais à frente' : m.type === 'reaction' ? `reagiu ${Object.keys(m.reactions).find(k => m.reactions[k].length) || ''}` : m.text ? `“${m.text.slice(0, 60)}${m.text.length > 60 ? '…' : ''}”` : `${VERB[m.type]}: “${m.quote.slice(0, 44)}…”`;
    el.innerHTML = `<b>${esc(u.name)}</b> ${m.type === 'attention' ? '<span class="a">⚠ atenção</span> ' : ''}<span>${esc(what)}</span>`;
    bub.append(el);
    while (bub.children.length > 3) bub.firstChild.remove();
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, 2600 / Math.sqrt(speed));
  };
  const draw = (t, live) => {
    T = t;
    const placed = [];
    const avs = $$('[data-ta]', world).map(el => ({ el, x: clamp(pctAt(el.dataset.ta, b.id, t), 0, 100) })).sort((a, z) => a.x - z.x);
    for (const { el, x } of avs) {
      el.classList.toggle('walking', Math.abs(x - (prevX[el.dataset.ta] ?? x)) > .02 && !!live);
      prevX[el.dataset.ta] = x;
      // fica dentro da pista (o rosto e o nome não saem pela borda)
      // quem está perto de outra pessoa sobe um degrau (e, com muita gente, vai um pouco para o lado),
      // para rostos e nomes não ficarem um em cima do outro
      const near = placed.filter(q => Math.abs(q.x - x) < 9).map(q => q.stack);
      let stack = 0; while (near.includes(stack)) stack++;
      placed.push({ x, stack });
      const lane = stack % 3, side = Math.floor(stack / 3) * 30;
      el.style.left = `calc(22px + (100% - 44px) * ${x / 100} + ${side}px)`;
      el.classList.toggle('l0', lane === 0); el.classList.toggle('l1', lane === 1); el.classList.toggle('l2', lane === 2);
    }
    for (const el of $$('[data-tm]', world)) {
      const m = marks.find(x => x.id === el.dataset.tm), on = t >= 1 || pctAt(m.userId, b.id, t) * total / 100 >= m.pos - 50;
      if (on && !prevOn[m.id] && live) bubble(m);
      prevOn[m.id] = on; el.classList.toggle('on', on);
    }
    const d = new Date(start + t * span);
    $('#tldate').textContent = t >= 1 ? 'Agora' : d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
    $('#tlday').textContent = t >= 1 ? 'onde cada um está hoje' : `dia ${Math.max(1, Math.ceil(t * days))} de ${days} · ${d.toLocaleDateString('pt-BR', { weekday: 'long' })}`;
    $('#tlrange').value = Math.round(t * 1000);
  };
  draw(1);
  const setPlay = v => {
    playing = v; $('#tlplay').innerHTML = ic(v ? 'pause' : 'play'); $('#tlx').classList.toggle('playing', v); cancelAnimationFrame(tlRaf);
    if (v) { $('#tlhint').classList.add('gone'); last = performance.now(); tlRaf = requestAnimationFrame(step); }
    else $$('.tlx-a.walking', world).forEach(e => e.classList.remove('walking'));
  };
  const step = now => {
    if (!$('#tlstage')) return;
    const dt = Math.min(64, now - last); last = now;
    const t = Math.min(1, T + dt / 14000 * speed);
    draw(t, true); if (t >= 1) return setPlay(false);
    tlRaf = requestAnimationFrame(step);
  };
  $('#tlplay').onclick = () => { if (zoomed) unzoom(); if (playing) return setPlay(false); if (T >= 1) draw(0); setPlay(true); };
  $('#tlfs').onclick = () => toggleFull($('.tlx'));
  $('#tlspd').onclick = e => { speed = { 1: 2, 2: 4, 4: 1 }[speed]; e.currentTarget.textContent = speed + '×'; };
  $('#tlrange').oninput = e => { setPlay(false); const t = e.target.value / 1000; draw(t, t > T); };
  // arrastar com o dedo no palco = voltar/avançar no tempo
  let drag = null, dragMoved = false;
  stage.addEventListener('pointerdown', e => { if (zoomed || e.target.closest('.tlx-zoom')) return; drag = { x: e.clientX, t: T }; dragMoved = false; });
  stage.addEventListener('pointermove', e => {
    if (!drag) return; const dx = e.clientX - drag.x;
    if (!dragMoved && Math.abs(dx) > 6) { dragMoved = true; try { stage.setPointerCapture(e.pointerId); } catch { } if (playing) setPlay(false); $('#tlhint').classList.add('gone'); }
    if (dragMoved) { const t = clamp(drag.t + dx / stage.clientWidth * .9, 0, 1); draw(t, t > T); }
  });
  const end = () => { drag = null; setTimeout(() => { dragMoved = false; }, 0); };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end);
  // tocar num balão ou num pino: o palco aproxima naquele ponto
  let wasPlaying = false;
  const zoomTo = id => {
    const m = marks.find(x => x.id === id); if (!m) return;
    const u = mem(m.userId), sp = isSpoiler(m) && !m._seen, x = m.pos / total * 100;
    wasPlaying = playing || wasPlaying; setPlay(false); zoomed = true;
    world.style.transformOrigin = `${x}% 80%`; world.style.transform = 'scale(2.6)'; stage.classList.add('zoomed');
    bub.innerHTML = '';
    zoomEl.hidden = false;
    zoomEl.innerHTML = `<div class="zc" style="--c:${m.type === 'attention' ? '#d4562a' : u.color}"><div class="zh">${av(u)}<div class="grow"><b>${esc(u.name)}</b> <span class="muted">${VERB[m.type]}</span><div class="tiny muted">${new Date(m.at).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })} · ${chapLabel(b, m.pos)}</div></div>${m.type === 'attention' ? `<span class="att-tag">${ic('alert')}Atenção</span>` : ''}</div>
      ${sp ? '<p class="muted small">Esse trecho fica mais à frente de onde você está. Abrir pode estragar surpresas.</p>' : `<blockquote class="q">${esc(m.quote.slice(0, 220))}</blockquote>${m.text ? `<p class="small" style="margin:8px 0 0">${esc(m.text)}</p>` : ''}`}
      <div class="zb"><button class="btn sm ghost" id="zback">${ic('back')} Voltar</button>${sp ? `<button class="btn sm ghost" id="zshow">${ic('eye')} Mostrar</button>` : ''}${sp ? '' : `<button class="btn sm ghost" id="zsh" aria-label="Compartilhar">${ic('share')}</button>`}<button class="btn sm" id="zgo">Ir ao trecho ${ic('arrow')}</button></div></div>`;
    requestAnimationFrame(() => zoomEl.classList.add('on'));
    $('#zback').onclick = () => { const wp = wasPlaying; wasPlaying = false; unzoom(); if (wp) setPlay(true); };
    $('#zgo').onclick = () => gotoMark(m.id); $('#zsh') && ($('#zsh').onclick = () => shareMark(m.id));
    if ($('#zshow')) $('#zshow').onclick = () => { m._seen = true; zoomTo(m.id); };
  };
  const unzoom = () => { zoomed = false; world.style.transform = ''; stage.classList.remove('zoomed'); zoomEl.classList.remove('on'); setTimeout(() => { if (!zoomed) zoomEl.hidden = true; }, 350); };
  stage.addEventListener('click', e => { const t = e.target.closest('[data-tm]'); if (t && !dragMoved && !zoomed) zoomTo(t.dataset.tm); });
}
let tlRaf;

/* ---------- 6. Estante: histórico por mês, notas e relatórios ---------- */
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const cap1 = s => s.replace(/^./, c => c.toUpperCase());
// "Dezembro 2026" ou "dezembro de 2026" -> "2026-12" (para ordenar)
function monthKey(s) {
  const m = /([a-zà-ú]+)\s+(?:de\s+)?(\d{4})/i.exec(String(s || '').normalize('NFC'));
  const i = m ? MESES.indexOf(m[1].toLowerCase()) : -1;
  return i < 0 ? '' : `${m[2]}-${String(i + 1).padStart(2, '0')}`;
}
const monthLabel = k => { const [y, mo] = String(k || '').split('-'); return /^\d{4}$/.test(y) && MESES[+mo - 1] ? `${cap1(MESES[+mo - 1])} ${y}` : ''; };
const keyOf = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const RATE_LAB = ['', 'Não gostei', 'Fraco', 'Bom', 'Muito bom', 'Amei'];
const fmt1 = v => (Math.round(v * 10) / 10).toFixed(1).replace('.', ',');
const myRate = bid => S.ratings?.[bid]?.[S.me];
const starsH = (v, cls = '') => `<span class="stars ${cls}" role="img" aria-label="${fmt1(v)} de 5 estrelas"><span aria-hidden="true">★★★★★</span><i aria-hidden="true" style="width:${Math.max(0, Math.min(5, v)) / 5 * 100}%">★★★★★</i></span>`;
function rateStats(bid) {
  const own = S.ratings?.[bid] || {}, votes = (S.votes || []).filter(v => v.bookId === bid), ids = new Set(S.members.map(m => m.id)), list = [];
  for (const m of S.members) {
    const o = own[m.id], h = votes.find(v => v.memberId === m.id);
    if (!o && !h) continue;
    list.push({ u: m.id, name: m.name, stars: o?.stars ?? h?.stars ?? null, text: o?.text || h?.text || '', fav: o?.fav || h?.fav || '', at: o?.at || 0 });
  }
  for (const v of votes) if (!v.memberId || !ids.has(v.memberId)) list.push({ u: null, name: v.name, stars: v.stars ?? null, text: v.text || '', fav: v.fav || '', at: 0, past: true });
  list.sort((a, z) => (z.at || 0) - (a.at || 0));
  const st = list.filter(r => r.stars >= 1), dist = [0, 0, 0, 0, 0, 0];
  st.forEach(r => dist[Math.min(5, Math.max(1, Math.round(r.stars)))]++);
  return { n: st.length, avg: st.length ? st.reduce((a, r) => a + r.stars, 0) / st.length : 0, dist, list };
}
const histVote = (bid, mid) => (S.votes || []).find(v => v.bookId === bid && v.memberId === mid);
// avatar e nome de quem deu a nota (ex-membro: só a inicial, em cinza)
const pav = (r, cls = '') => r.u ? av(mem(r.u), cls) : `<span class="av ${cls}" style="--c:#8f857a" title="${esc(r.name)}">${esc((r.name[0] || '?').toUpperCase())}</span>`;
const pname = r => `${esc(r.name)}${r.past ? ' <span class="tiny muted">ex-membro</span>' : ''}`;
const num1 = t => { t = String(t ?? '').trim().replace(',', '.'); if (!t) return null; const v = +t; return isFinite(v) && v >= 1 && v <= 5 ? Math.round(v * 10) / 10 : NaN; };
function bookStats(bid) {
  const ms = S.marks.filter(m => m.bookId === bid), N = S.members.length || 1;
  const nReact = m => Object.values(m.reactions || {}).reduce((a, v) => a + v.length, 0);
  const byCh = {}, byU = {};
  ms.forEach(m => { byCh[m.ch] = (byCh[m.ch] || 0) + 1 + (m.replies?.length || 0); byU[m.userId] = (byU[m.userId] || 0) + 1; (m.replies || []).forEach(r => byU[r.userId] = (byU[r.userId] || 0) + 1); });
  const hot = Object.entries(byCh).sort((a, z) => z[1] - a[1])[0], top = Object.entries(byU).sort((a, z) => z[1] - a[1])[0];
  return {
    marks: ms.length,
    done: S.members.filter(m => prog(m.id, bid).pct >= 100).length,
    avgP: S.members.reduce((s, m) => s + Math.min(100, prog(m.id, bid).pct || 0), 0) / N,
    comments: ms.filter(m => m.text).length + ms.reduce((s, m) => s + (m.replies?.length || 0), 0),
    reacts: ms.reduce((s, m) => s + nReact(m), 0),
    hot: hot ? { ch: +hot[0], n: hot[1] } : null,
    top: top ? { u: top[0], n: top[1] } : null,
    best: ms.filter(m => m.quote && !isSpoiler(m)).map(m => ({ m, r: nReact(m), s: nReact(m) + (m.replies?.length || 0) * 2 })).filter(x => x.s > 0).sort((a, z) => z.s - a.s).slice(0, 3),
  };
}
const chName = (b, ch) => { const t = b.meta?.ch?.[ch]?.t; return t && t.length <= 40 ? t : `Capítulo ${ch + 1}`; };
// livro do mês que eu ainda não terminei: comentários e destaques ficam escondidos até eu pedir
const spoilGuard = bid => bid === S.monthBook && !S.spoil && prog(S.me, bid).pct < 100;

function viewShelf() {
  const mb = book(S.monthBook);
  const dated = S.books.filter(b => b.id !== S.monthBook && monthKey(b.month)).sort((a, z) => monthKey(z.month).localeCompare(monthKey(a.month)));
  const loose = S.books.filter(b => b.id !== S.monthBook && !monthKey(b.month));
  const years = []; dated.forEach(b => { const y = monthKey(b.month).slice(0, 4); let g = years.find(x => x.y === y); if (!g) years.push(g = { y, l: [] }); g.l.push(b); });
  const rated = S.books.map(b => ({ b, st: rateStats(b.id) })).filter(x => x.st.n);
  const allN = rated.reduce((s, x) => s + x.st.n, 0), allAvg = allN ? rated.reduce((s, x) => s + x.st.avg * x.st.n, 0) / allN : 0;
  const best = rated.slice().sort((a, z) => z.st.avg - a.st.avg || z.st.n - a.st.n)[0];
  const row = (b, now) => {
    const st = rateStats(b.id), done = S.members.filter(m => prog(m.id, b.id).pct >= 100).length;
    return `<button class="hrow${now ? ' now' : ''}" data-b="${b.id}"><div class="hcov">${cover(b)}</div><div class="hmid">
      <span class="hmon">${now ? 'Lendo agora · ' : ''}${esc(b.month || 'Sem mês')}</span><b class="ht">${esc(b.title)}</b><span class="muted small">${esc(b.author)}</span>
      <span class="hrate">${st.n ? `${starsH(st.avg)}<b>${fmt1(st.avg)}</b><span class="muted">· ${st.n} ${st.n > 1 ? 'notas' : 'nota'}</span>` : '<span class="muted">Sem notas ainda</span>'}${done ? `<span class="muted">· ${done} ${done > 1 ? 'terminaram' : 'terminou'}</span>` : ''}</span></div>
      <span class="hgo">${ic('arrow')}</span></button>`;
  };
  shell(`<div class="sec" style="margin-top:8px"><h2>Estante do clube</h2><span class="muted small">${S.books.length} ${S.books.length > 1 ? 'livros' : 'livro'}</span></div>
    <div class="cstats">
      <div><b>${dated.length + (mb ? 1 : 0)}</b><span>livros no histórico</span></div>
      <div><b>${allN ? fmt1(allAvg) : '–'}</b><span>nota média do clube</span></div>
      <div><b>${allN}</b><span>notas dadas</span></div>
      <div class="cbest">${best ? `<b>${esc(best.b.title)}</b><span>mais bem avaliado · ${fmt1(best.st.avg)} ★</span>` : '<b>–</b><span>mais bem avaliado</span>'}</div>
    </div>
    ${mb ? `<div class="hist">${row(mb, true)}</div>` : ''}
    ${S.admin ? `<button class="btn ghost wide addh" id="addh">${ic('plus')} Adicionar livro anterior ao histórico</button>` : ''}
    ${years.map(g => `<div class="sec hyear"><h2>${g.y}</h2><span class="muted small">${g.l.length} ${g.l.length > 1 ? 'livros' : 'livro'}</span></div><div class="hist">${g.l.map(b => row(b)).join('')}</div>`).join('')}
    ${!years.length ? `<p class="muted small hempty">${S.admin ? 'Os livros que o clube já leu aparecem aqui, mês a mês. Use o botão acima para montar o histórico.' : 'Os livros que o clube já leu vão aparecer aqui, mês a mês.'}</p>` : ''}
    ${loose.length ? `<div class="sec"><h2>Na estante</h2><span class="muted small">sem mês definido</span></div>
      <div class="shelf">${loose.map(b => `<button data-b="${b.id}">${cover(b)}<div class="meta"><b>${esc(b.title)}</b><span class="muted">${esc(b.author)}</span></div></button>`).join('')}</div>` : ''}`);
  $('main').onclick = e => { if (e.target.closest('#addh')) return addHistory(); const t = e.target.closest('[data-b]'); if (t) showBook(t.dataset.b); };
}

// admin: põe um livro já lido no histórico, com o mês
function addHistory() {
  const prev = new Date(); prev.setDate(1); prev.setMonth(prev.getMonth() - 1);
  const s = sheet(`<h3>Livro anterior</h3><p class="small muted">Escolha o mês em que o clube leu o livro e depois o arquivo. Ele entra no histórico da Estante, e cada membro pode dar a nota.</p>
    <label class="lbl">Mês da leitura<input class="f" type="month" id="hm" value="${keyOf(prev)}" max="${keyOf(new Date())}"></label>
    <label class="drop" for="hup" style="margin-top:12px">${ic('upload').replace('<svg', '<svg style="width:28px;height:28px;margin:0 auto 6px;display:block"')}<b>Escolher arquivo</b><div class="small muted" id="hmsg">EPUB, PDF, MOBI ou TXT</div><input type="file" id="hup" accept="${Formats.ACCEPT}"></label>
    <details class="nofile"><summary class="small">Não tenho o arquivo deste livro</summary>
      <input class="f" id="ht" maxlength="120" placeholder="Título" style="margin-top:10px"><input class="f" id="ha" maxlength="80" placeholder="Autor" style="margin-top:8px">
      <button class="btn sm" id="hsv" style="margin-top:10px">Pôr no histórico sem arquivo</button></details>`);
  const month = () => monthLabel($('#hm', s).value);
  $('#hup', s).onchange = async () => {
    const f = $('#hup', s).files[0]; if (!f) return;
    if (!month()) { $('#hmsg', s).textContent = 'Escolha o mês primeiro.'; return; }
    const info = await addBookFile(f, month(), $('#hmsg', s));
    if (info) { closeSheet(true); render(); }
  };
  $('#hsv', s).onclick = () => {
    const t = $('#ht', s).value.trim(); if (!t) { $('#ht', s).focus(); return; }
    if (!month()) return toast('Escolha o mês da leitura.');
    S.books.push({ id: uid(), type: 'epub', title: t.slice(0, 120), author: $('#ha', s).value.trim().slice(0, 80) || 'Autor desconhecido', color: COLORS[S.books.length % COLORS.length], month: month() });
    save(); closeSheet(true); render(); toast(`"${esc(t)}" entrou no histórico.`);
  };
}
// abre, confere e guarda um arquivo de livro (admin). Devolve o livro novo ou null
async function addBookFile(f, month, msg) {
  const type = Formats.kind(f.name);
  if (!type || f.size > 40e6) { msg.textContent = 'Escolha um EPUB, PDF, MOBI ou TXT de até 40 MB.'; return null; }
  msg.textContent = 'Abrindo e conferindo…';
  try {
    const buf = await f.arrayBuffer(); const bk = await Formats.openBuffer(buf.slice(0), type, f.name);
    if (!bk.chapters.length) throw new Error('vazio');
    const id = uid(), info = { id, type, coverImg: bk.cover, title: (bk.title || f.name).slice(0, 120), author: (bk.author || 'Autor desconhecido').slice(0, 80), color: COLORS[S.books.length % COLORS.length] };
    if (month) info.month = month;
    if (CLOUD) { msg.textContent = 'Enviando para o clube…'; info.filePath = await cloud.upload(id, type, buf.slice(0)); await idb.put(id, buf).catch(() => { }); }
    else { await idb.put(id, buf); info.idb = true; }
    S.books.push(info);
    save(); toast(`"${esc(info.title)}" foi para a estante${month ? ` (${esc(month)})` : ''}.`);
    return info;
  } catch (e) { console.error(e); msg.textContent = /DRM|Huffman|PDF|MOBI|selecionável/.test(e.message) ? e.message : 'Não consegui abrir este arquivo. Ele pode estar protegido (DRM) ou danificado.'; return null; }
}

function showBook(id) {
  const b = book(id); if (!b) return;
  const can = !!(b.src || b.idb || b.filePath), p = prog(S.me, id), st = rateStats(id), mine = myRate(id);
  const done = S.members.filter(m => prog(m.id, id).pct >= 100).length;
  const s = sheet(`<div style="display:grid;grid-template-columns:110px minmax(0,1fr);gap:16px;align-items:start"><div style="font-size:15px">${cover(b)}</div>
    <div><h3>${esc(b.title)}</h3><div class="muted">${esc(b.author)}${b.year ? `, ${b.year}` : ''}</div><div class="small muted" style="margin-top:6px">${esc(b.month || 'Na estante')}${b.meta ? ` · ${b.meta.ch.length} capítulos · ~${fmtTime(b.meta.total / CPM)} de leitura` : ''}</div>
    <div class="bk-rate">${st.n ? `${starsH(st.avg, 'lg')}<b>${fmt1(st.avg)}</b><span class="muted small">${st.n} ${st.n > 1 ? 'notas' : 'nota'}</span>` : '<span class="muted small">Ninguém deu nota ainda.</span>'}</div></div></div>
    ${b.blurb ? `<p>${esc(b.blurb)}</p>` : ''}
    ${p.pct ? `<div class="kpi"><span>Seu progresso</span><b>${Math.floor(p.pct)}%</b></div><div class="bar" style="margin-bottom:14px"><i style="width:${p.pct}%"></i></div>` : ''}
    ${done ? `<p class="small muted">${done} ${done > 1 ? 'membros terminaram' : 'membro terminou'}.</p>` : ''}
    ${can ? `<button class="btn wide" id="rd">${p.pct ? 'Continuar lendo' : 'Abrir no leitor'}</button>` : `<p class="small muted">${CLOUD ? 'O arquivo deste livro não foi enviado.' : 'O arquivo deste livro não está neste protótipo.'}</p>`}
    <div class="bk-acts"><button class="btn ghost" id="rt">${mine?.stars ? `Sua nota: <span class="gold">★ ${fmt1(mine.stars)}</span>` : `${ic('star')} Dar minha nota`}</button><button class="btn ghost" id="rp">${ic('chart')} Relatório</button></div>
    ${S.admin ? `<div class="bk-adm"><button class="link" id="ed">${ic('pen')} Mês e ata do encontro</button><button class="link" id="vt">${ic('star')} Lançar notas do histórico</button>${can && id !== S.monthBook ? '<button class="link" id="mk">Definir como livro do mês</button>' : ''}</div>` : ''}`);
  $('#rd', s) && ($('#rd', s).onclick = () => { closeSheet(true); openReader(id); });
  $('#rt', s).onclick = () => rateSheet(id, () => showBook(id));
  $('#rp', s).onclick = () => { closeSheet(true); go('relatorio-' + id); };
  $('#ed', s) && ($('#ed', s).onclick = () => editBook(id, () => showBook(id)));
  $('#mk', s) && ($('#mk', s).onclick = () => setMonth(id));
  $('#vt', s) && ($('#vt', s).onclick = () => votesSheet(id, () => showBook(id)));
}
function setMonth(id) {
  const b = book(id); S.monthBook = id;
  b.month ||= monthLabel(keyOf(new Date()));
  S.notices.unshift({ id: uid(), icon: 'book', t: `Novo livro do mês: ${b.title}`, d: `Escolhido por ${me().name}.`, at: Date.now(), shared: true });
  save(); closeSheet(); render(); toast(`${esc(b.title)} agora é o livro do mês.`);
}
// nota de 1 a 5 (com decimal: 4,2 · 4,5), comentário e destaque. Cada um só mexe na sua
function rateSheet(bid, after) {
  const b = book(bid), mine = myRate(bid), h = histVote(bid, S.me); let v = mine?.stars ?? h?.stars ?? 0;
  const s = sheet(`<h3>Sua nota</h3><p class="small muted" style="margin-top:-4px">${esc(b.title)}</p>
    ${h?.stars && !mine?.stars ? `<p class="small hnote">O administrador lançou sua nota do histórico: <b>${fmt1(h.stars)}</b>. Você pode manter, mudar ou só comentar.</p>` : ''}
    <div class="rsel"><span class="stars xl" id="rshow" aria-hidden="true"><span>★★★★★</span><i>★★★★★</i></span>
      <div class="rhit" role="radiogroup" aria-label="Nota de 1 a 5">${[1, 2, 3, 4, 5].map(i => `<button role="radio" data-st="${i}" aria-label="${i} ${i > 1 ? 'estrelas' : 'estrela'}: ${RATE_LAB[i]}"></button>`).join('')}</div></div>
    <div class="rfine"><span class="tiny muted">1</span><input type="range" id="rrg" min="1" max="5" step="0.1" value="${v || 3}" aria-label="Ajuste fino da nota"><span class="tiny muted">5</span></div>
    <div class="rlab" id="rlab">Toque nas estrelas</div>
    <label class="lbl">O que você achou?<textarea class="f" id="rtx" maxlength="600" placeholder="Em poucas linhas: o que funcionou, o que incomodou, para quem você indicaria…">${esc(mine?.text || '')}</textarea></label>
    <label class="lbl">Seu destaque<input class="f" id="rfv" maxlength="300" placeholder="Uma frase, um personagem ou um momento que marcou" value="${esc(mine?.fav || '')}"></label>
    <button class="btn wide" id="rsv" style="margin-top:14px">Salvar</button>
    ${mine ? '<button class="link" id="rdel" style="margin-top:12px;color:#c0392b">Apagar minha nota e comentário</button>' : ''}
    <p class="tiny muted" style="margin-top:12px">Toque numa estrela para a nota cheia ou arraste a barra para 4,2 · 4,5. Todos do clube veem sua nota e o que você escreveu.</p>`);
  const paint = () => {
    $('#rshow i', s).style.width = (v / 5 * 100) + '%';
    $$('[data-st]', s).forEach(x => x.setAttribute('aria-checked', +x.dataset.st === v));
    $('#rlab', s).textContent = v ? `${fmt1(v)} de 5 · ${RATE_LAB[Math.round(v)]}` : 'Toque nas estrelas';
  };
  $('.rhit', s).onclick = e => { const t = e.target.closest('[data-st]'); if (!t) return; v = +t.dataset.st; $('#rrg', s).value = v; paint(); $('#rshow', s).animate?.([{ transform: 'scale(1.08)' }, { transform: 'scale(1)' }], { duration: 240, easing: 'ease-out' }); };
  $('#rrg', s).oninput = e => { v = Math.round(+e.target.value * 10) / 10; paint(); };
  paint();
  $('#rsv', s).onclick = () => {
    const text = $('#rtx', s).value.trim().slice(0, 600), fav = $('#rfv', s).value.trim().slice(0, 300);
    if (!v && !text && !fav) { toast('Dê uma nota ou escreva um comentário.'); return; }
    ((S.ratings ||= {})[bid] ||= {})[S.me] = { stars: v || null, text, fav, at: Date.now() };
    save(); closeSheet(true); toast(v ? `Nota salva: ★ ${fmt1(v)}` : 'Comentário salvo.'); render(); after?.();
  };
  $('#rdel', s) && ($('#rdel', s).onclick = () => { delete S.ratings[bid][S.me]; save(); closeSheet(true); toast('Nota apagada.'); render(); after?.(); });
}
// admin: notas de livros de antes do app, de quem está no clube e de quem já saiu
function votesSheet(bid, after) {
  const b = book(bid), votes = (S.votes || []).filter(v => v.bookId === bid), ids = new Set(S.members.map(m => m.id));
  const gone = votes.filter(v => !v.memberId || !ids.has(v.memberId));
  const goneRow = v => `<div class="vrow gone" data-v="${v?.id || uid()}"><input class="f vnm" maxlength="40" placeholder="Nome" value="${esc(v?.name || '')}"><input class="f vst" inputmode="decimal" maxlength="3" placeholder="nota" value="${v?.stars ? fmt1(v.stars) : ''}"><button class="ib vrm" type="button" aria-label="Tirar">${ic('x')}</button><input class="f vtx" maxlength="600" placeholder="Comentário (opcional)" value="${esc(v?.text || '')}"></div>`;
  const s = sheet(`<h3>Notas do histórico</h3><p class="small muted" style="margin-top:-4px">${esc(b.title)}${b.month ? ` · ${esc(b.month)}` : ''}</p>
    <p class="small muted">Para livros de antes do app. Notas de 1 a 5, com decimal se quiser (4,5). Deixe em branco quem não leu. Cada membro ainda pode comentar ou mudar a própria nota depois.</p>
    <div class="vlist">${S.members.map(m => { const h = votes.find(v => v.memberId === m.id), o = S.ratings?.[bid]?.[m.id]; return `<div class="vrow" data-m="${m.id}" data-v="${h?.id || ''}">${av(m, 'sm')}<b>${esc(m.name)}${o?.stars ? `<span class="tiny muted">deu ${fmt1(o.stars)} no app</span>` : ''}</b><input class="f vst" inputmode="decimal" maxlength="3" placeholder="nota" value="${h?.stars ? fmt1(h.stars) : ''}" aria-label="Nota de ${esc(m.name)}"><input class="f vtx" maxlength="600" placeholder="Comentário (opcional)" value="${esc(h?.text || '')}"></div>`; }).join('')}</div>
    <div class="optl">Quem já saiu do clube</div>
    <div class="vlist" id="vgone">${gone.map(goneRow).join('')}</div>
    <button class="btn sm ghost" id="vadd" type="button">${ic('plus')} Adicionar pessoa que saiu</button>
    <button class="btn wide" id="vsv" style="margin-top:16px">Salvar notas</button>`);
  $('#vadd', s).onclick = () => { $('#vgone', s).insertAdjacentHTML('beforeend', goneRow()); $('#vgone .vrow:last-child .vnm', s).focus(); };
  $('#vgone', s).onclick = e => { const x = e.target.closest('.vrm'); if (x) x.closest('.vrow').remove(); };
  $('#vsv', s).onclick = () => {
    const out = []; let bad = null;
    $$('.vrow', s).forEach(r => {
      const el = $('.vst', r), st = num1(el.value), text = $('.vtx', r).value.trim().slice(0, 600);
      el.classList.toggle('bad', Number.isNaN(st)); if (Number.isNaN(st)) { bad ||= el; return; }
      const mid = r.dataset.m || null, name = mid ? mem(mid).name : $('.vnm', r).value.trim().slice(0, 40);
      if (st == null && !text) return;
      if (!name) { bad ||= $('.vnm', r); return; }
      const old = votes.find(v => v.id === r.dataset.v);
      out.push({ id: r.dataset.v || uid(), bookId: bid, memberId: mid, name, stars: st, text, fav: old?.fav || '' });
    });
    if (bad) { bad.focus(); toast('Confira as notas: use de 1 a 5, com vírgula (ex.: 4,5), e o nome de quem saiu.'); return; }
    S.votes = (S.votes || []).filter(v => v.bookId !== bid).concat(out);
    save(); closeSheet(true); toast(`${out.filter(v => v.stars).length} notas salvas.`); render(); after?.();
  };
}
// admin: mês da leitura e ata do encontro
function editBook(bid, after) {
  const b = book(bid);
  const s = sheet(`<h3>${esc(b.title)}</h3>
    <label class="lbl">Mês da leitura<input class="f" type="month" id="em" value="${monthKey(b.month)}"></label>
    <p class="tiny muted" style="margin:4px 0 0">Deixe em branco para tirar o livro do histórico.</p>
    <label class="lbl">Ata do encontro<textarea class="f" id="en" maxlength="4000" rows="8" placeholder="O que foi discutido, as decisões, quem esteve, as frases que marcaram…">${esc(b.notes || '')}</textarea></label>
    <button class="btn wide" id="esv" style="margin-top:14px">Salvar</button>`);
  $('#esv', s).onclick = () => {
    const k = $('#em', s).value;
    b.month = k ? monthLabel(k) : ''; b.notes = $('#en', s).value.trim().slice(0, 4000);
    save(); closeSheet(true); toast('Livro atualizado.'); render(); after?.();
  };
}

/* ---------- relatório do livro ---------- */
function viewReport(bid) {
  const b = book(bid); if (!b) { go('estante'); return; }
  const st = rateStats(bid), bs = bookStats(bid), mine = myRate(bid), N = S.members.length;
  const said = st.list.filter(r => r.text), favs = st.list.filter(r => r.fav);
  const guard = spoilGuard(bid) && (said.length || favs.length) && !viewReport.open?.[bid];
  const tile = (v, l) => `<div class="tile"><b>${v}</b><span>${l}</span></div>`;
  shell(`<div class="rep">
    <a href="#estante" class="rep-back">${ic('back')} Estante</a>
    <div class="rep-hero" style="--cv:${b.color}"><div class="rh-cov">${cover(b)}</div><div class="rh-txt">
      <span class="hmon">${esc(b.month || 'Sem mês definido')}</span><h2>${esc(b.title)}</h2><div class="muted">${esc(b.author)}${b.year ? `, ${b.year}` : ''}</div>
      <div class="rh-score">${st.n ? `<b>${fmt1(st.avg)}</b><div>${starsH(st.avg, 'lg')}<span class="small muted">${st.n} ${st.n > 1 ? 'notas' : 'nota'}${st.list.some(r => r.past) ? ` · ${st.list.filter(r => r.u && r.stars).length} de ${N} membros atuais` : ` de ${N} ${N > 1 ? 'membros' : 'membro'}`}</span></div>` : '<span class="muted">Ainda sem notas. Seja a primeira pessoa a avaliar.</span>'}</div></div></div>
    <div class="rep-acts"><button class="btn" id="rt">${mine?.stars ? `Minha nota: ★ ${fmt1(mine.stars)}` : mine ? 'Editar meu comentário' : `${ic('star')} Dar minha nota`}</button><button class="btn ghost" id="rsh">${ic('share')} Imagem</button><button class="btn ghost" id="rcp">${ic('copy')} Texto</button></div>
    ${st.n || S.admin ? `<div class="sec"><h2>Notas</h2>${S.admin ? `<button class="btn sm ghost" id="lvt">${ic('star')} Lançar notas</button>` : ''}</div><div class="card dist">${[5, 4, 3, 2, 1].map(k => `<div class="drow"><span>${k} ★</span><div class="dbar"><i style="width:${st.n ? st.dist[k] / st.n * 100 : 0}%"></i></div><b>${st.dist[k]}</b></div>`).join('')}</div>` : ''}
    <div class="sec"><h2>Em números</h2></div>
    <div class="tiles">${tile(`${bs.done}<small>/${N}</small>`, 'terminaram')}${tile(`${Math.round(bs.avgP)}%`, 'progresso médio')}${tile(bs.marks, 'marcações')}${tile(bs.comments, 'comentários e respostas')}${tile(bs.reacts, 'reações')}${bs.hot ? tile(esc(chName(b, bs.hot.ch)), `mais comentado · ${bs.hot.n}`) : ''}${bs.top ? tile(esc(mem(bs.top.u).name), `mais participou · ${bs.top.n}`) : ''}</div>
    <div class="sec"><h2>Quem leu</h2></div>
    <div class="card readers">${S.members.map(m => { const r = st.list.find(x => x.u === m.id), pc = Math.min(100, prog(m.id, bid).pct || 0); return `<div class="wrow">${av(m, 'sm')}<b>${esc(m.name)}</b><span class="wbar"><i style="width:${pc}%"></i></span><span class="tiny muted wpc">${pc >= 100 ? 'terminou' : Math.floor(pc) + '%'}</span><span class="wst">${r?.stars ? `★ ${fmt1(r.stars)}` : '<span class="muted">–</span>'}</span></div>`; }).join('')}${st.list.filter(r => r.past).map(r => `<div class="wrow">${pav(r, 'sm')}<b>${esc(r.name)}</b><span class="tiny muted" style="grid-column:span 2">ex-membro</span><span class="wst">${r.stars ? `★ ${fmt1(r.stars)}` : '<span class="muted">–</span>'}</span></div>`).join('')}</div>
    ${guard ? `<div class="card spoilc"><b>Comentários e destaques escondidos</b><p class="small muted">Você ainda não terminou este livro e o que foi escrito pode ter spoilers.</p><button class="btn sm ghost" id="rshow">${ic('eye')} Mostrar mesmo assim</button></div>` : `
    <div class="sec"><h2>O que foi dito</h2></div>
    ${said.length ? said.map(r => `<div class="said">${pav(r)}<div><div><b>${pname(r)}</b> ${r.stars ? `${starsH(r.stars)} <span class="small muted">${fmt1(r.stars)}</span>` : ''}</div><p>${esc(r.text)}</p></div></div>`).join('') : '<p class="muted small">Quando alguém der nota com comentário, aparece aqui.</p>'}
    <div class="sec"><h2>Destaques</h2></div>
    ${favs.map(r => `<blockquote class="fav">${esc(r.fav)}<cite>${esc(r.name)}</cite></blockquote>`).join('')}
    ${bs.best.map(x => `<button class="bestm" data-mk="${x.m.id}"><span class="tiny muted">Trecho mais comentado</span><blockquote>${esc(x.m.quote.length > 220 ? x.m.quote.slice(0, 220) + '…' : x.m.quote)}</blockquote><span class="small muted">${esc(mem(x.m.userId).name)} · ${x.r} ${x.r === 1 ? 'reação' : 'reações'} · ${x.m.replies?.length || 0} ${(x.m.replies?.length || 0) === 1 ? 'resposta' : 'respostas'}</span></button>`).join('')}
    ${!favs.length && !bs.best.length ? '<p class="muted small">Os destaques das notas e os trechos mais comentados aparecem aqui.</p>' : ''}`}
    <div class="sec"><h2>Ata do encontro</h2>${S.admin ? `<button class="btn sm ghost" id="edn">${ic('pen')} ${b.notes ? 'Editar' : 'Escrever'}</button>` : ''}</div>
    <div class="card notes">${b.notes ? `<p class="pre">${esc(b.notes)}</p>` : `<p class="muted small">${S.admin ? 'Registre aqui o que foi discutido no encontro, as decisões e as frases que marcaram. Fica guardado para os próximos relatórios.' : 'A ata deste encontro ainda não foi escrita.'}</p>`}</div>
  </div>`);
  $('#rt').onclick = () => rateSheet(bid);
  $('#rsh').onclick = () => shareSheet('Relatório do livro', fmt => reportCard(bid, fmt), reportText(bid), 'relatorio');
  $('#rcp').onclick = async () => { try { await navigator.clipboard.writeText(reportText(bid)); toast('Relatório copiado. É só colar no WhatsApp.'); } catch { toast('Não deu para copiar aqui.'); } };
  $('#edn') && ($('#edn').onclick = () => editBook(bid));
  $('#lvt') && ($('#lvt').onclick = () => votesSheet(bid));
  $('#rshow') && ($('#rshow').onclick = () => { (viewReport.open ||= {})[bid] = 1; render(); });
  $('main').addEventListener('click', e => { const t = e.target.closest('[data-mk]'); if (t) showMark(t.dataset.mk); });
}
function reportText(bid) {
  const b = book(bid), st = rateStats(bid), bs = bookStats(bid), N = S.members.length, hide = spoilGuard(bid);
  const L = [`📚 Relatório do Clube do Livro`, `${b.title}, de ${b.author}${b.month ? ` (${b.month})` : ''}`, ''];
  L.push(st.n ? `⭐ Nota do clube: ${fmt1(st.avg)} de 5 (${st.n} ${st.n > 1 ? 'notas' : 'nota'})` : '⭐ Ainda sem notas');
  L.push(`✅ ${bs.done} de ${N} terminaram · ${bs.marks} marcações · ${bs.comments} comentários`);
  if (!hide && st.list.some(r => r.text)) { L.push('', '💬 O que foi dito:'); st.list.filter(r => r.text).forEach(r => L.push(`• ${r.name}${r.stars ? ` (${fmt1(r.stars)}★)` : ''}: ${r.text}`)); }
  if (!hide && st.list.some(r => r.fav)) { L.push('', '✨ Destaques:'); st.list.filter(r => r.fav).forEach(r => L.push(`• “${r.fav}” (${r.name})`)); }
  if (b.notes) L.push('', '📝 Ata do encontro:', b.notes);
  return L.join('\n');
}
// imagem do relatório (post ou story)
async function reportCard(bid, fmt = 'post') {
  try { await Promise.all(['700 64px "Playfair Display"', 'italic 400 40px Literata', '500 30px Inter', '700 30px Inter', '800 30px Inter'].map(f => document.fonts.load(f))); } catch { }
  const b = book(bid), st = rateStats(bid), bs = bookStats(bid), N = S.members.length;
  const [W, H] = SHARE_FMT[fmt], c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const acc = b.color || '#C85A32', story = fmt === 'story', rr = (X, Y, w, h, r) => { x.beginPath(); x.roundRect ? x.roundRect(X, Y, w, h, r) : x.rect(X, Y, w, h); };
  x.fillStyle = '#F5EFE6'; x.fillRect(0, 0, W, H);
  x.fillStyle = 'rgba(38,35,32,.035)'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 1);
  x.fillStyle = acc; x.globalAlpha = .9; x.beginPath(); x.arc(W + 40, -40, 300, 0, 7); x.fill(); x.globalAlpha = 1;
  const top = story ? 190 : 90;
  await drawLogo(x, 80, top - 62, 140); // só a marca no topo
  // capa, título e nota
  let y = top + (story ? 120 : 90);
  await drawCover(x, b, 80, y, 220, 330);
  x.fillStyle = '#262320'; let tf = 58; x.font = `700 ${tf}px "Playfair Display"`;
  let tl = wrapText(x, b.title, W - 420); while (tl.length > 2 && tf > 36) { x.font = `700 ${tf -= 4}px "Playfair Display"`; tl = wrapText(x, b.title, W - 420); }
  tl = tl.slice(0, 3); tl.forEach((l, i) => x.fillText(l, 340, y + tf + i * tf * 1.15));
  let ty = y + tf + (tl.length - 1) * tf * 1.15 + 46;
  x.fillStyle = '#6b5f52'; x.font = '500 30px Inter'; x.fillText(b.author, 340, ty);
  ty = Math.max(ty + 120, y + 250);
  if (st.n) {
    x.fillStyle = '#262320'; x.font = '800 112px Inter'; x.fillText(fmt1(st.avg), 336, ty);
    const sx = 336 + x.measureText(fmt1(st.avg)).width + 26;
    x.font = '50px "Segoe UI Symbol","Noto Sans Symbols 2","Apple Symbols",sans-serif';
    x.fillStyle = 'rgba(38,35,32,.18)'; x.fillText('★★★★★', sx, ty - 46);
    const sw = x.measureText('★★★★★').width;
    x.save(); x.beginPath(); x.rect(sx, ty - 110, sw * st.avg / 5, 90); x.clip(); x.fillStyle = '#d9a21b'; x.fillText('★★★★★', sx, ty - 46); x.restore();
    x.fillStyle = '#6b5f52'; x.font = '500 26px Inter'; x.fillText(`${st.n} ${st.n > 1 ? 'notas' : 'nota'} do clube`, sx, ty - 4);
  } else { x.fillStyle = '#6b5f52'; x.font = '500 32px Inter'; x.fillText('Ainda sem notas', 340, ty - 20); }
  y = Math.max(y + 330, ty) + (story ? 80 : 50);
  // distribuição
  if (st.n) {
    for (const k of [5, 4, 3, 2, 1]) {
      x.fillStyle = '#262320'; x.font = '700 28px Inter'; x.fillText(`${k} ★`, 80, y + 30);
      rr(180, y + 8, W - 340, 26, 13); x.fillStyle = 'rgba(38,35,32,.09)'; x.fill();
      if (st.dist[k]) { rr(180, y + 8, Math.max(26, (W - 340) * st.dist[k] / st.n), 26, 13); x.fillStyle = acc; x.fill(); }
      x.fillStyle = '#6b5f52'; x.font = '600 26px Inter'; x.textAlign = 'right'; x.fillText(String(st.dist[k]), W - 80, y + 31); x.textAlign = 'left';
      y += story ? 56 : 46;
    }
    y += story ? 50 : 30;
  }
  // números
  const tiles = [[`${bs.done}/${N}`, 'terminaram'], [String(bs.marks), 'marcações'], [String(bs.comments), 'comentários']], tw = (W - 160 - 40) / 3;
  tiles.forEach(([v, l], i) => { const X = 80 + i * (tw + 20); rr(X, y, tw, 150, 26); x.fillStyle = '#fff'; x.fill(); x.fillStyle = acc; x.fillRect(X + 26, y + 26, 40, 6); x.fillStyle = '#262320'; x.font = '800 54px Inter'; x.fillText(v, X + 26, y + 96); x.fillStyle = '#6b5f52'; x.font = '500 24px Inter'; x.fillText(l, X + 26, y + 130); });
  y += 150 + (story ? 70 : 46);
  // um destaque
  const fav = spoilGuard(bid) ? null : st.list.find(r => r.fav) || null, bm = !fav && bs.best[0]?.m;
  const q = fav ? fav.fav : bm ? bm.quote : '', who = fav ? fav.name : bm ? mem(bm.userId).name : '';
  const room = H - y - (story ? 160 : 70);
  if (q && room > 120) {
    x.fillStyle = acc; x.globalAlpha = .22; x.font = '700 160px "Playfair Display", Georgia'; x.fillText('“', 64, y + 100); x.globalAlpha = 1;
    let fs = 40; x.font = `italic 400 ${fs}px Literata, Georgia, serif`; let ql = wrapText(x, q, W - 220);
    const maxL = Math.max(1, Math.floor((room - 60) / (fs * 1.4)));
    if (ql.length > maxL) { ql = ql.slice(0, maxL); ql[maxL - 1] = ql[maxL - 1].replace(/\s*\S*$/, '') + '…'; }
    x.fillStyle = '#262320'; ql.forEach((l, i) => x.fillText(l, 120, y + 60 + i * fs * 1.4));
    x.fillStyle = '#6b5f52'; x.font = '600 26px Inter'; x.fillText(`— ${who}`, 120, y + 60 + ql.length * fs * 1.4 + 10);
  }
  return c;
}

/* ---------- 7. Administração ---------- */
function viewAdmin() {
  if (!S.admin) { go('inicio'); return; }
  const link = `${location.origin}${location.pathname}#convite-${S.club.code}`;
  const memRow = m => CLOUD
    ? `<div class="mem" style="grid-template-columns:auto minmax(0,1fr) auto"><button class="avbtn" data-avm="${m.id}" aria-label="Escolher ilustração de ${esc(m.name)}">${av(m)}<span class="phb">${ic('pen')}</span></button><div><b>${esc(m.name)}</b><div class="tiny muted">${m.role === 'admin' ? 'Administrador' : 'Membro'} · visto ${ago(m.seen || Date.now())}</div></div>${m.id === S.me ? '<span class="tiny muted">você</span>' : `<div class="row" style="gap:4px;flex-wrap:nowrap"><button class="btn sm ghost" data-role="${m.id}">${m.role === 'admin' ? 'Tirar admin' : 'Tornar admin'}</button><button class="ib" data-rm="${m.id}" aria-label="Remover ${esc(m.name)}">${ic('trash')}</button></div>`}</div>`
    : `<div class="mem" style="grid-template-columns:auto minmax(0,1fr) auto"><button class="avbtn" data-avm="${m.id}" aria-label="Escolher ilustração de ${esc(m.name)}">${av(m)}<span class="phb">${ic('pen')}</span></button><div><input class="f" data-nm="${m.id}" value="${esc(m.name)}" aria-label="Nome de ${esc(m.name)}" maxlength="40" style="min-height:40px"></div>${m.id === S.me ? '<span class="tiny muted">você</span>' : `<button class="ib" data-rm="${m.id}" aria-label="Remover ${esc(m.name)}">${ic('trash')}</button>`}</div>`;
  shell(`<div class="adm">
    <div class="sec" style="margin-top:8px"><h2>Administração</h2></div>
    <div class="card"><b>Subir livro</b><p class="small muted" style="margin:4px 0 12px">Só domínio público. O arquivo é aberto e conferido aqui mesmo.</p>
      <label class="drop" for="up">${ic('upload').replace('<svg', '<svg style="width:28px;height:28px;margin:0 auto 6px;display:block"')}<b>Escolher livro</b><div class="small muted" id="upmsg">EPUB, PDF, MOBI ou TXT · ou arraste para cá</div><input type="file" id="up" accept="${Formats.ACCEPT}"></label>
      <label class="lbl">Mês da leitura <span class="tiny muted">(opcional: para livros que o clube já leu, entra no histórico da Estante)</span><input class="f" type="month" id="upm"></label></div>
    <div class="sec"><h2>Livro do mês</h2></div>
    <div class="card"><div class="row"><select class="f" id="mb">${S.books.filter(b => b.src || b.idb || b.filePath).map(b => `<option value="${b.id}" ${b.id === S.monthBook ? 'selected' : ''}>${esc(b.title)} — ${esc(b.author)}</option>`).join('')}</select><button class="btn sm" id="mbs">Trocar</button></div></div>
    <div class="sec"><h2>Encontro</h2></div>
    <div class="card"><div class="row"><input class="f" type="date" id="md" value="${S.club.meet.date}"><input class="f" type="time" id="mt" value="${S.club.meet.time}" style="max-width:130px"></div>
      <input class="f" id="mp" style="margin-top:10px" value="${esc(S.club.meet.place)}" placeholder="Local"><button class="btn sm" id="ms" style="margin-top:10px">Salvar encontro</button></div>
    ${seasonAdminHtml()}
    <div class="sec"><h2>Aviso para o grupo</h2></div>
    <div class="card"><textarea class="f" id="nt" placeholder="Ex.: Quem já passou do capítulo 60, cuidado com spoilers!" maxlength="280"></textarea><button class="btn sm" id="nts" style="margin-top:10px">Publicar aviso</button></div>
    ${CLOUD ? `<div class="sec"><h2>Cadastrar membro</h2></div>
    <div class="card"><p class="small muted" style="margin:0 0 10px">Você cria a conta e manda o e-mail e a senha para a pessoa. Ela entra direto, sem código de convite e sem esperar e-mail de confirmação.</p>
      <form id="cmf" autocomplete="off"><input class="f" id="cmn" maxlength="40" placeholder="Nome" required>
      <input class="f" id="cme" type="email" maxlength="254" placeholder="E-mail da pessoa" style="margin-top:8px" required autocomplete="off">
      <div class="row" style="margin-top:8px;flex-wrap:nowrap"><input class="f" id="cmp" maxlength="72" placeholder="Senha (mínimo 8)" autocomplete="new-password" required><button type="button" class="btn sm ghost" id="cmg">Gerar</button></div>
      <button class="btn wide" id="cms" style="margin-top:10px">${ic('plus')} Cadastrar</button></form></div>` : ''}
    <div class="sec"><h2>Convite</h2></div>
    ${CLOUD ? '<div class="card" id="invs"><p class="small muted">Carregando convites…</p></div>' : `<div class="card"><div class="code" id="cd">${esc(S.club.code)}</div><p class="small muted">Mande o código ou o link. Só entra quem tem o convite.</p>
      <div class="row"><button class="btn sm slate" id="cp">${ic('copy')} Copiar convite</button><button class="btn sm ghost" id="ng">Gerar novo código</button></div></div>`}
    <div class="sec"><h2>Membros</h2><span class="muted small">${S.members.length} · toque na foto para escolher a ilustração</span></div>
    <div class="card">${S.members.map(memRow).join('')}</div>
  </div>`);
  $('main').addEventListener('click', e => { const a = e.target.closest('[data-avm]'); if (a) { e.stopPropagation(); pickFor(a.dataset.avm); } }, true);
  const up = $('#up'), drop = $('.drop');
  const handle = async f => { if (!f) return; const k = $('#upm').value; if (await addBookFile(f, k ? monthLabel(k) : '', $('#upmsg'))) viewAdmin(); };
  up.onchange = () => handle(up.files[0]);
  drop.ondragover = e => { e.preventDefault(); drop.style.borderColor = 'var(--acc)'; };
  drop.ondrop = e => { e.preventDefault(); handle(e.dataTransfer.files[0]); };
  $('#mbs').onclick = () => $('#mb').value !== S.monthBook && setMonth($('#mb').value);
  $('#ms').onclick = () => { S.club.meet = { date: $('#md').value || S.club.meet.date, time: $('#mt').value || S.club.meet.time, place: $('#mp').value.trim().slice(0, 80) || 'Local a combinar' }; save(); toast('Encontro salvo.'); };
  $('#nts').onclick = () => { const t = $('#nt').value.trim(); if (!t) return; S.notices.unshift({ id: uid(), icon: 'bell', t: `Aviso de ${me().name}`, d: t.slice(0, 280), at: Date.now(), shared: true }); save(); $('#nt').value = ''; toast('Aviso publicado para o grupo.'); };
  bindSeasonAdmin();
  if (CLOUD) { adminCloud(); return; }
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
    const rs = [...new Set([...Object.keys(m.reactions).filter(k => m.reactions[k].length), ...REACTS])].slice(0, 12).map(r => { const who = m.reactions[r] || []; return `<button data-r="${r}" class="${who.includes(S.me) ? 'mine' : ''}" title="${esc(who.map(w => mem(w).name).join(', '))}">${r}${who.length ? `<b>${who.length}</b>` : ''}</button>`; }).join('');
    const head = m.type === 'attention'
      ? `<div class="att-sheet"><div class="att-band"><span class="att-big">${ic('alert')}</span><div><b>Atenção</b><span>${esc(u.name)} pede cuidado com este trecho</span></div></div>
        <div class="att-who">${av(u, 'sm')}<span class="tiny muted">${ago(m.at)} · ${chapLabel(b, m.pos || 0)}</span></div>
        <blockquote class="att-q">${esc(m.quote)}</blockquote>${m.text ? `<div class="att-why"><span class="tiny">Por quê</span><p>${esc(m.text)}</p></div>` : ''}${linkCard(m.link)}</div>`
      : `<div style="display:flex;gap:10px;align-items:center;margin-bottom:12px">${av(u)}<div style="flex:1"><b>${esc(u.name)}</b> <span class="muted">${VERB[m.type] || ''}</span><div class="tiny muted">${ago(m.at)} · ${chapLabel(b, m.pos || 0)}</div></div></div>
      ${inkPreview(m, 160)}<blockquote class="quote q-${m.type}" style="--c:${m.color || u.color}">${esc(m.quote)}</blockquote>
      ${m.text ? `<p style="font-size:17px">${esc(m.text)}</p>` : ''}${linkCard(m.link)}`;
    return `${head}
      <div class="reacts">${rs}<button data-rmore aria-label="Mais emojis" class="more">${ic('plus')}</button></div>
      <div id="reps">${m.replies.map(r => `<div class="reply">${av(mem(r.userId), 'sm')}<div><b class="small">${esc(mem(r.userId).name)}</b> <span class="tiny muted">${ago(r.at)}</span><p>${esc(r.text)}</p></div></div>`).join('')}</div>
      <form id="rf" style="display:flex;gap:8px;margin-top:10px"><input class="f" id="rt" placeholder="Responder…" maxlength="300" autocomplete="off"><button class="btn" aria-label="Enviar resposta" style="padding:0 14px">${ic('send')}</button></form>
      <div style="display:flex;gap:16px;margin-top:14px;flex-wrap:wrap"><button class="link" id="shm">${ic('share')} Compartilhar imagem</button>${R.open ? '' : `<button class="link" id="gm">Ir ao trecho</button>`}${m.userId === S.me || CLOUD && S.admin ? `<button class="link" id="dl" style="color:#c0392b">${m.userId === S.me ? 'Apagar marcação' : 'Apagar (admin)'}</button>` : ''}</div>`;
  };
  const s = sheet(`<div id="mk">${draw()}</div>`);
  const bind = () => {
    $('#rf', s).onsubmit = e => { e.preventDefault(); const t = $('#rt', s).value.trim(); if (!t) return; m.replies.push({ id: uid(), userId: S.me, text: t.slice(0, 300), at: Date.now() }); save(); redraw(); simReply(m); };
    $('#gm', s) && ($('#gm', s).onclick = () => gotoMark(id));
    $('#shm', s).onclick = () => shareMark(id);
    $('#dl', s) && ($('#dl', s).onclick = async () => {
      if (m.userId !== S.me) { const b = $('#dl', s); if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'Toque de novo para apagar de todos'; return; } try { await cloud.admin.removeMark(m.id); } catch (e) { console.warn(e); return toast('Não deu para apagar agora.'); } }
      S.marks = S.marks.filter(x => x !== m); save(); closeSheet(); refreshAfterMarks(); toast('Marcação apagada.');
    });
  };
  const redraw = () => { $('#mk', s).innerHTML = draw(); bind(); refreshAfterMarks(true); };
  s.addEventListener('click', e => { if (e.target.closest('[data-rmore]')) { emojiPicker(k => { const a = m.reactions[k] ||= []; if (!a.includes(S.me)) a.push(S.me); save(); burst(k); refreshAfterMarks(true); showMark(id); }); return; } const r = e.target.closest('[data-r]'); if (!r) return; const k = r.dataset.r, a = m.reactions[k] ||= []; const i = a.indexOf(S.me); i < 0 ? (a.push(S.me), burst(k)) : a.splice(i, 1); save(); redraw(); });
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
      <button class="ib" id="rfs" aria-label="Tela cheia">${ic('full')}</button><button class="ib" id="rbm" aria-label="Marcar esta página" aria-pressed="false">${ic('bm')}</button><button class="ib" id="rtoc" aria-label="Capítulos e marcadores">${ic('list')}</button><button class="ib" id="rset" aria-label="Ajustes de leitura">${ic('aa')}</button></div>
    <div class="r-grp" id="rgrp" title="Progresso do grupo"></div>
    <div class="r-view" id="rview"><div class="r-page" id="rpage"><div class="r-content" id="rc"></div></div><div class="r-ribbon" id="rrib"></div><button class="r-att" id="ratt" aria-live="polite"></button><div class="r-here" id="rhere" aria-live="polite"></div><div class="r-dim" id="rdim"></div><div class="r-load" id="rload">Abrindo o livro…</div></div>
    <div class="r-bot"><div class="meta"><button class="stat" id="rpg" aria-label="Trocar informação">&nbsp;</button><button class="stat" id="rpct" aria-label="Trocar informação">&nbsp;</button></div>
      <input type="range" id="rsl" min="0" max="1000" value="0" aria-label="Posição no livro">
      <div class="acts"><button class="ib" id="rgridb" aria-label="Ver as páginas">${ic('grid')} <span>Páginas</span></button><button class="ib" id="rnotes">${ic('note')} <span>Notas</span></button><button class="ib" id="rquiet" aria-label="Esconder comentários e riscos" aria-pressed="false"></button><button class="ib" id="rauto" aria-label="Rolagem automática" aria-pressed="false">${ic('play')} <span>Auto</span></button><button class="ib" id="rmode">${ic('moon')} <span id="rthm"></span></button></div></div>`;
  document.body.append(el); document.body.style.overflow = 'hidden';
  autoFull(el);
  R.el = el; R.view = $('#rview'); R.pageEl = $('#rpage'); R.c = $('#rc');
  if (location.hash !== '#ler') history.pushState(null, '', '#ler');
  $('#rx').onclick = () => closeReader();
  $('#rbm').onclick = toggleBookmark;
  $('#rfs').onclick = () => toggleFull(R.el);
  $('#rquiet').onclick = () => setQuiet(!S.set.quiet);
  quietBtn();
  $('#rauto').onclick = () => autoPanel();
  bindPinch();
  $('#rpg').onclick = () => { const o = ['chap', 'book', 'chleft', 'loc']; S.set.statL = o[(o.indexOf(S.set.statL) + 1) % o.length]; save(); afterMove(R.anchor); };
  $('#rpct').onclick = () => { const o = ['pct', 'left', 'chnum']; S.set.statR = o[(o.indexOf(S.set.statR) + 1) % o.length]; save(); afterMove(R.anchor); };
  R.lastT = Date.now(); R.attKey = null; R.hereKey = null;
  $('#rtoc').onclick = showToc; $('#rset').onclick = showSettings; $('#rnotes').onclick = showChapterNotes; $('#rgridb').onclick = showPageGrid; $('#rgrp').onclick = showGroupSheet;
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
  const p = prog(S.me, bid), d = CLOUD ? devGet(bid) : null;
  R.jump = null;
  const okAt = (ch, off) => ch != null && R.bk.chapters[ch] && off != null && off >= 0 && off <= R.bk.chapters[ch].len;
  if (target) await show(target.ch, target.off, target.flash);
  else if (d && okAt(d.ch, d.off)) {
    // trava antes de desenhar: abrir aqui não pode apagar a posição mais à frente da nuvem
    if ((p.pos || 0) > d.pos + 30) R.jump = { pos: p.pos, turns: 0 };
    await show(d.ch, d.off);
    if (R.jump) offerJump();
  }
  else if (okAt(p.ch, p.off)) await show(p.ch, p.off);
  else { const pos = p.pos || 0; const ch = chapAt(b, pos); await show(ch, pos - R.bk.chapters[ch].start); }
  keepAwake();
  R.ro = new ResizeObserver(onResize); R.ro.observe(R.view);
  $$('.r-top,.r-bot', R.el).forEach(x => x.addEventListener('pointerdown', () => { R.barT = Date.now(); chromeSoon(5000); }));
  R.el.addEventListener('pointerdown', () => keepAwake(), { passive: true });
  chromeSoon(2500);
  addEventListener('keydown', onKey);
  document.addEventListener('selectionchange', onSel);
}
function closeReader(silent) {
  if (!R.open) return;
  if (R.drawing) drawMode(false);
  autoStop(true);
  clearTimeout(wakeT); setAwake(false);
  document.body.style.background = ''; setBar(getComputedStyle(document.body).backgroundColor, false); document.documentElement.style.background = '';
  if (isFull()) (document.exitFullscreen || document.webkitExitFullscreen)?.call(document).catch?.(() => { });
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
  setBar(getComputedStyle(el).getPropertyValue('--rbg'), true);
  const W = R.view.clientWidth, H = R.view.clientHeight;
  // tablet deitado: duas páginas lado a lado, como um livro aberto
  R.spread = s.mode === 'paged' && s.spread !== false && W >= 900 && W > H * 1.1;
  const mPx = R.spread ? Math.max(40, Math.round(W * .045)) + [0, 10, 24][s.margin] : [14, 24, 40][s.margin] + Math.max(0, (W - 700) / 2);
  // altura da página em linhas inteiras: o bloco de texto fica certinho, alinhado em cima e embaixo
  const lineH = s.size * s.lh, avail = H - 2 * (R.spread ? 34 : 22), lines = Math.max(6, Math.floor(avail / lineH));
  el.style.setProperty('--ch', s.mode === 'paged' ? lines * lineH + 'px' : 'auto');
  el.style.setProperty('--pvv', s.mode === 'paged' ? Math.floor((H - lines * lineH) / 2) + 'px' : '12px');
  el.classList.toggle('spread', R.spread);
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
  const bk = book(R.bid);
  // a capa do livro é a primeira página (fica fora da contagem do texto, então não mexe nas marcações)
  const cv = ch === 0 ? `<div class="r-cover r-x" role="img" aria-label="Capa de ${esc(bk.title)}">${cover(bk)}</div>` : '';
  R.c.innerHTML = cv + (scroll && ch > 0 ? `<p class="endch r-x"><button class="btn sm ghost" data-chg="-1">${ic('back')} ${esc(R.bk.chapters[ch - 1].title)}</button></p>` : '') + c.html +
    (scroll ? (last ? '<p class="endch r-x">Fim</p>' : `<p class="endch r-x"><button class="btn sm" data-chg="1">Próximo: ${esc(R.bk.chapters[ch + 1].title)}</button></p>`) : `<p class="endch r-x">${last ? 'Fim' : '❦'}<span id="rsent"></span></p>`);
  R.text = Epub.texts(R.c).map(t => t.nodeValue).join('');
  decorate();
  R.c.style.transform = '';
  layout();
  renderInk();
}
// leitura limpa: esconde todos os comentários, riscos, desenhos e avisos de atenção (só neste aparelho)
function quietBtn() {
  const q = !!S.set.quiet, bt = $('#rquiet'); if (!bt) return;
  bt.innerHTML = ic(q ? 'eyeoff' : 'eye') + `<span>${q ? 'Limpa' : 'Marcas'}</span>`; bt.setAttribute('aria-pressed', q); bt.classList.toggle('on', q);
  bt.setAttribute('aria-label', q ? 'Mostrar comentários e riscos' : 'Esconder comentários e riscos');
  R.el?.classList.toggle('quiet', q);
}
function setQuiet(q, silent) {
  S.set.quiet = !!q; save(); quietBtn();
  if (R.open && R.bk) { R.attKey = null; R.rerender(); }
  if (!silent) toast(q ? 'Leitura limpa: comentários e riscos escondidos. Toque no olho para mostrar de novo.' : 'Comentários e riscos visíveis de novo.');
}
function decorate() {
  if (S.set.quiet) return;
  const list = S.marks.filter(m => m.bookId === R.bid && m.ch === R.ch).sort((a, b) => (a.start ?? 0) - (b.start ?? 0));
  for (const m of list) {
    const hit = Epub.locate(R.text, m); if (!hit) continue;
    [m.start, m.end] = hit; m.pos = R.bk.chapters[R.ch].start + m.start;
    const u = mem(m.userId), veiled = isSpoiler(m) && !m._seen;
    const fresh = R.fresh === m.id || R.drawAtt === m.id;
    if (m.type === 'draw') hit[1] = Math.min(hit[1], hit[0] + 1);
    const els = Epub.wrap(R.c, hit[0], hit[1], () => { const k = document.createElement('mark'); k.dataset.m = m.id; k.className = `t-${m.type}${veiled ? ' veiled' : ''}${fresh ? ' drawn' : ''}${R.holdAtt === m.id ? ' hold' : ''}`; if (m.type === 'highlight') k.style.setProperty('--mc', m.color || u.color); return k; });
    if (!els.length) continue;
    const emo = m.type === 'reaction' && !veiled ? Object.entries(m.reactions).sort((x, y) => y[1].length - x[1].length).find(([, v]) => v.length)?.[0] : null;
    const kind = veiled ? 'lock' : m.type === 'attention' ? 'att' : emo ? 'emo' : m.type === 'comment' || m.text ? 'cmt' : ['underline', 'strike', 'draw'].includes(m.type) ? 'pen' : 'hl';
    const bd = document.createElement('span'); bd.className = `bdg ${kind}` + (m.link ? ' vid' : '') + (fresh ? ' pop' : ''); bd.dataset.m = m.id; bd.style.setProperty('--c', m.type === 'highlight' ? m.color || u.color : u.color);
    bd.setAttribute('role', 'button'); bd.setAttribute('aria-label', `${TYPE[m.type] || 'Marcação'} de ${u.name}`);
    if (kind === 'att') bd.textContent = '!';
    else if (kind === 'emo') { bd.textContent = emo; const n = Object.values(m.reactions).reduce((a, x) => a + x.length, 0); if (n > 1) bd.dataset.n = n; }
    else if (u.img) bd.style.backgroundImage = `url(${u.img})`; else bd.dataset.i = u.name[0];
    if (m.type === 'comment' || m.type === 'attention') els.forEach(e => e.style.setProperty('--uc', u.color));
    els[els.length - 1].after(bd);
  }
}
function layout() {
  if (S.set.mode !== 'paged') { R.pages = 1; return; }
  const W = R.view.clientWidth, m = parseFloat(R.el.style.getPropertyValue('--rm'));
  R.W = W; R.el.style.setProperty('--cw', (R.spread ? (W - 4 * m) / 2 : W - 2 * m) + 'px');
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
/* ---------- lápis à mão: riscar, marcar e desenhar com o dedo ----------
   Cada traço fica preso a uma letra do texto (deslocamento no capítulo) e é guardado em "em"
   relativo a essa letra; assim acompanha o texto quando a fonte ou a tela mudam. */
const SVGNS = 'http://www.w3.org/2000/svg';
const INK = { pen: { w: .12, op: 1 }, marker: { w: .95, op: .38 } };
const INKC = ['#C85A32', '#3C5A6E', '#4E6E58', '#262320', '#d4a017', '#c2447a'];
const pathD = (pts, f) => { if (!pts.length) return ''; const P = pts.map(f); if (P.length < 3) return `M${P[0][0]},${P[0][1]}` + P.slice(1).map(p => `L${p[0]},${p[1]}`).join('') + (P.length === 1 ? 'l.1,.1' : ''); let d = `M${P[0][0]},${P[0][1]}`; for (let i = 1; i < P.length - 1; i++) { const mx = (P[i][0] + P[i + 1][0]) / 2, my = (P[i][1] + P[i + 1][1]) / 2; d += `Q${P[i][0]},${P[i][1]} ${mx},${my}`; } const L = P[P.length - 1]; return d + `L${L[0]},${L[1]}`; };
function strokeEl(st, f, fs) {
  const t = INK[st.tool] || INK.pen, p = document.createElementNS(SVGNS, 'path');
  p.setAttribute('d', pathD(st.pts, f)); p.setAttribute('fill', 'none'); p.setAttribute('stroke', st.color); p.setAttribute('stroke-width', Math.max(1.5, t.w * fs));
  p.setAttribute('stroke-linecap', 'round'); p.setAttribute('stroke-linejoin', 'round'); p.setAttribute('stroke-opacity', t.op);
  if (st.tool === 'marker') p.style.mixBlendMode = 'multiply';
  return p;
}
function renderInk() {
  $('.ink', R.c)?.remove();
  if (S.set.quiet) return;
  const list = S.marks.filter(m => m.bookId === R.bid && m.ch === R.ch && m.type === 'draw' && m.ink && !(isSpoiler(m) && !m._seen));
  if (!list.length) return;
  const svg = document.createElementNS(SVGNS, 'svg'); svg.setAttribute('class', 'ink'); R.c.append(svg);
  const cr = R.c.getBoundingClientRect(), fs = S.set.size;
  for (const m of list) for (const st of m.ink) {
    const r = rectAt(st.a); if (!r) continue;
    const ox = r.left - cr.left, oy = r.top - cr.top;
    const el = strokeEl(st, ([x, y]) => [+(ox + x * fs).toFixed(1), +(oy + y * fs).toFixed(1)], fs); el.dataset.m = m.id;
    if (R.fresh === m.id) el.classList.add('fresh');
    svg.append(el);
  }
}
function offsetAtPoint(x, y) {
  let node, off; const ov = $('#rdraw'); if (ov) ov.style.pointerEvents = 'none';
  if (document.caretRangeFromPoint) { const r = document.caretRangeFromPoint(x, y); node = r?.startContainer; off = r?.startOffset; }
  else if (document.caretPositionFromPoint) { const r = document.caretPositionFromPoint(x, y); node = r?.offsetNode; off = r?.offset; }
  if (ov) ov.style.pointerEvents = '';
  if (node && R.c.contains(node) && node.nodeType === 3 && !node.parentNode.closest('.bdg,.r-x')) return Epub.offsetOf(R.c, node, off);
  return R.range ? R.range[0] : firstOffset();
}
function drawMode(on) {
  $('#rdraw')?.remove(); $('#rdtools')?.remove(); R.el.classList.toggle('drawing', !!on);
  if (!on) { R.drawing = null; if (R.drawMark) { const m = R.drawMark; R.drawMark = null; toast(`Desenho salvo (${m.ink.length} ${m.ink.length > 1 ? 'traços' : 'traço'}). O grupo vê nesta página.`); } return; }
  if (S.set.quiet) setQuiet(false);
  hideSel(); getSelection().removeAllRanges();
  R.drawing = { tool: 'pen', color: INKC[0] };
  const svg = document.createElementNS(SVGNS, 'svg'); svg.id = 'rdraw'; svg.setAttribute('class', 'r-draw'); R.view.append(svg);
  const bar = document.createElement('div'); bar.id = 'rdtools'; bar.className = 'r-dtools';
  bar.innerHTML = `<button data-tool="pen" aria-pressed="true" aria-label="Caneta">${ic('pencil')}<span>Caneta</span></button><button data-tool="marker" aria-pressed="false" aria-label="Marca-texto"><i class="mk"></i><span>Marcador</span></button>
    <span class="sep"></span>${INKC.map((c, i) => `<button class="col" data-col="${c}" style="--k:${c}" aria-pressed="${!i}" aria-label="Cor ${i + 1}"></button>`).join('')}
    <span class="sep"></span><button data-undo aria-label="Desfazer">${ic('back')}<span>Desfazer</span></button><button class="done" data-done>Pronto</button>`;
  R.el.append(bar);
  bar.onclick = e => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.tool) { R.drawing.tool = t.dataset.tool; $$('[data-tool]', bar).forEach(x => x.setAttribute('aria-pressed', x === t)); }
    if (t.dataset.col) { R.drawing.color = t.dataset.col; $$('[data-col]', bar).forEach(x => x.setAttribute('aria-pressed', x === t)); }
    if ('undo' in t.dataset) { const m = R.drawMark || [...S.marks].reverse().find(x => x.type === 'draw' && x.userId === S.me && x.bookId === R.bid && x.ch === R.ch); if (m) { m.ink.pop(); if (!m.ink.length) { S.marks = S.marks.filter(x => x !== m); if (R.drawMark === m) R.drawMark = null; } save(); R.rerender(); } }
    if ('done' in t.dataset) drawMode(false);
  };
  let cur = null, pts = [];
  const stop = e => e.stopPropagation();
  ['click', 'pointerup', 'touchstart', 'touchend'].forEach(k => svg.addEventListener(k, stop));
  svg.addEventListener('pointerdown', e => {
    e.stopPropagation(); e.preventDefault(); svg.setPointerCapture(e.pointerId);
    pts = [[e.clientX, e.clientY]]; const vr = R.view.getBoundingClientRect();
    cur = strokeEl({ tool: R.drawing.tool, color: R.drawing.color, pts: [] }, p => p, S.set.size); svg.append(cur); cur._vr = vr;
  });
  svg.addEventListener('pointermove', e => {
    if (!cur) return; e.stopPropagation();
    const L = pts[pts.length - 1]; if (Math.hypot(e.clientX - L[0], e.clientY - L[1]) < 2.5) return;
    pts.push([e.clientX, e.clientY]); cur.setAttribute('d', pathD(pts, ([x, y]) => [x - cur._vr.left, y - cur._vr.top]));
  });
  svg.addEventListener('pointerup', e => {
    if (!cur) return; cur.remove(); cur = null;
    if (pts.length < 2) return;
    // âncora: a letra mais próxima do começo do traço
    const a = offsetAtPoint(pts[0][0], pts[0][1]), r = rectAt(a); if (!r) return;
    const vr0 = R.view.getBoundingClientRect(), fs = S.set.size, st = { a, tool: R.drawing.tool, color: R.drawing.color, pts: pts.map(([x, y]) => [+((x - r.left) / fs).toFixed(3), +((y - r.top) / fs).toFixed(3)]), v: pts.map(([x, y]) => [+((x - vr0.left) / fs).toFixed(2), +((y - vr0.top) / fs).toFixed(2)]) };
    if (!R.drawMark) {
      const q = R.text.slice(a, a + 120).replace(/\s+/g, ' ').trim();
      R.drawMark = { id: uid(), bookId: R.bid, userId: S.me, ch: R.ch, start: a, end: Math.min(R.text.length, a + Math.max(1, q.length)), quote: q, pos: R.bk.chapters[R.ch].start + a, at: Date.now(), reactions: {}, replies: [], text: '', type: 'draw', ink: [] };
      S.marks.push(R.drawMark);
    }
    R.drawMark.ink.push(st); save(); R.fresh = null; renderInk();
  });
}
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
function goPos(pos) { const cs = R.bk.chapters; let ch = 0; while (ch < cs.length - 1 && cs[ch + 1].start <= pos) ch++; show(ch, pos - cs[ch].start); }
function savePos(keepOff) {
  if (!R.bk) return;
  const off = keepOff ?? firstOffset(), c = R.bk.chapters[R.ch];
  R.anchor = off;
  let pos = c.start + off;
  if (CLOUD) devSet(R.bid, { pos, ch: R.ch, off });
  if (R.jump && pos < R.jump.pos - 30) return { pos, pct: Math.min(99.9, pos / R.bk.total * 100), ch: R.ch, off };
  const atEnd = R.ch === R.bk.chapters.length - 1 && (S.set.mode === 'paged' ? R.page >= R.pages - 1 : R.pageEl.scrollTop + R.pageEl.clientHeight >= R.pageEl.scrollHeight - 40);
  const pct = atEnd ? 100 : Math.min(99.9, pos / R.bk.total * 100);
  const p = (S.progress[S.me] ||= {})[R.bid] ||= {};
  Object.assign(p, { pos, pct, ch: R.ch, off, at: Date.now(), max: Math.max(p.max || 0, pos) });
  S.last.route = route; save();
  return p;
}
function afterMove(keepOff) {
  keepAwake();
  if (R.jump && keepOff == null && ++R.jump.turns > 4) stayHere();
  const p = savePos(keepOff), b = book(R.bid), c = R.bk.chapters[R.ch];
  $('#rct').textContent = c.title; $('#rcs').textContent = `${b.title} · cap. ${R.ch + 1} de ${R.bk.chapters.length}`;
  const paged = S.set.mode === 'paged';
  // estatísticas no estilo Kindle (toque para trocar)
  const cpp = paged ? c.len / R.pages : Math.max(400, c.len * R.pageEl.clientHeight / Math.max(1, R.pageEl.scrollHeight));
  R.cpp = cpp;
  const bookPages = Math.max(1, Math.round(R.bk.total / cpp)), cur = Math.min(bookPages, Math.floor(p.pos / cpp) + 1);
  const off = p.pos - c.start, chLeft = Math.max(0, c.len - off) / CPM, left = (R.bk.total - p.pos) / CPM;
  $('#rpg').textContent = { chap: paged ? `Pág. ${R.page + 1} de ${R.pages} no capítulo` : `Capítulo ${R.ch + 1} de ${R.bk.chapters.length}`, book: `Pág. ${cur} de ${bookPages} do livro`, chleft: `Faltam ${fmtTime(chLeft)} no capítulo`, loc: `Posição ${p.pos.toLocaleString('pt-BR')} de ${R.bk.total.toLocaleString('pt-BR')}` }[S.set.statL] || '';
  $('#rpct').textContent = p.pct >= 100 ? 'Fim do livro' : { pct: `${Math.floor(p.pct)}% do livro`, left: `Faltam ${fmtTime(left)} no livro`, chnum: `Cap. ${R.ch + 1} de ${R.bk.chapters.length}` }[S.set.statR] || '';
  $('#rsl').value = Math.round(p.pct * 10);
  drawGroupStrip();
  R.range = pageRange();
  updatePresence(); updateBookmark();
  if (keepOff == null) trackTime();
  checkAttention();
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
    toast('Página marcada. Veja em Capítulos ou na aba Atividade.');
  }
  save(); updateBookmark();
}
// ao chegar num trecho com "atenção": alerta na tela, depois o risco aparece
// Atenção: quando a página tem um trecho marcado com "atenção", aparece embaixo uma pílula piscando.
// Tocar nela mostra o trecho (pulsa) e abre o aviso de atenção.
function checkAttention() {
  const pill = $('#ratt'); if (!pill || !R.range) return;
  if (S.set.quiet) { R.attKey = 'quiet'; pill.classList.remove('on'); return; }
  const [a, b] = R.range;
  const list = S.marks.filter(x => x.bookId === R.bid && x.ch === R.ch && x.type === 'attention' && x.start != null && x.start < b && (x.end ?? x.start) > a && !(isSpoiler(x) && !x._seen));
  const key = list.map(x => x.id).join();
  if (key === R.attKey) return; R.attKey = key;
  if (!list.length) { pill.classList.remove('on'); return; }
  const who = [...new Set(list.map(x => mem(x.userId).name))];
  pill.innerHTML = `<span class="ai">${ic('alert')}</span><span><b>Atenção</b> ${list.length > 1 ? `${list.length} trechos nesta página` : `${esc(who[0] === me().name ? 'você marcou' : who[0] + ' pede cuidado')} aqui`}</span>`;
  pill.onclick = () => { const m = list[R.attIdx = ((R.attIdx ?? -1) + 1) % list.length]; const els = $$(`mark[data-m="${m.id}"]`, R.c); els.forEach(e => { e.classList.remove('flash'); void e.offsetWidth; e.classList.add('flash'); }); setTimeout(() => showMark(m.id), 450); };
  pill.classList.remove('on'); void pill.offsetWidth; pill.classList.add('on');
  for (const m of list) if (!S.seenAtt[m.id]) { S.seenAtt[m.id] = 1; $$(`mark[data-m="${m.id}"]`, R.c).forEach(e => { e.classList.remove('drawn'); void e.offsetWidth; e.classList.add('drawn'); }); }
  save();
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
window.__cdl = { R, get S() { return S; }, seasonNow: d => seasonNow(d), save: () => save(), get cloud() { return cloud; }, show: (c, o) => show(c, o), firstOffset: () => firstOffset(), toOffset: o => toOffset(o), applySettings: () => applySettings(), jump: pos => { R.jump = { pos, turns: 0 }; offerJump(); } };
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
  const chChanged = nch !== R.ch;
  if (chChanged) { render1(nch); setPage(dir > 0 ? 0 : R.pages - 1); } else setPage(np);
  afterMove();
  if (!ov) return;
  R.busy = true;
  const ease = 'cubic-bezier(.3,.7,.25,1)';
  try {
    if (style === 'slide') {
      await Promise.all([ov.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-dir * 100}%)` }], { duration: 320, easing: ease }).finished,
        R.pageEl.animate([{ transform: `translateX(${dir * 100}%)` }, { transform: 'translateX(0)' }], { duration: 320, easing: ease }).finished]);
    } else if (style === 'cinema') {
      await cinemaTurn(ov, chChanged, dir);
    } else if (style === 'zoom') { // a página velha recua e some; a nova chega de perto e assenta no lugar
      ov.style.zIndex = 6;
      const a1 = ov.animate([{ opacity: 1, transform: 'scale(1)', filter: 'blur(0)' }, { opacity: 0, transform: 'scale(.9)', filter: 'blur(3px)' }], { duration: 300, easing: 'cubic-bezier(.4,0,.6,1)', fill: 'forwards' });
      const a2 = R.pageEl.animate([{ opacity: 0, transform: 'scale(1.07)' }, { opacity: 0, transform: 'scale(1.07)', offset: .3 }, { opacity: 1, transform: 'scale(1)' }], { duration: 520, easing: 'cubic-bezier(.2,.7,.2,1)' });
      await Promise.all([a1.finished, a2.finished]);
    } else if (style === 'fade') {
      await ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: 'ease-out' }).finished;
    } else { // folhear: a folha dobra de verdade a partir do canto
      const c = curlSession(dir, ov);
      await c.run(dir > 0 ? 0 : 1, dir > 0 ? 1 : 0, 720);
      c.end();
    }
  } catch (e) { console.warn('virada', e); }
  ov.remove(); R.busy = false;
}
/* ---------- dobra de página (geometria real) ----------
   O canto da folha (C) vai até o ponto P. A linha da dobra é a mediatriz de C–P.
   A parte da folha do lado de C é dobrada: some da frente e aparece refletida (o verso do papel).
   Em duas páginas, só a folha da direita vira (avançar) ou a da esquerda (voltar). */
function curlSession(dir, oldOv) {
  const V = R.view, W = V.clientWidth, H = V.clientHeight, sp = R.spread;
  // retângulo da folha que vira, nas coordenadas da tela do leitor
  // voltar é o mesmo movimento ao contrário (a folha anterior se desdobra), então a geometria é sempre a do canto direito
  const x0 = sp ? W / 2 : 0, x1 = W, PW = x1 - x0;
  // avançar: a folha de cima é a página velha; voltar: a de cima é a página nova (anterior), que se desdobra
  let top, under = null;
  if (dir > 0) top = oldOv;
  else {
    top = R.pageEl.cloneNode(true); top.removeAttribute('id'); top.classList.add('r-ov'); $$('[id]', top).forEach(x => x.removeAttribute('id'));
    oldOv.style.zIndex = 4; top.style.zIndex = 5; V.append(top); under = oldOv;
  }
  top.style.zIndex = 5;
  const bg = getComputedStyle(R.el).getPropertyValue('--rbg') || '#fbf7f0';
  const wrap = document.createElement('div'); wrap.className = 'curl-wrap';
  const flap = document.createElement('div'); flap.className = 'curl-flap';
  // o verso: papel com o texto da frente aparecendo de leve, espelhado
  const ghost = top.cloneNode(true); ghost.className = 'curl-ghost'; flap.append(ghost);
  const fsh = document.createElement('div'); fsh.className = 'curl-fsh'; flap.append(fsh);
  wrap.append(flap); V.append(wrap);
  const tsh = document.createElement('div'); tsh.className = 'curl-tsh'; top.append(tsh);
  const ush = document.createElement('div'); ush.className = 'curl-ush'; V.insertBefore(ush, top);
  Object.assign(flap.style, { background: bg });
  const D = Math.hypot(W, H) * 2;
  // corte de um polígono (lista de pontos) pelo semiplano n·(p - M) <= 0 (lado oposto ao canto)
  const clipPoly = (poly, M, n, keepCorner) => {
    const out = [], f = q => ((q[0] - M[0]) * n[0] + (q[1] - M[1]) * n[1]) * (keepCorner ? -1 : 1);
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], fa = f(a), fb = f(b);
      if (fa <= 0) out.push(a);
      if ((fa < 0 && fb > 0) || (fa > 0 && fb < 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  };
  const rect = [[x0, 0], [x1, 0], [x1, H], [x0, H]], full = [[0, 0], [W, 0], [W, H], [0, H]];
  const poly = pts => pts.length ? `polygon(${pts.map(q => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(',')})` : 'polygon(0 0,0 0,0 0)';
  const set = t => {
    t = clamp(t, 0, 1);
    // o canto de baixo à direita vai até P, num arco que levanta a folha
    const sgn = 1, Cx = x1, C = [Cx, H];
    if (t <= 0.001) { top.style.clipPath = ''; wrap.style.display = 'none'; tsh.style.opacity = 0; ush.style.opacity = 0; return; }
    wrap.style.display = '';
    const e = t, lift = Math.sin(Math.PI * Math.min(1, e * 1.15)) * H * .22;
    const P = [Cx - sgn * 2 * PW * e * 1.02, H - lift];
    const M = [(C[0] + P[0]) / 2, (C[1] + P[1]) / 2];
    let n = [C[0] - P[0], C[1] - P[1]]; const L = Math.hypot(n[0], n[1]) || 1; n = [n[0] / L, n[1] / L];
    // frente: o que fica do lado oposto ao canto
    top.style.clipPath = poly(clipPoly(full, M, n, false));
    // aba refletida: região do lado do canto, espelhada pela dobra
    const d = [-n[1], n[0]];
    const a = d[0] * d[0] - d[1] * d[1], b = 2 * d[0] * d[1], c2 = b, d2 = d[1] * d[1] - d[0] * d[0];
    const ex = M[0] - (a * M[0] + c2 * M[1]), ey = M[1] - (b * M[0] + d2 * M[1]);
    flap.style.clipPath = poly(clipPoly(rect, M, n, true));
    flap.style.transform = `matrix(${a},${b},${c2},${d2},${ex},${ey})`;
    // sombras alinhadas com a dobra
    const ang = Math.atan2(n[1], n[0]) * 180 / Math.PI;
    const band = (el, w) => Object.assign(el.style, { left: (M[0] - D / 2) + 'px', top: (M[1] - D / 2) + 'px', width: D + 'px', height: D + 'px', transform: `rotate(${ang}deg)`, '--w': w + 'px' });
    const wd = Math.min(90, 20 + 160 * Math.min(e, 1 - e + .2));
    band(tsh, wd); band(fsh, wd * .8); band(ush, wd * 1.4);
    // a sombra embaixo fica só fora da folha de cima
    ush.style.clipPath = '';
    tsh.style.opacity = ush.style.opacity = Math.min(1, e * 4) * Math.min(1, (1 - e) * 5 + .15);
  };
  const S0 = { t: dir > 0 ? 0 : 1 };
  const run = (from, to, ms) => new Promise(res => {
    const t0 = performance.now(), ease = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    const k = now => { const x = Math.min(1, (now - t0) / ms); S0.t = from + (to - from) * ease(x); set(S0.t); if (x < 1) requestAnimationFrame(k); else res(); };
    requestAnimationFrame(k);
  });
  const end = () => { wrap.remove(); ush.remove(); tsh.remove(); if (top !== oldOv) top.remove(); };
  set(S0.t);
  return { set, run, end, S0 };
}

/* ---------- cinema: abertura de capítulo com letreiro; dentro do capítulo, o texto entra em cena ---------- */
function cineReveal(dur, delay = 0) {
  const P = R.pageEl, st = P.style, g = 'linear-gradient(180deg, #000 0 42%, transparent 58%)';
  const canMask = CSS.supports('mask-image', g) || CSS.supports('-webkit-mask-image', g);
  if (canMask) { st.webkitMaskImage = st.maskImage = g; st.webkitMaskSize = st.maskSize = '100% 260%'; st.webkitMaskRepeat = st.maskRepeat = 'no-repeat'; st.webkitMaskPosition = st.maskPosition = '0 100%'; }
  const a = P.animate([{ opacity: 0, transform: 'translateY(10px)', ...(canMask ? { maskPosition: '0 100%', webkitMaskPosition: '0 100%' } : {}) },
    { opacity: 1, transform: 'none', ...(canMask ? { maskPosition: '0 0', webkitMaskPosition: '0 0' } : {}) }], { duration: dur, delay, easing: 'cubic-bezier(.25,.7,.25,1)', fill: 'backwards' });
  const clean = () => { st.webkitMaskImage = st.maskImage = st.webkitMaskSize = st.maskSize = st.webkitMaskRepeat = st.maskRepeat = st.webkitMaskPosition = st.maskPosition = ''; };
  return a.finished.then(clean, clean);
}
async function cinemaTurn(ov, chChanged, dir) {
  const V = R.view;
  if (chChanged && dir > 0) {
    const c = R.bk.chapters[R.ch], m = c.title.match(/^([IVXLC]+)\.?\s*(.*)$/), num = m ? m[1] : String(R.ch + 1), name = m ? m[2] : c.title;
    const scr = document.createElement('div'); scr.className = 'cine';
    scr.innerHTML = `<i class="bar t"></i><i class="bar b"></i><div class="cine-card"><span class="cn">Capítulo ${esc(num)}</span><span class="ct">${esc(name)}</span><span class="cb">${esc(book(R.bid).title)}</span></div><i class="sweep"></i><i class="grain"></i>`;
    V.append(scr); ov.style.zIndex = 4; R.pageEl.style.opacity = 0;
    const o = (el, k, opt) => el.animate(k, { fill: 'forwards', ...opt });
    o(ov, [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'scale(1.04)' }], { duration: 500, easing: 'ease-in' });
    o($('.bar.t', scr), [{ transform: 'translateY(-100%)' }, { transform: 'translateY(0)' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    o($('.bar.b', scr), [{ transform: 'translateY(100%)' }, { transform: 'translateY(0)' }], { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' });
    o(scr, [{ backgroundColor: 'rgba(15,13,12,0)' }, { backgroundColor: 'rgba(15,13,12,.985)' }], { duration: 450, easing: 'ease-out' });
    const card = $('.cine-card', scr);
    o(card, [{ opacity: 0, transform: 'scale(1.18)', filter: 'blur(8px)', letterSpacing: '.3em' }, { opacity: 1, transform: 'scale(1.02)', filter: 'blur(0)', letterSpacing: '.02em', offset: .45 }, { opacity: 1, transform: 'scale(1)', filter: 'blur(0)', letterSpacing: '0em', offset: .8 }, { opacity: 0, transform: 'scale(.97)', filter: 'blur(2px)', letterSpacing: '0em' }], { duration: 2300, delay: 250, easing: 'cubic-bezier(.3,.6,.3,1)' });
    o($('.sweep', scr), [{ transform: 'translateX(-120%) skewX(-18deg)' }, { transform: 'translateX(220%) skewX(-18deg)' }], { duration: 1300, delay: 800, easing: 'ease-in-out' });
    await new Promise(r => setTimeout(r, 2350));
    R.pageEl.style.opacity = '';
    o(scr, [{ backgroundColor: 'rgba(15,13,12,.985)' }, { backgroundColor: 'rgba(15,13,12,0)' }], { duration: 600, easing: 'ease-in-out' });
    o($('.bar.t', scr), [{ transform: 'translateY(0)' }, { transform: 'translateY(-100%)' }], { duration: 700, delay: 150, easing: 'cubic-bezier(.6,0,.4,1)' });
    o($('.bar.b', scr), [{ transform: 'translateY(0)' }, { transform: 'translateY(100%)' }], { duration: 700, delay: 150, easing: 'cubic-bezier(.6,0,.4,1)' });
    const rv = cineReveal(1000, 200);
    await new Promise(r => setTimeout(r, 700)); scr.remove(); await rv;
    return;
  }
  // dentro do capítulo: um corte rápido e o texto entra em cena, parágrafo a parágrafo
  const fl = document.createElement('div'); fl.className = 'cine-flash'; V.append(fl);
  ov.style.zIndex = 5;
  ov.animate([{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: `scale(1.025) translateX(${-dir * 10}px)` }], { duration: 220, easing: 'ease-in', fill: 'forwards' });
  fl.animate([{ opacity: 0 }, { opacity: .5, offset: .4 }, { opacity: 0 }], { duration: 480, easing: 'ease-out' });
  await Promise.all([cineReveal(600, 200), new Promise(r => setTimeout(r, 480))]);
  fl.remove();
}

/* ---------- folhear com o dedo: arrastar o canto vira a página aos poucos ---------- */
function bindCurlDrag() {
  let st = null;
  R.view.addEventListener('pointerdown', e => {
    if (e.pointerType === 'mouse' || S.set.mode !== 'paged' || S.set.anim !== 'curl' || R.busy || R.drawing || R.auto || e.target.closest('mark,.bdg,button,a,.r-dtools')) return;
    const r = R.view.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    const dir = x > .6 ? 1 : x < .4 ? -1 : 0; if (!dir) return;
    st = { dir, x: e.clientX, y: e.clientY, id: e.pointerId, live: null, r };
  });
  R.view.addEventListener('pointermove', e => {
    if (!st || e.pointerId !== st.id) return;
    const dx = e.clientX - st.x;
    if (!st.live) {
      if (Math.abs(dx) < 14 || Math.abs(dx) < Math.abs(e.clientY - st.y) || !getSelection().isCollapsed) return;
      if (Math.sign(-dx) !== st.dir) { st = null; return; }
      st.live = beginDragTurn(st.dir); if (!st.live) { st = null; return; }
      R.view.setPointerCapture?.(e.pointerId); getSelection().removeAllRanges();
    }
    const PW = st.live.PW, t = st.dir > 0 ? clamp(-dx / (PW * 1.6), 0, 1) : clamp(1 - dx / (PW * 1.6), 0, 1);
    st.live.c.S0.t = t; st.live.c.set(t); st.vx = dx; st.last = e.clientX; st.lt = performance.now();
  });
  const up = async e => {
    if (!st || (e && e.pointerId !== st.id)) return; const s0 = st; st = null; if (!s0.live) return;
    R.dragTurned = true; setTimeout(() => R.dragTurned = false, 60);
    const t = s0.live.c.S0.t, done = s0.dir > 0 ? t > .22 : t < .78;
    await s0.live.c.run(t, s0.dir > 0 ? (done ? 1 : 0) : (done ? 0 : 1), 380);
    s0.live.finish(done);
  };
  R.view.addEventListener('pointerup', up); R.view.addEventListener('pointercancel', up);
}
function beginDragTurn(dir) {
  if (!R.bk || R.busy) return null;
  let np = R.page + dir, nch = R.ch; const lastCh = R.bk.chapters.length - 1;
  if (np < 0) { if (R.ch === 0) return null; nch--; } else if (np >= R.pages) { if (R.ch === lastCh) return null; nch++; }
  hideSel();
  const prev = { ch: R.ch, page: R.page };
  const ov = R.pageEl.cloneNode(true); ov.removeAttribute('id'); ov.classList.add('r-ov'); $$('[id]', ov).forEach(x => x.removeAttribute('id')); R.view.append(ov);
  if (nch !== R.ch) { render1(nch); setPage(dir > 0 ? 0 : R.pages - 1); } else setPage(np);
  R.busy = true;
  const c = curlSession(dir, ov);
  return { c, PW: R.spread ? R.view.clientWidth / 2 : R.view.clientWidth, finish: done => {
    c.end(); ov.remove();
    if (!done) { if (prev.ch !== R.ch) render1(prev.ch); setPage(prev.page); }
    R.busy = false; afterMove();
  } };
}
function nudge(dir) { R.pageEl.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${-dir * 14}px)` }, { transform: 'translateX(0)' }], { duration: 260 }); }

function bindGestures() {
  bindCurlDrag();
  let sx, sy, st, swiped = false;
  R.view.addEventListener('pointerdown', e => { if (R.drawing) { sx = null; return; } sx = e.clientX; sy = e.clientY; st = Date.now(); swiped = false; });
  R.view.addEventListener('pointerup', e => {
    if (sx == null || S.set.mode !== 'paged') return;
    if (R.dragTurned || (R.busy && S.set.anim === 'curl')) { swiped = true; return; }
    const dx = e.clientX - sx, dy = e.clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3 && Date.now() - st < 700 && getSelection().isCollapsed) { swiped = true; turn(dx < 0 ? 1 : -1); }
  });
  R.view.addEventListener('click', e => {
    if (R.drawing) return;
    if (R.auto && !e.target.closest('#rautobar')) { autoPause(!R.auto.paused); return; }
    const chg = e.target.closest('[data-chg]'); if (chg) { const n = R.ch + +chg.dataset.chg; render1(n); toOffset(0); afterMove(); return; }
    if (swiped || R.dragTurned) { swiped = false; return; }
    const mk = e.target.closest('mark[data-m],.bdg'); if (mk && getSelection().isCollapsed) { const m = S.marks.find(x => x.id === mk.dataset.m); if (m && m.type === 'reaction' && !mk.classList.contains('veiled')) burst(Object.keys(m.reactions).find(k => m.reactions[k].length) || '❤️'); showMark(mk.dataset.m); return; }
    if (!getSelection().isCollapsed) return;
    const r = R.view.getBoundingClientRect(), x = (e.clientX - r.left) / r.width;
    if (S.set.mode === 'paged' && x < .28) turn(-1); else if (S.set.mode === 'paged' && x > .72) turn(1); else { R.el.classList.toggle('chrome-off'); if (!R.el.classList.contains('chrome-off')) chromeSoon(5000); }
  });
  R.pageEl.addEventListener('scroll', () => { clearTimeout(R.st); R.st = setTimeout(() => S.set.mode === 'scroll' && afterMove(), 250); hideSel(); }, { passive: true });
}

/* ---------- pinça: abrir os dedos aumenta a letra, fechar diminui ---------- */
function bindPinch() {
  let d0 = 0, s0 = 0, cur = 0, tip;
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  const preview = sz => {
    tip ||= Object.assign(document.createElement('div'), { className: 'r-pinch' }); if (!tip.isConnected) R.view.append(tip);
    tip.innerHTML = `<span style="font-size:${Math.round(sz * .9)}px">Aa</span><b>${sz}px</b>`;
    R.c.style.transform = `scale(${(sz / S.set.size).toFixed(3)})`; R.c.style.transformOrigin = '50% 40%';
  };
  const done = () => {
    if (!d0) return; d0 = 0; R.c.style.transform = ''; R.c.style.transformOrigin = '';
    if (tip) { tip.classList.add('out'); setTimeout(() => tip?.remove(), 350); }
    if (cur && cur !== S.set.size) { S.set.size = cur; save(); applySettings(); }
  };
  R.view.addEventListener('touchstart', e => { if (e.touches.length === 2 && !R.drawing) { d0 = dist(e.touches); s0 = S.set.size; cur = s0; hideSel(); tip?.classList.remove('out'); } }, { passive: true });
  R.view.addEventListener('touchmove', e => {
    if (!d0 || e.touches.length !== 2) return; e.preventDefault();
    cur = clamp(Math.round(s0 * dist(e.touches) / d0), 14, 30); preview(cur);
  }, { passive: false });
  R.view.addEventListener('touchend', e => { if (e.touches.length < 2) done(); });
  R.view.addEventListener('touchcancel', done);
  // pinça no trackpad (ctrl + roda) e Ctrl/Cmd + / -
  let wt;
  R.view.addEventListener('wheel', e => {
    if (!e.ctrlKey) return; e.preventDefault();
    if (!d0) { d0 = 1; s0 = S.set.size; cur = s0; tip?.classList.remove('out'); }
    cur = clamp(Math.round(cur - e.deltaY * .06 * (Math.abs(e.deltaY) < 10 ? 2 : .3)), 14, 30); preview(cur);
    clearTimeout(wt); wt = setTimeout(done, 260);
  }, { passive: false });
}

/* ---------- rolagem automática: contínua (devagar) ou por etapas (para, espera, sobe) ---------- */
const AUTO = () => (S.set.auto ||= { mode: 'cont', speed: 3, every: 8 });
// velocidade contínua 1..10 → pixels por segundo
const autoPx = v => [0, 8, 12, 17, 23, 30, 38, 48, 60, 75, 95][v] || 23;
function autoPanel() {
  const a = AUTO();
  const el = sheet(`<h3>Rolagem automática</h3>
    <p class="small muted" style="margin:0 0 12px">${S.set.mode === 'paged' ? 'No modo páginas, as etapas viram a página sozinhas. A contínua passa para o modo rolagem.' : 'Toque na página para pausar.'}</p>
    <div class="seg" data-ak="mode"><button data-v="cont" aria-pressed="${a.mode === 'cont'}">Contínua</button><button data-v="step" aria-pressed="${a.mode === 'step'}">Por etapas</button></div>
    <div data-am="cont" ${a.mode === 'cont' ? '' : 'hidden'}><div class="optl"><span>Velocidade</span><span id="asv">${a.speed}</span></div><input type="range" id="asp" min="1" max="10" value="${a.speed}" aria-label="Velocidade"><div class="tiny muted rng"><span>Devagar</span><span>Rápida</span></div></div>
    <div data-am="step" ${a.mode === 'step' ? '' : 'hidden'}><div class="optl"><span>Avança a cada</span><span id="aev">${a.every} s</span></div><input type="range" id="aep" min="3" max="60" value="${a.every}" aria-label="Segundos entre etapas"><div class="tiny muted rng"><span>3 s</span><span>1 min</span></div></div>
    <button class="btn" id="ago" style="width:100%;margin-top:16px">${ic('play')} ${R.auto ? 'Continuar' : 'Começar'}</button>
    ${R.auto ? '<button class="btn ghost" id="aoff" style="width:100%;margin-top:8px">Parar</button>' : ''}`);
  el.addEventListener('click', e => {
    const b = e.target.closest('[data-ak] button'); if (!b) return;
    a.mode = b.dataset.v; $$('[data-ak] button', el).forEach(x => x.setAttribute('aria-pressed', x === b));
    $$('[data-am]', el).forEach(x => x.hidden = x.dataset.am !== a.mode); save(); if (R.auto) autoStart();
  });
  $('#asp', el).oninput = e => { a.speed = +e.target.value; $('#asv', el).textContent = a.speed; save(); };
  $('#aep', el).oninput = e => { a.every = +e.target.value; $('#aev', el).textContent = a.every + ' s'; save(); if (R.auto) autoStart(); };
  $('#ago', el).onclick = () => { closeSheet(); autoStart(); };
  $('#aoff', el)?.addEventListener('click', () => { closeSheet(); autoStop(); });
}
function autoStart() {
  const a = AUTO(); autoStop(true);
  if (a.mode === 'cont' && S.set.mode !== 'scroll') { S.set.mode = 'scroll'; save(); applySettings(); toast('Rolagem contínua: passei para o modo rolagem.'); }
  R.auto = { mode: a.mode, paused: false, t: performance.now(), next: performance.now() + a.every * 1000, acc: 0 };
  R.el.classList.add('autoing'); $('#rauto').setAttribute('aria-pressed', 'true'); $('#rauto').innerHTML = `${ic('pause')} <span>Pausar</span>`;
  autoBar(); R.el.classList.add('chrome-off');
  const pe = R.pageEl;
  const loop = now => {
    const A = R.auto; if (!A || !R.open) return;
    const dt = Math.min(64, now - A.t); A.t = now;
    if (!A.paused && !sheetEl) {
      if (A.mode === 'cont') {
        A.acc += autoPx(AUTO().speed) * dt / 1000; const px = Math.floor(A.acc);
        if (px >= 1) { A.acc -= px; const before = pe.scrollTop; pe.scrollTop += px; if (pe.scrollTop === before && pe.scrollTop + pe.clientHeight >= pe.scrollHeight - 2) autoNextChapter(); }
      } else if (now >= A.next) {
        A.next = now + AUTO().every * 1000;
        if (S.set.mode === 'paged') turn(1);
        else { const lh = S.set.size * S.set.lh, h = Math.floor((pe.clientHeight - lh * 2) / lh) * lh; if (pe.scrollTop + pe.clientHeight >= pe.scrollHeight - 2) autoNextChapter(); else pe.scrollBy({ top: h, behavior: 'smooth' }); }
      }
      const bar = $('#rautobar i'); if (bar && A.mode === 'step') bar.style.transform = `scaleX(${1 - Math.max(0, A.next - now) / (AUTO().every * 1000)})`;
    }
    A.raf = requestAnimationFrame(loop);
  };
  R.auto.raf = requestAnimationFrame(loop);
}
function autoNextChapter() {
  if (R.ch >= R.bk.chapters.length - 1) { autoStop(); toast('Fim do livro.'); return; }
  render1(R.ch + 1); toOffset(0); afterMove();
}
function autoBar() {
  $('#rautobar')?.remove(); const A = R.auto; if (!A) return;
  const b = document.createElement('div'); b.id = 'rautobar'; b.className = 'r-autobar';
  b.innerHTML = `<button data-ap aria-label="Pausar ou continuar">${ic(A.paused ? 'play' : 'pause')}</button><span>${A.mode === 'cont' ? 'Rolagem contínua' : `A cada ${AUTO().every} s`}</span>${A.mode === 'step' ? '<em><i></i></em>' : ''}<button data-am="-" aria-label="Mais devagar">−</button><button data-am="+" aria-label="Mais rápido">+</button><button data-ax aria-label="Parar">${ic('x')}</button>`;
  R.view.append(b);
  b.addEventListener('pointerdown', e => e.stopPropagation()); b.addEventListener('pointerup', e => e.stopPropagation());
  b.onclick = e => {
    e.stopPropagation(); const t = e.target.closest('button'); if (!t) return; const a = AUTO();
    if ('ap' in t.dataset) autoPause(!R.auto.paused);
    if ('ax' in t.dataset) autoStop();
    if (t.dataset.am) { if (a.mode === 'cont') a.speed = clamp(a.speed + (t.dataset.am === '+' ? 1 : -1), 1, 10); else a.every = clamp(a.every + (t.dataset.am === '+' ? -1 : 1), 3, 60); save(); toast(a.mode === 'cont' ? `Velocidade ${a.speed}` : `A cada ${a.every} s`); if (R.auto) { R.auto.next = performance.now() + a.every * 1000; autoBar(); } }
  };
}
function autoPause(p) { if (!R.auto) return; R.auto.paused = p; if (!p) R.auto.next = performance.now() + AUTO().every * 1000; R.el.classList.toggle('autopaused', p); autoBar(); }
function autoStop(quiet) {
  if (!R.auto) return; cancelAnimationFrame(R.auto.raf); R.auto = null;
  R.el?.classList.remove('autoing', 'autopaused'); $('#rautobar')?.remove();
  const b = $('#rauto'); if (b) { b.setAttribute('aria-pressed', 'false'); b.innerHTML = `${ic('play')} <span>Auto</span>`; }
  if (!quiet) R.el?.classList.remove('chrome-off');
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
      `<span class="sep"></span><div class="sgrid"><button data-a="comment">${ic('pen')}Comentar</button><button data-a="attention">${ic('alert')}Atenção</button><button data-a="react">${ic('heart')}Reagir</button><button data-a="pencil">${ic('pencil')}Lápis</button><button data-a="video">${ic('play')}Vídeo</button><button data-a="share">${ic('share')}Compartilhar</button><button data-a="look">${ic('search')}Pesquisar</button><button data-a="copy">${ic('copy')}Copiar</button></div>`;
    selMenu.addEventListener('pointerdown', e => e.preventDefault());
    selMenu.addEventListener('click', onSelAction);
  }
  if (selMenu.dataset.emo || selMenu.dataset.pen) { selMenu.remove(); selMenu = null; return showSel(r); }
  R.el.append(selMenu); selMenu.classList.remove('emo-mode');
  const vr = R.el.getBoundingClientRect(), mw = Math.min(selMenu.offsetWidth || 330, vr.width - 16);
  const mh = selMenu.offsetHeight || 64;
  let top = r.bottom - vr.top + 12; if (top + mh > vr.height - 10) top = r.top - vr.top - mh - 12;
  if (top < 8) top = vr.height - mh - 10;
  selMenu.style.top = Math.max(8, top) + 'px';
  selMenu.style.left = clamp(r.left + r.width / 2 - vr.left, mw / 2 + 8, vr.width - mw / 2 - 8) + 'px';
}
function hideSel() { selMenu?.remove(); }
function addMark(o) {
  if (S.set.quiet) setQuiet(false);
  R.fresh = null;
  const m = { id: uid(), bookId: R.bid, userId: S.me, ch: R.ch, start: R.sel.a, end: R.sel.b, quote: R.sel.quote, pos: R.bk.chapters[R.ch].start + R.sel.a, at: Date.now(), reactions: {}, replies: [], text: '', ...o };
  S.marks.push(m); save(); getSelection().removeAllRanges(); hideSel(); R.fresh = m.id; R.rerender(); setTimeout(() => { if (R.fresh === m.id) R.fresh = null; }, 1500); return m;
}
function onSelAction(e) {
  const t = e.target.closest('button'); if (!t || !R.sel) return;
  if (t.dataset.hl) { addMark({ type: 'highlight', color: HL[t.dataset.hl] }); toast('Trecho destacado. O grupo vê sua marca aqui.'); return; }
  const a = t.dataset.a;
  if (a === 'copy') { navigator.clipboard?.writeText(`"${R.sel.quote}" (${book(R.bid).title}, ${book(R.bid).author})`).then(() => toast('Trecho copiado.'), () => toast('Não deu para copiar.')); hideSel(); return; }
  if (a === 'react') { selMenu.innerHTML = REACTS.map((r, i) => `<button class="emo" data-emo="${r}" aria-label="Reagir com ${r}" style="animation-delay:${i * 30}ms">${r}</button>`).join('') + `<button class="emo more" data-a="emomore" aria-label="Mais emojis">${ic('plus')}</button>`; selMenu.dataset.emo = 1; return; }
  if (a === 'emomore') { const sel = R.sel; selMenu.remove(); selMenu = null; emojiPicker(e => { R.sel = sel; addMark({ type: 'reaction', reactions: { [e]: [S.me] } }); burst(e); toast(`Reação ${e} deixada no trecho.`); }); return; }
  if (t.dataset.emo) { addMark({ type: 'reaction', reactions: { [t.dataset.emo]: [S.me] } }); selMenu.remove(); selMenu = null; burst(t.dataset.emo); toast(`Reação ${t.dataset.emo} deixada no trecho.`); return; }
  if (a === 'pencil') { selMenu.innerHTML = `<button data-pen="underline"><span class="pen-u">Sublinhar</span></button><button data-pen="strike"><span class="pen-s">Riscar</span></button><button data-a="freehand">${ic('pencil')}À mão livre</button>`; selMenu.dataset.pen = 1; return; }
  if (t.dataset.pen) { addMark({ type: t.dataset.pen }); selMenu.remove(); selMenu = null; toast(t.dataset.pen === 'strike' ? 'Trecho riscado a lápis.' : 'Trecho sublinhado a lápis.'); return; }
  if (a === 'look') { lookup(R.sel.quote); return; }
  if (a === 'share') { const q = R.sel.quote, pos = R.bk.chapters[R.ch].start + R.sel.a; hideSel(); getSelection().removeAllRanges(); shareQuote(q, R.bid, pos); return; }
  if (a === 'freehand') { selMenu.remove(); selMenu = null; drawMode(true); return; }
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
/* livro visto de cima, com as fitas dos marcadores saindo entre as folhas */
const BMC = ['#C85A32', '#3C5A6E', '#4E6E58', '#b5832c', '#8a4f7d', '#2f7f86'];
// livro de capa dura (imagem) com as fitas saindo de entre as folhas, por trás da capa
function bmBook(b, bms, here, total) {
  total = total || b.meta?.total || 1;
  const X = f => 8 + Math.max(0, Math.min(1, f)) * 84; // faixa das folhas na imagem, em %
  const hx = X(here);
  let prev = -1e9, fan = 0;
  // fitas saindo de uma fresta reta entre as folhas; juntas, ficam lado a lado (nunca tortas)
  const rib = bms.map((x, i) => {
    const xp = 12 + Math.max(0, Math.min(1, x.pos / total)) * 79; // só na frente das folhas, longe da lombada
    fan = xp - prev < 3.5 ? fan + 1 : 0; if (!fan) prev = xp;
    return `<button class="bbf" data-bm="${x.id}" style="--x:${xp.toFixed(2)}%;--f:${fan};--d:${i * 80}ms" aria-label="Marcador ${i + 1}: ${esc(chapLabel(b, x.pos))}"><img src="img/bm-${(i % 6) + 1}.webp" alt="" draggable="false"><span>${i + 1}</span></button>`;
  }).join('');
  return `<div class="bmbook" aria-label="Seu livro com ${bms.length} marcadores">
    <div class="bb2"><div class="bb2-book">${rib}<img class="bb2-img" src="img/bm-book.webp" alt="" draggable="false"><span class="bb2-read" style="width:${Math.max(0, hx - 7.6).toFixed(2)}%"></span></div></div>
    <div class="bb-foot"><span class="bb-here" style="--x:${hx.toFixed(2)}%">você</span><span>Início</span><span class="tiny">${esc(b.title)}</span><span>Fim</span></div>
  </div>`;
}
const bmRow = x => `<a href="#" data-bm="${x.id}"><span class="n bmn">${ic('bm')}</span><span class="t">${esc(chapLabel(book(x.bookId), x.pos))}<span class="tiny muted" style="display:block">“${esc((x.snip || '').slice(0, 70))}…” · ${ago(x.at)}</span></span><button class="ib sm" data-bmx="${x.id}" aria-label="Remover marcador">${ic('x')}</button></a>`;
// visão das páginas (como o "virar páginas" do Kindle): miniaturas reais, por capítulo; toque para ir
function showPageGrid() {
  if (!R.bk || $('#rgrid')) return;
  const bk = book(R.bid), W = R.view.clientWidth, H = R.view.clientHeight;
  const cols = Math.max(3, Math.min(5, Math.floor(W / 200))), gap = W < 500 ? 12 : 18;
  // cada miniatura: moldura (tw × th) com a página reduzida dentro, com uma folga em volta
  const tw = Math.floor((Math.min(W, 1100) - 32 - gap * (cols - 1)) / cols), th = Math.round(tw * H / W);
  const padX = Math.round(tw * .07), kk = (tw - 2 * padX) / W, padY = (th - H * kk) / 2;
  const G = (tw + gap) / kk - W; // espaço a mais entre colunas, para cada página cair na sua moldura
  const rowW = cols * tw + (cols - 1) * gap, rowH = th + 26 + gap;
  const paged = S.set.mode === 'paged', cpp = R.cpp || 1200, bms = S.bm.filter(x => x.bookId === R.bid);
  const g = document.createElement('div'); g.id = 'rgrid'; g.setAttribute('role', 'dialog'); g.setAttribute('aria-label', 'Páginas do livro');
  g.style.setProperty('--tw', tw + 'px'); g.style.setProperty('--th', th + 'px'); g.style.setProperty('--gap', gap + 'px');
  g.innerHTML = `<div class="g-top"><b>${esc(bk.title)}</b><span class="tiny">${R.bk.chapters.length} capítulos</span><button class="ib" id="gx" aria-label="Fechar">${ic('x')}</button></div>
    <div class="g-body">${R.bk.chapters.map((c, i) => { const est = Math.max(1, Math.round(c.len / cpp)) + (i === 0 ? 1 : 0); return `<section class="g-ch" data-gch="${i}"><h3>${esc(c.title)}</h3><div class="g-pages" style="min-height:${Math.ceil(est / cols) * rowH}px"></div></section>`; }).join('')}</div>`;
  R.el.append(g);
  const body = $('.g-body', g), reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // medidor escondido com o mesmo estilo do leitor (fonte, tamanho, margens, colunas)
  const ph = parseFloat(getComputedStyle(R.c).height) || (R.pageEl.clientHeight - parseFloat(getComputedStyle(R.pageEl).paddingTop) - parseFloat(getComputedStyle(R.pageEl).paddingBottom));
  const rm = parseFloat(getComputedStyle(R.c).marginLeft) || 0, pt = parseFloat(getComputedStyle(R.pageEl).paddingTop) || 0, cw = W - 2 * rm;
  const geo = `position:absolute;left:${rm}px;top:${pt}px;width:${cw}px;height:${ph}px;margin:0`;
  const probe = document.createElement('div'); probe.className = 'g-probe paged'; probe.style.cssText = `width:${W}px;height:${H}px;padding:0`;
  probe.innerHTML = `<div class="r-content" style="${geo}"></div>`; g.append(probe);
  const pc = probe.firstChild;
  const htmlOf = i => (i === 0 ? `<div class="r-cover r-x">${cover(bk)}</div>` : '') + R.bk.chapters[i].html + `<p class="endch r-x">${i === R.bk.chapters.length - 1 ? 'Fim' : '❦'}<span class="gsent"></span></p>`;
  const html = {}, H_ = i => html[i] ??= htmlOf(i);
  // uma fileira = uma cópia do capítulo, recortada para mostrar só as suas páginas; só preenche perto da tela
  const fill = row => { const st = $('.g-strip', row); if (st.firstChild) return; const [i, r0] = row.dataset.row.split(':').map(Number);
    st.innerHTML = `<div class="g-in r-content" style="${geo};column-gap:${2 * rm + G}px;transform:translateX(${-r0 * (W + G)}px)">${H_(i)}</div>`; };
  const rio = new IntersectionObserver(es => es.forEach(e => { const st = $('.g-strip', e.target); if (e.isIntersecting) fill(e.target); else if (st.firstChild) st.textContent = ''; }), { root: body, rootMargin: '700px 0px' });
  const build = sec => {
    const i = +sec.dataset.gch, c = R.bk.chapters[i];
    pc.innerHTML = H_(i);
    const sent = $('.gsent', pc), x = sent.getBoundingClientRect().left - pc.getBoundingClientRect().left;
    const n = Math.min(120, Math.max(1, Math.floor(x / W) + 1));
    pc.textContent = '';
    const box = $('.g-pages', sec), above = sec.getBoundingClientRect().bottom < body.getBoundingClientRect().top + 60, h0 = sec.offsetHeight;
    box.style.minHeight = '';
    let last = 0, out = '';
    for (let r0 = 0; r0 < n; r0 += cols) {
      let cells = '';
      for (let j = r0; j < Math.min(n, r0 + cols); j++) {
        const at = c.start + Math.round(j / n * c.len), pg = last = Math.max(Math.floor(at / cpp) + 1, last + 1);
        const here = i === R.ch && (paged ? j === R.page : j === Math.min(n - 1, Math.floor((R.anchor ?? 0) / Math.max(1, c.len) * n)));
        const bm = bms.some(x => x.ch === i && Math.min(n - 1, Math.floor(x.off / Math.max(1, c.len) * n)) === j);
        cells += `<div class="g-cell" style="left:${(j - r0) * (tw + gap)}px"><div class="g-th${here ? ' here' : ''}" role="button" tabindex="0" data-gp="${i}:${j}:${n}" aria-label="${esc(c.title)}, página ${j + 1} de ${n}${here ? ' (você está aqui)' : ''}">${bm ? '<i class="g-bm" aria-hidden="true"></i>' : ''}</div><span class="g-n">${pg}</span></div>`;
      }
      out += `<div class="g-row" data-row="${i}:${r0}" style="width:${rowW}px;height:${rowH}px">${cells}<div class="g-strip" style="left:${padX}px;top:${padY}px;width:${rowW / kk}px;height:${H}px;transform:scale(${kk})"></div></div>`;
    }
    box.innerHTML = out;
    $$('.g-row', box).forEach(r => rio.observe(r));
    $('h3', sec).dataset.n = n === 1 ? '1 página' : n + ' páginas';
    sec.dataset.done = 1;
    if (above) body.scrollTop += sec.offsetHeight - h0; // capítulo acima carregou: não deixa a tela pular
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !e.target.dataset.done) { build(e.target); io.unobserve(e.target); } }), { root: body, rootMargin: '900px 0px' });
  const cur = $(`[data-gch="${R.ch}"]`, g); [R.ch, R.ch - 1, R.ch + 1].forEach(i => { const x = $(`[data-gch="${i}"]`, g); x && build(x); });
  $$('.g-ch', g).forEach(sec => sec.dataset.done || io.observe(sec));
  { const h = $('.g-th.here', g) || cur, bd = body, top = h.closest('.g-row') ? h.closest('.g-row').offsetTop : h.offsetTop; bd.scrollTop = top - bd.offsetTop - Math.max(70, (bd.clientHeight - th) / 3); }
  $('.g-th.here', g) && fill($('.g-th.here', g).closest('.g-row'));
  // "fantasma": a página em tamanho real voando de/para a sua miniatura
  const fly = (t, out) => {
    if (reduce || !t) return;
    const [i, j] = t.dataset.gp.split(':').map(Number);
    const pr = R.el.getBoundingClientRect(), vr = R.view.getBoundingClientRect(), fr = t.getBoundingClientRect();
    const tr = { left: fr.left + padX * fr.width / tw, top: fr.top + padY * fr.height / th, width: W * kk * fr.width / tw };
    const gh = document.createElement('div'); gh.className = 'g-ghost';
    gh.innerHTML = `<div class="g-pg" style="width:${W}px;height:${H}px"><div class="g-in r-content" style="${geo};transform:translateX(${-j * W}px)">${H_(i)}</div></div>`;
    gh.style.cssText = `left:${vr.left - pr.left}px;top:${vr.top - pr.top}px;width:${W}px;height:${H}px`;
    const s = tr.width / W, to = `translate(${tr.left - vr.left}px,${tr.top - vr.top}px) scale(${s})`;
    gh.style.transform = out ? to : 'none';
    R.el.append(gh); gh.getBoundingClientRect();
    gh.style.transition = 'transform .38s cubic-bezier(.2,.75,.25,1), opacity .2s .3s';
    gh.style.transform = out ? 'none' : to; if (!out) gh.style.opacity = 0;
    setTimeout(() => gh.remove(), out ? 460 : 560);
  };
  requestAnimationFrame(() => requestAnimationFrame(() => { g.classList.add('on'); fly($('.g-th.here', g), false); }));
  const close = t => { io.disconnect(); rio.disconnect(); removeEventListener('keydown', esc1, true); R.showGrid = null;
    if (t && !reduce) { fly(t, true); g.classList.add('leaving'); setTimeout(() => g.remove(), 420); return; }
    g.classList.remove('on'); setTimeout(() => g.remove(), 250); };
  const esc1 = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (['ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown', ' '].includes(e.key)) e.stopPropagation(); };
  addEventListener('keydown', esc1, true);
  $('#gx', g).onclick = () => close($('.g-th.here', g));
  body.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[data-gp]')) { e.preventDefault(); e.target.click(); } };
  body.onclick = e => {
    const t = e.target.closest('[data-gp]'); if (!t) return;
    if (t.dataset.went) return; t.dataset.went = 1;
    const [ch, j, n] = t.dataset.gp.split(':').map(Number);
    if (paged) { render1(ch); setPage(j); afterMove(); } else show(ch, Math.round(j / n * R.bk.chapters[ch].len));
    close(t);
  };
  R.showGrid = close;
}
function showToc() {
  const b = book(R.bid);
  const at = {}; S.members.filter(m => m.id !== S.me).forEach(m => { const c = chapAt(b, prog(m.id, b.id).pos || 0); (at[c] ||= []).push(m); });
  const cnt = {}; S.marks.filter(m => m.bookId === R.bid && !isSpoiler(m)).forEach(m => cnt[m.ch] = (cnt[m.ch] || 0) + 1);
  const bms = S.bm.filter(x => x.bookId === R.bid).sort((x, y) => x.pos - y.pos);
  const s = sheet(`<div class="seg" style="margin:0 0 12px"><button data-tt="c" aria-pressed="true">Capítulos</button><button data-tt="m" aria-pressed="false">Marcadores${bms.length ? ` (${bms.length})` : ''}</button></div>
  <div data-pane="m" hidden>${bmBook(b, bms, (R.bk.chapters[R.ch].start + (R.anchor ?? 0)) / R.bk.total, R.bk.total)}${bms.length ? `<div class="toc">${bms.map(bmRow).join('')}</div>` : `<p class="muted">Nenhum marcador ainda. Toque no ${ic('bm').replace('<svg', '<svg style="width:16px;height:16px;vertical-align:-3px"')} no alto do leitor para marcar a página.</p>`}</div>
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
    if (t.dataset.unveil) { const m = S.marks.find(x => x.id === t.dataset.unveil); m._seen = true; t.closest('.post').outerHTML = actCard(m); return; }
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
    <div class="toggle" style="margin-top:12px;background:var(--bg)"><span>Duas páginas no tablet deitado</span><input type="checkbox" class="sw" id="spr" ${s.spread !== false ? 'checked' : ''}></div>
    <button class="btn ghost" id="sauto" style="width:100%;margin-top:12px">${ic('play')} Rolagem automática</button>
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
  $('#spr', el).onchange = e => { s.spread = e.target.checked; save(); applySettings(); };
  $('#sauto', el).onclick = () => { closeSheet(); setTimeout(autoPanel, 260); };
  bindPrefs(el);
}

/* ---------- efeitos: chuva de reações ---------- */
function burst(emo) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, W = innerWidth, H = innerHeight;
  const box = document.createElement('div'); box.className = 'burst'; box.setAttribute('aria-hidden', 'true');
  const mk = (cls, size) => { const e = document.createElement('span'); e.className = cls; e.textContent = emo; e.style.fontSize = size + 'px'; box.append(e); return e; };
  layer().append(box);
  // fundo: chuva lenta de emojis, em camadas (os de trás menores, desfocados e mais lentos)
  if (!reduce) for (let i = 0; i < 26; i++) {
    const depth = Math.random(), size = 18 + depth * 34, e = mk('rain', size);
    e.style.left = Math.random() * (W - size) + 'px'; e.style.top = -size - 10 + 'px';
    e.style.filter = `blur(${(1 - depth) * 2.2}px)`; e.style.opacity = .35 + depth * .55; e.style.zIndex = Math.round(depth * 10);
    const sway = (Math.random() - .5) * 90, fall = H + size * 2, dur = 2600 + (1 - depth) * 2200 + Math.random() * 600, rot = (Math.random() - .5) * 120;
    e.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: `translate(${sway}px,${fall * .35}px) rotate(${rot * .4}deg)`, offset: .33 }, { transform: `translate(${-sway * .6}px,${fall * .7}px) rotate(${rot * .8}deg)`, offset: .66 }, { transform: `translate(${sway * .3}px,${fall}px) rotate(${rot}deg)` }],
      { duration: dur, delay: 250 + Math.random() * 900, easing: 'cubic-bezier(.35,.1,.55,.9)', fill: 'both' });
  }
  // anel de impacto
  const ring = document.createElement('i'); ring.className = 'ring'; box.append(ring);
  ring.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: .9 }, { transform: 'translate(-50%,-50%) scale(3.2)', opacity: 0 }], { duration: 900, delay: 180, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' });
  // brilhos
  if (!reduce) for (let i = 0; i < 10; i++) {
    const sp = document.createElement('i'); sp.className = 'spark'; box.append(sp);
    const a = i / 10 * Math.PI * 2 + Math.random() * .4, d = 120 + Math.random() * 90;
    sp.animate([{ transform: 'translate(-50%,-50%) scale(0)', opacity: 1 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d}px),calc(-50% + ${Math.sin(a) * d}px)) scale(1)`, opacity: 1, offset: .6 }, { transform: `translate(calc(-50% + ${Math.cos(a) * d * 1.25}px),calc(-50% + ${Math.sin(a) * d * 1.25}px)) scale(0)`, opacity: 0 }], { duration: 800, delay: 220, easing: 'ease-out', fill: 'both' });
  }
  // o emoji principal: surge, pula, balança e vem para a frente (passa pela câmera)
  const hero = mk('hero', 120);
  hero.animate(reduce ? [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.8)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)', offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }]
    : [{ transform: 'translate(-50%,-50%) scale(.1) rotate(-25deg)', opacity: 0, filter: 'blur(0)' },
       { transform: 'translate(-50%,-50%) scale(1.35) rotate(8deg)', opacity: 1, offset: .16 },
       { transform: 'translate(-50%,-50%) scale(.95) rotate(-6deg)', offset: .26 },
       { transform: 'translate(-50%,-50%) scale(1.12) rotate(4deg)', offset: .36 },
       { transform: 'translate(-50%,-50%) scale(1.04) rotate(-3deg)', offset: .5 },
       { transform: 'translate(-50%,-50%) scale(1.08) rotate(0deg)', opacity: 1, filter: 'blur(0)', offset: .66 },
       { transform: 'translate(-50%,-50%) scale(5.5) rotate(0deg)', opacity: 0, filter: 'blur(6px)' }],
    { duration: reduce ? 1200 : 2100, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'both' });
  setTimeout(() => box.remove(), reduce ? 1400 : 5600);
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
  layer().append(box); setTimeout(() => box.remove(), 3800);
}

/* ---------- pesquisar um trecho ---------- */
function lookup(q) {
  q = q.replace(/[“”"«»]/g, '').replace(/^[\s.,;:!?¿¡—–-]+|[\s.,;:!?¿¡—–-]+$/g, '').slice(0, 200);
  hideSel();
  const e = encodeURIComponent(q), few = q.split(/\s+/).length <= 3, slug = encodeURIComponent(q.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, '-'));
  // trecho curto para a busca de frase exata: as 12 primeiras palavras funcionam melhor que a frase inteira
  const qs = q.split(/\s+/).slice(0, 12).join(' '), qe = encodeURIComponent(qs);
  const bt = book(R.open ? R.bid : S.monthBook) || {}, bk = encodeURIComponent(`${bt.title || ''} ${bt.author || ''}`.trim());
  const L = (href, name, sub, icn) => `<a class="look" href="${href}" target="_blank" rel="noopener noreferrer"><span class="li">${icn}</span><span><b>${name}</b><span class="tiny muted">${sub}</span></span></a>`;
  sheet(`<h3>Pesquisar</h3><blockquote class="quote" style="margin:8px 0 14px">${esc(q)}</blockquote>
    ${few ? `<div class="optl">Dicionário</div><div class="looks">
      ${L(`https://www.dicio.com.br/${slug}/`, 'Dicio', 'significado e sinônimos', 'Aa')}
      ${L(`https://dicionario.priberam.org/${encodeURIComponent(q.toLowerCase())}`, 'Priberam', 'dicionário da língua', 'Pb')}
      ${L(`https://pt.wiktionary.org/wiki/${encodeURIComponent(q.toLowerCase())}`, 'Wikcionário', 'origem da palavra', 'W')}</div>` : ''}
    ${!few ? `<div class="optl">Citação em sites de livros</div><div class="looks">
      ${L(`https://www.goodreads.com/quotes/search?q=${qe}`, 'Goodreads', 'citações de leitores', 'g')}
      ${L(`https://www.google.com/search?q=${encodeURIComponent(`site:skoob.com.br "${qs}"`)}`, 'Skoob', 'leitores brasileiros', 'S')}
      ${L(`https://www.pensador.com/busca.php?q=${qe}`, 'Pensador', 'frases e citações', '❝')}
      ${L(`https://pt.wikiquote.org/w/index.php?search=${qe}`, 'Wikiquote', 'citações comentadas', 'W')}
      ${L(`https://www.google.com/search?tbm=bks&q=${encodeURIComponent(`"${qs}"`)}`, 'Google Livros', 'onde o trecho aparece', '▤')}
      ${L(`https://www.google.com/search?q=${encodeURIComponent(`"${qs}"`)}`, 'Frase exata na web', 'quem já citou', '“”')}</div>` : ''}
    <div class="optl">Sobre o livro</div><div class="looks">
      ${L(`https://www.goodreads.com/search?q=${bk}`, 'Goodreads', 'notas e resenhas', 'g')}
      ${L(`https://www.google.com/search?q=${encodeURIComponent(`site:skoob.com.br ${bt.title} ${bt.author}`)}`, 'Skoob', 'resenhas em português', 'S')}
      ${L(`https://openlibrary.org/search?q=${bk}`, 'Open Library', 'edições e capas', 'OL')}
      ${L(`https://www.gutenberg.org/ebooks/search/?query=${bk}`, 'Project Gutenberg', 'domínio público', 'PG')}</div>
    <div class="optl">Saber mais</div><div class="looks">
      ${L(`https://pt.wikipedia.org/w/index.php?search=${e}`, 'Wikipédia', 'enciclopédia', 'W')}
      ${L(`https://translate.google.com/?sl=pt&tl=en&text=${e}&op=translate`, 'Tradutor', 'Google Tradutor', '文')}
      ${L(`https://www.google.com/search?q=${e}`, 'Pesquisar na web', 'Google', 'G')}
      ${L(`https://www.google.com/maps/search/${e}`, 'Google Maps', 'lugares citados', '⌖')}</div>
    <div class="optl">Imagens</div><div class="looks">
      ${L(`https://www.google.com/search?tbm=isch&q=${e}`, 'Google Imagens', 'fotos e ilustrações', '▦')}
      ${L(`https://br.pinterest.com/search/pins/?q=${e}`, 'Pinterest', 'referências visuais', 'P')}</div>
    <p class="tiny muted" style="margin-top:12px">Abre em outra aba. ${few ? '' : 'Para o dicionário, selecione até 3 palavras.'}</p>`);
}

/* ---------- abrir o livro (capa cresce e abre) ---------- */
async function openBookAnim(from) {
  const b = book(S.monthBook), cv = from?.classList?.contains('cover') ? from : from?.querySelector?.('.cover') || from?.closest?.('.cover');
  const r = cv?.getBoundingClientRect();
  if (!r || !r.width || matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate) return openReader(b.id);
  const bg = { light: '#fbf7f0', sepia: '#f1e4cc', dark: '#1b1917', forest: '#e8efe6' }[S.set.theme] || '#fbf7f0';
  const ov = document.createElement('div'); ov.className = 'bookfly'; ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML = `<div class="bf-page" style="background:${bg}"><i></i><i></i><i></i><i></i><i></i></div><div class="bf-cover"></div>`;
  const cl = cv.cloneNode(true); cl.style.cssText = `width:${r.width}px;height:${r.height}px;font-size:${getComputedStyle(cv).fontSize};margin:0`; $('.bf-cover', ov).append(cl);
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
/* ---------- compartilhar como imagem ---------- */
async function drawCover(x, b, cx, cy, cw, ch) {
  x.save(); x.shadowColor = 'rgba(40,25,10,.35)'; x.shadowBlur = cw * .12; x.shadowOffsetY = cw * .06; x.fillStyle = b.color || '#3C5A6E'; x.fillRect(cx, cy, cw, ch); x.restore();
  const cv = b.coverImg ? await loadImg(b.coverImg) : null;
  x.save(); x.beginPath(); x.rect(cx, cy, cw, ch); x.clip();
  if (cv) { const r = Math.max(cw / cv.width, ch / cv.height), w = cv.width * r, h = cv.height * r; x.drawImage(cv, cx + (cw - w) / 2, cy + (ch - h) / 2, w, h); }
  else { // capa de tecido com título, como na estante
    const g = x.createLinearGradient(cx, cy, cx + cw, cy + ch); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = g; x.fillRect(cx, cy, cw, ch);
    const m = cw * .08; x.strokeStyle = 'rgba(245,225,190,.55)'; x.lineWidth = Math.max(1.5, cw * .006); x.strokeRect(cx + m, cy + m, cw - 2 * m, ch - 2 * m);
    x.fillStyle = '#f3e3c3'; x.textAlign = 'center';
    x.font = `500 ${Math.round(cw * .055)}px Inter`; x.fillText(b.author.toUpperCase(), cx + cw / 2, cy + ch * .22, cw - 4 * m);
    x.font = `${Math.round(cw * .07)}px serif`; x.fillText('✦', cx + cw / 2, cy + ch * .33);
    let fs = Math.round(cw * .13); x.font = `700 ${fs}px "Playfair Display"`;
    const lines = wrapText(x, b.title, cw - 3 * m); while (lines.length > 4 && fs > 18) { fs -= 2; x.font = `700 ${fs}px "Playfair Display"`; lines.splice(0, lines.length, ...wrapText(x, b.title, cw - 3 * m)); }
    lines.forEach((l, i) => x.fillText(l, cx + cw / 2, cy + ch * .45 + i * fs * 1.15));
    if (b.year) { x.font = `500 ${Math.round(cw * .05)}px Inter`; x.fillText(String(b.year), cx + cw / 2, cy + ch - m * 1.8); }
    x.textAlign = 'left';
  }
  x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(cx, cy, Math.max(3, cw * .024), ch); x.restore();
}
function wrapText(x, text, maxW) {
  const out = []; for (const para of String(text).split('\n')) {
    let line = ''; for (const w of para.split(/\s+/)) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    out.push(line);
  }
  return out;
}
async function drawAvatar(x, m, cx, cy, r) {
  x.save(); x.beginPath(); x.arc(cx, cy, r, 0, 7); x.closePath(); x.fillStyle = m.color || '#3C5A6E'; x.fill(); x.clip();
  const im = m.img ? await loadImg(m.img) : null;
  if (im) { const s2 = Math.max(2 * r / im.width, 2 * r / im.height); x.drawImage(im, cx - im.width * s2 / 2, cy - im.height * s2 / 2, im.width * s2, im.height * s2); }
  else { x.fillStyle = '#fff'; x.font = `700 ${Math.round(r)}px Inter`; x.textAlign = 'center'; x.fillText((m.name[0] || '?').toUpperCase(), cx, cy + r * .36); x.textAlign = 'left'; }
  x.restore();
}
// logo do clube pintado na cor pedida (as imagens de compartilhar sempre levam a marca)
async function drawLogo(x, X, Y, w, color = '#262320') {
  const logo = await loadImg('img/logo.png'); if (!logo) return 0;
  const t = document.createElement('canvas'); t.width = w; t.height = Math.round(w * logo.height / logo.width);
  const tx = t.getContext('2d'); tx.drawImage(logo, 0, 0, t.width, t.height); tx.globalCompositeOperation = 'source-in'; tx.fillStyle = color; tx.fillRect(0, 0, t.width, t.height);
  x.drawImage(t, X, Y); return t.height;
}
const SHARE_FMT = { post: [1080, 1350], story: [1080, 1920] };
// cartão de citação. o = { quote, b, pos, who?, kind, text?, emojis?, ink?, color? }
async function quoteCard(o, fmt = 'post') {
  try { await Promise.all(['700 64px "Playfair Display"', 'italic 400 50px Literata', '400 50px Literata', '600 56px Caveat', '500 30px Inter', '700 30px Inter'].map(f => document.fonts.load(f))); } catch { }
  const [W, H] = SHARE_FMT[fmt], c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
  const acc = { attention: '#d4562a', comment: '#3C5A6E', reaction: '#b5832c', highlight: o.color || '#C85A32', draw: '#4E6E58', underline: '#6f655a', strike: '#6f655a' }[o.kind] || '#C85A32';
  x.fillStyle = '#F5EFE6'; x.fillRect(0, 0, W, H);
  // papel: leve textura de linhas
  x.fillStyle = 'rgba(38,35,32,.035)'; for (let y = 0; y < H; y += 6) x.fillRect(0, y, W, 1);
  x.fillStyle = acc; x.globalAlpha = .9; x.beginPath(); x.arc(W + 40, -40, 300, 0, 7); x.fill(); x.globalAlpha = 1;
  const top = fmt === 'story' ? 200 : 90;
  // marca do clube
  await drawLogo(x, 80, top - 62, 140); // só a marca no topo
  const fy = H - (fmt === 'story' ? 420 : 300);
  // 1) medir: escolhe o tamanho da citação e calcula a altura de cada bloco, para centralizar tudo
  const quote = `${o.quote}`.trim();
  x.font = '500 32px Inter'; const tl = o.text ? wrapText(x, o.text, W - 260).slice(0, fmt === 'story' ? 7 : 4) : [], bh = tl.length * 44 + 48;
  let inkH = 0, inkSc = 1, ib = null;
  if (o.ink?.length) { const all = o.ink.flatMap(st => st.v || st.pts), xs = all.map(q => q[0]), ys = all.map(q => q[1]); ib = [Math.min(...xs), Math.min(...ys)]; const w = Math.max(1, Math.max(...xs) - ib[0]), h = Math.max(1, Math.max(...ys) - ib[1]); inkSc = Math.min((W - 200) / w, 140 / h); inkH = h * inkSc + 30; }
  const fixed = (o.who ? 110 : 0) + (o.kind === 'attention' ? 96 : 0) + (tl.length ? bh + 30 : 0) + (o.emojis?.length ? 110 : 0) + inkH;
  const avail = fy - 80 - (top + 90), qArea = Math.max(200, avail - fixed - 60);
  let fs = 66, lines;
  for (; fs >= 28; fs -= 2) { x.font = `italic 400 ${fs}px Literata, Georgia, serif`; lines = wrapText(x, quote, W - 200); if (lines.length * fs * 1.42 + 40 <= qArea) break; }
  const maxL = Math.max(1, Math.floor((qArea - 40) / (fs * 1.42))); if (lines.length > maxL) { lines = lines.slice(0, maxL); lines[maxL - 1] = lines[maxL - 1].replace(/\s*\S*$/, '') + '…'; }
  const qH = 40 + lines.length * fs * 1.42;
  let y = top + 90 + Math.max(0, (avail - fixed - qH) / 2);
  // 2) desenhar
  if (o.who) {
    await drawAvatar(x, o.who, 120, y + 40, 40);
    x.fillStyle = '#262320'; x.font = '700 34px Inter'; x.fillText(o.who.name, 180, y + 32);
    x.fillStyle = '#6b5f52'; x.font = '500 26px Inter'; x.fillText({ attention: 'pede atenção neste trecho', comment: 'comentou este trecho', reaction: 'reagiu a este trecho', highlight: 'destacou este trecho', draw: 'desenhou neste trecho', underline: 'sublinhou este trecho', strike: 'riscou este trecho' }[o.kind] || 'separou este trecho', 180, y + 68);
    y += 110;
  }
  if (o.kind === 'attention') {
    x.fillStyle = '#d4562a'; x.beginPath(); x.roundRect ? x.roundRect(80, y, 300, 60, 30) : x.rect(80, y, 300, 60); x.fill();
    x.fillStyle = '#fff'; x.font = '800 28px Inter'; x.fillText('⚠  ATENÇÃO', 112, y + 40); y += 96;
  }
  x.fillStyle = acc; x.globalAlpha = .22; x.font = '700 220px "Playfair Display", Georgia'; x.fillText('“', 64, y + 150); x.globalAlpha = 1;
  y += 40 + fs;
  x.font = `italic 400 ${fs}px Literata, Georgia, serif`;
  lines.forEach((l, i) => {
    const ly = y + i * fs * 1.42;
    if (o.kind === 'highlight') { x.fillStyle = (o.color || '#f6d77a') + '66'; x.fillRect(96, ly - fs * .82, x.measureText(l).width + 8, fs * 1.08); }
    x.fillStyle = '#262320'; x.fillText(l, 100, ly);
    if (o.kind === 'underline' || o.kind === 'strike') { x.strokeStyle = '#6f655a'; x.lineWidth = 3; x.beginPath(); const yy = o.kind === 'strike' ? ly - fs * .3 : ly + 8; x.moveTo(100, yy); for (let k = 0; k <= 20; k++) x.lineTo(100 + x.measureText(l).width * k / 20, yy + Math.sin(k * 1.7) * 1.5); x.stroke(); }
  });
  y += (lines.length - 1) * fs * 1.42 + fs * .6 + 10;
  if (ib) {
    for (const st of o.ink) { const t = INK[st.tool] || INK.pen; x.strokeStyle = st.color; x.globalAlpha = t.op; x.lineWidth = Math.max(3, t.w * inkSc); x.lineCap = x.lineJoin = 'round'; x.beginPath(); (st.v || st.pts).forEach(([px, py], i) => { const X = 100 + (px - ib[0]) * inkSc, Y = y + 10 + (py - ib[1]) * inkSc; i ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.stroke(); }
    x.globalAlpha = 1; y += inkH;
  }
  if (tl.length) {
    y += 20;
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect ? x.roundRect(80, y, W - 160, bh, 28) : x.rect(80, y, W - 160, bh); x.fill();
    x.fillStyle = acc; x.fillRect(80, y + 20, 6, bh - 40);
    x.font = '500 32px Inter'; x.fillStyle = '#262320'; tl.forEach((l, i) => x.fillText(l, 116, y + 56 + i * 44)); y += bh + 10;
  }
  if (o.emojis?.length) { x.font = '76px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; o.emojis.slice(0, 7).forEach((e, i) => x.fillText(e, 84 + i * 104, y + 96)); }
  // rodapé: capa e livro
  x.fillStyle = 'rgba(38,35,32,.12)'; x.fillRect(80, fy - 40, W - 160, 2);
  await drawCover(x, o.b, 80, fy, 140, 210);
  x.fillStyle = '#262320'; let tf = 44; x.font = `700 ${tf}px "Playfair Display"`; while (x.measureText(o.b.title).width > W - 340 && tf > 26) x.font = `700 ${tf -= 2}px "Playfair Display"`;
  x.fillText(o.b.title, 260, fy + 70);
  x.fillStyle = '#6b5f52'; x.font = '500 28px Inter'; x.fillText(o.b.author, 260, fy + 114);
  if (o.pos != null && o.b.meta) { x.fillStyle = o.kind === 'highlight' ? '#8a6d1f' : acc; x.font = '600 26px Inter'; x.fillText(chapLabel(o.b, o.pos), 260, fy + 160); }
  return c;
}
const IG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor"/></svg>';
const WA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8.3 19z"/><path d="M9 9.5c.3 2.2 2.3 4.2 4.5 4.5l1.2-1.2 1.8.8-.4 1.6c-3.6.4-7.2-3.2-6.8-6.8l1.6-.4.8 1.8z" stroke-width="1.3"/></svg>';
const shareBtns = () => `<p class="tiny muted cg-tip">Toque e segure a imagem para salvar no celular.</p>
  <div class="sh-row"><button class="btn wide" data-sh="all">${ic('share')} Compartilhar</button></div>
  <div class="sh-row three"><button class="btn ghost" data-sh="instagram">${IG} Instagram</button><button class="btn ghost" data-sh="whatsapp">${WA} WhatsApp</button><button class="btn ghost" data-sh="copy">${ic('copy')} Copiar</button></div>`;
// liga os botões de compartilhar. No app Android vai direto para o Instagram / WhatsApp;
// no navegador abre a lista do celular (lá a pessoa escolhe Instagram → Feed ou Story)
function wireShare(s, getCanvas, text, name, getFmt) {
  s.addEventListener('click', async e => {
    const b = e.target.closest('[data-sh]'); if (!b) return;
    const canvas = getCanvas(); if (!canvas) return toast('A imagem ainda está sendo montada.');
    const to = b.dataset.sh, png = () => new Promise(r => canvas.toBlob(r, 'image/png'));
    if (to === 'copy') {
      if (!navigator.clipboard?.write || !window.ClipboardItem) return toast('Toque e segure a imagem para salvar.');
      try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': png() })]); toast('Imagem copiada. É só colar no WhatsApp ou no Instagram.'); } catch { toast('Não deu para copiar. Toque e segure a imagem para salvar.'); }
      return;
    }
    if (window.CDLAndroid?.shareTo) {
      const ok = CDLAndroid.shareTo(canvas.toDataURL('image/png'), text || '', to === 'all' ? '' : to);
      if (!ok) toast(`${to === 'instagram' ? 'Instagram' : 'WhatsApp'} não está instalado neste celular.`);
      else if (to === 'instagram') toast(getFmt() === 'story' ? 'No Instagram, escolha Story.' : 'No Instagram, escolha Feed ou Story.');
      return;
    }
    if (window.CDLAndroid?.shareImage) { CDLAndroid.shareImage(canvas.toDataURL('image/png'), text || ''); return; }
    try {
      const f = new File([await png()], name + '.png', { type: 'image/png' });
      if (navigator.canShare?.({ files: [f] })) {
        if (to === 'instagram') toast(getFmt() === 'story' ? 'Na lista, escolha Instagram e depois Story.' : 'Na lista, escolha Instagram: ele pergunta se é Feed ou Story.');
        await navigator.share(to === 'instagram' ? { files: [f] } : { files: [f], text }); return;
      }
    } catch (err) { if (err?.name === 'AbortError') return; }
    if (to === 'whatsapp') { open('https://wa.me/?text=' + encodeURIComponent(text || ''), '_blank', 'noopener'); return; }
    toast('Aqui o compartilhamento direto não está disponível. Toque e segure a imagem para salvar e poste do app.');
  });
}
// folha de compartilhar: mostra a imagem, com Compartilhar / Copiar / WhatsApp e escolha de formato
async function shareSheet(title, make, waText, name = 'clube-do-livro') {
  let fmt = 'post', canvas;
  const s = sheet(`<h3>${esc(title)}</h3>
    <div class="seg" style="margin:0 0 12px" data-sf><button data-v="post" aria-pressed="true">Post</button><button data-v="story" aria-pressed="false">Story / status</button></div>
    <div class="cg-img sh-img"><div class="muted small">Montando a imagem…</div></div>
    ${shareBtns()}`);
  const paint = async () => {
    $('.sh-img', s).innerHTML = '<div class="muted small">Montando a imagem…</div>';
    try { canvas = await make(fmt); } catch (e) { console.warn(e); $('.sh-img', s).innerHTML = '<p class="muted small">Não deu para montar a imagem.</p>'; return; }
    if (!s.isConnected) return;
    $('.sh-img', s).innerHTML = `<img src="${canvas.toDataURL('image/png')}" alt="${esc(title)}" class="${fmt}">`;
  };
  $('[data-sf]', s).onclick = e => { const b = e.target.closest('button'); if (!b || b.dataset.v === fmt) return; fmt = b.dataset.v; $$('[data-sf] button', s).forEach(x => x.setAttribute('aria-pressed', x === b)); paint(); };
  wireShare(s, () => canvas, waText, name, () => fmt);
  paint();
}
function shareMark(id) {
  const m = S.marks.find(x => x.id === id); if (!m) return;
  const b = book(m.bookId), u = mem(m.userId);
  const emojis = Object.entries(m.reactions).filter(([, v]) => v.length).sort((a, z) => z[1].length - a[1].length).map(([k]) => k);
  const kind = m.type === 'comment' && !m.text && m.link ? 'comment' : m.type;
  shareSheet(m.type === 'attention' ? 'Compartilhar atenção' : m.type === 'reaction' ? 'Compartilhar reação' : m.text ? 'Compartilhar comentário' : 'Compartilhar trecho',
    fmt => quoteCard({ quote: m.quote, b, pos: m.pos, who: u, kind, text: m.text, emojis: m.type === 'reaction' || emojis.length ? emojis : null, ink: m.ink, color: m.color }, fmt),
    `"${m.quote.slice(0, 240)}${m.quote.length > 240 ? '…' : ''}" (${b.title}, ${b.author})${m.text ? `\n${u.name}: ${m.text}` : ''}\n📚 Clube do Livro`, 'trecho');
}
function shareQuote(q, bid = R.bid, pos) {
  const b = book(bid);
  shareSheet('Compartilhar citação', fmt => quoteCard({ quote: q, b, pos, kind: 'quote' }, fmt), `"${q.slice(0, 280)}" (${b.title}, ${b.author})\n📚 Clube do Livro`, 'citacao');
}
async function shareCard(bid) {
  const st = readStats(bid), b = st.b, me = mem(S.me), done = st.p.pct >= 100;
  try { await Promise.all(['700 64px "Playfair Display"', '600 56px Caveat', '500 30px Inter', '700 30px Inter'].map(f => document.fonts.load(f))); } catch { }
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
  x.fillStyle = '#F5EFE6'; x.fillRect(0, 0, 1080, 1350);
  x.fillStyle = '#C85A32'; x.beginPath(); x.arc(980, 120, 260, 0, 7); x.fill();
  x.fillStyle = '#3C5A6E'; x.beginPath(); x.arc(-30, 1380, 130, 0, 7); x.fill();
  x.fillStyle = '#4E6E58'; x.beginPath(); x.arc(1110, 1380, 110, 0, 7); x.fill();
  await drawLogo(x, 80, 70, 150);
  x.fillStyle = '#262320'; x.font = '600 84px Caveat'; x.fillText(done ? 'Terminei!' : 'Estou lendo…', 80, 290);
  await drawCover(x, b, 330, 340, 420, 630);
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
    ${shareBtns()}</div>`);
  const cgText = done ? `Terminei "${st.b.title}", de ${st.b.author}, no nosso Clube do Livro! 📚` : `Estou lendo "${st.b.title}" no Clube do Livro: ${Math.floor(st.p.pct)}% 📖`;
  let canvas;
  try { canvas = await shareCard(bid); } catch (e) { if (s.isConnected) $('.cg-img', s).innerHTML = '<p class="muted small">Não deu para montar a imagem.</p>'; return; }
  if (!s.isConnected) return;
  const url = canvas.toDataURL('image/png');
  $('.cg-img', s).innerHTML = `<img src="${url}" alt="Card: ${esc(st.b.title)}, ${done ? 'leitura concluída' : Math.floor(st.p.pct) + '% lido'}">`;
  wireShare(s, () => canvas, cgText, 'meu-card', () => 'post');
  if (done && auto) S.notices.unshift({ icon: 'book', t: 'Você terminou o livro do mês!', d: st.b.title, at: Date.now() }), save();
}

/* ---------- simulação: o grupo "vivo" ---------- */
function simTick() {
  if (!S.me || CLOUD) return;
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
  if (CLOUD || m.userId !== S.me && Math.random() < .5) return;
  const others = S.members.filter(x => x.id !== S.me && x.now !== undefined);
  const who = others[Math.random() * others.length | 0]; if (!who) return;
  const lines = ['Boa observação!', 'Não tinha reparado nisso.', 'Vamos levar isso para o encontro.', 'Concordo totalmente.', 'Hmm, eu li de outro jeito…'];
  setTimeout(() => { m.replies.push({ id: uid(), userId: who.id, text: lines[Math.random() * lines.length | 0], at: Date.now() }); save(); toast(`${av(who, 'sm')} ${esc(who.name)} respondeu você`, true); }, 6000 + Math.random() * 6000);
}

/* ================= MODO NUVEM (Supabase) ================= */
let myEmail = '', entryMode = '', recovering = false, uiStale = false, remoteT, needRe = false, structural = false;
const EMOJI_OK = new Set([...REACTS, ...Object.values(EMOJIS).flat()]);
const okEmail = v => v.length <= 200 && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v);
const loadScript = src => new Promise((ok, no) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = () => no(new Error('não carregou ' + src)); document.head.append(el); });

// ganchos que o cloud.js usa para conversar com as telas
const HOOKS = {
  S: () => S,
  emojiOk: e => EMOJI_OK.has(e),
  resolve: m => { if (m.pos == null && LOADED[m.bookId]) LOADED[m.bookId].then(bk => resolveMarks(m.bookId, bk)).catch(() => { }); },
  changed: info => onRemote(info),
  notify: t => toast(esc(t)),
  status: st => { document.body.dataset.sync = st; },
  kicked: () => { toast('Sua conta não está mais no clube.'); logout(); },
};

function viewEntryCloud(mode = entryMode || (inviteCode ? 'convite' : 'entrar'), note = '') {
  entryMode = ['fora', 'novasenha'].includes(mode) ? mode : '';
  const tabs = `<div class="seg" role="tablist" aria-label="Entrar ou usar convite"><button type="button" role="tab" data-mode="entrar" aria-selected="${mode === 'entrar'}">Entrar</button><button type="button" role="tab" data-mode="convite" aria-selected="${mode === 'convite'}">Tenho convite</button></div>`;
  const forms = {
    entrar: `<form id="fa" novalidate>
      <label class="l" for="em">E-mail</label><input class="f" id="em" type="email" autocomplete="email" inputmode="email" maxlength="200">
      <label class="l" for="pw">Senha</label><input class="f" id="pw" type="password" autocomplete="current-password" maxlength="200">
      <div class="err" id="er" role="alert"></div>
      <button class="btn wide">Entrar ${ic('arrow')}</button>
      <button type="button" class="link" data-mode="esqueci" style="display:block;margin:14px auto 0">Esqueci a senha</button></form>`,
    convite: `<form id="fb" novalidate>
      <label class="l" for="code">Código do convite</label><input class="f" id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="60" placeholder="Ex.: K7Q2M9XWTA" value="${esc(inviteCode)}">
      <label class="l" for="nm">Seu nome</label><input class="f" id="nm" autocomplete="name" maxlength="40">
      <label class="l" for="em">E-mail</label><input class="f" id="em" type="email" autocomplete="email" inputmode="email" maxlength="200">
      <label class="l" for="pw">Crie uma senha</label><input class="f" id="pw" type="password" autocomplete="new-password" maxlength="200" placeholder="Mínimo de 8 caracteres">
      <div class="err" id="er" role="alert"></div>
      <button class="btn wide">Entrar no clube</button>
      <p class="tiny muted" style="text-align:center">Vamos mandar um link de confirmação para o seu e-mail.</p></form>`,
    esqueci: `<form id="fc" novalidate><p>Digite seu e-mail. Se ele tiver conta, chega um link para você criar uma senha nova.</p>
      <label class="l" for="em">E-mail</label><input class="f" id="em" type="email" autocomplete="email" inputmode="email" maxlength="200">
      <div class="err" id="er" role="alert"></div><button class="btn wide">Enviar link</button>
      <button type="button" class="link" data-mode="entrar" style="display:block;margin:14px auto 0">Voltar</button></form>`,
    novasenha: `<form id="fd" novalidate><p>Crie sua senha nova.</p>
      <label class="l" for="pw">Senha nova</label><input class="f" id="pw" type="password" autocomplete="new-password" maxlength="200">
      <label class="l" for="pw2">Repita a senha</label><input class="f" id="pw2" type="password" autocomplete="new-password" maxlength="200">
      <div class="err" id="er" role="alert"></div><button class="btn wide">Salvar senha</button></form>`,
    fora: `<div class="card"><p><b>Esta conta não está no clube.</b></p><p class="small muted">Se você saiu ou foi removido por engano, fale com o administrador.</p><button type="button" class="btn ghost wide" id="so">${ic('out')} Sair</button></div>`,
    aviso: `<div class="card"><p>${note}</p><button type="button" class="btn ghost wide" data-mode="entrar">Ir para Entrar</button></div>`,
  };
  requestAnimationFrame(hideSplash);
  app.innerHTML = `<div class="entry">
    <span class="logo" role="img" aria-label="Clube do Livro"></span>
    <div class="hero" role="img" aria-label="Ilustração de uma leitora numa poltrona"></div>
    <h1>Quem lê vive muitas vidas.</h1>
    <div class="hand">Clube do Livro</div>
    ${mode === 'entrar' || mode === 'convite' ? tabs : ''}
    ${forms[mode] || forms.entrar}</div>`;
  $$('[data-mode]', app).forEach(b => b.onclick = () => viewEntryCloud(b.dataset.mode));
  const val = id => ($('#' + id)?.value || '').trim();
  const err = t => { $('#er').textContent = t; };
  const run = async (f, job) => { const b = $('button.btn', f); b.disabled = true; err(''); try { await job(); } catch (e) { if (!(e?.status >= 400 && e.status < 500)) console.warn(e); err(cloud.auth.msg(e)); } finally { if (b.isConnected) b.disabled = false; } };
  $('#fa') && ($('#fa').onsubmit = e => {
    e.preventDefault(); const email = val('em').toLowerCase(), pw = $('#pw').value;
    if (!okEmail(email) || !pw) return err('Digite seu e-mail e sua senha.');
    run(e.target, async () => { const { error } = await cloud.auth.signIn(email, pw); if (error) throw error; await enterCloud(); });
  });
  $('#fb') && ($('#fb').onsubmit = e => {
    e.preventDefault();
    const code = val('code').toUpperCase().replace(/^.*CONVITE-/, '').replace(/[^A-Z0-9]/g, ''), nm = val('nm').replace(/\s+/g, ' '), email = val('em').toLowerCase(), pw = $('#pw').value;
    const bad = !/^[A-Z0-9]{6,20}$/.test(code) ? 'Digite o código do convite.' : nm.length < 2 ? 'Digite seu nome.' : !okEmail(email) ? 'Digite um e-mail válido.' : pw.length < 8 ? 'A senha precisa de pelo menos 8 caracteres.' : '';
    if (bad) return err(bad);
    run(e.target, async () => {
      if (!await cloud.auth.checkInvite(code)) return err('Convite inválido, vencido ou esgotado. Peça um novo ao administrador.');
      const { data, error } = await cloud.auth.signUp(email, pw, code, nm.slice(0, 40)); if (error) throw error;
      inviteCode = '';
      if (data.session) return enterCloud();
      viewEntryCloud('aviso', `Pronto! Mandamos um link de confirmação para <b>${esc(email)}</b>. Abra o e-mail <b>neste aparelho</b> e toque no link para entrar. Se não chegar em alguns minutos, olhe o spam.`);
    });
  });
  $('#fc') && ($('#fc').onsubmit = e => {
    e.preventDefault(); const email = val('em').toLowerCase();
    if (!okEmail(email)) return err('Digite um e-mail válido.');
    run(e.target, async () => { const { error } = await cloud.auth.reset(email); if (error && /rate|too many/i.test(error.message)) throw error; viewEntryCloud('aviso', `Se <b>${esc(email)}</b> tiver conta, o link para criar a senha nova chega em instantes. Abra o e-mail neste aparelho.`); });
  });
  $('#fd') && ($('#fd').onsubmit = e => {
    e.preventDefault(); const a = $('#pw').value, b = $('#pw2').value;
    if (a.length < 8) return err('Use pelo menos 8 caracteres.');
    if (a !== b) return err('As duas senhas não são iguais.');
    run(e.target, async () => { const { error } = await cloud.auth.newPassword(a); if (error) throw error; recovering = false; entryMode = ''; toast('Senha nova salva.'); await enterCloud(); });
  });
  $('#so') && ($('#so').onclick = () => logout());
}

// há sessão: confere se a pessoa é do clube e baixa tudo
let entering = null;
function enterCloud() { return entering ||= doEnter().finally(() => { entering = null; }); }
async function doEnter() {
  if (recovering) return viewEntryCloud('novasenha');
  const s = await cloud.auth.session();
  if (!s) { S.me = null; return render(); }
  if (S.me && S.me !== s.user.id) { S = blank(); fixState(); }
  S.me = s.user.id; myEmail = s.user.email || '';
  const spT = document.querySelector('#splash .sp-t'); if (spT) spT.textContent = 'Carregando o clube…';
  try {
    if (!await cloud.start(S.me)) { S.me = null; saveLocal(); return viewEntryCloud('fora'); }
  } catch (e) {
    console.warn(e);
    if (!S.members.some(m => m.id === S.me)) { S.me = null; return viewEntryCloud('aviso', 'Não consegui falar com o servidor agora. Confira a internet e tente de novo.'); }
    toast('Sem conexão: mostrando o que estava salvo neste aparelho.');
  }
  fixState(); saveLocal(); entryMode = '';
  if (book(S.monthBook)) { try { await loadBook(S.monthBook); } catch (e) { console.warn(e); } }
  if (location.hash === '' || location.hash === '#') history.replaceState(null, '', '#inicio');
  render();
  if (s.user.user_metadata?.temp_pw) setTimeout(() => askNewPw(true), 500);
}
async function logout() {
  if (R.open) closeReader(true);
  try { await cloud?.auth.signOut(); } catch (e) { console.warn(e); }
  try { localStorage.removeItem(KEY); } catch { }
  S = blank(); fixState(); myEmail = ''; entryMode = 'entrar';
  history.replaceState(null, '', location.pathname); render();
}
async function bootCloud() {
  try { await loadScript('vendor/supabase.js'); cloud = window.CDLCloud(CFG, HOOKS); }
  catch (e) { console.error(e); hideSplash(); app.innerHTML = '<div class="entry"><span class="logo" role="img" aria-label="Clube do Livro"></span><p class="lead">Não consegui abrir o app. Confira a internet e recarregue a página.</p></div>'; return; }
  cloud.auth.on((ev, session) => {
    // nada de chamar o Supabase aqui dentro: só agenda
    if (ev === 'PASSWORD_RECOVERY') { recovering = true; setTimeout(() => viewEntryCloud('novasenha')); }
    else if (ev === 'SIGNED_IN' && session && session.user.id !== S.me && !recovering) setTimeout(enterCloud);
    else if (ev === 'SIGNED_OUT' && S.me) setTimeout(() => { S = blank(); fixState(); render(); });
  });
  const q = new URLSearchParams(location.search), hq = new URLSearchParams(location.hash.replace(/^#/, ''));
  const linkErr = q.get('error_description') || hq.get('error_description');
  let s = null;
  try { s = await cloud.auth.session(); } catch (e) { console.warn(e); }
  if (location.search || linkErr) history.replaceState(null, '', location.pathname + (linkErr ? '' : location.hash));
  if (linkErr && !s) return viewEntryCloud('aviso', 'Esse link expirou ou já foi usado. Entre com e-mail e senha, ou peça um link novo em "Esqueci a senha".');
  if (recovering) return viewEntryCloud('novasenha');
  if (s) return enterCloud();
  S.me = null; render();
}

// mudanças do grupo chegando em tempo real
function onRemote(info) {
  saveLocal();
  if (info.myProg && R.open && R.bk && info.myProg === R.bid) {
    const p = S.progress[S.me][R.bid], here = R.bk.chapters[R.ch].start + (R.anchor ?? 0);
    if (p && (p.pos || 0) > here + 30) { R.jump = { pos: p.pos, turns: 0 }; offerJump(); }
  }
  const live = S.set.live && S.me;
  const who = id => mem(id), name = id => esc(who(id).name);
  if (live) {
    if (info.mark && info.mark.userId !== S.me && !isSpoiler(info.mark)) toast(`${av(who(info.mark.userId), 'sm')} ${name(info.mark.userId)} ${info.mark.link && info.mark.type === 'comment' ? 'compartilhou um vídeo' : VERB[info.mark.type] || 'marcou um trecho'}`, true);
    else if (info.reply && info.reply.reply.userId !== S.me && (info.reply.mark.userId === S.me || info.reply.mark.replies.some(r => r.userId === S.me))) toast(`${av(who(info.reply.reply.userId), 'sm')} ${name(info.reply.reply.userId)} respondeu: “${esc(info.reply.reply.text.slice(0, 50))}”`, true);
    else if (info.react && info.react.mark.userId === S.me && info.react.user !== S.me) toast(`${av(who(info.react.user), 'sm')} ${name(info.react.user)} reagiu ${esc(info.react.emoji)} à sua marcação`, true);
    else if (info.notice) toast(`${ic('bell')} ${esc(info.notice.t)}`, true);
    else if (info.joined) toast(`${av(info.joined, 'sm')} ${esc(info.joined.name)} entrou no clube!`, true);
  }
  if (R.open && ['marks', 'reactions', 'replies'].includes(info.t)) needRe = true;
  if (['profiles', 'books', 'club'].includes(info.t)) structural = true;
  clearTimeout(remoteT); remoteT = setTimeout(refreshUI, 300);
}
function refreshUI() {
  if (!S.me) return;
  if (!book(S.monthBook) || (route === 'admin' && !S.admin)) { uiStale = false; return render(); }
  if (R.open) {
    if (needRe && getSelection().isCollapsed && !R.drawing && !sheetEl && !$('#rauto.on, .r-autobar')) { needRe = false; R.rerender(); }
    drawGroupStrip(); updatePresence(); return;
  }
  if (route === 'admin' && !structural) return; // não recarrega convites a cada página virada pelos outros
  structural = false;
  const typing = document.activeElement?.matches('input,textarea,select');
  if (sheetEl || typing || (route === 'atividade' && actTab === 'linha')) { uiStale = true; return; }
  uiStale = false;
  const y = scrollY; render(); scrollTo(0, y);
}

// administração no modo nuvem: convites e membros
// trava o botão enquanto a tarefa roda
async function busy(btn, job) { if (btn.disabled) return; btn.disabled = true; try { await job(); } catch (e) { console.warn(e); toast('Não deu certo agora. Tente de novo.'); } finally { if (btn.isConnected) btn.disabled = false; } }
function adminCloud() {
  const base = location.origin + location.pathname;
  const newPw = () => { const w = ['capitu', 'bentinho', 'iracema', 'alienista', 'cortico', 'machado', 'leitura', 'estante'], a = crypto.getRandomValues(new Uint32Array(5)); return w[a[0] % w.length] + [1, 2, 3, 4].map(i => a[i] % 10).join(''); };
  $('#cmg').onclick = () => { $('#cmp').value = newPw(); };
  $('#cmf').onsubmit = e => {
    e.preventDefault();
    const name = $('#cmn').value.trim(), email = $('#cme').value.trim().toLowerCase(), pw = $('#cmp').value;
    if (pw.length < 8) return toast('A senha precisa ter pelo menos 8 caracteres. Toque em Gerar para criar uma.');
    busy($('#cms'), async () => {
      try { await cloud.admin.createMember(email, name, pw); }
      catch (x) { const m = { email: 'Confira o e-mail: parece incompleto.', nome: 'Escreva o nome da pessoa.', senha: 'A senha precisa ter de 8 a 72 caracteres.', ja_existe: 'Esse e-mail já tem conta. A pessoa pode entrar ou usar "Esqueci a senha".', nao_admin: 'Só administradores cadastram membros.', sem_login: 'Sua sessão expirou. Saia e entre de novo.' }[x.message]; toast(m || 'Não deu certo agora. Confira a internet e tente de novo.'); return; }
      $('#cmf').reset();
      const msg = `Olá, ${name}! Sua conta no Clube do Livro está pronta 📚\n\nEntre por aqui: ${base}\nE-mail: ${email}\nSenha: ${pw}\n\nDepois de entrar, você pode trocar a senha no seu perfil (toque na sua foto).`;
      const s = sheet(`<h3>Conta criada</h3><p class="small muted">${esc(name)} já pode entrar. Mande os dados de acesso:</p><pre class="accbox">${esc(msg)}</pre>
        <div class="sh-row three" style="grid-template-columns:1fr 1fr"><button class="btn" id="acp">${ic('copy')} Copiar</button><button class="btn ghost" id="awa">${WA} WhatsApp</button></div>
        <p class="tiny muted" style="margin-top:10px">A senha não fica guardada no app. Se perder, a pessoa usa "Esqueci a senha" ou você cria outra conta.</p>`);
      $('#acp', s).onclick = async () => { try { await navigator.clipboard.writeText(msg); toast('Copiado. É só colar na conversa.'); } catch { toast('Não deu para copiar. Selecione o texto e copie.'); } };
      $('#awa', s).onclick = () => open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    });
  };
  const fill = async () => {
    const el = $('#invs'); if (!el) return;
    try {
      const list = (await cloud.admin.invites()).filter(i => /^[A-Z0-9]{6,20}$/.test(i.code));
      const ok = i => i.active && i.uses < i.max_uses && (!i.expires_at || Date.parse(i.expires_at) > Date.now());
      const live = list.filter(ok);
      el.innerHTML = (live.length ? live.map(i => `<div class="inv"><div class="code">${esc(i.code)}</div><div class="tiny muted">${+i.uses} de ${+i.max_uses} usos · vale até ${i.expires_at ? new Date(i.expires_at).toLocaleDateString('pt-BR') : 'sem prazo'}</div>
          <div class="row" style="margin-top:8px"><button class="btn sm slate" data-cp="${esc(i.code)}">${ic('copy')} Copiar convite</button><button class="btn sm ghost" data-off="${esc(i.code)}">Desativar</button></div></div>`).join('') : '<p class="small muted">Nenhum convite valendo agora.</p>')
        + `<p class="small muted">Mande o código ou o link. Cada convite vale 30 dias e até 30 pessoas; desative quando todo mundo tiver entrado.</p><button class="btn sm" id="ninv">${ic('plus')} Criar convite</button>`;
    } catch (e) { console.warn(e); el.innerHTML = '<p class="small muted">Não consegui carregar os convites. Confira a internet.</p>'; }
  };
  fill();
  $('#invs').onclick = async e => {
    const cp = e.target.closest('[data-cp]'), off = e.target.closest('[data-off]'), nw = e.target.closest('#ninv');
    try {
      if (cp) { const c = cp.dataset.cp; try { await navigator.clipboard.writeText(`Você foi convidado para o ${S.club.name}! Código: ${c}\n${base}#convite-${c}`); toast('Convite copiado.'); } catch { toast('Não deu para copiar. Código: ' + esc(c)); } }
      else if (off) { if (!off.dataset.ok) { off.dataset.ok = 1; off.textContent = 'Toque de novo'; return; } await cloud.admin.setInvite(off.dataset.off, false); toast('Convite desativado.'); fill(); }
      else if (nw) { nw.disabled = true; const c = await cloud.admin.createInvite(); toast(`Novo convite: ${esc(c)}`); fill(); }
    } catch (x) { console.warn(x); toast('Não deu certo agora. Tente de novo.'); if (nw) nw.disabled = false; }
  };
  $('main').onclick = async e => {
    const rl = e.target.closest('[data-role]'), rm = e.target.closest('[data-rm]');
    if (!rl && !rm) return;
    const m = mem((rl || rm).dataset.role || (rl || rm).dataset.rm);
    try {
      if (rl) { const to = m.role === 'admin' ? 'member' : 'admin'; await cloud.admin.setRole(m.id, to); m.role = to; saveLocal(); toast(to === 'admin' ? `${esc(m.name)} agora é administrador.` : `${esc(m.name)} não é mais administrador.`); viewAdmin(); }
      else {
        if (!rm.dataset.ok) { rm.dataset.ok = 1; rm.style.color = '#c0392b'; rm.setAttribute('aria-label', 'Toque de novo para confirmar'); toast(`Toque de novo para remover ${esc(m.name)}. As marcações dessa pessoa também saem.`); return; }
        await cloud.admin.removeMember(m.id);
        S.members = S.members.filter(x => x.id !== m.id); S.marks = S.marks.filter(x => x.userId !== m.id); saveLocal(); viewAdmin(); toast(`${esc(m.name)} foi removido do clube.`);
      }
    } catch (x) { console.warn(x); toast(/ultimo_admin/.test(x.message) ? 'O clube precisa de pelo menos um administrador.' : 'Não deu certo agora. Tente de novo.'); }
  };
}

/* ---------- roteador ---------- */
/* ---------- Aparência: claro/escuro e temas da época ---------- */
// datas móveis: Páscoa (algoritmo de Meeus) e Carnaval (47 dias antes)
function easter(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mo = Math.floor((h + l - 7 * m + 114) / 31), da = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, mo - 1, da);
}
const addD = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const nyYear = (d = new Date()) => d.getFullYear() + (d.getMonth() === 11 ? 1 : 0);
const md = (y, s) => { const [m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
// cada tema: cor de destaque, enfeite ao lado da logo, saudação, efeito animado e quando entra sozinho
const SEASONS = {
  natal:     { name: 'Natal', emoji: '🎄', hello: 'Boas festas, clube! Que tenha livro embaixo da árvore.', acc: '#B3262E', acc2: '#E25B5B', fx: 'snow', sleigh: true, when: y => [md(y, '12-01'), md(y, '12-31')] },
  anonovo:   { name: 'Ano Novo', emoji: '🥂', get hello() { return `Feliz ${nyYear()}, clube! Que venham muitas leituras.`; }, acc: '#A97C17', acc2: '#E6BC4E', fx: 'fireworks', gold: true, bottle: true, light: true, when: y => [md(y, '01-01'), md(y, '01-04')] },
  carnaval:  { name: 'Carnaval', emoji: '🎭', hello: 'Bom carnaval! Um capítulo entre um bloco e outro.', acc: '#7A3EA1', acc2: '#B783DA', fx: 'confetti', when: y => { const e = easter(y); return [addD(e, -51), addD(e, -46)]; } },
  pascoa:    { name: 'Páscoa', emoji: '🐣', hello: 'Feliz Páscoa! Chocolate e um bom livro.', acc: '#8A62B8', acc2: '#C2A3E6', fx: 'rise', emojis: ['🥚', '🐣', '🌷', '🐰'], when: y => { const e = easter(y); return [addD(e, -6), addD(e, 1)]; } },
  livro:     { name: 'Dia Mundial do Livro', emoji: '📚', hello: '23 de abril, Dia Mundial do Livro. Hoje a leitura é festa!', acc: '#3F6B4C', acc2: '#7FB08C', fx: 'fall', emojis: ['📖', '📚', '🔖'], when: y => [md(y, '04-20'), md(y, '04-23')] },
  namorados: { name: 'Dia dos Namorados', emoji: '💌', hello: 'Feliz Dia dos Namorados! Qual casal literário é o seu favorito?', acc: '#C2185B', acc2: '#F06292', fx: 'rise', emojis: ['❤️', '💕', '💌'], when: y => [md(y, '06-10'), md(y, '06-12')] },
  saojoao:   { name: 'São João', emoji: '🌽', hello: 'Arraiá do clube! Bom São João pra todo mundo.', acc: '#D1452B', acc2: '#F28A4B', fx: 'embers', flags: true, when: y => [md(y, '06-01'), md(y, '06-30')] },
  ferias:    { name: 'Férias de julho', emoji: '☀️', hello: 'Férias! Tempo bom para colocar a leitura em dia.', acc: '#0B7A8A', acc2: '#4FC3D1', fx: 'rise', emojis: ['🫧'], when: y => [md(y, '07-01'), md(y, '07-31')] },
  primavera: { name: 'Primavera', emoji: '🌸', hello: 'Chegou a primavera. Flores e páginas novas.', acc: '#B5517A', acc2: '#E59BBB', fx: 'fall', emojis: ['🌸', '🌼', '🍃'], when: y => [md(y, '09-22'), md(y, '10-05')] },
  criancas:  { name: 'Dia das Crianças', emoji: '🎈', hello: 'Feliz Dia das Crianças! Qual livro marcou a sua infância?', acc: '#1F6FC5', acc2: '#6FAEF0', fx: 'rise', emojis: ['🎈', '🪁', '🧸'], when: y => [md(y, '10-10'), md(y, '10-12')] },
  halloween: { name: 'Halloween', emoji: '🎃', hello: 'Feliz Halloween! Hora de uma leitura de arrepiar.', acc: '#E0661B', acc2: '#FF9A3D', fx: 'bats', dark: true, when: y => [md(y, '10-25'), md(y, '11-02')] },
  aniversario: { name: 'Aniversário do clube', emoji: '🎂', hello: 'Hoje o clube faz aniversário! Obrigado por cada página.', acc: '#C85A32', acc2: '#E58A5E', fx: 'confetti', when: y => { const s = new Date(S.club.started); if (Date.now() - s < 300 * 864e5) return null; const d = new Date(y, s.getMonth(), s.getDate()); return [addD(d, -1), addD(d, 1)]; } },
};
const FX_NAMES = { snow: 'Neve caindo', confetti: 'Confete', fireworks: 'Fogos', rise: 'Subindo (usa o emoji)', fall: 'Caindo (usa o emoji)', bats: 'Voando (usa o emoji)', embers: 'Faíscas de fogueira', none: 'Sem animação' };
const HEX = /^#[0-9a-f]{6}$/i;
function customSeason() {
  const c = S.club.season?.custom; if (!c?.name) return null;
  const emo = [...(c.emoji || '✨')].slice(0, 4).join('');
  return { name: c.name, emoji: emo, hello: c.hello || `${c.name}!`, acc: HEX.test(c.color || '') ? c.color : '#C85A32', fx: FX_NAMES[c.fx] ? c.fx : 'fall', emojis: [emo], custom: true,
    when: () => c.from && c.to ? [new Date(c.from + 'T00:00'), new Date(c.to + 'T23:59')] : null };
}
const seasonById = id => id === 'custom' ? customSeason() : SEASONS[id];
// qual tema vale hoje: o que o admin fixou, ou o do calendário (o mais curto ganha quando dois se cruzam)
function seasonNow(d = new Date()) {
  const cfg = S.club.season || { mode: 'auto' };
  if (cfg.mode === 'off') return null;
  if (cfg.mode && cfg.mode !== 'auto') { const s = seasonById(cfg.mode); return s ? { id: cfg.mode, ...s } : null; }
  const y = d.getFullYear(), day = new Date(d.getFullYear(), d.getMonth(), d.getDate()), hits = [];
  const all = { ...SEASONS, ...(customSeason() ? { custom: customSeason() } : {}) };
  for (const [id, s] of Object.entries(all)) {
    if ((cfg.skip || []).includes(id)) continue;
    for (const f of [s.when, s.also]) { const r = f?.(y); if (r && day >= addD(r[0], 0) && day <= r[1]) hits.push({ id, ...s, len: r[1] - r[0] }); }
  }
  return hits.sort((a, b) => a.len - b.len)[0] || null;
}
// aplica claro/escuro (da pessoa) e o tema da época (do clube, se a pessoa quiser)
let lookKey = '';
function applyLook() {
  const root = document.documentElement, ui = S.set.ui || 'auto';
  if (ui === 'auto') delete root.dataset.theme; else root.dataset.theme = ui;
  let s = S.set.season === false ? null : seasonNow();
  const lk = s?.light && s.id + new Date().getFullYear();
  if (lk && S.set.lookSeason !== lk) { S.set.lookSeason = lk; S.set.ui = 'light'; save(); return applyLook(); }
  const key = ui + '|' + (s ? s.id + s.acc + s.emoji : '');
  queueMicrotask(() => giftCorner());
  // faixas do Android (hora em cima, botões embaixo) com a cor do tema do app
  if (!R.open) queueMicrotask(() => { const c = hexColor(getComputedStyle(document.body).backgroundColor); const m = document.querySelector('meta[name="theme-color"]'); if (m && c) m.content = c; document.documentElement.style.background = c; document.documentElement.style.colorScheme = document.documentElement.dataset.ui === 'dark' || S.set.ui === 'dark' ? 'dark' : 'light'; });
  if (key === lookKey) return s; lookKey = key;
  if (s) {
    root.dataset.season = s.custom ? 'custom' : s.id;
    root.style.setProperty('--acc', `light-dark(${s.acc},${s.acc2 || `color-mix(in srgb,${s.acc} 70%,#fff)`})`);
    root.style.setProperty('--bg', s.dark ? `light-dark(color-mix(in srgb,${s.acc} 9%,#F5EFE6),#18131c)` : `light-dark(color-mix(in srgb,${s.acc} 6%,#F5EFE6),color-mix(in srgb,${s.acc} 7%,#1d1a17))`);
    root.style.setProperty('--card', s.dark ? 'light-dark(#fffaf3,#241d29)' : `light-dark(color-mix(in srgb,${s.acc} 2%,#fffaf3),color-mix(in srgb,${s.acc} 5%,#29241f))`);
  } else { delete root.dataset.season; ['--acc', '--bg', '--card'].forEach(v => root.style.removeProperty(v)); }
  return s;
}
const seasonOrn = () => { const s = S.set.season === false ? null : seasonNow(); return s ? `<span class="orn" aria-hidden="true">${esc(s.emoji)}</span>` : ''; };
// saudação no Início (some quando a pessoa fecha, até o próximo tema)
let helloSeen = '';
function seasonHello() {
  const s = S.set.season === false ? null : seasonNow(); if (!s) return '';
  const tag = s.id + new Date().getFullYear(); if (S.set.helloOff === tag) return '';
  const first = helloSeen !== tag; helloSeen = tag; // a entrada animada só na primeira vez (a tela se redesenha com as novidades do clube)
  return `<div class="card season-hi${first ? ' enter' : ''}" data-tag="${tag}"><span class="se">${esc(s.emoji)}</span><div><b>${esc(s.name)}</b><span class="small muted">${esc(s.hello)}</span></div><button class="ib" id="hix" aria-label="Fechar">${ic('x')}</button></div>`;
}
function bindHello() { const x = $('#hix'); if (x) x.onclick = () => { S.set.helloOff = x.closest('.season-hi').dataset.tag; save(); x.closest('.season-hi').remove(); }; }

// animações da época: um canvas leve por cima do app, alguns segundos ao abrir cada tela
const FX = { raf: 0, until: 0, parts: [], cv: null, s: null, t0: 0 };
// o trenó do Papai Noel (imagem do clube); só carrega quando o tema de Natal está ativo
const SANTA = { img: null, ok: false, load() { if (this.img) return; this.img = new Image(); this.img.onload = () => this.ok = true; this.img.src = 'img/papai-noel-v2.webp'; } };
// a garrafa do Ano Novo (imagem do clube), no canto de baixo à esquerda
const BOTTLE = { img: null, ok: false, load() { if (this.img) return; this.img = new Image(); this.img.onload = () => this.ok = true; this.img.src = 'img/champanhe-2027.webp'; } };
function seasonFx(force) {
  const s = force || (S.set.season === false ? null : seasonNow());
  if (!s || s.fx === 'none' || S.set.fx === false || R.open || document.hidden || (!force && matchMedia('(prefers-reduced-motion: reduce)').matches)) return stopFx();
  let cv = FX.cv; if (!cv) { cv = FX.cv = document.createElement('canvas'); cv.id = 'fx'; cv.setAttribute('aria-hidden', 'true'); document.body.append(cv); }
  const dpr = Math.min(1.5, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
  cv.width = W * dpr; cv.height = H * dpr; cv.style.opacity = 1; cv.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
  if (FX.s?.id !== s.id || force) FX.parts = [];
  if (s.sleigh) SANTA.load();
  if (s.bottle) BOTTLE.load();
  if (FX.s?.id !== s.id || force) killBottle();
  FX.s = s; FX.until = force ? performance.now() + (s.bottle ? 30000 : 9000) : Infinity; FX.t0 ||= performance.now(); if (force) FX.t0 = performance.now(); FX.sleigh ??= performance.now() + 3500;
  if (!FX.raf) FX.raf = requestAnimationFrame(fxTick);
}
function stopFx() { cancelAnimationFrame(FX.raf); FX.raf = 0; FX.parts = []; FX.cv?.remove(); FX.cv = null; killBottle(); }
const rnd = (a, b) => a + Math.random() * (b - a);
// brilho pronto: desenhar sombra/blur a cada quadro pesa muito no celular, então cada figura com brilho é feita uma vez e reaproveitada
const SPR = {};
function glowSprite(key, w, h, pad, draw) {
  const k = key + '|' + Math.round(w) + 'x' + Math.round(h); if (SPR[k]) return SPR[k];
  const c = document.createElement('canvas'), d = Math.min(2, devicePixelRatio || 1); c.width = Math.ceil((w + pad * 2) * d); c.height = Math.ceil((h + pad * 2) * d);
  const g = c.getContext('2d'); g.scale(d, d); draw(g, pad); c.pad = pad; c.w = w + pad * 2; c.h = h + pad * 2;
  for (const old of Object.keys(SPR)) if (old.startsWith(key + '|')) delete SPR[old]; // guarda só o tamanho atual
  return SPR[k] = c;
}
const starSprite = c => glowSprite('star' + c, 20, 20, 8, (g, pad) => {
  g.translate(pad + 10, pad + 10); g.fillStyle = c; g.shadowColor = c; g.shadowBlur = 8;
  g.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? 3.2 : 16 * .5, a = k * Math.PI / 4; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } g.closePath(); g.fill();
});
function fxSpawn(s, W, H, first) {
  const em = s.emojis || [s.emoji], dark = matchMedia('(prefers-color-scheme: dark)').matches && document.documentElement.dataset.theme !== 'light' || document.documentElement.dataset.theme === 'dark';
  const pick = a => a[Math.floor(Math.random() * a.length)];
  switch (s.fx) {
    case 'snow': return { x: rnd(0, W), y: first ? rnd(-H, H) : -10, r: rnd(1.5, 4), vy: rnd(.4, 1.1), sw: rnd(0, 6), c: dark ? 'rgba(255,255,255,.85)' : 'rgba(150,175,205,.75)' };
    case 'confetti': return { x: rnd(0, W), y: first ? rnd(-H, 0) : -10, w: rnd(5, 9), h: rnd(8, 14), vy: rnd(1.2, 2.4), vx: rnd(-.6, .6), rot: rnd(0, 6), vr: rnd(-.12, .12), c: pick([s.acc, '#E6BC4E', '#3C5A6E', '#4E9A6E', '#E25B8C', '#7A3EA1']) };
    case 'fall': return { e: pick(em), x: rnd(0, W), y: first ? rnd(-H, 0) : -30, sz: rnd(16, 26), vy: rnd(.5, 1.2), sw: rnd(0, 6), rot: rnd(-.5, .5), vr: rnd(-.02, .02) };
    case 'rise': return { e: pick(em), x: rnd(0, W), y: first ? rnd(H * .4, H + 200) : H + 30, sz: rnd(18, 30), vy: -rnd(.6, 1.3), sw: rnd(0, 6) };
    case 'embers': return { x: rnd(W * .1, W * .9), y: H + 10, r: rnd(1.2, 3), vy: -rnd(.8, 2), sw: rnd(0, 6), life: rnd(.4, 1), c: pick(['#FFB347', '#FF7A2F', '#FFD36E']) };
    case 'bats': { const l = Math.random() < .5; return { e: s.custom ? pick(em) : '🦇', x: l ? -40 : W + 40, y: rnd(H * .08, H * .6), vx: (l ? 1 : -1) * rnd(1.4, 2.6), sz: rnd(18, 30), ph: rnd(0, 6), flip: !l }; }
    case 'fireworks': return s.gold ? goldBit(rnd(0, W), first ? rnd(-H, 0) : -10, rnd(-.6, .6), rnd(1, 2.2)) : null;
  }
}
const GOLD = ['#D4AF37', '#E6BC4E', '#F3D98B', '#B8892B', '#FFF1C1', '#C9A646', '#A97C17'];
// confete dourado: tirinhas que giram e brilhos redondos
const goldBit = (x, y, vx, vy, g = 0) => ({ cf: 1, x, y, vx, vy, g, b: g ? 1 : 0, w: rnd(4, 8), h: rnd(7, 13), rot: rnd(0, 6), vr: rnd(-.14, .14), dot: Math.random() < .25, c: GOLD[Math.floor(Math.random() * GOLD.length)] });
function fxTick(now) {
  const cv = FX.cv, s = FX.s; if (!cv || !s || R.open) return stopFx();
  const x = cv.getContext('2d'), W = innerWidth, H = innerHeight, t = (now - FX.t0) / 1000, ending = now > FX.until;
  x.clearRect(0, 0, W, H);
  const max = s.gold ? 75 : { snow: 60, confetti: 50, fall: 14, rise: 12, embers: 40, bats: 4 }[s.fx] || 0;
  if (!ending && (s.fx !== 'fireworks' || s.gold)) { if (!FX.parts.length) for (let i = 0; i < max * .6; i++) { const p = fxSpawn(s, W, H, true); p && FX.parts.push(p); } else if (FX.parts.filter(p => p.cf && !p.b || !p.cf && !p.fw && !p.dr && !p.mg && !p.gf).length < max && Math.random() < (s.fx === 'bats' ? .015 : s.gold ? .6 : .3)) { const p = fxSpawn(s, W, H); p && FX.parts.push(p); } }
  if (s.fx === 'fireworks' && !ending && Math.random() < .035) {
    const cx = rnd(W * .15, W * .85), cy = rnd(H * .12, H * .45), c = (s.gold ? [s.acc, '#E6BC4E', '#C9A646', '#D94F6E', '#3F7FD1'] : [s.acc, '#E6BC4E', '#E25B8C', '#6FAEF0', '#fff'])[Math.floor(Math.random() * 5)], n = 34;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, v = rnd(1.5, 3.2); FX.parts.push({ fw: 1, x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, c }); }
  }
  x.textAlign = 'center'; x.textBaseline = 'middle';
  // um Papai Noel por vez: se alguém segurou o atual com toques, o próximo espera ele ir embora
  if (s.sleigh && !ending && now > FX.sleigh && SANTA.ok && !FX.parts.some(q => q.sl)) {
    FX.sleigh = now + rnd(22000, 38000);
    const sw = Math.min(W < 500 ? W * .62 : 340, 360), sh = sw * SANTA.img.height / SANTA.img.width;
    // cada passagem faz um caminho diferente, sempre atravessando pelo meio da tela:
    // subindo de baixo (esq→dir), descendo do meio para baixo (dir→esq), subindo ao contrário, arco pelo centro
    const R = [
      [-sw * .6, H * .88, W + sw * .6, H * .06, -H * .08],
      [W + sw * .6, H * .4, -sw * .6, H * .92, H * .05],
      [W + sw * .6, H * .9, -sw * .6, H * .1, -H * .06],
      [-sw, H * .38, W + sw, H * .4, H * .2],
    ][(FX.sIdx = ((FX.sIdx ?? -1) + 1) % 4)];
    const dist = Math.hypot(R[2] - R[0], R[3] - R[1]) * 1.1;
    FX.parts.push({ sl: 1, R, u: 0, du: (W < 500 ? 2.1 : 3) / dist, w: sw, h: sh, ph: rnd(0, 6) });
  }
  const add = []; // o que nasce durante o quadro entra depois (o filtro trabalha numa cópia)
  const slAt = (R, u) => [R[0] + (R[2] - R[0]) * u, R[1] + (R[3] - R[1]) * u + R[4] * Math.sin(Math.PI * u)];
  FX.parts = FX.parts.filter(p => {
    if (p.sl) {
      // segue o caminho balançando, inclinado para onde vai; a magia sai de trás dele
      // tocou nele: para no ar e fala; quando volta a andar, se despede
      const stopped = now < (p.stop || 0);
      if (!stopped && p.stop) { p.stop = 0; if (!p.quiet && !hasGift()) santaSay(p, 'Ho, ho, ho! Feliz Natal!', 3000, now); }
      if (!stopped) p.u += p.du; if (p.u >= 1) { santaUiKill(p); FX.sleigh = Math.max(FX.sleigh, now + rnd(10000, 16000)); return false; }
      if (!p.said && p.u > .22 && !p.taps) { p.said = 1; if (!hasGift()) santaSay(p, 'Ho, ho, ho! Feliz Natal!', 2800, now); } // depois do presente ele passa calado
      const [cx, cy0] = slAt(p.R, p.u), [nx, ny] = slAt(p.R, Math.min(1, p.u + .01)), cy = cy0 + Math.sin(t * (stopped ? 3.4 : 2.2) + p.ph) * (stopped ? 9 : 6);
      const flip = nx < cx, dx = Math.abs(nx - cx) || .001, dy = ny - cy0;
      const ang = Math.max(-.6, Math.min(.6, Math.atan2(dy, dx))) + Math.sin(t * 2.2 + p.ph + 1) * .03;
      // ponto de trás do trenó (local) levado para a tela
      const lx = -p.w * .44, ly = p.h * .12, rx = lx * Math.cos(ang) - ly * Math.sin(ang), ry = lx * Math.sin(ang) + ly * Math.cos(ang);
      const bx = cx + (flip ? -rx : rx), by = cy + ry, back = flip ? 1 : -1;
      for (let k = 0, n = stopped ? (Math.random() < .5 ? 1 : 0) : 1 + (Math.random() < .6); k < n; k++) add.push({ mg: 1, x: bx + rnd(-6, 6), y: by + rnd(-p.h * .22, p.h * .2), vx: back * rnd(.3, 1.4), vy: rnd(-.25, .45) - dy * .15, life: 1, r: rnd(1.8, 4.6), rot: rnd(0, 3), c: ['#FFE08A', '#FFF6D0', '#FFD45E', '#CFE8FF', '#FFFFFF'][Math.floor(Math.random() * 5)] });
      x.save(); x.globalAlpha = 1; x.translate(cx, cy); if (flip) x.scale(-1, 1); x.rotate(ang);
      const ss = glowSprite('santa', p.w, p.h, 20, (g, pad) => { g.shadowColor = 'rgba(255,220,140,.45)'; g.shadowBlur = 18; g.drawImage(SANTA.img, pad, pad, p.w, p.h); });
      x.drawImage(ss, -ss.w / 2, -ss.h / 2, ss.w, ss.h); x.restore();
      santaUi(p, cx, cy, ang, now);
      return true;
    }
    if (p.gf) {
      // presente que o Papai Noel deixou cair
      // o arremesso leva uns 2 s; cair no cantinho, pouco mais de 1 s
      p.k = Math.min(1, p.k + (p.away ? .0075 : .011)); const k = p.k, e = k * k * (3 - 2 * k), gx = p.x0 + (p.tx - p.x0) * e, gy = p.y0 + (p.ty - p.y0) * e - Math.sin(Math.PI * k) * 90;
      x.globalAlpha = 1; x.save(); x.translate(gx, gy); x.rotate((1 - k) * 5); x.font = `${30 + 6 * k}px system-ui`; x.fillText('🎁', 0, 0); x.restore();
      if (k >= 1) { if (!p.away) { S.set.gift = new Date().getFullYear(); save(); giftCorner(true); } return false; }
      return true;
    }
    if (p.mg) {
      // estrelinha de 4 pontas que pisca e se apaga
      p.x += p.vx; p.y += p.vy; p.vy += .012; p.vx *= .99; p.life -= .011; p.rot += .05;
      if (p.life <= 0) return false;
      const tw = .6 + .4 * Math.sin(t * 14 + p.rot * 5), r = p.r * (.6 + .4 * p.life);
      const sp = starSprite(p.c), sc = r * 1.6 / 8; x.save(); x.globalAlpha = Math.max(0, p.life) * tw; x.translate(p.x, p.y); x.rotate(p.rot); x.drawImage(sp, -sp.w * sc / 2, -sp.h * sc / 2, sp.w * sc, sp.h * sc); x.restore();
      return true;
    }
    if (p.cf) {
      p.vy += p.g; p.vx *= p.g ? .985 : 1; if (p.g && p.vy > 2.2) { p.vy = 2.2; p.g = 0; } // o da garrafa sobe, freia e passa a cair como o resto
      p.y += p.vy; p.x += p.vx + Math.sin(t * 2 + p.rot) * .45; p.rot += p.vr; x.globalAlpha = .95; x.fillStyle = p.c;
      if (p.dot) { x.beginPath(); x.arc(p.x, p.y, p.w * .38 * (.7 + .3 * Math.sin(t * 9 + p.rot * 4)), 0, 7); x.fill(); }
      else { x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.scale(1, Math.cos(t * 3 + p.rot)); x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); }
      return p.y < H + 20 && p.x > -40 && p.x < W + 40;
    }
    if (p.dr) {
      // gota de champanhe: esticada no sentido em que voa, com um brilho
      p.vy += .22; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.life -= .012; if (p.life <= 0 || p.y > H + 10) return false;
      const sp = Math.hypot(p.vx, p.vy), a = Math.atan2(p.vy, p.vx);
      x.save(); x.globalAlpha = Math.min(1, p.life * 1.4) * .9; x.translate(p.x, p.y); x.rotate(a); x.fillStyle = p.c;
      x.beginPath(); x.ellipse(0, 0, p.r * (1 + Math.min(2.2, sp * .18)), p.r, 0, 0, 7); x.fill();
      x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.arc(-p.r * .2, -p.r * .35, p.r * .35, 0, 7); x.fill(); x.restore();
      return true;
    }
    if (p.fw) { p.x += p.vx; p.y += p.vy; p.vy += .035; p.vx *= .985; p.life -= .012; x.globalAlpha = Math.max(0, p.life); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, s.gold ? 3 : 2.2, 0, 7); x.fill(); return p.life > 0; }
    switch (s.fx) {
      case 'snow': p.y += p.vy; p.x += Math.sin(t + p.sw) * .4; x.globalAlpha = .9; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); return p.y < H + 10;
      case 'confetti': p.y += p.vy; p.x += p.vx + Math.sin(t * 2 + p.rot) * .5; p.rot += p.vr; x.globalAlpha = .9; x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.scale(1, Math.cos(t * 3 + p.rot)); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore(); return p.y < H + 20;
      case 'fall': p.y += p.vy; p.x += Math.sin(t * .8 + p.sw) * .6; p.rot += p.vr; x.globalAlpha = .85; x.save(); x.translate(p.x, p.y); x.rotate(p.rot); x.font = `${p.sz}px system-ui`; x.fillText(p.e, 0, 0); x.restore(); return p.y < H + 40;
      case 'rise': p.y += p.vy; p.x += Math.sin(t * .9 + p.sw) * .5; x.globalAlpha = Math.min(.9, p.y / H * 1.4); x.font = `${p.sz}px system-ui`; x.fillText(p.e, p.x, p.y); return p.y > -40;
      case 'embers': p.y += p.vy; p.x += Math.sin(t * 3 + p.sw) * .7; p.life -= .006; x.globalAlpha = Math.max(0, p.life); x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); return p.life > 0 && p.y > -10;
      case 'bats': p.x += p.vx; const yy = p.y + Math.sin(t * 4 + p.ph) * 14; x.globalAlpha = .9; x.save(); x.translate(p.x, yy); if (p.flip) x.scale(-1, 1); x.scale(1, .75 + .25 * Math.abs(Math.sin(t * 9 + p.ph))); x.font = `${p.sz}px system-ui`; x.fillText(p.e, 0, 0); x.restore(); return p.x > -60 && p.x < W + 60;
    }
    return false;
  });
  if (add.length) FX.parts.push(...add);
  if (s.bottle && BOTTLE.ok && !(ending && !FX.bot)) drawBottle(x, W, H, now, t, ending);
  if (ending && FX.bot) FX.until = now - 1; // o resto só se apaga depois que a garrafa saiu
  x.globalAlpha = 1;
  if (ending && !FX.parts.length && !FX.bot) return stopFx();
  if (ending) cv.style.opacity = Math.max(0, 1 - (now - FX.until) / 2500);
  if (now - FX.until > 2600) return stopFx();
  FX.raf = requestAnimationFrame(fxTick);
}
// garrafa: entra pelo canto, treme, a rolha estoura e voa para fora da tela, sai confete dourado e champanhe;
// depois de um tempo aparece outra rolha e estoura de novo
function drawBottle(x, W, H, now, t, ending) {
  let b = FX.bot;
  if (!b || now - b.m > 1000) {
    // onde fica: acima da barra de baixo, ou ao lado da barra lateral no computador
    const nav = document.querySelector('nav.tabs')?.getBoundingClientRect(), side = nav && nav.height > H * .6 && nav.left < 5;
    const bh = Math.min(H * (W < 500 ? .27 : .32), 270), bw = bh * BOTTLE.img.width / BOTTLE.img.height;
    const px = (side ? nav.right : 0) + bw * .55, py = H - (nav && !side ? H - nav.top : 0) + bh * .06;
    if (!b) b = FX.bot = bottleNew(now);
    Object.assign(b, { m: now, bw, bh, px, py });
  }
  const { bw, bh } = b, ang0 = .38; let e = now - b.t0;
  // só estoura com a pessoa: 1º toque treme, 2º treme mais forte, 3º a rolha voa
  if (b.st === 'in') { if (e > 900) { b.st = 'idle'; b.t0 = now; } }
  else if (b.st === 'idle' && b.taps && e > 9000) { b.taps = 0; b.lift = 0; } // largou no meio: a rolha assenta de novo
  else if (b.st === 'nudge' && e > b.dur) { b.st = 'idle'; b.t0 = now; }
  else if (b.st === 'shake' && e > b.dur) { b.st = 'pop'; b.t0 = now; b.cork = 0; b.rec = .16; b.taps = 0; b.lift = 0; b.liftV = 0; popBottle(b, ang0); if (FX.until !== Infinity) FX.until = Math.min(FX.until, now + 2300); }
  else if (b.st === 'pop' && e > 2200) { b.st = 'out'; b.t0 = now; }
  else if (b.st === 'gone' && e > 2500) { b.st = 'in'; b.t0 = now; b.cork = 1; b.fly = null; }
  if (ending && b.st !== 'out' && !(b.st === 'pop' && e < 1500) && b.st !== 'shake') { b.st = 'out'; b.t0 = now; }
  if (b.st === 'out' && now - b.t0 > 1500) { if (ending) { killBottle(); return; } b.st = 'gone'; b.t0 = now; }
  if (b.st === 'gone') { b.hit.style.display = 'none'; b.tip.style.opacity = 0; return; }
  e = now - b.t0; // o estado pode ter mudado neste quadro
  // posição: entra deslizando do canto; treme a cada toque; dá um coice no estouro
  const ein = b.st === 'in' ? 1 - Math.pow(1 - Math.min(1, e / 900), 3) : 1;
  const shake = b.st === 'nudge' || b.st === 'shake' ? Math.sin(e * .09) * b.amp * (1 - e / b.dur * .6) : 0;
  b.liftV += (b.lift - b.liftV) * .15;
  // saída: vai embora pulando e girando para fora da tela (não some aos poucos)
  const out = b.st === 'out' ? Math.min(1, e / 1500) : 0, oe = out * out;
  b.rec *= .9; const ang = ang0 + shake - b.rec + Math.sin(t * 1.3) * .012 - oe * Math.PI * 4;
  let px = b.px - (1 - ein) * bw * 2.2, py = b.py + (1 - ein) * bh * .9;
  if (out) { // gira em volta do meio da garrafa, quicando enquanto vai para a esquerda
    const cx = b.px + Math.sin(ang0) * bh / 2 - oe * (b.px + bh * 1.3), cy = b.py - Math.cos(ang0) * bh / 2 - Math.abs(Math.sin(out * Math.PI * 3)) * bh * .25 * (1 - out * .5);
    px = cx - Math.sin(ang) * bh / 2; py = cy + Math.cos(ang) * bh / 2;
  }
  b.ang = ang; b.mx = px + Math.sin(ang) * bh * .995; b.my = py - Math.cos(ang) * bh * .995; // boca do gargalo
  // a espuma continua saindo um pouco depois do estouro
  if (b.st === 'pop' && e < 1500) {
    const k = 1 - e / 1500, n = Math.round(4 * k + 1);
    for (let i = 0; i < n; i++) foam(b, k);
    if (Math.random() < .5 * k) { const a = ang - Math.PI / 2 + rnd(-.35, .35), v = rnd(3, 8) * (.5 + k); FX.parts.push(goldBit(b.mx, b.my, Math.cos(a) * v, Math.sin(a) * v, .12)); }
  }
  x.save(); x.globalAlpha = 1; x.translate(px, py); x.rotate(ang);
  const bs = glowSprite('bottle', bw, bh, 16, (g, pad) => { g.shadowColor = 'rgba(80,60,20,.25)'; g.shadowBlur = 14; g.drawImage(BOTTLE.img, pad, pad, bw, bh); });
  x.drawImage(bs, -bs.w / 2, -bh - bs.pad, bs.w, bs.h);
  // rolha: cogumelo de cortiça com a gaiola de arame; sobe um pouquinho enquanto treme
  const lift = b.liftV * bh * .05, cin = b.st === 'corkin' ? Math.min(1, e / 700) : 1;
  if (b.cork || b.st === 'corkin') { x.globalAlpha = cin; drawCork(x, 0, -bh * .985 - lift - (1 - cin) * bh * .08, bw * .3); }
  x.restore();
  // a rolha que voou
  if (b.fly) {
    const f = b.fly; f.vy += .16; f.x += f.vx; f.y += f.vy; f.r += f.vr;
    x.save(); x.globalAlpha = 1; x.translate(f.x, f.y); x.rotate(f.r); drawCork(x, 0, 0, bw * .3); x.restore();
    if (f.y > H + 60 || f.x > W + 60 || f.y < -400) b.fly = null;
  }
  bottleUi(b, px, py, ang, now);
}
// o Papai Noel conversa: cada toque (na mesma visita ao app) puxa uma fala nova
const SANTA_LINES = ['Deixa eu entregar os presentes!', 'Rapaz, você é teimoso, viu?', 'Bora, me deixa ir!', 'As renas estão ficando com frio…', 'Tá bom, tá bom: um presente pra você! 🎁'];
function santaUi(p, cx, cy, ang, now) {
  if (!p.hit) {
    const h = p.hit = document.createElement('button'); h.className = 'fx-shit'; h.setAttribute('aria-label', 'Parar o Papai Noel');
    // conta no toque (pointerdown), não no soltar: ele está voando e o dedo pode escorregar
    // conta como toque só se o dedo não arrastar: assim a rolagem da tela passa por cima dele
  h.onpointerdown = e => { h.t0 = [e.clientX, e.clientY, performance.now()]; };
  h.onpointerup = e => { const t = h.t0; h.t0 = null; if (t && Math.hypot(e.clientX - t[0], e.clientY - t[1]) < 14 && performance.now() - t[2] < 600) santaTap(p); };
  h.onpointercancel = () => { h.t0 = null; };
  h.onclick = e => { if (e.detail === 0) santaTap(p); }; p.bub = document.createElement('div'); p.bub.className = 'fx-bub'; p.bub.setAttribute('aria-live', 'polite');
    document.body.append(h, p.bub);
  }
  // a figura inteira (trenó, Papai Noel e renas) com uma folga em volta
  const hw = p.w * 1.1 + 24, hh = p.h * 1.2 + 24;
  Object.assign(p.hit.style, { width: hw + 'px', height: hh + 'px', left: cx - hw / 2 + 'px', top: cy - hh / 2 + 'px', transform: `rotate(${ang}rad)` });
  const on = now < (p.sayUntil || 0), b = p.bub;
  b.classList.toggle('on', on); if (!on) return;
  // balão em cima do Papai Noel (ou embaixo, se não couber), sem sair da tela
  const bw = p.bubW || b.offsetWidth, bh = p.bubH || b.offsetHeight, left = Math.max(8, Math.min(innerWidth - bw - 8, cx - bw / 2)), above = cy - p.h * .5 - bh - 10 > 50;
  b.style.left = left + 'px'; b.style.top = (above ? cy - p.h * .5 - bh - 6 : cy + p.h * .5 + 8) + 'px';
  b.style.setProperty('--tx', Math.max(14, Math.min(bw - 14, cx - left)) + 'px'); b.classList.toggle('below', !above);
}
function santaSay(p, txt, ms, now) { if (!p.bub) return; p.bub.textContent = txt; p.sayUntil = now + ms; p.bubW = p.bub.offsetWidth; p.bubH = p.bub.offsetHeight; }
function santaTap(p) {
  const now = performance.now(); if (now - (p.lastTap || 0) < 350) return; p.lastTap = now;
  const gx = parseFloat(p.hit.style.left) + p.w * .45, gy = parseFloat(p.hit.style.top) + p.h * .6;
  p.taps = (p.taps || 0) + 1;
  if (hasGift() || FX.parts.some(q => q.gf && !q.away)) {
    // já ganhou: o "outro presente" vai voando para fora da tela, e ele segue calado
    // depois do presente: 1º a bronca do guloso (sem presente), 2º um "outro presente" que voa para fora da tela, e assim por diante
    const g = S.set.santaG = ((S.set.santaG || 0) + 1) % 2; save(); p.quiet = 1; p.stop = now + (g ? 1800 : 2600);
    if (!g) { santaSay(p, 'Ah, tá aqui o outro presente!', 2600, now); const dir = gx < innerWidth / 2 ? 1 : -1; FX.parts.push({ gf: 1, away: 1, x0: gx, y0: gy, tx: dir > 0 ? innerWidth + 80 : -80, ty: rnd(-60, innerHeight * .3), k: 0 }); }
    else santaSay(p, 'Você já ganhou o seu presente, guloso! 🎁', 1800, now); // no guloso ele não joga nada
    navigator.vibrate?.(20); return;
  }
  // a conversa continua de onde parou, mesmo fechando e abrindo o app
  const n = S.set.santaN = (S.set.santaN || 0) + 1; save();
  const line = SANTA_LINES[Math.min(n, SANTA_LINES.length) - 1];
  p.stop = now + 2600; santaSay(p, line, 2600, now);
  if (line.includes('🎁')) { p.quiet = 1; const [tx, ty] = giftSpot(); FX.parts.push({ gf: 1, x0: gx, y0: gy, tx, ty, k: 0 }); }
  navigator.vibrate?.(20);
}
// presente guardado no cantinho de baixo, à direita (fica durante o Natal)
const hasGift = () => S.set.gift === new Date().getFullYear();
function giftSpot() {
  const nav = document.querySelector('nav.tabs')?.getBoundingClientRect(), bottomBar = nav && nav.top > innerHeight * .6;
  return [innerWidth - 34, (bottomBar ? nav.top : innerHeight) - 34];
}
function giftCorner(land) {
  const s = S.set.season === false ? null : seasonNow(), want = s?.sleigh && S.set.gift === new Date().getFullYear() && S.me && !R.open;
  let g = document.getElementById('giftc');
  if (!want) { g?.remove(); return; }
  if (!g) {
    g = document.createElement('button'); g.id = 'giftc'; g.type = 'button'; g.setAttribute('aria-label', 'Presente do Papai Noel'); g.textContent = '🎁';
    g.onclick = () => { g.classList.remove('hop'); void g.offsetWidth; g.classList.add('hop'); toast('🎅 Presente do Papai Noel. Feliz Natal!'); };
    document.body.append(g);
  }
  const [x, y] = giftSpot(); g.style.left = x - 22 + 'px'; g.style.top = y - 22 + 'px';
  if (land) { g.classList.remove('land'); void g.offsetWidth; g.classList.add('land'); }
}
addEventListener('resize', () => giftCorner());
function santaUiKill(p) { p.hit?.remove(); p.bub?.remove(); }
const TIPS = ['Clique aqui', 'Clique mais forte!', 'Mais uma vez!'];
function bottleNew(now) {
  const b = { st: 'in', t0: now, cork: 1, rec: 0, taps: 0, lift: 0, liftV: 0, amp: 0, dur: 1, txt: '' };
  const hit = b.hit = document.createElement('button'); hit.className = 'fx-hit'; hit.setAttribute('aria-label', 'Estourar a champanhe');
  const tip = b.tip = document.createElement('button'); tip.className = 'fx-tip'; tip.tabIndex = -1; tip.setAttribute('aria-live', 'polite');
  hit.onpointerdown = tip.onpointerdown = e => { e.preventDefault(); tapBottle(b); }; hit.onclick = tip.onclick = e => { if (e.detail === 0) tapBottle(b); };
  document.body.append(hit, tip); return b;
}
function tapBottle(b) {
  if (b !== FX.bot || !['idle', 'nudge'].includes(b.st)) return;
  const now = performance.now(); b.taps++; b.t0 = now;
  if (b.taps < 3) { b.st = 'nudge'; b.amp = b.taps === 1 ? .05 : .09; b.dur = b.taps === 1 ? 550 : 700; b.lift = b.taps * .4; for (let i = 0; i < b.taps * 4; i++) foam(b, .15); }
  else { b.st = 'shake'; b.amp = .11; b.dur = 420; b.lift = 1; }
  navigator.vibrate?.(b.taps * 25);
  b.tip.classList.remove('bump'); void b.tip.offsetWidth; b.tip.classList.add('bump');
}
function bottleUi(b, px, py, ang, now) {
  const { bw, bh } = b, show = b.st !== 'in' && b.st !== 'out';
  // área de toque em cima da garrafa (girada junto)
  const cx = px + Math.sin(ang) * bh * .5, cy = py - Math.cos(ang) * bh * .5;
  Object.assign(b.hit.style, { width: bw * 1.3 + 'px', height: bh + 'px', left: cx - bw * .65 + 'px', top: cy - bh / 2 + 'px', transform: `rotate(${ang}rad)`, display: show ? '' : 'none' });
  // a setinha com o texto da vez, ao lado do gargalo
  const y = nyYear();
  const txt = b.st === 'out' ? '' : b.st === 'pop' ? `Feliz ${y}! 🥂` : b.st === 'shake' ? 'Lá vai!' : b.st === 'corkin' ? '' : TIPS[Math.min(2, b.taps)];
  if (txt !== b.txt) { b.txt = txt; b.tip.innerHTML = txt ? (txt.startsWith('Feliz') || txt === 'Lá vai!' ? '' : '<span class="ar" aria-hidden="true"></span>') + esc(txt) : ''; b.tipW = b.tip.offsetWidth; }
  b.tip.style.opacity = show && txt ? 1 : 0; b.tip.style.pointerEvents = show && txt ? '' : 'none';
  b.tip.style.left = Math.min(innerWidth - (b.tipW || 0) - 8, b.mx + 12) + 'px'; b.tip.style.top = b.my + bh * .1 + 'px';
}
function killBottle() { FX.bot?.hit?.remove(); FX.bot?.tip?.remove(); FX.bot = null; document.querySelectorAll('.fx-shit,.fx-bub').forEach(e => e.remove()); }
function drawCork(x, cx, by, w) {
  // by = base da rolha (onde encosta no gargalo); desenha para cima
  const h = w * 1.25;
  x.fillStyle = '#B98B57'; x.beginPath(); x.moveTo(cx - w * .36, by); x.lineTo(cx - w * .36, by - h * .45);
  x.quadraticCurveTo(cx - w * .62, by - h * .5, cx - w * .58, by - h * .78); x.quadraticCurveTo(cx, by - h * 1.12, cx + w * .58, by - h * .78);
  x.quadraticCurveTo(cx + w * .62, by - h * .5, cx + w * .36, by - h * .45); x.lineTo(cx + w * .36, by); x.closePath(); x.fill();
  x.fillStyle = 'rgba(90,55,25,.35)'; for (const [a, b2] of [[-.2, -.3], [.15, -.62], [-.05, -.85], [.25, -.4]]) { x.beginPath(); x.arc(cx + a * w, by + b2 * h, w * .05, 0, 7); x.fill(); }
  x.strokeStyle = '#D8C27A'; x.lineWidth = Math.max(1, w * .06);
  x.beginPath(); x.moveTo(cx - w * .5, by - h * .62); x.lineTo(cx + w * .5, by - h * .62); x.moveTo(cx - w * .3, by - h * .62); x.lineTo(cx - w * .38, by); x.moveTo(cx + w * .3, by - h * .62); x.lineTo(cx + w * .38, by); x.stroke();
  x.fillStyle = '#E6BC4E'; x.beginPath(); x.ellipse(cx, by - h * .9, w * .2, w * .08, 0, 0, 7); x.fill();
}
function foam(b, k) {
  const a = b.ang - Math.PI / 2 + rnd(-.22, .22), v = rnd(5, 12) * (.45 + k * .8);
  FX.parts.push({ dr: 1, x: b.mx + rnd(-3, 3), y: b.my + rnd(-3, 3), vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rnd(1.6, 4.2), life: rnd(.7, 1), c: Math.random() < .35 ? 'rgba(255,252,238,.95)' : 'rgba(246,224,150,.92)' });
}
function popBottle(b, ang0) {
  const a = ang0 - Math.PI / 2;
  b.fly = { x: b.mx, y: b.my, vx: Math.cos(a) * 15 + 2, vy: Math.sin(a) * 15, r: 0, vr: .32 };
  for (let i = 0; i < 70; i++) { const d = a + rnd(-.5, .5), v = rnd(4, 13); FX.parts.push(goldBit(b.mx, b.my, Math.cos(d) * v, Math.sin(d) * v, .12)); }
  for (let i = 0; i < 40; i++) foam(b, 1);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) stopFx(); else if (S.me && !R.open) seasonFx(); });
addEventListener('resize', () => { if (FX.raf) seasonFx(); });
// na virada do dia com o app aberto (ex.: meia-noite do Ano Novo), troca o tema sem precisar reabrir
setInterval(() => { if (!S.me || R.open) return; const n = S.set.season === false ? null : seasonNow(), want = n ? (n.custom ? 'custom' : n.id) : undefined; if (want !== document.documentElement.dataset.season) { render(); seasonFx(); } }, 20000);

// Perfil: aparência da pessoa
const lookToggles = () => {
  const s = seasonNow();
  return `<div class="optl">Aparência</div>${'<div class="seg" id="uimode">' + [['auto', 'Automático'], ['light', 'Claro'], ['dark', 'Escuro']].map(([k, v]) => `<button data-ui="${k}" aria-pressed="${(S.set.ui || 'auto') === k}">${v}</button>`).join('') + '</div>'}
  <p class="tiny muted" style="margin:6px 2px 10px">Automático segue o celular: escurece quando ele escurece.</p>
  <div class="toggle"><span>Tema da época<br><span class="tiny muted">${s ? `agora: ${esc(s.emoji)} ${esc(s.name)}` : 'Natal, São João, Halloween… o admin escolhe'}</span></span><input type="checkbox" class="sw" data-look="season" ${S.set.season !== false ? 'checked' : ''}></div>
  <div class="toggle"><span>Animações do tema<br><span class="tiny muted">neve, confete, fogos… por alguns segundos</span></span><input type="checkbox" class="sw" data-look="fx" ${S.set.fx !== false ? 'checked' : ''}></div>`;
};
function bindLook(el) {
  $('#uimode', el).onclick = e => { const b = e.target.closest('[data-ui]'); if (!b) return; S.set.ui = b.dataset.ui; save(); $$('[data-ui]', el).forEach(x => x.setAttribute('aria-pressed', x === b)); applyLook(); };
  $$('[data-look]', el).forEach(i => i.onchange = () => { S.set[i.dataset.look] = i.checked; save(); applyLook(); if (i.checked) seasonFx(); else stopFx(); render(); });
}

// Admin: tema da época do clube
function seasonAdminHtml() {
  const cfg = S.club.season || { mode: 'auto' }, c = cfg.custom || {}, now = seasonNow(), y = new Date().getFullYear();
  const fmt = d => d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'short' });
  const range = s => { const r = s.when(y); return r ? `${fmt(r[0])} a ${fmt(r[1])}` : 'depois de 1 ano de clube'; };
  return `<div class="sec"><h2>Tema da época</h2></div>
    <div class="card"><p class="small muted" style="margin:0 0 10px">Muda as cores do app para todo mundo, com um enfeite na logo, uma saudação no Início e uma animação rápida. Cada pessoa pode desligar no próprio perfil.${now ? ` <b>Agora: ${esc(now.emoji)} ${esc(now.name)}</b>.` : ''}</p>
      <label class="lbl">Como escolher<select class="f" id="ssm">
        <option value="auto" ${cfg.mode === 'auto' || !cfg.mode ? 'selected' : ''}>Automático, pelo calendário</option>
        ${Object.entries(SEASONS).map(([k, s]) => `<option value="${k}" ${cfg.mode === k ? 'selected' : ''}>Fixar agora: ${s.emoji} ${s.name}</option>`).join('')}
        <option value="custom" ${cfg.mode === 'custom' ? 'selected' : ''}>Fixar agora: o tema criado abaixo</option>
        <option value="off" ${cfg.mode === 'off' ? 'selected' : ''}>Nenhum tema</option></select></label>
      <details class="ss-cal"><summary class="small">Calendário automático (toque para desligar algum)</summary>
        ${Object.entries(SEASONS).map(([k, s]) => `<label class="ss-row"><input type="checkbox" data-sk="${k}" ${(cfg.skip || []).includes(k) ? '' : 'checked'}><span>${s.emoji} ${s.name}</span><span class="tiny muted">${range(s)}</span><button class="link tiny" type="button" data-try="${k}">ver</button></label>`).join('')}
      </details>
      <div class="optl" style="margin-top:14px">Criar um tema do clube</div>
      <div class="ss-new">
        <input class="f" id="scn" maxlength="24" placeholder="Nome (ex.: Semana Machado de Assis)" value="${esc(c.name || '')}">
        <div class="row"><input class="f" id="sce" maxlength="8" placeholder="Emoji" value="${esc(c.emoji || '')}" style="max-width:90px;text-align:center;font-size:20px"><input type="color" id="scc" value="${HEX.test(c.color || '') ? c.color : '#3C5A6E'}" aria-label="Cor do tema"><select class="f" id="scx">${Object.entries(FX_NAMES).map(([k, v]) => `<option value="${k}" ${(c.fx || 'fall') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
        <input class="f" id="sch" maxlength="90" placeholder="Saudação no Início (opcional)" value="${esc(c.hello || '')}">
        <div class="row"><label class="lbl" style="flex:1">De<input class="f" type="date" id="scf" value="${esc(c.from || '')}"></label><label class="lbl" style="flex:1">Até<input class="f" type="date" id="sct" value="${esc(c.to || '')}"></label></div>
        <p class="tiny muted" style="margin:4px 0 0">Com datas, ele entra sozinho no automático. Sem datas, use "Fixar agora".</p>
      </div>
      <div class="row" style="margin-top:12px"><button class="btn sm" id="sss">Salvar tema</button><button class="btn sm ghost" id="sst" type="button">Ver animação</button></div></div>`;
}
function bindSeasonAdmin() {
  const readCustom = () => {
    const name = $('#scn').value.replace(/\s+/g, ' ').trim().slice(0, 24);
    if (!name) return null;
    const f = $('#scf').value, t = $('#sct').value;
    return { name, emoji: [...$('#sce').value.trim()].slice(0, 4).join('') || '✨', color: HEX.test($('#scc').value) ? $('#scc').value : '#3C5A6E', fx: FX_NAMES[$('#scx').value] ? $('#scx').value : 'fall', hello: $('#sch').value.replace(/\s+/g, ' ').trim().slice(0, 90), from: /^\d{4}-\d{2}-\d{2}$/.test(f) ? f : '', to: /^\d{4}-\d{2}-\d{2}$/.test(t) && (!f || t >= f) ? t : '' };
  };
  $('#sss').onclick = () => {
    const mode = $('#ssm').value, custom = readCustom();
    if (mode === 'custom' && !custom) return toast('Dê um nome ao tema criado.');
    if (custom && $('#scf').value && $('#sct').value && $('#sct').value < $('#scf').value) return toast('A data final vem antes da inicial.');
    S.club.season = { mode, skip: $$('[data-sk]').filter(i => !i.checked).map(i => i.dataset.sk), ...(custom ? { custom } : {}) };
    save(); applyLook(); render(); seasonFx(); toast('Tema salvo para o clube.');
  };
  $('#sst').onclick = () => { const m = $('#ssm').value, s = m === 'custom' ? (readCustom() && { ...customSeason(), ...readCustom(), emojis: [readCustom().emoji], acc: readCustom().color }) : m === 'auto' ? seasonNow() : SEASONS[m]; if (!s || s.fx === 'none') return toast('Esse tema não tem animação.'); seasonFx({ id: 'try' + Date.now(), ...s }); };
  $('.ss-cal').onclick = e => { const b = e.target.closest('[data-try]'); if (b) { e.preventDefault(); seasonFx({ id: 'try' + Date.now(), ...SEASONS[b.dataset.try] }); } };
}

function render() {
  applyLook();
  if (!S.me) { if (R.open) closeReader(true); CLOUD ? viewEntryCloud() : viewEntry(); return; }
  if (!book(S.monthBook)) { if (R.open) closeReader(true); route = location.hash.slice(1) === 'admin' && S.admin ? 'admin' : 'inicio'; if (route === 'admin') return viewAdmin(); shell(`<div class="card" style="margin-top:24px"><h3>A estante está vazia</h3><p class="muted">${S.admin ? 'Suba o primeiro livro em Administração (engrenagem lá em cima).' : 'O administrador ainda vai escolher o primeiro livro.'}</p></div>`); return; }
  const h = location.hash.slice(1);
  if (h === 'ler') { if (!R.open) openReader(); return; }
  if (R.open) closeReader(true);
  if (h.startsWith('relatorio-') && book(decodeURIComponent(h.slice(10)))) { route = 'estante'; S.last.route = h; viewReport(decodeURIComponent(h.slice(10))); scrollTo(0, 0); return; }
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

// app instalável e offline (só no site publicado; nunca no modo de prévia)
if ('serviceWorker' in navigator && window.self === window.top && location.protocol === 'https:' && (CLOUD || /\.github\.io$/.test(location.hostname)) || localStorage.getItem('cdl.sw') === '1')
  addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e)));
(async () => {
  if (CLOUD) return bootCloud();
  try { await loadBook(S.monthBook); } catch (e) { console.warn(e); }
  render();
  setInterval(simTick, 9000);
})();
}
