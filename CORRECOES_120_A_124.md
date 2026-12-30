# Correções 120–124 — Endurecimento do gate de homologação

## 120 — Conferência da conexão real do banco

O gate agora exige `DATABASE_URL` MySQL, extrai host/porta/nome do banco e confirma que o nome real corresponde a `MANUS_WEBDEV_TEST_DATABASE_NAME`. Também exige `MANUS_PRODUCTION_DATABASE_URL` e bloqueia quando host, porta e banco de teste coincidem com a conexão de produção.

## 121 — Separação de credenciais

O token administrativo deve ser informado como Bearer. O arquivo do usuário comum deve existir, conter token e ser diferente do token administrativo.

## 122 — Um único guard para E2E

A suíte `server/portal.integration.test.ts` passou a chamar o mesmo validador usado pela auditoria CLI. Com a suíte ativada, qualquer configuração ausente ou insegura interrompe a execução antes das operações remotas.

## 123 — Testes negativos do gate

Foram adicionados testes para divergência entre nome declarado e banco real, conexão idêntica à produção, reutilização de token e protocolo de banco inválido.

## 124 — Comando e documentação de release

Foi adicionado `pnpm audit:homologation-safety` ao `package.json`, alinhando o comando documentado no checklist com um script real. A documentação registra as variáveis adicionais obrigatórias e mantém a homologação real como pendente até evidência operacional.

## Evidências executadas neste pacote

- `node --test scripts/homologation-safety.test.mjs`: 9/9 aprovados.
- `node scripts/release-offline.mjs`: aprovado; 60 testes nativos do pipeline e auditorias estáticas.
- `node --test` direcionado: inclui os 9 testes do gate reforçado.

## Limitações

- Não foi possível instalar dependências: o ambiente não alcançou `registry.npmjs.org` (erro DNS `EAI_AGAIN`).
- TypeScript completo, Vitest completo e build de produção não foram executados.
- Não foram fornecidas credenciais/URLs de homologação; E2E real, backup/restauração e integrações continuam pendentes.
- A ausência de `drizzle/meta/0008_snapshot.json` permanece bloqueadora para gerar novas migrations. Nenhum snapshot foi inventado e nenhuma migration ou banco foi alterado.

**Status:** endurecimento local do gate aprovado; homologação e liberação para produção não aprovadas.
