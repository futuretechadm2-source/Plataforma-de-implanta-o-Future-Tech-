# Etapa 209 — Checklist final e limites

Atualizado `RELEASE_CHECKLIST.md` com sequência de congelamento, backup e restauração, aprovação, implantação gradual, health check, observação e rollback. Reforçado que não se deve executar `db:push`/`db:migrate` automaticamente durante o build/start.

A etapa não declara produção pronta: TypeScript, Vitest completo, build, snapshot Drizzle, migrations em homologação, backup restaurado, E2E e integrações precisam de evidência real.
