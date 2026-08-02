# AvaliaCAR

Fundação de um SaaS multiempresa para avaliações automotivas por fotos. Inclui experiência pública mobile-first, dashboard, administração, autenticação Supabase SSR, banco com RLS e storage privado.

## Início rápido

1. Copie `.env.example` para `.env.local` e preencha as chaves do Supabase.
2. No SQL Editor do Supabase, execute `supabase/migrations/202608010001_initial_schema.sql` e depois `supabase/seed.sql`.
3. Execute `npm install` e `npm run dev`.
4. Abra `http://localhost:3000/prime-auto`.

Sem variáveis do Supabase, as telas funcionam como demonstração visual com dados locais. O envio persistente e a autenticação exigem um projeto Supabase configurado.

## Variáveis

- `NEXT_PUBLIC_SUPABASE_URL`: URL pública do projeto.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: chave anon/publishable.
- `SUPABASE_SERVICE_ROLE_KEY`: somente no servidor; usada pelo endpoint público controlado.
- `APP_URL`: URL do app para redirects de autenticação.

## Rotas

- Públicas: `/prime-auto`, `/prime-auto/avaliacao`, `/acompanhar/[token]`, `/login`, `/recuperar-senha`, `/redefinir-senha`.
- Empresa: `/dashboard`, `/dashboard/solicitacoes`, `/dashboard/solicitacoes/[id]`, `/dashboard/clientes`, `/dashboard/servicos`, `/dashboard/configuracoes`.
- Plataforma: `/admin` (o middleware exige sessão; a função `is_platform_admin` sustenta a autorização no banco).

## Banco e segurança

As tabelas `companies`, `profiles`, `company_members`, `services`, `customers`, `quote_requests`, `quote_photos`, `quote_events` e `secure_quote_links` usam UUIDs, constraints, índices e RLS. O isolamento usa `company_id` e funções `security definer`. O bucket `quote-photos` é privado, limita arquivos a 8 MB e aceita JPEG, PNG e WEBP. Tokens de acompanhamento são gerados aleatoriamente e armazenados apenas como SHA-256.

O endpoint público aplica limite básico por IP, chave de idempotência, normalização do WhatsApp, allowlist de MIME e nomes aleatórios de arquivo. Para produção distribuída, substitua o rate limit em memória por Redis/KV e adicione limpeza transacional de uploads parciais.

## Perfis de teste

Crie usuários no Supabase Auth, insira o `profile` com o mesmo UUID e associe em `company_members`: `owner` gerencia empresa e serviços; `attendant` atende solicitações; `admin` administra a plataforma. Use uma segunda empresa e associe outro usuário para confirmar que consultas autenticadas não atravessam `company_id`.

## Escopo atual

Esta entrega é a fundação: as telas de gestão usam seed visual e os botões de edição ainda precisam ser ligados a Server Actions. Não inclui IA, pagamentos, agenda, automação oficial de WhatsApp ou relatórios avançados. Antes do deploy, recomenda-se criar testes E2E com Supabase local, rate limit distribuído, rotinas de limpeza de storage e convite administrativo via Edge Function protegida.
