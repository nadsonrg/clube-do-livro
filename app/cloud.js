/* Clube do Livro — modo nuvem (Supabase).
   Só entra em ação quando config.js tem a URL do projeto e a chave pública (anon/publishable).
   A segurança de verdade fica no banco (RLS em supabase/schema.sql). Aqui o app:
   - entra, cadastra com convite, recupera senha;
   - envia só o que mudou nas linhas da própria pessoa (e, se admin, livros, clube e avisos);
   - recebe as mudanças do grupo em tempo real;
   - confere tudo o que chega antes de pôr na tela (cor, emoji, imagem, link, números). */
window.CDLCloud = function (cfg, A) {
  'use strict';
  const sb = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: 'pkce', storageKey: 'cdl.auth' },
  });

  /* ---------- conferência do que chega ---------- */
  const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  const HEX = /^#[0-9a-f]{6}$/i;
  const B64IMG = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
  const isAvatar = s => typeof s === 'string' && (/^img\/m[1-8]\.jpg$/.test(s) || (s.length <= 150000 && B64IMG.test(s)));
  const isCover = s => typeof s === 'string' && (/^img\/[a-z0-9-]+\.(jpg|png)$/.test(s) || (s.length <= 400000 && B64IMG.test(s)));
  const isSrc = s => typeof s === 'string' && /^books\/[a-z0-9-]+\.(json|epub)$/.test(s);
  const isFile = s => typeof s === 'string' && /^[a-f0-9-]{36}\.(epub|pdf|mobi|azw3?|txt)$/.test(s);
  const isLink = s => typeof s === 'string' && s.length <= 300 && /^https:\/\/[^\s<>"']+$/.test(s);
  const MTYPES = ['highlight', 'comment', 'attention', 'reaction', 'underline', 'strike', 'draw'];
  const BTYPES = ['epub', 'pdf', 'mobi', 'txt', 'json'];
  const ICONS = ['bell', 'book', 'spark', 'cal'];
  const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
  // "também estou lendo": só título e autor, no máximo 12 (o banco confere de novo)
  const alsoList = v => (Array.isArray(v) ? v : []).filter(o => o && typeof o.t === 'string' && o.t.trim()).slice(0, 12).map(o => { const t = str(o.t.replace(/\s+/g, ' ').trim(), 120), a = typeof o.a === 'string' ? str(o.a.replace(/\s+/g, ' ').trim(), 80) : ''; return a ? { t, a } : { t }; });
  const hex = (v, d) => HEX.test(v || '') ? v : d;
  const int = v => v == null || v === '' || !isFinite(+v) ? null : Math.max(0, Math.round(+v));
  const dec = v => v == null || v === '' || !isFinite(+v) ? null : Math.min(5, Math.max(1, Math.round(+v * 10) / 10));
  const ts = v => { const t = Date.parse(v); return isFinite(t) ? t : Date.now(); };
  const iso = t => new Date(t || Date.now()).toISOString();
  const isPt = p => Array.isArray(p) && p.length === 2 && typeof p[0] === 'number' && typeof p[1] === 'number' && isFinite(p[0]) && isFinite(p[1]);
  const pts = a => Array.isArray(a) ? a.slice(0, 2000).filter(isPt) : [];
  function ink(v) {
    if (!Array.isArray(v)) return undefined;
    const out = v.slice(0, 100).filter(s => s && typeof s === 'object').map(s => {
      const o = { a: int(s.a) ?? 0, tool: s.tool === 'marker' ? 'marker' : 'pen', color: hex(s.color, '#C85A32'), pts: pts(s.pts) };
      if (Array.isArray(s.v)) o.v = pts(s.v);
      return o;
    }).filter(s => s.pts.length);
    return out.length ? out : undefined;
  }

  /* ---------- servidor → app ---------- */
  const F = {
    profile: r => ({ id: r.id, name: str(r.name, 40) || '?', color: hex(r.color, '#3C5A6E'), img: isAvatar(r.avatar) ? r.avatar : '', role: r.role === 'admin' ? 'admin' : 'member', seen: ts(r.seen_at), also: alsoList(r.also) }),
    book: r => ({ id: r.id, title: str(r.title, 120) || 'Sem título', author: str(r.author, 80), year: Number.isInteger(r.year) ? r.year : undefined, color: hex(r.color, '#3C5A6E'), blurb: str(r.blurb, 600), month: str(r.month, 40), notes: str(r.notes, 4000), coverImg: isCover(r.cover) ? r.cover : undefined, src: isSrc(r.src) ? r.src : undefined, filePath: isFile(r.file_path) ? r.file_path : undefined, type: BTYPES.includes(r.type) ? r.type : 'epub' }),
    progress: r => ({ pos: int(r.pos) ?? 0, pct: Math.min(100, Math.max(0, +r.pct || 0)), ch: int(r.ch), off: int(r.off), max: int(r.max), done: r.done_at ? ts(r.done_at) : undefined, at: ts(r.updated_at) }),
    mark: r => ({ id: r.id, bookId: r.book_id, userId: r.user_id, ch: int(r.ch) ?? 0, start: int(r.start_off), end: int(r.end_off), pos: int(r.pos), quote: str(r.quote, 600), type: MTYPES.includes(r.type) ? r.type : 'comment', color: HEX.test(r.color || '') ? r.color : undefined, text: str(r.body, 1000), link: isLink(r.link) ? r.link : undefined, ink: ink(r.ink), at: ts(r.created_at) }),
    reply: r => ({ id: r.id, userId: r.user_id, text: str(r.body, 300), at: ts(r.created_at) }),
    bookmark: r => ({ id: r.id, bookId: r.book_id, ch: int(r.ch) ?? 0, off: int(r.off) ?? 0, pos: int(r.pos), snip: str(r.snip, 120), at: ts(r.created_at) }),
    rating: r => ({ stars: dec(r.stars), text: str(r.body, 600), fav: str(r.fav, 300), at: ts(r.updated_at) }),
    vote: r => ({ id: r.id, bookId: r.book_id, memberId: UUID.test(r.member_id || '') ? r.member_id : null, name: str(r.name, 40) || '?', stars: dec(r.stars), text: str(r.body, 600), fav: str(r.fav, 300) }),
    notice: r => ({ id: r.id, icon: ICONS.includes(r.icon) ? r.icon : 'bell', t: str(r.title, 120), d: str(r.body, 280), at: ts(r.created_at), shared: true }),
  };

  /* ---------- app → servidor (linhas normalizadas: a mesma forma serve para comparar) ---------- */
  const T = {
    profiles: m => ({ id: m.id, name: str(m.name, 40).trim() || '?', color: hex(m.color, '#3C5A6E'), avatar: isAvatar(m.img) ? m.img : null, also: alsoList(m.also) }),
    progress: (u, bid, p) => ({ user_id: u, book_id: bid, pos: int(p.pos) ?? 0, pct: Math.min(100, Math.max(0, Math.round((+p.pct || 0) * 100) / 100)), ch: int(p.ch), off: int(p.off), max: int(p.max), done_at: p.done ? iso(p.done) : null }),
    marks: m => ({ id: m.id, book_id: m.bookId, ch: int(m.ch) ?? 0, start_off: int(m.start), end_off: int(m.end), pos: int(m.pos), quote: str(m.quote, 600), type: MTYPES.includes(m.type) ? m.type : 'comment', color: HEX.test(m.color || '') ? m.color : null, body: str(m.text, 1000), link: isLink(m.link) ? m.link : null, ink: ink(m.ink) ?? null }),
    replies: (r, markId) => ({ id: r.id, mark_id: markId, body: str(r.text, 300).trim() || '…' }),
    reactions: (markId, emoji, u) => ({ mark_id: markId, user_id: u, emoji }),
    bookmarks: x => ({ id: x.id, book_id: x.bookId, ch: int(x.ch) ?? 0, off: int(x.off) ?? 0, pos: int(x.pos), snip: str(x.snip, 120) || null }),
    ratings: (u, bid, r) => ({ user_id: u, book_id: bid, stars: dec(r.stars), body: str(r.text, 600).trim() || null, fav: str(r.fav, 300).trim() || null }),
    book_votes: v => ({ id: v.id, book_id: v.bookId, member_id: UUID.test(v.memberId || '') ? v.memberId : null, name: str(v.name, 40).trim() || '?', stars: dec(v.stars), body: str(v.text, 600).trim() || null, fav: str(v.fav, 300).trim() || null }),
    reading_stats: S => ({ user_id: S.me, data: { stats: S.stats, set: S.set, seenAtt: S.seenAtt, spoil: !!S.spoil } }),
    club: S => ({ id: 1, month_book: UUID.test(S.monthBook || '') ? S.monthBook : null, meet_date: /^\d{4}-\d{2}-\d{2}$/.test(S.club.meet?.date || '') ? S.club.meet.date : null, meet_time: /^\d{2}:\d{2}$/.test(S.club.meet?.time || '') ? S.club.meet.time : null, meet_place: str(S.club.meet?.place, 80) || null, season: cleanSeason(S.club.season) }),
    books: b => ({ id: b.id, title: str(b.title, 120) || 'Sem título', author: str(b.author, 80), year: Number.isInteger(b.year) && b.year >= -3000 && b.year <= 2100 ? b.year : null, color: hex(b.color, '#3C5A6E'), blurb: str(b.blurb, 600) || null, month: str(b.month, 40) || null, notes: str(b.notes, 4000).trim() || null, cover: isCover(b.coverImg) ? b.coverImg : null, src: isSrc(b.src) ? b.src : null, file_path: isFile(b.filePath) ? b.filePath : null, type: BTYPES.includes(b.type) ? b.type : 'epub' }),
    notices: n => ({ id: n.id, icon: ICONS.includes(n.icon) ? n.icon : 'bell', title: str(n.t, 120) || 'Aviso', body: str(n.d, 280) }),
  };
  // tema da época: só campos conhecidos, com tamanho e formato limitados (o banco também limita)
  function cleanSeason(v) {
    if (!v || typeof v !== 'object') return null;
    const MODES = ['auto', 'off', 'custom', 'natal', 'anonovo', 'carnaval', 'pascoa', 'livro', 'namorados', 'saojoao', 'ferias', 'primavera', 'criancas', 'halloween', 'aniversario'];
    const o = { mode: MODES.includes(v.mode) ? v.mode : 'auto', skip: Array.isArray(v.skip) ? v.skip.filter(k => MODES.includes(k)).slice(0, 20) : [] };
    const k = v.custom, D = /^\d{4}-\d{2}-\d{2}$/;
    if (k && typeof k === 'object' && str(k.name, 24)) o.custom = { name: str(k.name, 24), emoji: [...String(k.emoji || '✨')].slice(0, 4).join(''), color: /^#[0-9a-f]{6}$/i.test(k.color || '') ? k.color : '#3C5A6E',
      fx: ['snow', 'confetti', 'fireworks', 'rise', 'fall', 'bats', 'embers', 'none'].includes(k.fx) ? k.fx : 'fall', hello: str(k.hello, 90), from: D.test(k.from || '') ? k.from : '', to: D.test(k.to || '') ? k.to : '' };
    return o;
  }
  const PK = { profiles: ['id'], books: ['id'], club: ['id'], progress: ['user_id', 'book_id'], marks: ['id'], replies: ['id'], reactions: ['mark_id', 'user_id', 'emoji'], bookmarks: ['id'], ratings: ['user_id', 'book_id'], book_votes: ['id'], notices: ['id'], reading_stats: ['user_id'] };
  const ORDER = ['profiles', 'books', 'club', 'progress', 'marks', 'replies', 'reactions', 'bookmarks', 'ratings', 'book_votes', 'notices', 'reading_stats'];
  const pkOf = (t, r) => Object.fromEntries(PK[t].map(k => [k, r[k]]));
  // JSON com chaves em ordem (o banco reordena objetos jsonb)
  const ser = v => JSON.stringify(v, (k, x) => x && typeof x === 'object' && !Array.isArray(x) ? Object.keys(x).sort().reduce((o, y) => (o[y] = x[y], o), {}) : x);

  // tudo o que é da própria pessoa, já na forma do banco
  function own(S) {
    const me = S.me, o = {}; ORDER.forEach(t => o[t] = new Map());
    const m = S.members.find(x => x.id === me); if (m) o.profiles.set(me, T.profiles(m));
    for (const [bid, p] of Object.entries(S.progress[me] || {})) if (UUID.test(bid)) o.progress.set(bid, T.progress(me, bid, p));
    for (const mk of S.marks) {
      if (!UUID.test(mk.id)) continue;
      if (mk.userId === me) o.marks.set(mk.id, T.marks(mk));
      for (const r of mk.replies || []) if (r.userId === me && UUID.test(r.id)) o.replies.set(r.id, T.replies(r, mk.id));
      for (const [e, who] of Object.entries(mk.reactions || {})) if (who.includes(me) && A.emojiOk(e)) o.reactions.set(mk.id + '|' + e, T.reactions(mk.id, e, me));
    }
    for (const x of S.bm) if (UUID.test(x.id) && UUID.test(x.bookId)) o.bookmarks.set(x.id, T.bookmarks(x));
    for (const [bid, by] of Object.entries(S.ratings || {})) if (UUID.test(bid) && by[me] && (by[me].stars || by[me].text || by[me].fav)) o.ratings.set(bid, T.ratings(me, bid, by[me]));
    o.reading_stats.set(me, T.reading_stats(S));
    if (S.admin) {
      o.club.set(1, T.club(S));
      for (const b of S.books) if (UUID.test(b.id)) o.books.set(b.id, T.books(b));
      for (const v of S.votes || []) if (UUID.test(v.id) && UUID.test(v.bookId)) o.book_votes.set(v.id, T.book_votes(v));
      for (const n of S.notices) if (n.shared && UUID.test(n.id || '')) o.notices.set(n.id, T.notices(n));
    }
    return o;
  }

  /* ---------- envio: só o que mudou desde a última vez ---------- */
  let last = {}, busy = false, again = false, timer, backoff = 0;
  const LKEY = 'cdl.c1.sync';
  const snapOf = o => Object.fromEntries(ORDER.map(t => [t, new Map([...(o[t] || new Map())].map(([k, r]) => [k, { s: ser(r), pk: pkOf(t, r) }]))]));
  const persist = () => { try { localStorage.setItem(LKEY, JSON.stringify({ me: A.S().me, last: Object.fromEntries(Object.entries(last).map(([t, m]) => [t, [...m]])) })); } catch { } };
  function restore(me) {
    try { const j = JSON.parse(localStorage.getItem(LKEY)); if (j?.me === me) last = Object.fromEntries(Object.entries(j.last).map(([t, a]) => [t, new Map(a)])); else last = {}; } catch { last = {}; }
  }
  const retryable = e => !e.code || /^(08|40|53|57|PGRST3)/.test(e.code) || /fetch|network|timeout|muitas_acoes/i.test(e.message || '');

  async function write(t, kind, k, r) {
    const q = sb.from(t), pk = pkOf(t, r);
    if (kind === 'del') return q.delete().match(pk);
    if (t === 'reactions') return q.upsert(r, { onConflict: 'mark_id,user_id,emoji', ignoreDuplicates: true });
    if (t === 'notices') { const res = await q.insert(r); return res.error?.code === '23505' ? { error: null } : res; }
    if (t === 'profiles' || t === 'club' || (kind === 'upd' && t !== 'ratings')) { const v = { ...r }; PK[t].forEach(c => delete v[c]); return q.update(v).match(pk); }
    return q.upsert(r, { onConflict: PK[t].join(',') });
  }
  async function sync() {
    const S = A.S();
    if (!S.me || !navigator.onLine) return;
    if (busy) { again = true; return; }
    busy = true; again = false;
    let failed = false;
    try {
      const cur = own(S);
      for (const t of ORDER) {
        const prev = last[t] ||= new Map(), now = cur[t];
        const jobs = [];
        for (const [k, r] of now) { const s = ser(r), p = prev.get(k); if (p?.s !== s) jobs.push([p ? 'upd' : 'ins', k, r, s]); }
        for (const [k, p] of prev) if (!now.has(k)) jobs.push(['del', k, p.pk, null]);
        for (const [kind, k, r, s] of jobs) {
          const { error } = await write(t, kind, k, r);
          if (!error) { kind === 'del' ? prev.delete(k) : prev.set(k, { s, pk: pkOf(t, r) }); continue; }
          console.warn('sync', t, kind, error);
          if (retryable(error)) { failed = true; if (/muitas_acoes/.test(error.message)) A.notify('Muitas ações em um minuto. O app tenta enviar de novo daqui a pouco.'); break; }
          // recusado pelo banco (regra ou dado inválido): não insiste
          kind === 'del' ? prev.delete(k) : prev.set(k, { s, pk: pkOf(t, r) });
          A.notify(error.message === 'nao_permitido' || error.code === '42501' ? 'O servidor não permitiu essa mudança.' : 'Uma mudança não foi aceita pelo servidor.');
        }
        if (failed) break;
      }
      if (!failed) await pushHist(S);
    } catch (e) { console.warn('sync', e); failed = true; }
    finally {
      busy = false; persist();
      if (failed) { backoff = Math.min(60000, (backoff || 4000) * 2); queue(backoff); }
      else { backoff = 0; if (again) queue(300); }
      A.status(failed ? 'pendente' : 'ok');
    }
  }
  // histórico de progresso: só acrescenta
  async function pushHist(S) {
    S.histSent ||= {};
    for (const [bid, h] of Object.entries(S.hist || {})) {
      if (!UUID.test(bid)) continue;
      const from = S.histSent[bid] || 0, rows = h.filter(([t]) => t > from).slice(-50).map(([t, pc]) => ({ user_id: S.me, book_id: bid, at: iso(t), pct: Math.min(100, Math.max(0, Math.round(pc * 100) / 100)) }));
      if (!rows.length) continue;
      const { error } = await sb.from('progress_history').insert(rows);
      if (error) { if (retryable(error)) throw error; console.warn('hist', error); }
      S.histSent[bid] = h[h.length - 1][0];
    }
  }
  const queue = (ms = 1200) => { clearTimeout(timer); timer = setTimeout(sync, ms); };
  addEventListener('online', () => queue(500));

  /* ---------- carga inicial ---------- */
  async function all(t, order, f = q => q) {
    const out = [];
    for (let i = 0; ; i += 1000) {
      const { data, error } = await f(sb.from(t).select('*')).order(order).range(i, i + 999);
      if (error) throw error;
      out.push(...data); if (data.length < 1000) return out;
    }
  }
  async function load() {
    const S = A.S(), me = S.me;
    const one = async q => { const { data, error } = await q; if (error) throw error; return data; };
    const [profiles, books, club, progress, marks, reactions, replies, bms, notices, stats, ratings, votes] = await Promise.all([
      all('profiles', 'joined_at'), all('books', 'created_at'), one(sb.from('club').select('*').maybeSingle()), all('progress', 'updated_at'),
      all('marks', 'created_at'), all('reactions', 'created_at'), all('replies', 'created_at'), all('bookmarks', 'created_at'),
      one(sb.from('notices').select('*').order('created_at', { ascending: false }).limit(60)), one(sb.from('reading_stats').select('data').maybeSingle()),
      all('ratings', 'updated_at'), all('book_votes', 'created_at'),
    ]);
    if (!profiles.some(p => p.id === me)) return false; // não é (mais) do clube
    S.members = profiles.map(F.profile);
    const meP = S.members.find(m => m.id === me); S.admin = meP.role === 'admin';
    const oldBooks = Object.fromEntries(S.books.map(b => [b.id, b]));
    S.books = books.map(r => { const b = F.book(r), o = oldBooks[b.id]; if (o) { b.meta = o.meta; if (!b.coverImg && o.coverImg) b.coverImg = o.coverImg; } return b; });
    S.club.name = 'Clube do Livro';
    if (club) { S.club.meet = { date: club.meet_date || '', time: (club.meet_time || '').slice(0, 5), place: str(club.meet_place, 80) }; S.club.started = ts(club.started_at); S.monthBook = club.month_book; S.club.season = cleanSeason(club.season); }
    if (!S.books.some(b => b.id === S.monthBook)) S.monthBook = S.books[0]?.id || null;
    S.progress = {};
    for (const r of progress) (S.progress[r.user_id] ||= {})[r.book_id] = F.progress(r);
    const byId = {};
    S.marks = marks.map(r => byId[r.id] = { ...F.mark(r), reactions: {}, replies: [] });
    for (const r of reactions) { const m = byId[r.mark_id]; if (m && A.emojiOk(r.emoji)) { const a = m.reactions[r.emoji] ||= []; if (!a.includes(r.user_id)) a.push(r.user_id); } }
    for (const r of replies) byId[r.mark_id]?.replies.push(F.reply(r));
    S.bm = bms.map(F.bookmark);
    S.votes = votes.map(F.vote);
    S.ratings = {};
    for (const r of ratings) if (UUID.test(r.book_id || '') && UUID.test(r.user_id || '')) (S.ratings[r.book_id] ||= {})[r.user_id] = F.rating(r);
    S.notices = [...notices.map(F.notice), ...S.notices.filter(n => !n.shared)];
    const d = stats?.data;
    if (d && typeof d === 'object') {
      if (d.stats && typeof d.stats === 'object') S.stats = { ms: {}, days: {}, ...d.stats };
      if (d.set && typeof d.set === 'object') Object.assign(S.set, d.set);
      if (d.seenAtt && typeof d.seenAtt === 'object') S.seenAtt = d.seenAtt;
      S.spoil = !!d.spoil;
    }
    // histórico: o meu de todos os livros; o dos outros só do livro do mês (linha do tempo)
    const [mineH, othersH] = await Promise.all([
      all('progress_history', 'at', q => q.eq('user_id', me)),
      S.monthBook ? all('progress_history', 'at', q => q.eq('book_id', S.monthBook).neq('user_id', me)) : [],
    ]);
    S.hist = {}; S.histSent = {}; S.histAll = {};
    for (const r of mineH) { (S.hist[r.book_id] ||= []).push([ts(r.at), +r.pct || 0]); S.histSent[r.book_id] = Math.max(S.histSent[r.book_id] || 0, ts(r.at)); }
    for (const r of othersH) ((S.histAll[r.book_id] ||= {})[r.user_id] ||= []).push([ts(r.at), +r.pct || 0]);
    last = snapOf(own(S)); persist();
    return true;
  }

  /* ---------- tempo real ---------- */
  let chan;
  // linha da própria pessoa vinda de fora (outro aparelho ou o eco do envio): aplica se não há mudança local pendente
  function mineMerge(t, k, row, del, apply) {
    const L = last[t] ||= new Map(), prev = L.get(k);
    const cur = own(A.S())[t].get(k), pending = (cur ? ser(cur) : null) !== (prev?.s ?? null);
    if (del) L.delete(k); else L.set(k, { s: ser(row), pk: pkOf(t, row) });
    if (!pending) apply();
    persist();
  }
  function onChange(t, pl) {
    if (window.__cdlDebug) console.log('rt', t, pl.eventType, JSON.stringify(pl.new || {}).slice(0, 80));
    const S = A.S(), me = S.me; if (!me) return;
    const ev = pl.eventType, n = pl.new || {}, o = pl.old || {}, del = ev === 'DELETE', r = del ? o : n;
    let info = { t, ev };
    switch (t) {
      case 'profiles': {
        const id = r.id; if (!UUID.test(id || '')) return;
        if (del) { if (id === me) return A.kicked(); S.members = S.members.filter(m => m.id !== id); break; }
        const p = F.profile(n), ex = S.members.find(m => m.id === id);
        if (id === me) {
          mineMerge('profiles', id, T.profiles(p), false, () => Object.assign(ex, { name: p.name, color: p.color, img: p.img, also: p.also }));
          ex.role = p.role; S.admin = p.role === 'admin';
        } else ex ? Object.assign(ex, p) : (S.members.push(p), info.joined = p);
        break;
      }
      case 'books': {
        if (!UUID.test(r.id || '')) return;
        const apply = () => {
          const i = S.books.findIndex(b => b.id === r.id);
          if (del) { if (i >= 0) S.books.splice(i, 1); return; }
          const b = F.book(n); if (i >= 0) { const ob = S.books[i]; b.meta = ob.meta; if (!b.coverImg) b.coverImg = ob.coverImg; S.books[i] = Object.assign(ob, b); } else S.books.push(b);
        };
        S.admin ? mineMerge('books', r.id, del ? null : T.books(F.book(n)), del, apply) : apply();
        break;
      }
      case 'club': {
        if (del) return;
        const apply = () => { S.monthBook = n.month_book || S.monthBook; S.club.meet = { date: n.meet_date || '', time: (n.meet_time || '').slice(0, 5), place: str(n.meet_place, 80) }; S.club.season = cleanSeason(n.season); };
        if (S.admin) { const tmp = { monthBook: n.month_book, club: { meet: { date: n.meet_date || '', time: (n.meet_time || '').slice(0, 5), place: str(n.meet_place, 80) }, season: cleanSeason(n.season) } }; mineMerge('club', 1, T.club(tmp), false, apply); } else apply();
        break;
      }
      case 'progress': {
        if (!UUID.test(r.user_id || '') || !UUID.test(r.book_id || '')) return;
        const before = S.progress[r.user_id]?.[r.book_id]?.pos;
        const apply = () => { const u = S.progress[r.user_id] ||= {}; if (del) delete u[r.book_id]; else u[r.book_id] = Object.assign(u[r.book_id] || {}, F.progress(n)); };
        r.user_id === me ? mineMerge('progress', r.book_id, del ? null : T.progress(me, r.book_id, F.progress(n)), del, apply) : apply();
        info.user = r.user_id;
        // a minha posição mudou por outro aparelho: o leitor aberto aqui pula para lá
        if (r.user_id === me && !del && S.progress[me]?.[r.book_id]?.pos !== before) info.myProg = r.book_id;
        break;
      }
      case 'marks': {
        if (!UUID.test(r.id || '')) return;
        const ex = S.marks.find(m => m.id === r.id);
        const apply = () => {
          if (del) { S.marks = S.marks.filter(m => m.id !== r.id); return; }
          const m = F.mark(n);
          if (ex) { if (m.pos == null) delete m.pos; Object.assign(ex, m); } else { const nm = { ...m, reactions: {}, replies: [] }; S.marks.push(nm); A.resolve(nm); info.mark = nm; }
        };
        const mine = del ? ex?.userId === me : n.user_id === me;
        mine ? mineMerge('marks', r.id, del ? null : T.marks(F.mark(n)), del, apply) : apply();
        break;
      }
      case 'replies': {
        if (!UUID.test(r.id || '')) return;
        const host = del ? S.marks.find(m => m.replies.some(x => x.id === r.id)) : S.marks.find(m => m.id === n.mark_id);
        if (!host) return;
        const apply = () => {
          const i = host.replies.findIndex(x => x.id === r.id);
          if (del) { if (i >= 0) host.replies.splice(i, 1); return; }
          const rp = F.reply(n); i >= 0 ? Object.assign(host.replies[i], rp) : (host.replies.push(rp), info.reply = { mark: host, reply: rp });
        };
        const mine = del ? host.replies.find(x => x.id === r.id)?.userId === me : n.user_id === me;
        mine ? mineMerge('replies', r.id, del ? null : T.replies(F.reply(n), n.mark_id), del, apply) : apply();
        break;
      }
      case 'reactions': {
        const m = S.marks.find(x => x.id === r.mark_id); if (!m || !A.emojiOk(r.emoji) || !UUID.test(r.user_id || '')) return;
        const apply = () => { const a = m.reactions[r.emoji] ||= []; const i = a.indexOf(r.user_id); if (del) { if (i >= 0) a.splice(i, 1); } else if (i < 0) { a.push(r.user_id); info.react = { mark: m, emoji: r.emoji, user: r.user_id }; } };
        r.user_id === me ? mineMerge('reactions', r.mark_id + '|' + r.emoji, del ? null : T.reactions(r.mark_id, r.emoji, me), del, apply) : apply();
        break;
      }
      case 'ratings': {
        if (!UUID.test(r.user_id || '') || !UUID.test(r.book_id || '')) return;
        const apply = () => { const by = (S.ratings ||= {})[r.book_id] ||= {}; if (del) delete by[r.user_id]; else by[r.user_id] = F.rating(n); };
        r.user_id === me ? mineMerge('ratings', r.book_id, del ? null : T.ratings(me, r.book_id, F.rating(n)), del, apply) : apply();
        info.user = r.user_id;
        break;
      }
      case 'book_votes': {
        if (!UUID.test(r.id || '')) return;
        const apply = () => { S.votes ||= []; const i = S.votes.findIndex(v => v.id === r.id); if (del) { if (i >= 0) S.votes.splice(i, 1); } else if (i >= 0) S.votes[i] = F.vote(n); else S.votes.push(F.vote(n)); };
        S.admin ? mineMerge('book_votes', r.id, del ? null : T.book_votes(F.vote(n)), del, apply) : apply();
        break;
      }
      case 'notices': {
        if (!UUID.test(r.id || '')) return;
        const apply = () => { const i = S.notices.findIndex(x => x.id === r.id); if (del) { if (i >= 0) S.notices.splice(i, 1); } else if (i < 0) { const x = F.notice(n); S.notices.unshift(x); info.notice = x; } };
        S.admin ? mineMerge('notices', r.id, del ? null : T.notices(F.notice(n)), del, apply) : apply();
        break;
      }
      default: return;
    }
    A.changed(info);
  }
  function subscribe() {
    const me = A.S().me;
    if (chan) sb.removeChannel(chan);
    chan = sb.channel('clube', { config: { private: true, presence: { key: me } } });
    for (const t of ['profiles', 'books', 'club', 'progress', 'marks', 'reactions', 'replies', 'notices', 'ratings', 'book_votes'])
      chan.on('postgres_changes', { event: '*', schema: 'public', table: t }, pl => { try { onChange(t, pl); } catch (e) { console.warn('tempo real', t, e); } });
    chan.on('presence', { event: 'sync' }, () => { const on = new Set(Object.keys(chan.presenceState())); A.S().members.forEach(m => m.now = m.id !== me && on.has(m.id)); A.changed({ t: 'presence' }); });
    chan.subscribe(async st => {
      if (st === 'SUBSCRIBED') { if (A.S().set.presence !== false) await chan.track({ at: Date.now() }); A.status('ok'); }
      else if (st === 'CHANNEL_ERROR' || st === 'TIMED_OUT') A.status('offline');
    });
  }
  const setPresence = on => chan && (on ? chan.track({ at: Date.now() }) : chan.untrack());
  // "visto por último": no máximo a cada 10 minutos
  let seenT = 0;
  const touchSeen = () => { const S = A.S(); if (!S.me || Date.now() - seenT < 600000) return; seenT = Date.now(); sb.from('profiles').update({ seen_at: iso() }).eq('id', S.me).then(({ error }) => error && console.warn('visto', error)); };

  /* ---------- livros no Storage ---------- */
  async function upload(id, type, buf) {
    const path = `${id}.${type}`;
    const { error } = await sb.storage.from('books').upload(path, new Blob([buf]), { contentType: 'application/octet-stream', upsert: false });
    if (error) throw error;
    return path;
  }
  async function download(path) {
    const { data, error } = await sb.storage.from('books').download(path);
    if (error) throw error;
    return data.arrayBuffer();
  }

  /* ---------- administração ---------- */
  const CODE_ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const newCode = () => { const a = new Uint32Array(10); crypto.getRandomValues(a); return [...a].map(x => CODE_ABC[x % CODE_ABC.length]).join(''); };
  const admin = {
    invites: async () => { const { data, error } = await sb.from('invites').select('*').order('created_at', { ascending: false }).limit(50); if (error) throw error; return data; },
    createInvite: async (days = 30, uses = 30) => { const code = newCode(); const { error } = await sb.from('invites').insert({ code, created_by: A.S().me, expires_at: iso(Date.now() + days * 864e5), max_uses: uses }); if (error) throw error; return code; },
    setInvite: async (code, active) => { const { error } = await sb.from('invites').update({ active }).eq('code', code); if (error) throw error; },
    setAvatar: async (id, avatar) => { const { error } = await sb.from('profiles').update({ avatar: isAvatar(avatar) ? avatar : null }).eq('id', id); if (error) throw error; },
    setRole: async (id, role) => { const { error } = await sb.from('profiles').update({ role }).eq('id', id); if (error) throw error; },
    removeMember: async id => { const { error } = await sb.from('profiles').delete().eq('id', id); if (error) throw error; },
    // conta criada pelo admin, já confirmada (função no servidor, que guarda a chave secreta)
    createMember: async (email, name, password) => {
      const { data, error } = await sb.functions.invoke('criar-membro', { body: { email, name, password } });
      if (error) { let code = ''; try { code = (await error.context?.json())?.error || ''; } catch { } throw new Error(code || 'falhou'); }
      return data;
    },
    removeMark: async id => { const { error } = await sb.from('marks').delete().eq('id', id); if (error) throw error; },
  };

  /* ---------- entrada ---------- */
  const site = () => location.origin + location.pathname;
  const msg = e => {
    const m = (e?.message || '') + ' ' + (e?.code || '');
    if (/invalid login|invalid_credentials/i.test(m)) return 'E-mail ou senha incorretos.';
    if (/not confirmed|email_not_confirmed/i.test(m)) return 'Confirme seu e-mail antes de entrar: abra o link que enviamos.';
    if (/Database error|convite_invalido|unexpected_failure/i.test(m)) return 'Convite inválido, vencido ou esgotado. Peça um novo ao administrador.';
    if (/already registered|user_already_exists/i.test(m)) return 'Este e-mail já tem conta. Use "Entrar".';
    if (/over_email_send_rate_limit|email rate limit/i.test(m)) return 'O clube atingiu o limite de e-mails de confirmação por hora (vale para todo mundo, não só para você). Tente de novo daqui a uma hora.';
    if (/only request this after|request this once every/i.test(m)) return 'Espere um minuto antes de pedir outro e-mail.';
    if (/rate limit|too many/i.test(m)) return 'Muitas tentativas. Espere alguns minutos e tente de novo.';
    if (/weak|password should/i.test(m)) return 'Senha fraca. Use pelo menos 8 caracteres, misturando letras e números.';
    if (/fetch|network/i.test(m)) return 'Sem conexão com o servidor. Confira a internet.';
    return 'Não deu certo agora. Tente de novo em instantes.';
  };
  const auth = {
    session: async () => (await sb.auth.getSession()).data.session,
    signIn: (email, password) => sb.auth.signInWithPassword({ email, password }),
    signUp: (email, password, invite, name) => sb.auth.signUp({ email, password, options: { data: { invite, name }, emailRedirectTo: site() } }),
    checkInvite: async code => { const { data, error } = await sb.rpc('check_invite', { p_code: code }); if (error) throw error; return !!data; },
    reset: email => sb.auth.resetPasswordForEmail(email, { redirectTo: site() }),
    newPassword: password => sb.auth.updateUser({ password, data: { temp_pw: false } }),
    signOut: async () => { if (chan) { sb.removeChannel(chan); chan = null; } clearTimeout(timer); last = {}; try { localStorage.removeItem(LKEY); } catch { } await sb.auth.signOut(); },
    leave: async () => { await sync(); const { error } = await sb.rpc('leave_club'); if (error) throw error; },
    on: f => sb.auth.onAuthStateChange(f),
    msg,
  };

  // começa: envia o que ficou pendente (offline) e depois baixa o estado do clube
  async function start(me) {
    restore(me);
    if (Object.keys(last).length) { try { await sync(); } catch (e) { console.warn(e); } }
    const ok = await load();
    if (ok) { subscribe(); touchSeen(); }
    return ok;
  }
  // ao voltar para o app (ou a internet voltar), confere se li em outro aparelho nesse meio tempo
  let hiddenAt = 0;
  async function refreshMine() {
    const S = A.S(); if (!S.me) return;
    try { await sync(); } catch { }
    const { data, error } = await sb.from('progress').select('*').eq('user_id', S.me);
    if (error) { console.warn('progresso', error); return; }
    for (const row of data || []) onChange('progress', { eventType: 'UPDATE', new: row });
  }
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) { touchSeen(); queue(200); if (Date.now() - hiddenAt > 15000) refreshMine(); }
    else { hiddenAt = Date.now(); sync(); }
  });
  addEventListener('online', () => refreshMine());

  return { sb, auth, start, load, queue, sync, refreshMine, upload, download, admin, setPresence, isUUID: s => UUID.test(s || ''), _own: own, _ser: ser };
};
