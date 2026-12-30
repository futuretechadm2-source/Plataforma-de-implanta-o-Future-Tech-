# Etapa 214 — Integração ao preflight offline

Adicionados comandos npm/pnpm para auditoria e testes de lockfile e migrations. `scripts/release-offline.mjs` agora executa os novos testes e as duas auditorias. A execução permanece somente leitura e não aprova instalação, TypeScript, Vitest integral, build ou implantação sem execução real dessas etapas.
