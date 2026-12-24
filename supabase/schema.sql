-- =====================================================================
-- Clube do Livro: banco de dados (Supabase / Postgres)
-- Cole tudo no SQL Editor do Supabase e clique em "Run". Pode rodar de novo
-- sem perder dados: ele só cria o que ainda não existe e reaplica as regras.
--
-- Segurança, em resumo:
--   * Só entra quem tem convite válido: a conta é criada só se o código existir,
--     estiver ativo e dentro do prazo (gatilho em auth.users).
--   * Todas as tabelas têm RLS: só membros leem os dados do clube; cada membro
--     cria, altera e apaga só o que é seu; o administrador cuida do resto.
--   * Marcadores de página e tempo de leitura são privados de cada pessoa.
--   * E-mails ficam só no Auth do Supabase: nenhum membro vê o e-mail de outro.
--   * Limites de tamanho e formato em todo campo, para impedir abuso e
--     conteúdo malicioso (cores, imagens e links são conferidos no banco).
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------- tabelas ----------
create table if not exists public.club (
  id          int primary key default 1 check (id = 1),
  name        text not null default 'Clube do Livro' check (char_length(name) between 1 and 60),
  month_book  uuid,
  meet_date   date,
  meet_time   time,
  meet_place  text check (char_length(meet_place) <= 80),
  season      jsonb check (season is null or (jsonb_typeof(season) = 'object' and pg_column_size(season) <= 2048)),
  started_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- "também estou lendo": livros paralelos de cada membro (só título e autor, sem progresso)
create or replace function public.valid_also(v jsonb) returns boolean
language sql immutable as
$$
  select jsonb_typeof(v) = 'array' and jsonb_array_length(v) <= 12
    and not exists (
      select 1 from jsonb_array_elements(v) e
      where jsonb_typeof(e) <> 'object'
         or jsonb_typeof(e->'t') <> 'string'
         or char_length(btrim(e->>'t')) not between 1 and 120
         or (e ? 'a' and (jsonb_typeof(e->'a') <> 'string' or char_length(e->>'a') > 80))
         or (select count(*) from jsonb_object_keys(e)) > 2
         or exists (select 1 from jsonb_object_keys(e) k where k not in ('t', 'a'))
    )
$$;

create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  name       text not null check (char_length(btrim(name)) between 1 and 40),
  color      text not null default '#3C5A6E' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  avatar     text check (avatar is null or avatar ~ '^img/m[1-8]\.jpg$'
                 or (avatar ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' and octet_length(avatar) <= 150000)),
  role       text not null default 'member' check (role in ('member', 'admin')),
  joined_at  timestamptz not null default now(),
  seen_at    timestamptz not null default now(),
  also       jsonb not null default '[]'::jsonb constraint profiles_also_ok check (public.valid_also(also))
);
-- bancos criados antes desta coluna
alter table public.profiles add column if not exists also jsonb not null default '[]'::jsonb;

create table if not exists public.invites (
  code        text primary key check (code ~ '^[A-Z0-9]{6,20}$'),
  created_by  uuid references public.profiles (id) on delete set null,
  created_at  timestamptz not null default now(),
  expires_at  timestamptz default (now() + interval '30 days'),
  max_uses    int not null default 30 check (max_uses between 1 and 500),
  uses        int not null default 0,
  active      boolean not null default true
);

create table if not exists public.books (
  id         uuid primary key default gen_random_uuid(),
  title      text not null check (char_length(title) between 1 and 120),
  author     text not null default '' check (char_length(author) <= 80),
  year       int check (year between -3000 and 2100),
  color      text not null default '#3C5A6E' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  blurb      text check (char_length(blurb) <= 600),
  month      text check (char_length(month) <= 40),
  notes      text check (char_length(notes) <= 4000),   -- ata / resumo do encontro (admin)
  cover      text check (cover is null or cover ~ '^img/[a-z0-9-]+\.(jpg|png)$'
                 or (cover ~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' and octet_length(cover) <= 400000)),
  src        text check (src is null or src ~ '^books/[a-z0-9-]+\.(json|epub)$'),   -- arquivo que vem junto com o site
  file_path  text check (file_path is null or file_path ~ '^[a-f0-9-]{36}\.(epub|pdf|mobi|azw3?|txt)$'), -- arquivo no Storage
  type       text not null default 'epub' check (type in ('epub', 'pdf', 'mobi', 'txt', 'json')),
  added_by   uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.progress (
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  book_id    uuid not null references public.books (id) on delete cascade,
  pos        int not null default 0 check (pos >= 0),
  pct        real not null default 0 check (pct between 0 and 100),
  ch         int check (ch >= 0),
  off        int check (off >= 0),
  max        int check (max >= 0),
  done_at    timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, book_id)
);

create table if not exists public.progress_history (
  id       bigint generated always as identity primary key,
  user_id  uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  book_id  uuid not null references public.books (id) on delete cascade,
  at       timestamptz not null default now(),
  pct      real not null check (pct between 0 and 100)
);
create index if not exists progress_history_book on public.progress_history (book_id, at);

create table if not exists public.marks (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  book_id    uuid not null references public.books (id) on delete cascade,
  ch         int not null check (ch >= 0),
  start_off  int check (start_off >= 0),
  end_off    int check (end_off >= 0),
  pos        int check (pos >= 0),
  quote      text not null default '' check (char_length(quote) <= 600),
  type       text not null check (type in ('highlight', 'comment', 'attention', 'reaction', 'underline', 'strike', 'draw')),
  color      text check (color is null or color ~ '^#[0-9A-Fa-f]{6}$'),
  body       text not null default '' check (char_length(body) <= 1000),
  link       text check (link is null or (link ~ '^https://[^\s<>"'']+$' and char_length(link) <= 300)),
  ink        jsonb check (ink is null or (jsonb_typeof(ink) = 'array' and octet_length(ink::text) <= 60000)),
  created_at timestamptz not null default now()
);
create index if not exists marks_book on public.marks (book_id, ch);

create table if not exists public.reactions (
  mark_id    uuid not null references public.marks (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  emoji      text not null check (char_length(emoji) between 1 and 12 and emoji !~ '[<>"''&;\s]'),
  created_at timestamptz not null default now(),
  primary key (mark_id, user_id, emoji)
);

create table if not exists public.replies (
  id         uuid primary key default gen_random_uuid(),
  mark_id    uuid not null references public.marks (id) on delete cascade,
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body       text not null check (char_length(btrim(body)) between 1 and 300),
  created_at timestamptz not null default now()
);

-- nota de cada membro para cada livro (1 a 5), com comentário e um destaque
create table if not exists public.ratings (
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  book_id    uuid not null references public.books (id) on delete cascade,
  stars      numeric(2,1) constraint ratings_stars_check check (stars is null or stars between 1 and 5),  -- 4,2 · 4,5 · 5
  body       text check (char_length(body) <= 600),
  fav        text check (char_length(fav) <= 300),
  updated_at timestamptz not null default now(),
  primary key (user_id, book_id),
  constraint ratings_has_something check (stars is not null or char_length(btrim(coalesce(body, ''))) > 0 or char_length(btrim(coalesce(fav, ''))) > 0)
);

-- notas do histórico lançadas pelo admin (livros de antes do app; inclui quem já saiu: fica o nome)
create table if not exists public.book_votes (
  id         uuid primary key default gen_random_uuid(),
  book_id    uuid not null references public.books (id) on delete cascade,
  member_id  uuid references public.profiles (id) on delete set null,
  name       text not null check (char_length(btrim(name)) between 1 and 40),
  stars      numeric(2,1) check (stars is null or stars between 1 and 5),
  body       text check (char_length(body) <= 600),
  fav        text check (char_length(fav) <= 300),
  created_at timestamptz not null default now()
);

create table if not exists public.bookmarks (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  book_id    uuid not null references public.books (id) on delete cascade,
  ch         int not null check (ch >= 0),
  off        int not null check (off >= 0),
  pos        int check (pos >= 0),
  snip       text check (char_length(snip) <= 120),
  created_at timestamptz not null default now()
);

create table if not exists public.notices (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid default auth.uid() references public.profiles (id) on delete set null,
  icon       text not null default 'bell' check (icon in ('bell', 'book', 'spark', 'cal')),
  title      text not null check (char_length(title) between 1 and 120),
  body       text not null default '' check (char_length(body) <= 280),
  created_at timestamptz not null default now()
);

-- tempo de leitura e preferências: só a própria pessoa vê
create table if not exists public.reading_stats (
  user_id    uuid primary key default auth.uid() references public.profiles (id) on delete cascade,
  data       jsonb not null default '{}' check (octet_length(data::text) <= 200000),
  updated_at timestamptz not null default now()
);

-- ---------- quem é membro / administrador ----------
create or replace function public.is_member() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.profiles where id = auth.uid()) $$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin') $$;

-- ---------- cadastro só com convite ----------
-- Roda dentro do cadastro do Supabase Auth. Se o convite não vale, o cadastro inteiro é recusado.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as
$$
declare
  v_code text := upper(btrim(coalesce(new.raw_user_meta_data ->> 'invite', '')));
  v_name text := left(btrim(coalesce(new.raw_user_meta_data ->> 'name', '')), 40);
  v_inv  public.invites;
  v_first boolean;
  v_colors text[] := array['#3C5A6E','#C85A32','#4E6E58','#9B4D6C','#B07D2B','#5C4B8A','#2F7A78','#A2453C'];
begin
  select * into v_inv from public.invites
   where code = v_code and active and uses < max_uses and (expires_at is null or expires_at > now())
   for update;
  if not found then
    raise exception 'convite_invalido' using errcode = 'P0001';
  end if;
  if char_length(v_name) < 1 then v_name := split_part(new.email, '@', 1); end if;
  update public.invites set uses = uses + 1 where code = v_code;
  -- a primeira pessoa a entrar vira administradora
  select not exists (select 1 from public.profiles) into v_first;
  insert into public.profiles (id, name, color, role)
  values (new.id, left(v_name, 40), v_colors[1 + floor(random() * 8)::int], case when v_first then 'admin' else 'member' end);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- confere o convite antes do cadastro (para a tela dizer "código inválido" na hora)
create or replace function public.check_invite(p_code text) returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.invites where code = upper(btrim(p_code)) and active and uses < max_uses and (expires_at is null or expires_at > now())) $$;

-- sair do clube: apaga o próprio perfil (e com ele marcações, respostas e progresso)
create or replace function public.leave_club() returns void
language sql security definer set search_path = public as
$$ delete from public.profiles where id = auth.uid() and role <> 'admin' $$;

-- ---------- proteções extras ----------
-- ninguém muda o próprio papel; só o admin, e o clube nunca fica sem admin
create or replace function public.guard_profile() returns trigger
language plpgsql security definer set search_path = public as
$$
begin
  if tg_op = 'UPDATE' then
    if new.id <> old.id then raise exception 'nao_permitido'; end if;
    if new.role <> old.role then
      if not public.is_admin() then raise exception 'nao_permitido'; end if;
      if old.role = 'admin' and new.role <> 'admin' and (select count(*) from public.profiles where role = 'admin') <= 1 then
        raise exception 'ultimo_admin';
      end if;
    end if;
    -- a lista "também estou lendo" é de cada um: nem o admin muda a de outra pessoa
    if new.also is distinct from old.also and new.id <> auth.uid() then raise exception 'nao_permitido'; end if;
    new.joined_at := old.joined_at;
  elsif tg_op = 'DELETE' then
    if old.role = 'admin' and (select count(*) from public.profiles where role = 'admin') <= 1 then
      raise exception 'ultimo_admin';
    end if;
  end if;
  return coalesce(new, old);
end;
$$;
drop trigger if exists guard_profile on public.profiles;
create trigger guard_profile before update or delete on public.profiles
  for each row execute function public.guard_profile();

-- dono e data de criação não podem ser trocados depois
create or replace function public.keep_owner() returns trigger
language plpgsql as
$$
begin
  new.user_id := old.user_id;
  if to_jsonb(new) ? 'created_at' then new.created_at := old.created_at; end if;
  return new;
end;
$$;

-- freio contra spam: no máximo N linhas por minuto por pessoa
create or replace function public.rate_limit() returns trigger
language plpgsql security definer set search_path = public as
$$
declare n int; lim int := tg_argv[0]::int;
begin
  execute format('select count(*) from public.%I where user_id = $1 and created_at > now() - interval ''1 minute''', tg_table_name)
    into n using new.user_id;
  if n >= lim then raise exception 'muitas_acoes_aguarde' using errcode = 'P0001'; end if;
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['marks', 'replies', 'bookmarks', 'reactions', 'ratings'] loop
    execute format('drop trigger if exists keep_owner on public.%I', t);
    execute format('create trigger keep_owner before update on public.%I for each row execute function public.keep_owner()', t);
  end loop;
end $$;
drop trigger if exists rate_marks on public.marks;
create trigger rate_marks before insert on public.marks for each row execute function public.rate_limit('30');
drop trigger if exists rate_replies on public.replies;
create trigger rate_replies before insert on public.replies for each row execute function public.rate_limit('20');
drop trigger if exists rate_reactions on public.reactions;
create trigger rate_reactions before insert on public.reactions for each row execute function public.rate_limit('60');

create or replace function public.touch() returns trigger language plpgsql as
$$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists touch_progress on public.progress;
create trigger touch_progress before insert or update on public.progress for each row execute function public.touch();
drop trigger if exists touch_club on public.club;
create trigger touch_club before update on public.club for each row execute function public.touch();
drop trigger if exists touch_stats on public.reading_stats;
create trigger touch_stats before insert or update on public.reading_stats for each row execute function public.touch();
drop trigger if exists touch_ratings on public.ratings;
create trigger touch_ratings before insert or update on public.ratings for each row execute function public.touch();

-- ---------- RLS (regras de acesso no banco) ----------
alter table public.club             enable row level security;
alter table public.profiles         enable row level security;
alter table public.invites          enable row level security;
alter table public.books            enable row level security;
alter table public.progress         enable row level security;
alter table public.progress_history enable row level security;
alter table public.marks            enable row level security;
alter table public.reactions        enable row level security;
alter table public.replies          enable row level security;
alter table public.bookmarks        enable row level security;
alter table public.notices          enable row level security;
alter table public.reading_stats    enable row level security;
alter table public.ratings          enable row level security;
alter table public.book_votes       enable row level security;

-- visitantes sem login não acessam nada
revoke all on all tables in schema public from anon;
revoke all on all functions in schema public from anon, public;
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
grant execute on function public.is_member(), public.is_admin(), public.leave_club() to authenticated;
grant execute on function public.check_invite(text) to anon, authenticated;

do $$
declare r record;
begin
  -- recria as regras do zero, para o script poder rodar de novo
  for r in select policyname, tablename from pg_policies where schemaname = 'public' loop
    execute format('drop policy %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

-- clube: membros leem; admin altera
create policy club_read  on public.club for select to authenticated using (public.is_member());
create policy club_admin on public.club for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- perfis: membros veem nome, cor e foto uns dos outros; cada um altera o seu; admin altera e remove
create policy prof_read   on public.profiles for select to authenticated using (public.is_member());
create policy prof_self   on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy prof_admin  on public.profiles for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy prof_remove on public.profiles for delete to authenticated using (public.is_admin() and id <> auth.uid());

-- convites: só o admin vê e mexe
create policy inv_admin on public.invites for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- livros: membros leem; admin cadastra, altera e apaga
create policy books_read  on public.books for select to authenticated using (public.is_member());
create policy books_ins   on public.books for insert to authenticated with check (public.is_admin());
create policy books_upd   on public.books for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy books_del   on public.books for delete to authenticated using (public.is_admin());

-- progresso: todos do clube veem; cada um grava só o seu
create policy prog_read on public.progress for select to authenticated using (public.is_member());
create policy prog_ins  on public.progress for insert to authenticated with check (user_id = auth.uid() and public.is_member());
create policy prog_upd  on public.progress for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy prog_del  on public.progress for delete to authenticated using (user_id = auth.uid());
create policy hist_read on public.progress_history for select to authenticated using (public.is_member());
create policy hist_ins  on public.progress_history for insert to authenticated with check (user_id = auth.uid() and public.is_member());

-- marcações, reações e respostas: todos do clube veem; cada um cria e altera o seu; admin pode apagar
create policy marks_read on public.marks for select to authenticated using (public.is_member());
create policy marks_ins  on public.marks for insert to authenticated with check (user_id = auth.uid() and public.is_member());
create policy marks_upd  on public.marks for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy marks_del  on public.marks for delete to authenticated using (user_id = auth.uid() or public.is_admin());
create policy reac_read  on public.reactions for select to authenticated using (public.is_member());
create policy reac_ins   on public.reactions for insert to authenticated with check (user_id = auth.uid() and public.is_member());
create policy reac_del   on public.reactions for delete to authenticated using (user_id = auth.uid());
create policy rep_read   on public.replies for select to authenticated using (public.is_member());
create policy rep_ins    on public.replies for insert to authenticated with check (user_id = auth.uid() and public.is_member());
create policy rep_upd    on public.replies for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy rep_del    on public.replies for delete to authenticated using (user_id = auth.uid() or public.is_admin());

-- marcadores de página: privados
create policy bm_own on public.bookmarks for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_member());

-- avisos: membros leem; admin publica e apaga
create policy not_read on public.notices for select to authenticated using (public.is_member());
create policy not_ins  on public.notices for insert to authenticated with check (public.is_admin() and user_id = auth.uid());
create policy not_del  on public.notices for delete to authenticated using (public.is_admin());

-- estatísticas: privadas
create policy rat_read on public.ratings for select to authenticated using (public.is_member());
create policy rat_ins  on public.ratings for insert to authenticated with check (user_id = auth.uid() and public.is_member());
create policy rat_upd  on public.ratings for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy rat_del  on public.ratings for delete to authenticated using (user_id = auth.uid());
create policy votes_read  on public.book_votes for select to authenticated using (public.is_member());
create policy votes_admin on public.book_votes for all to authenticated using (public.is_admin()) with check (public.is_admin());
create policy stats_own on public.reading_stats for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid() and public.is_member());

-- ---------- arquivos dos livros (Storage) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('books', 'books', false, 41943040, array['application/epub+zip', 'application/pdf', 'application/x-mobipocket-ebook', 'application/vnd.amazon.ebook', 'text/plain', 'application/octet-stream'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists books_files_read on storage.objects;
drop policy if exists books_files_write on storage.objects;
drop policy if exists books_files_update on storage.objects;
drop policy if exists books_files_delete on storage.objects;
create policy books_files_read   on storage.objects for select to authenticated using (bucket_id = 'books' and public.is_member());
create policy books_files_write  on storage.objects for insert to authenticated with check (bucket_id = 'books' and public.is_admin());
create policy books_files_update on storage.objects for update to authenticated using (bucket_id = 'books' and public.is_admin());
create policy books_files_delete on storage.objects for delete to authenticated using (bucket_id = 'books' and public.is_admin());

-- ---------- tempo real ----------
-- avisos de novas marcações, respostas, progresso etc. (o Supabase aplica as mesmas regras de RLS)
do $$
declare t text;
begin
  foreach t in array array['club', 'profiles', 'books', 'progress', 'marks', 'reactions', 'replies', 'notices', 'ratings', 'book_votes'] loop
    if not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
alter table public.reactions replica identity full;   -- para o app saber qual reação foi removida
alter table public.marks     replica identity full;
alter table public.replies   replica identity full;

-- quem está lendo agora (canal privado: só membros entram)
drop policy if exists club_presence_read on realtime.messages;
drop policy if exists club_presence_write on realtime.messages;
create policy club_presence_read  on realtime.messages for select to authenticated using (realtime.topic() = 'clube' and public.is_member());
create policy club_presence_write on realtime.messages for insert to authenticated with check (realtime.topic() = 'clube' and public.is_member());

-- ---------- dados iniciais ----------
insert into public.club (id) values (1) on conflict (id) do nothing;
-- tema da época (escolhido pelo admin; o banco limita tamanho e formato)
alter table public.club add column if not exists season jsonb check (season is null or (jsonb_typeof(season) = 'object' and pg_column_size(season) <= 2048));

-- a estante começa vazia: o admin sobe os livros pelo app

-- o primeiro convite (só é criado se ainda não existe nenhum)
insert into public.invites (code, max_uses, expires_at)
select upper(substr(translate(encode(gen_random_bytes(12), 'base64'), '+/=01OIl', ''), 1, 10)), 50, now() + interval '60 days'
where not exists (select 1 from public.invites);

-- mostra o código para você copiar
select code as seu_codigo_de_convite, expires_at as vale_ate from public.invites where active order by created_at limit 1;
