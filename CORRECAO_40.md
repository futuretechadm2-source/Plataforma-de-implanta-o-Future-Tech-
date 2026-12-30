# Correção 40 — Auditoria de integridade de arquivos

Adicionado `scripts/file-integrity-audit.mjs`, que calcula SHA-256 e tamanho em bytes para arquivos do projeto, com exclusão explícita de segredos, dependências, artefatos de build, arquivos compactados e diretórios voláteis. O relatório é emitido em JSON no stdout; a execução é somente leitura e não altera arquivos. O hash representa o estado no momento da execução, não uma assinatura externa nem prova de origem.
