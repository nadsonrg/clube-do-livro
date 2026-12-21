// Clube do Livro — o administrador cadastra um membro com e-mail e senha.
// A conta já nasce confirmada: não depende do e-mail de confirmação (limite de 2 por hora no plano gratuito).
// A chave secreta (service role) só existe aqui no servidor; o navegador nunca a vê.
import { createClient } from 'npm:@supabase/supabase-js@2';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const out = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });
const ABC = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const code = () => Array.from(crypto.getRandomValues(new Uint32Array(12)), x => ABC[x % ABC.length]).join('');

Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return out(405, { error: 'metodo' });
  const url = Deno.env.get('SUPABASE_URL')!, secret = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  const db = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

  // 1) quem pede precisa estar logado e ser administrador
  const token = (req.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
  if (!token) return out(401, { error: 'sem_login' });
  const { data: who, error: we } = await db.auth.getUser(token);
  if (we || !who?.user) return out(401, { error: 'sem_login' });
  const { data: prof } = await db.from('profiles').select('role').eq('id', who.user.id).maybeSingle();
  if (prof?.role !== 'admin') return out(403, { error: 'nao_admin' });

  // 2) confere os dados
  let b: Record<string, unknown>;
  try { b = await req.json(); } catch { return out(400, { error: 'dados' }); }
  const email = String(b.email ?? '').trim().toLowerCase(), name = String(b.name ?? '').trim().slice(0, 40), password = String(b.password ?? '');
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i.test(email) || email.length > 254) return out(400, { error: 'email' });
  if (!name) return out(400, { error: 'nome' });
  if (password.length < 8 || password.length > 72) return out(400, { error: 'senha' });

  // 3) convite de uso único, consumido pelo cadastro (o banco só aceita contas com convite)
  const invite = code();
  const { error: ie } = await db.from('invites').insert({ code: invite, created_by: who.user.id, max_uses: 1, expires_at: new Date(Date.now() + 600e3).toISOString() });
  if (ie) return out(500, { error: 'convite' });
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name, invite, temp_pw: true } });  // senha temporária: o app pede uma nova no 1º acesso
  await db.from('invites').update({ active: false }).eq('code', invite);
  if (error) return out(/already|registered|exists/i.test(error.message) ? 409 : 400, { error: /already|registered|exists/i.test(error.message) ? 'ja_existe' : 'falhou' });
  return out(200, { ok: true, id: data.user?.id });
});
