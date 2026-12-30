# Etapa 205 — Gate de variáveis de produção

Criado `scripts/production-release-gate.mjs` para validar presença e formato das variáveis críticas sem imprimir seus valores. O gate verifica `DATABASE_URL` MySQL, `MANUS_JWT_SECRET` com comprimento mínimo, `OWNER_OPEN_ID`, `NODE_ENV=production`, dependência entre chave e URL da API e faixa válida de `PORT`.

Comando: `pnpm gate:production`. Não executa conexão, migration, gravação ou publicação.
