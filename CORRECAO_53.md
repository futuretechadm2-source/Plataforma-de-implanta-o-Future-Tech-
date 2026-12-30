# Correção 53 — Contenção de caminhos da auditoria SQL

A resolução de arquivos SQL verifica que o caminho permaneça dentro do diretório de migrations. Isso reduz risco de leitura fora da pasta caso o journal local seja adulterado.
