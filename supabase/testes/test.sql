\set ON_ERROR_STOP on
\pset pager off
\o /dev/null
-- função de teste: roda um comando e devolve OK, linhas afetadas ou a mensagem de erro
create schema t;
create function t.try(q text) returns text language plpgsql as $$
declare n bigint;
begin
  execute q; get diagnostics n = row_count; return 'OK ' || n;
exception when others then return 'ERRO ' || sqlerrm;
end $$;
grant usage on schema t to authenticated, anon; grant execute on function t.try(text) to authenticated, anon;
create table t.res (id serial, caso text, esperado text, obtido text);
grant all on t.res to authenticated, anon; grant usage on sequence t.res_id_seq to authenticated, anon;
create function t.ck(caso text, esperado text, obtido text) returns void language sql as $$ insert into t.res (caso, esperado, obtido) values (caso, esperado, obtido) $$;
grant execute on function t.ck(text, text, text) to authenticated, anon;

-- ---------- cadastro ----------
select code as c from public.invites limit 1 \gset
select t.ck('cadastro sem convite', 'ERRO', t.try($$insert into auth.users (email, raw_user_meta_data) values ('x@x.com', '{"name":"X"}')$$));
select t.ck('cadastro com convite errado', 'ERRO', t.try($$insert into auth.users (email, raw_user_meta_data) values ('x@x.com', '{"invite":"ERRADO123"}')$$));
insert into auth.users (id, email, raw_user_meta_data) values ('aaaaaaaa-0000-4000-8000-000000000001', 'ana@x.com', jsonb_build_object('invite', lower(:'c'), 'name', 'Ana'));
insert into auth.users (id, email, raw_user_meta_data) values ('bbbbbbbb-0000-4000-8000-000000000002', 'beto@x.com', jsonb_build_object('invite', :'c', 'name', 'Beto'));
select t.ck('primeira pessoa vira admin', 'admin', (select role from public.profiles where name = 'Ana'));
select t.ck('segunda pessoa é membro', 'member', (select role from public.profiles where name = 'Beto'));
select t.ck('convite contou usos', '2', (select uses::text from public.invites where code = :'c'));
insert into public.invites (code, expires_at) values ('VENCIDO1', now() - interval '1 day');
select t.ck('convite vencido', 'ERRO', t.try($$insert into auth.users (email, raw_user_meta_data) values ('v@x.com', '{"invite":"VENCIDO1"}')$$));
-- alguém com conta mas fora do clube (ex.: removido)
alter table auth.users disable trigger on_auth_user_created;
insert into auth.users (id, email) values ('cccccccc-0000-4000-8000-000000000003', 'carla@x.com');
alter table auth.users enable trigger on_auth_user_created;
select '00000000-0000-4000-8000-000000000001' as book \gset

-- ---------- visitante sem login ----------
set role anon;
select t.ck('anon não lê perfis', 'ERRO', t.try('select * from public.profiles'));
select t.ck('anon não lê marcações', 'ERRO', t.try('select * from public.marks'));
select t.ck('anon não lê convites', 'ERRO', t.try('select * from public.invites'));
select t.ck('anon confere convite', 'OK', t.try($$select public.check_invite('X')$$));
reset role;

-- ---------- Beto (membro) ----------
set role authenticated; set request.jwt.claim.sub = 'bbbbbbbb-0000-4000-8000-000000000002';
select t.ck('membro vê perfis', '2', (select count(*)::text from public.profiles));
select t.ck('membro não vê convites', '0', (select count(*)::text from public.invites));
select t.ck('membro não cria convite', 'ERRO', t.try($$insert into public.invites (code) values ('MEUCODIGO')$$));
select t.ck('membro não vira admin sozinho', 'ERRO', t.try($$update public.profiles set role = 'admin' where id = auth.uid()$$));
select t.ck('membro troca o próprio nome', 'OK 1', t.try($$update public.profiles set name = 'Beto B.' where id = auth.uid()$$));
select t.ck('membro não troca nome de outro', 'OK 0', t.try($$update public.profiles set name = 'Hack' where name = 'Ana'$$));
select t.ck('membro não cadastra livro', 'ERRO', t.try($$insert into public.books (title) values ('Pirata')$$));
select t.ck('membro cria marcação', 'OK 1', t.try(format($$insert into public.marks (id, book_id, ch, quote, type, body) values ('11111111-0000-4000-8000-000000000001', %L, 0, 'trecho', 'comment', 'oi')$$, :'book')));
select t.ck('membro não cria marcação no nome de outro', 'ERRO', t.try(format($$insert into public.marks (user_id, book_id, ch, quote, type) values ('aaaaaaaa-0000-4000-8000-000000000001', %L, 0, 'x', 'comment')$$, :'book')));
select t.ck('cor maliciosa recusada', 'ERRO', t.try(format($$insert into public.marks (book_id, ch, quote, type, color) values (%L, 0, 'x', 'highlight', 'red;background:url(x)')$$, :'book')));
select t.ck('link sem https recusado', 'ERRO', t.try(format($$insert into public.marks (book_id, ch, quote, type, link) values (%L, 0, 'x', 'comment', 'javascript:alert(1)')$$, :'book')));
select t.ck('foto falsa recusada', 'ERRO', t.try($$update public.profiles set avatar = 'https://evil.example/x.png' where id = auth.uid()$$));
select t.ck('foto em base64 aceita', 'OK 1', t.try($$update public.profiles set avatar = 'data:image/jpeg;base64,QUJD' where id = auth.uid()$$));
select t.ck('emoji com HTML recusado', 'ERRO', t.try($$insert into public.reactions (mark_id, emoji) values ('11111111-0000-4000-8000-000000000001', '<b>')$$));
select t.ck('reação aceita', 'OK 1', t.try($$insert into public.reactions (mark_id, emoji) values ('11111111-0000-4000-8000-000000000001', '❤️')$$));
select t.ck('marcador privado criado', 'OK 1', t.try(format($$insert into public.bookmarks (book_id, ch, off) values (%L, 3, 10)$$, :'book')));
select t.ck('progresso próprio', 'OK 1', t.try(format($$insert into public.progress (book_id, pos, pct) values (%L, 100, 1)$$, :'book')));
select t.ck('progresso de outro recusado', 'ERRO', t.try(format($$insert into public.progress (user_id, book_id, pos, pct) values ('aaaaaaaa-0000-4000-8000-000000000001', %L, 100, 1)$$, :'book')));
select t.try($$update public.marks set user_id = 'aaaaaaaa-0000-4000-8000-000000000001' where id = '11111111-0000-4000-8000-000000000001'$$);
select t.ck('dono da marcação não muda', 'bbbbbbbb-0000-4000-8000-000000000002', (select coalesce(max(user_id::text), 'sumiu') from public.marks where id = '11111111-0000-4000-8000-000000000001'));
select t.ck('não envia arquivo de livro', 'ERRO', t.try($$insert into storage.objects (bucket_id, name) values ('books', 'x.epub')$$));
set realtime.topic = 'clube';
select t.ck('membro entra na presença', 'OK 1', t.try($$insert into realtime.messages (topic) values ('clube')$$));
reset role;

-- ---------- Ana (admin) ----------
set role authenticated; set request.jwt.claim.sub = 'aaaaaaaa-0000-4000-8000-000000000001';
select t.ck('admin vê convites', 'OK', left(t.try('select * from public.invites'), 2));
select t.ck('admin cria convite', 'OK 1', t.try($$insert into public.invites (code, created_by) values ('NOVOCOD1', auth.uid())$$));
select t.ck('admin não vê marcadores dos outros', '0', (select count(*)::text from public.bookmarks));
select t.ck('admin não edita marcação dos outros', 'OK 0', t.try($$update public.marks set body = 'editado' where id = '11111111-0000-4000-8000-000000000001'$$));
select t.ck('admin não apaga reação dos outros', 'OK 0', t.try($$delete from public.reactions$$));
select t.ck('admin cadastra livro', 'OK 1', t.try($$insert into public.books (id, title, type, file_path) values ('22222222-0000-4000-8000-000000000002', 'Iracema', 'epub', '22222222-0000-4000-8000-000000000002.epub')$$));
select t.ck('caminho de arquivo inválido', 'ERRO', t.try($$insert into public.books (title, file_path) values ('X', '../../etc/passwd')$$));
select t.ck('admin envia arquivo', 'OK 1', t.try($$insert into storage.objects (bucket_id, name) values ('books', '22222222-0000-4000-8000-000000000002.epub')$$));
select t.ck('admin publica aviso', 'OK 1', t.try($$insert into public.notices (title, body) values ('Encontro', 'Sábado')$$));
select t.ck('admin não se remove', 'OK 0', t.try($$delete from public.profiles where id = auth.uid()$$));
select t.ck('único admin não perde o cargo', 'ERRO', t.try($$update public.profiles set role = 'member' where id = auth.uid()$$));
select t.ck('admin promove membro', 'OK 1', t.try($$update public.profiles set role = 'admin' where name like 'Beto%'$$));
select t.ck('admin rebaixa membro', 'OK 1', t.try($$update public.profiles set role = 'member' where name like 'Beto%'$$));
select t.ck('admin apaga marcação imprópria', 'OK 1', t.try($$delete from public.marks where id = '11111111-0000-4000-8000-000000000001'$$));
reset role;

-- ---------- Carla (tem conta, mas não é do clube) ----------
set role authenticated; set request.jwt.claim.sub = 'cccccccc-0000-4000-8000-000000000003';
select t.ck('de fora não vê perfis', '0', (select count(*)::text from public.profiles));
select t.ck('de fora não vê livros', '0', (select count(*)::text from public.books));
select t.ck('de fora não vê avisos', '0', (select count(*)::text from public.notices));
select t.ck('de fora não marca', 'ERRO', t.try(format($$insert into public.marks (book_id, ch, quote, type) values (%L, 0, 'x', 'comment')$$, :'book')));
select t.ck('de fora não baixa livro', '0', (select count(*)::text from storage.objects));
select t.ck('de fora não entra na presença', 'ERRO', t.try($$insert into realtime.messages (topic) values ('clube')$$));
select t.ck('de fora não lê o clube', '0', (select count(*)::text from public.club));
reset role;

-- ---------- freio contra spam e saída do clube ----------
set role authenticated; set request.jwt.claim.sub = 'bbbbbbbb-0000-4000-8000-000000000002';
do $$ begin for i in 1..30 loop insert into public.marks (book_id, ch, quote, type) values ('00000000-0000-4000-8000-000000000001', 0, 'x', 'highlight'); end loop; end $$;
select t.ck('31ª marcação no mesmo minuto é recusada', 'ERRO', t.try($$insert into public.marks (book_id, ch, quote, type) values ('00000000-0000-4000-8000-000000000001', 0, 'x', 'highlight')$$));
select t.ck('membro sai do clube', 'OK', left(t.try('select public.leave_club()'), 2));
reset role;
select t.ck('ao sair, as marcações vão junto', '0', (select count(*)::text from public.marks where user_id = 'bbbbbbbb-0000-4000-8000-000000000002'));
select t.ck('ao sair, o perfil some', '0', (select count(*)::text from public.profiles where id = 'bbbbbbbb-0000-4000-8000-000000000002'));

\o
select id, caso, case when obtido like esperado || '%' or obtido = esperado then 'passou' else 'FALHOU: ' || obtido end as resultado from t.res order by id;
select count(*) filter (where not (obtido like esperado || '%')) as falhas, count(*) as total from t.res;
