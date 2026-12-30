# Correções 115–119 — Homologação e consolidação

## Entregas do pacote

- **115 — Isolamento E2E:** bloqueia testes mutáveis sem confirmação explícita de ambiente isolado, banco de teste identificado e autorização de gravação; bloqueia também a origem de produção configurada (a variável `MANUS_PRODUCTION_URL` é obrigatória).
- **116 — Matriz de acesso:** documenta a cobertura E2E existente para fluxos administrativos e negação de acesso não administrativo.
- **117 — Recuperação de dados:** formaliza evidências exigidas para backup, restauração isolada e integridade após migrations. Nenhuma restauração real foi alegada.
- **118 — Integrações e operação:** amplia o checklist de health checks, logs, alertas, storage, HTTPS e integrações externas.
- **119 — Aceite:** define bloqueio de release enquanto houver validações ou aprovações sem evidência.

## Comandos executados localmente

- `node --test scripts/homologation-safety.test.mjs`
- `node --test` para os testes nativos incluídos no pipeline offline.
- `node scripts/release-offline.mjs`

## Limites conhecidos

O ZIP de origem não contém `node_modules`; `pnpm` não está disponível neste ambiente. Portanto, `pnpm check`, Vitest completo, `pnpm build`, auditoria de dependências e testes contra MySQL/serviços reais não foram executados. A integração E2E permanece desabilitada por padrão e só pode ser habilitada em ambiente isolado com credenciais próprias.

O snapshot `drizzle/meta/0008_snapshot.json` está ausente embora a migration 0008 conste no journal. O pacote não inventa esse arquivo, não gera migration nova e não altera banco de dados.

**Status:** pacote preparado e validado offline; homologação real e liberação para produção continuam pendentes.
