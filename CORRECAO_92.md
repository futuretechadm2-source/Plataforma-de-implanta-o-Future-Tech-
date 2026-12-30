# Correção 92 — Versão exata do pnpm
O campo `packageManager` agora precisa declarar uma versão semântica estrita do pnpm. Valores móveis ou incompletos, como `pnpm@latest`, são reprovados antes da validação de compatibilidade do lockfile.
