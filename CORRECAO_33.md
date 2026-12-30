# Correção 33 — revisão de snapshots Drizzle

A auditoria confere a presença dos snapshots por índice. Foi identificado um alerta real: falta `drizzle/meta/0008_snapshot.json` para a migration `0008_support_ai_investigation`. A etapa não inventa nem gera snapshot artificial; a geração deve ser feita com a versão correta do Drizzle Kit e revisão do diff antes de nova migration.
