# EletroRent

Plataforma de gestão de locação de motocicletas elétricas para a equipe da loja. O cliente não entra neste painel: recebe um link para ler e assinar o contrato.

Slogan: **Sua locação. Sob controle.**

## O que esta versão faz

- Login da equipe, com administrador e atendente.
- Cadastro real de clientes, frota e contratos, gravado no PostgreSQL.
- Reserva da moto ao abrir o contrato, locação após a assinatura e liberação na devolução ou no cancelamento.
- Link público de assinatura eletrônica, com texto congelado, hash SHA-256, data, IP e imagem da assinatura.
- Envio por WhatsApp somente pela WhatsApp Cloud API da Meta. Sem credenciais, nada é marcado como enviado.
- Dados da loja cadastrados em Configurações. Não há clientes, motos ou contratos de exemplo.

A assinatura deste sistema é eletrônica simples, com trilha de auditoria. Ela não substitui um certificado ICP-Brasil.

## Requisitos

- Node.js 20 ou superior
- Acesso ao Supabase do projeto, schema `dev`
- Docker ou o Postgres embutido, só para criar arquivo de migração

## Subir em desenvolvimento

```bash
npm install
copy apps\api\.env.example apps\api\.env
```

No `.env`, `APP_ENV` fica `development`. `DATABASE_URL` é a string Session pooler do Supabase com `schema=dev`. Troque `JWT_SECRET` por uma string longa. `APP_PUBLIC_URL` continua `http://localhost:5173`.

```bash
npm run create-admin -- --name "Seu Nome" --email "voce@loja.com" --password "Senha123"
npm run dev
```

Esse administrador nasce no schema `dev`. A produção não recebe esse cadastro.

Quando a tarefa mudar tabela, coluna ou outra estrutura:

```bash
npm run db:local
npm run db:migrate
```

`db:local` sobe um Postgres vazio na porta 5433, usado só como sombra pelo Prisma. Os dados de teste continuam no schema `dev`. O arquivo criado em `apps/api/prisma/migrations/` é o que a produção aplica depois.

- Painel: http://localhost:5173
- API: http://localhost:3333
- Saúde da API: http://localhost:3333/api/health

Antes de emitir um contrato, um administrador preenche a razão social, o CNPJ, o endereço, a cidade e o telefone em Configurações.

## Ambientes

A máquina testa no schema `dev`. A produção, no Railway, usa o schema `work` e só recebe código e estrutura. O caminho está em [docs/ambientes.md](docs/ambientes.md).

## Produção

O passo a passo de deploy, variáveis, backup e WhatsApp está em [docs/PRODUCAO.md](docs/PRODUCAO.md).

## Marca

Os arquivos SVG oficiais ficam em `brand/`:

- `icon.svg`, `favicon.svg`, `app-icon.svg`
- `icon-on-light.svg`, `icon-on-dark.svg`
- `logo-horizontal-light.svg`, `logo-horizontal-dark.svg`
- `logo-vertical-light.svg`, `logo-vertical-dark.svg`

Paleta: `#B1F36B`, `#101B24`, `#172719`, `#FFFFFF`, `#C6D0D8`.
