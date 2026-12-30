# Correções 125–129 — Gate verificável de homologação

## Entregas
- **125:** validador de manifesto e artefatos, com proteção contra traversal, links simbólicos e hash divergente.
- **126:** evidências obrigatórias de TypeScript, Vitest e build.
- **127:** evidência de snapshot Drizzle e migrations em homologação; snapshot 0008 continua pendente.
- **128:** evidências independentes de backup/restauração, E2E e integrações externas.
- **129:** evidências de observabilidade e aprovação formal do responsável.

## Comandos
- `node --test scripts/homologation-evidence.test.mjs`
- `node scripts/release-offline.mjs`
- `node scripts/homologation-evidence.mjs` (deve bloquear até que o manifesto real esteja preenchido e comprovado).

## Limites
Este pacote adiciona um gate de evidências; não executa por si só TypeScript, Vitest completo, build, migrations, backup/restauração ou testes remotos. Nenhum ambiente de homologação ou banco real foi acessado. Não declarar produção pronta com base apenas na validação offline.
