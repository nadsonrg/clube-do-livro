# Como colocar o Clube do Livro no ar

Tempo estimado: uns 30 minutos. Tudo no plano **gratuito** (Supabase + GitHub Pages).
Você vai precisar de duas contas: **Supabase** (banco, login e arquivos) e **GitHub** (onde o site fica).

---

## 1. Criar o projeto no Supabase

1. Entre em supabase.com → **New project**.
2. Nome: `clube-do-livro`. Região: **South America (São Paulo)**.
3. Crie uma senha forte para o banco e guarde num lugar seguro (o app não usa essa senha).
4. Plano: **Free**.

## 2. Criar as tabelas e as regras de segurança

1. No painel do projeto: **SQL Editor** → **New query**.
2. Abra o arquivo `supabase/schema.sql` deste repositório, copie **tudo**, cole e clique em **Run**.
3. No fim aparece uma linha `seu_codigo_de_convite` com um código (ex.: `K7QMP3WZ2A`).
   **Anote esse código.** Ele vale por 60 dias e para até 50 pessoas.

O script pode ser rodado de novo sem estragar nada (por exemplo, depois de uma atualização).

## 3. Configurar o login (Authentication)

Em **Authentication**:

- **Sign In / Providers → Email**: deixe **Confirm email** ligado e a senha mínima em **8** caracteres.
- **URL Configuration**:
  - **Site URL**: o endereço do site, ex.: `https://SEU-USUARIO.github.io/clube-do-livro/`
  - **Redirect URLs**: adicione o mesmo endereço, ex.: `https://SEU-USUARIO.github.io/clube-do-livro/**`

(Se você ainda não sabe o endereço, volte aqui depois do passo 6.)

## 4. Configurar o tempo real (Realtime)

Em **Realtime → Settings**, desligue **Allow public access** (acesso público aos canais).
Assim só membros logados recebem as atualizações ao vivo.

## 5. Pegar as duas informações que o site precisa

Em **Project Settings → API** (ou **API Keys**):

- **Project URL**: algo como `https://abcdefgh.supabase.co`
- **Chave pública**: a `anon` / **publishable** (começa com `eyJ...` ou `sb_publishable_...`)

> ⚠️ **NUNCA** use a chave `service_role` / **secret** (`sb_secret_...`). Ela ignora todas as regras
> de segurança. O script de publicação recusa essa chave, mas não cole ela em lugar nenhum.

A chave pública pode aparecer no site sem problema: quem protege os dados são as regras no banco (RLS).

## 6. Publicar o site no GitHub Pages

1. Crie um repositório no GitHub chamado `clube-do-livro` (**público**: no plano grátis o Pages só funciona em repositório público; os dados do clube ficam no Supabase, não no repositório).
2. Envie este projeto para ele.
3. No repositório: **Settings → Pages → Source: GitHub Actions**.
4. **Settings → Secrets and variables → Actions → aba Variables → New repository variable**:
   - `SUPABASE_URL` = o Project URL
   - `SUPABASE_ANON_KEY` = a chave pública
5. Vá em **Actions** → **Publicar no GitHub Pages** → **Run workflow** (ou faça qualquer envio para a branch `main`).
6. Quando terminar, o endereço aparece em **Settings → Pages**. Volte ao passo 3 se ainda não preencheu as URLs.

*Alternativa sem variáveis:* preencher `app/config.js` com a URL e a chave pública e enviar.

## 7. Entrar primeiro (você vira o admin)

**Faça isso logo depois de publicar**, antes de mandar o convite para alguém:

1. Abra o site → aba **Tenho convite** → seu nome, e-mail, senha e o código do passo 2.
2. Confirme o e-mail (chega um link) e entre.

A **primeira pessoa** que entra vira administradora. Depois, em **Admin** você:
- cria convites novos, copia o link para mandar no WhatsApp e desativa os antigos;
- vê os membros, torna alguém admin ou remove;
- envia os livros (EPUB, até 40 MB cada) e escolhe o livro do mês.

## 8. Instalar no celular

- **iPhone**: abra o site no **Safari** → botão **Compartilhar** → **Adicionar à Tela de Início**.
  Abrindo pelo ícone, o app fica em tela cheia, sem a barra do Safari.
- **Android**: no Chrome, menu ⋮ → **Instalar app**.

---

## O que é grátis e o que pode dar problema

Nenhuma escolha deste projeto gera cobrança. Os limites do plano gratuito do Supabase:

- **Pausa por inatividade**: se ninguém usar o app por cerca de **uma semana**, o Supabase pausa o projeto
  (avisa por e-mail antes). Para voltar, é só entrar no painel e clicar em **Restore**. Os dados não se perdem.
  Com o clube lendo toda semana, isso dificilmente acontece.
- **E-mails de confirmação**: o serviço de e-mail embutido do Supabase manda **pouquíssimos e-mails por hora**
  (o número exato aparece em **Authentication → Rate Limits**). Se várias pessoas se cadastrarem no mesmo dia,
  algumas podem não receber o link. Duas saídas:
  1. Configurar um SMTP próprio gratuito (Resend ou Brevo, por exemplo) em **Authentication → SMTP Settings**; ou
  2. Desligar **Confirm email** só durante a semana de cadastro. O código de convite continua obrigatório,
     então ninguém de fora entra. Depois ligue de novo.
- **Espaço**: 1 GB para arquivos (livros) e 500 MB de banco. Com livros de domínio público (1 a 5 MB cada),
  sobra espaço para centenas de livros.
- **Projetos**: o plano grátis permite 2 projetos ativos por conta.

Se um dia aparecer qualquer oferta de "upgrade" ou "add-on" no painel, não precisa aceitar: o app funciona sem.

## Segurança: o que já está feito

- Entrada só com **código de convite** válido + e-mail confirmado + senha (mínimo 8).
- **Regras no banco (RLS)**: cada membro só altera o que é dele (perfil, progresso, marcações, respostas, reações,
  marcadores). Admin gerencia clube, livros, avisos, convites e membros. Marcadores são privados.
  Não dá para remover o último admin.
- **Limite de ações** no banco contra abuso (comentários/reações em excesso são barrados).
- Arquivos dos livros num bucket **privado**: só membros baixam, só admin envia.
- No site: política de segurança de conteúdo (CSP), nenhuma chave secreta, entradas validadas
  e textos de outros membros sempre tratados como texto (sem HTML).

## Remover alguém de vez

**Admin → Membros → Remover** tira a pessoa do clube e apaga o que ela escreveu.
Para apagar também a conta de login: Supabase → **Authentication → Users** → a pessoa → **Delete user**.

## Atualizar o app depois

Envie as mudanças para a branch `main`: o GitHub publica sozinho em 1 ou 2 minutos.
Os celulares pegam a versão nova na próxima vez que abrirem o app.
Se o `schema.sql` mudar, rode ele de novo no SQL Editor.
