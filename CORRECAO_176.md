# Etapa 176 — limites de expiração e elegibilidade de backup

- Centralizada a regra de expiração de uploads em `server/backupLifecycle.mjs`.
- Corrigida a borda temporal: o upload passa a ser considerado expirado também quando o relógio atinge exatamente `expiresAt` (antes a checagem inicial aceitava igualdade, embora a transição SQL já exigisse prazo estritamente maior).
- Aplicada a regra a arquivos de clientes e pacotes de implantação.
- Centralizada a elegibilidade de download: apenas estados `atual` e `arquivada` são aceitos.
- Incluídos testes nativos Node para instante anterior, instante exato, instante posterior, data inválida e estados permitidos/bloqueados.

Validação: `node --test scripts/backup-lifecycle.test.mjs`.
