# Preparação e implantação na Manus — Portal Future Technologies

Este documento descreve a configuração necessária depois de importar o ZIP definitivo. Não contém credenciais reais.

## 1. Requisitos

- Node.js 22 (imagem Docker já usa Node 22).
- pnpm 10.34.5 (fixado em `packageManager` e no Dockerfile; versão mínima corrigida indicada pela auditoria de dependências executada nesta revisão).
- MySQL compatível com as migrations Drizzle incluídas.
- Serviços de autenticação e armazenamento da plataforma Manus habilitados para o projeto.

## 2. Variáveis do servidor

Configurar no cofre/ambiente de servidor da Manus. Nunca colocar segredos em variáveis públicas do frontend.

| Variável | Uso |
|---|---|
| `NODE_ENV` | Definir `production` no ambiente publicado. |
| `PORT` | Porta fornecida pela plataforma; padrão local 3000. |
| `DATABASE_URL` | URL MySQL do banco criado na Manus. |
| `MANUS_PROJECT_ID` | Identificador do projeto usado na autenticação da plataforma. |
| `MANUS_JWT_SECRET` | Segredo da integração OAuth/assinatura exigido pelo serviço Manus. Obter no painel/cofre da plataforma. |
| `MANUS_OAUTH_API_URL` | Endpoint oficial OAuth/API de autenticação fornecido pela Manus. |
| `MANUS_API_URL` | Endpoint oficial da API Manus usado pelo armazenamento e serviços de plataforma. |
| `MANUS_API_KEY` | Chave de API da Manus, somente no servidor. |
| `MONITORING_CALLBACK_SECRET` | Segredo aleatório exclusivo, mínimo 32 caracteres, para autenticar o callback do agendador. Opcional; sem ele o agendador não será configurado. |
| `OWNER_OPEN_ID` | OpenID do proprietário inicial. Obrigatório no gate atual de produção; obter da conta autorizada, nunca inventar. |
| `MANUS_STORAGE_GATEWAY_MODE` | Definir `strict_public_only` para o proxy aceitar somente objetos no prefixo público. |

Não copiar valores de exemplo nem reutilizar credenciais entre ambientes. Rotacionar qualquer segredo que tenha sido exposto fora do cofre.

## 3. Banco de dados — executar somente na Manus

1. Criar um banco MySQL novo ou designar uma instância de homologação isolada.
2. Configurar `DATABASE_URL` no ambiente do servidor.
3. Conferir `drizzle/meta/_journal.json`, os nove arquivos SQL e os nove snapshots.
4. O snapshot `0008_snapshot.json` foi preparado a partir do snapshot 0007, do schema e da migration 0008. Validar a cadeia com a versão instalada do Drizzle Kit antes de gerar novas migrations.
5. Fazer backup recuperável antes de aplicar qualquer migration.
6. Aplicar as migrations revisadas com `pnpm db:migrate` somente após aprovação explícita. Não usar sincronização direta de schema.
7. Validar tabelas, login, permissões, chamados, anexos, armazenamento e auditoria em homologação.

Nenhuma migration foi executada na preparação deste pacote.

## 4. Validação de aplicação

Na cópia importada para Manus:

```bash
pnpm install --frozen-lockfile
pnpm validate:offline
pnpm check
pnpm test
pnpm build
```

Executar os testes E2E somente com banco de homologação isolado e seguindo `RELEASE_CHECKLIST.md`. Nunca habilitar variáveis E2E apontando para produção.

## 5. Publicação

- Confirmar domínio HTTPS e callback OAuth cadastrado exatamente no provedor.
- Validar cookies, cabeçalhos, login e logout em navegador real.
- Validar upload/download público e privado, expiração e autorização.
- Validar health checks e agendador Heartbeat.
- Registrar evidências reais em `homologation/evidence.json` e executar `pnpm audit:homologation-evidence`.
- Publicar somente depois de homologação e aprovação do responsável.

## 6. Escopo

O portal não inclui pagamento, checkout, cobrança ou gateway financeiro. O projeto mantém catálogo, clientes, implantações, materiais, monitoramento, suporte e administração.
