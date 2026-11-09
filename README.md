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
- Docker, para o PostgreSQL local

## Subir em desenvolvimento

```bash
npm install
npm run db:up
copy apps\api\.env.example apps\api\.env
```

No `.env`, troque `JWT_SECRET` por uma string longa e ajuste `DATABASE_URL` se o banco não estiver em `localhost:5432`.

Se o Docker não subir, dá para usar um PostgreSQL embutido na porta 5433:

```bash
npm run db:local
```

Nesse caso a URL fica `postgresql://eletrorent:eletrorent@127.0.0.1:5433/eletrorent?schema=public`. Esse processo precisa continuar aberto. Os dados ficam em `.data/`, que não entra no git.

```bash
npm run db:migrate
npm run create-admin -- --name "Seu Nome" --email "voce@loja.com" --password "Senha123"
npm run dev
```

- Painel: http://localhost:5173
- API: http://localhost:3333
- Saúde da API: http://localhost:3333/api/health

Antes de emitir um contrato, um administrador preenche a razão social, o CNPJ, o endereço, a cidade e o telefone em Configurações.

## Produção

O passo a passo de deploy, variáveis, backup e WhatsApp está em [docs/PRODUCAO.md](docs/PRODUCAO.md).

## Marca

Os arquivos SVG oficiais ficam em `brand/`:

- `icon.svg`, `favicon.svg`, `app-icon.svg`
- `icon-on-light.svg`, `icon-on-dark.svg`
- `logo-horizontal-light.svg`, `logo-horizontal-dark.svg`
- `logo-vertical-light.svg`, `logo-vertical-dark.svg`

Paleta: `#B1F36B`, `#101B24`, `#172719`, `#FFFFFF`, `#C6D0D8`.
