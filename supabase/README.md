# Supabase

This directory holds the local configuration for your Supabase project, along with the migrations, functions, and seed data you add over time. Commit it to version control, but leave out local CLI state such as `.temp/` and any file with secrets, like `functions/.env`.

Run `supabase --help` to see what the CLI can do, or read the [local development guide](https://supabase.com/docs/guides/local-development).

[Supabase](https://supabase.com) is an open source Postgres development platform.

## Função `criar-membro` (cadastro pelo administrador)

O admin cria a conta de alguém com e-mail e senha, já confirmada, sem depender do e-mail de confirmação (no plano gratuito são no máximo 2 por hora).
A chave secreta fica só no servidor (variável automática do Supabase). A função confere se quem chama é admin, cria um convite de uso único e o cadastro passa pelo gatilho `handle_new_user`.
Publicar de novo: `supabase functions deploy criar-membro --no-verify-jwt` (o login é conferido dentro da função).
