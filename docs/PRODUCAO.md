# Colocar o VELTRONI em produção

A aplicação em produção é um processo Node que serve a API e o frontend já compilado. O PostgreSQL fica em outro serviço. Não use a senha do `docker-compose.yml` fora da sua máquina.

## 1. Servidor

- Node.js 20 ou superior
- PostgreSQL 16
- HTTPS na frente da aplicação (Nginx, Caddy ou o proxy da hospedagem)
- Um domínio estável, usado em `APP_PUBLIC_URL`

## 2. Variáveis

Crie `apps/api/.env` no servidor. Não commite esse arquivo.

| Variável | Função |
|---|---|
| `NODE_ENV` | `production` |
| `PORT` | Porta interna da API. Exemplo: `3333` |
| `DATABASE_URL` | Connection string do PostgreSQL com usuário e senha próprios |
| `JWT_SECRET` | Segredo longo e aleatório da sessão. Trocar invalida os logins |
| `APP_PUBLIC_URL` | URL pública com HTTPS, sem barra no final. Exemplo: `https://app.seudominio.com` |
| `COOKIE_SECURE` | `true` quando o site está em HTTPS |
| `TOKEN_TTL_HOURS` | Validade do link de assinatura. Padrão: `72` |
| `WHATSAPP_TOKEN` | Token da WhatsApp Cloud API. Vazio desliga o envio |
| `WHATSAPP_PHONE_NUMBER_ID` | ID do número na Meta. Vazio desliga o envio |
| `WHATSAPP_API_VERSION` | Versão do Graph. Padrão: `v21.0` |

O cookie de sessão é `httpOnly`. Com `COOKIE_SECURE=true`, ele só trafega em HTTPS.

`trust proxy` é ligado em produção para o IP da assinatura vir do proxy. Configure o proxy para enviar `X-Forwarded-For` apenas se ele mesmo for confiável.

## 3. Build e banco

No servidor, a partir da raiz do projeto:

```bash
npm install
npm run build
npm run db:deploy
npm run create-admin -- --name "Nome do administrador" --email "admin@loja.com" --password "uma-senha-forte"
npm start
```

`npm start` sobe a API. Se `apps/web/dist/index.html` existir, a mesma porta entrega o painel e a página `/assinatura/:token`.

O proxy deve encaminhar o domínio inteiro para essa porta. A página de assinatura e a API precisam do mesmo domínio de `APP_PUBLIC_URL`, porque o cookie e o link público dependem dele.

## 4. Primeiro uso

1. Entre com o administrador criado pelo comando.
2. Abra Configurações e salve razão social, nome fantasia, CNPJ, endereço, cidade e telefone.
3. Cadastre a equipe, os clientes e as motos.
4. Só então abra um contrato e gere o link.

Sem o cadastro da loja, a emissão do link responde erro e não grava texto de contrato.

## 5. WhatsApp

O envio usa a API oficial:

`POST https://graph.facebook.com/{versao}/{WHATSAPP_PHONE_NUMBER_ID}/messages`

Com o header `Authorization: Bearer {WHATSAPP_TOKEN}` e uma mensagem de texto contendo o link.

Para ativar:

1. Crie um app na Meta for Developers e adicione o produto WhatsApp.
2. Associe um número e copie o Phone Number ID.
3. Gere um token com permissão de envio.
4. Preencha as duas variáveis e reinicie o processo.
5. Envie um contrato de teste para um número autorizado a receber mensagens desse app.

Se as variáveis estiverem vazias, o botão de envio continua funcionando: ele grava a tentativa como `NOT_CONFIGURED` e deixa claro que nenhuma mensagem saiu. O link pode ser copiado e enviado manualmente.

Uma resposta de erro da Meta fica registrada como `FAILED`, com a mensagem devolvida pela API. O sistema não transforma essa falha em sucesso.

## 6. Assinatura

O link contém um token aleatório de 32 bytes. Ele é a credencial de acesso àquele contrato. Quem possui o link vê o texto e, enquanto ele estiver válido e sem assinatura, pode assinar.

A assinatura guarda nome, CPF, imagem, data, IP, user-agent e o SHA-256 do texto congelado. O CPF e o nome precisam ser os do contrato. Isso não é certificado digital ICP-Brasil. Se a loja precisar de assinatura qualificada, o provedor (por exemplo um serviço de certificado) entra como integração nova, com as credenciais reais. Ela não está simulada aqui.

## 7. Backup e operação

- Faça backup diário do PostgreSQL (`pg_dump`) e teste a restauração.
- A imagem da assinatura fica na tabela `Signature`. O backup do banco inclui esses registros.
- Guarde `JWT_SECRET` junto com o procedimento de recuperação. Perdê-lo só derruba as sessões; não apaga contratos.
- A aplicação não depende de um funcionário estar logado. O link público é atendido pelo processo Node.
- Use um gerenciador de processo (systemd, Docker ou a plataforma de hospedagem) para reiniciar a API se ela cair.
- Atualização de versão: `npm install`, `npm run build`, `npm run db:deploy`, reiniciar o processo.

## 8. O que não vem configurado

- Provedor de WhatsApp, até as variáveis serem preenchidas com credenciais reais.
- Certificado ICP-Brasil.
- Envio de e-mail.
- Cobrança automática de diária excedente ou gateway de pagamento.
- Registros de clientes, motos ou contratos. O banco começa vazio, fora o administrador que você criar.
