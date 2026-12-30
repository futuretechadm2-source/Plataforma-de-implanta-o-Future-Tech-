# Correção 30 — auditoria do journal de migrations

Adicionado `scripts/database-integrity.mjs` para validar dialeto, sequência dos índices, unicidade das tags e existência dos arquivos SQL referenciados. A rotina é somente leitura e não conecta ao banco.
