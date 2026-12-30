# Etapa 210 — Reprodutibilidade das dependências

Adicionada auditoria automatizada de `package.json` contra o importer raiz de `pnpm-lock.yaml`. A verificação compara a versão fixada do pnpm, a versão principal do lockfile e os specifiers das dependências e dependências de desenvolvimento. Não instala pacotes nem altera o lockfile.

Comando: `node scripts/dependency-lock-audit.mjs`. A conferência estática passou neste pacote; a instalação limpa ainda depende de ambiente com pnpm e acesso ao registry/cache.
