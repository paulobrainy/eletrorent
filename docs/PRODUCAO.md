# Produção

Consulta em 2026-11-09, na branch `publicar_app`, a partir de `main` (`305455f`). O processo está no ar em `https://eletrorent-production.up.railway.app`. `GET /api/health` respondeu `ok: true` nesse endereço. O domínio `eletrorent.com.br` está registrado na HostGator e os registros DNS ainda não foram alterados.

## O que o domínio já resolve

O registro do domínio guarda o nome e a zona de DNS. O EletroRent é um processo Node.js. Em produção, a API em `apps/api/src/app.ts` também entrega o site e o painel gerados em `apps/web/dist`. Os dados de produção ficam no PostgreSQL do Supabase. O domínio fica pronto para apontar para o servidor em que o processo Node estiver ligado.

## Onde este aplicativo roda

O processo sobe no Railway, que executa Node.js, entrega HTTPS e mantém o serviço ligado. O banco continua no Supabase. O domínio continua registrado na HostGator.

A tabela oficial da HostGator marca Node.js como indisponível na hospedagem compartilhada: [Compatible Technologies With HostGator](https://www.hostgator.com/help/article/hg-compatible-technologies). Este repositório declara Node.js 20 ou superior. O `docker-compose.yml` continua sendo o PostgreSQL 16 da máquina de desenvolvimento.

No Railway, o repositório é o serviço. O comando de build é `npm install && npm exec -w @eletrorent/api -- prisma generate && npm run build`. O comando de início é `npm run start`. `apps/api/src/index.ts` escuta em `0.0.0.0` na porta `PORT`, que o Railway injeta. O proxy do Railway termina o HTTPS.

## Variáveis

No Railway, grave as variáveis no serviço. O processo lê o ambiente em `apps/api/src/env.ts`. O `PORT` fica o que o Railway injetar.

| Variável | Produção |
|---|---|
| `APP_ENV` | `production`. A máquina de desenvolvimento usa `development` e o schema `dev` |
| `NODE_ENV` | `production` |
| `PORT` | o valor injetado pelo Railway |
| `DATABASE_URL` | string Session pooler do Supabase, porta `5432`. A senha `eletrorent` do Compose vale apenas para a máquina de desenvolvimento |
| `JWT_SECRET` | string nova, com no mínimo 16 caracteres |
| `APP_PUBLIC_URL` | `https://eletrorent.com.br`, sem barra no fim |
| `COOKIE_SECURE` | `true` |
| `TOKEN_TTL_HOURS` | `72`, salvo decisão contrária. É a validade do link de assinatura |
| `WHATSAPP_TOKEN` | vazio até existirem credenciais da WhatsApp Cloud API |
| `WHATSAPP_PHONE_NUMBER_ID` | vazio nas mesmas condições |
| `WHATSAPP_API_VERSION` | `v21.0` |
| `RESEND_API_KEY` | chave da API do Resend, usada para enviar o contrato mensal por e-mail. Vazia, nada é enviado |
| `EMAIL_FROM` | remetente, em um domínio validado no Resend. Exemplo: `EletroRent <contratos@eletrorent.com.br>` |

`APP_PUBLIC_URL` entra no link `/assinatura/:token` e no CORS. O cookie `eletrorent_session` não define domínio: o login acompanha o host que entregou a página. Escolha um host, com ou sem `www`, grave esse host em `APP_PUBLIC_URL` e faça o outro redirecionar para ele.

Com `NODE_ENV=production`, a API confia no primeiro proxy (`trust proxy`). O Railway termina o HTTPS e encaminha para a `PORT`. Com `COOKIE_SECURE=true`, o navegador só grava a sessão em HTTPS.

O site e o painel abrem sem WhatsApp. Sem as duas credenciais, o envio não é marcado como concluído.

## Banco no Supabase

O Prisma 6 deste repositório lê um PostgreSQL comum. O cliente está em `apps/api/src/lib/prisma.ts`, sem adaptador e sem `directUrl`. No banco `eletrorent`, as migrações criam enums e tabelas no schema `work`, pelo parâmetro `schema=work` da `DATABASE_URL`. A consulta de saúde é `SELECT 1`. Esse conjunto cabe no Supabase.

No painel do Supabase, em Connect, copie a string **Session pooler**. O usuário vem como `postgres.[ref-do-projeto]` e a porta é `5432`. No fim da string, o banco deste projeto é `eletrorent`, com `schema=work`. Essa porta é o modo sessão, em IPv4, e serve ao mesmo tempo para `npm run db:deploy` e para o processo que fica ligado. A conexão direta `db.[ref].supabase.co` fica em IPv6, salvo o complemento de IPv4 do plano.

Guarde essa string só em `apps/api/.env`. Se a senha tiver caractere reservado de URL, use a forma escapada. Se a string copiada trouxer `sslmode=require`, conserve esse parâmetro.

O login da equipe continua o cookie `eletrorent_session` e a senha gravada em `Employee`. A API entra no banco com `DATABASE_URL`. No projeto do Supabase, desligue a Data API nas configurações de API. O guia do Prisma na Supabase pede isso quando o acesso ao banco é só pelo Prisma: [Prisma](https://supabase.com/docs/guides/database/prisma). As tabelas deste sistema nascem das migrações, e o guia trata a Data API ligada como acesso à parte.

Em 2026-11-09 as migrações foram aplicadas no banco `eletrorent`, schema `work`, e os registros do Postgres local da porta 5433 foram copiados para esse schema. O projeto do Supabase foi criado fora desta sessão.

## Comandos no Railway

O Railway executa o build e o `npm run start`. As migrações já foram aplicadas no Supabase em 2026-11-09. Os três acessos da equipe já estão no schema `work`. O comando abaixo fica no repositório para uma máquina que precise repetir o deploy à mão.

```bash
npm install
npm exec -w @eletrorent/api -- prisma generate
npm run db:deploy
npm run create-admin -- --name "Nome" --email "email@loja.com" --password "Senha123"
npm run build
npm run start
```

`npm run db:deploy` aplica as migrações Prisma. `npm run build` gera `apps/web/dist` e `apps/api/dist`. `npm run start` sobe `node dist/index.js` do pacote da API. A senha do administrador precisa ter no mínimo 8 caracteres, uma letra e um número. Troque `Senha123` antes de usar.

O primeiro acesso da equipe é `https://eletrorent.com.br/acesso-interno`. Antes de emitir um contrato, um administrador preenche razão social, CNPJ, endereço, cidade e telefone em Configurações.

## DNS

O Railway pede um `CNAME` e um `TXT` para o domínio próprio. Os dois entram na zona de DNS. O certificado sai pelo Railway: [Public Networking](https://docs.railway.com/networking/public-networking).

`www` aceita `CNAME` na zona da HostGator. O nome raiz `eletrorent.com.br` não aceita `CNAME` nessa zona. A documentação do Railway registra que a HostGator não faz o achatamento desse registro, e o caminho indicado por eles é apontar os nameservers para um DNS que aceite o alias na raiz, como a Cloudflare, com o domínio continuando registrado na HostGator. Os MX do e-mail precisam ser recriados nesse DNS se o correio continuar na HostGator.

Nenhum registro foi alterado nesta sessão.

## Processo contínuo

`apps/api/src/index.ts` chama o encerramento de contratos com assinatura vencida a cada 15 segundos. O serviço do Railway mantém o `npm run start` ligado.

## Conferência

O caminho entre o schema `dev` desta máquina e o schema `work` desta produção está em [ambientes.md](ambientes.md).

`GET /api/health` consulta o PostgreSQL e responde `ok: true` e `service` `eletrorent`. Na branch `ajustes_gerais`, a resposta também traz `environment`. O nome técnico `eletrorent` é o valor gravado na API. A marca exibida no site é EletroRent.

Ordem de conferência, ainda não executada em um servidor público:

1. `https://host/api/health` responde `ok: true`.
2. `/`, `/modelos`, `/pacotes` e `/suporte` abrem nesse host.
3. `/acesso-interno` entra com o administrador criado no servidor.
4. Um link de assinatura novo usa o host de `APP_PUBLIC_URL`.

## Backup

O repositório não agenda backup. A cópia do banco fica a cargo do projeto no Supabase. Uma cópia de `apps/api/.env` fica fora do Git. O `.env` está no `.gitignore`.

## Fora desta sessão

- Conta no Railway e ligação deste repositório.
- Registros DNS de `eletrorent.com.br`.
- Publicação do site e aceite em navegador.

Validação do comprovante de endereço (locação mensal):

| Variável | Uso |
|---|---|
| `ADDRESS_PROOF_AI_PROVIDER` | `off` (padrão), `openai` ou `gemini` |
| `OPENAI_API_KEY` | chave da OpenAI, quando o provedor é `openai` |
| `OPENAI_ADDRESS_PROOF_MODEL` | default `gpt-4o-mini` (a OpenAI anunciou desligamento em 14/01/2027; depois disso, troque o modelo) |
| `GEMINI_API_KEY` | chave do Gemini, quando o provedor é `gemini` |
| `GEMINI_ADDRESS_PROOF_MODEL` | default `gemini-3.5-flash-lite` |

Com `ADDRESS_PROOF_AI_PROVIDER=off`, ou sem essa variável, o comprovante continua obrigatório na locação mensal: PDF, JPG ou PNG de até 5 MB, com a data de emissão informada manualmente, dentro dos últimos 3 meses. O sistema apenas anexa o arquivo, não chama nenhuma IA e não bloqueia o contrato nem o PDF pela validação.

Para ligar a validação, defina no Railway (e em `apps/api/.env`, na máquina local) `ADDRESS_PROOF_AI_PROVIDER=openai` com `OPENAI_API_KEY`, ou `ADDRESS_PROOF_AI_PROVIDER=gemini` com `GEMINI_API_KEY`, e reinicie ou publique novamente a API. Ligada, a validação exige comprovante aprovado ou liberado manualmente por um administrador. Para desligar de novo, use `off`.

Um valor explícito `openai` ou `gemini` já salvo no ambiente continua valendo; para desligar, troque-o por `off`. Desligar a validação não exige migração.

Antes de publicar, aplique a migração `add_address_proof_validation` (somente estrutura) pelo fluxo normal de produção.
