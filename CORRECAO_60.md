# Correção 60 — Raiz estável na auditoria de banco

A auditoria de integridade de migrations agora resolve a raiz do projeto a partir da localização do script, não do diretório de onde o comando foi chamado. Isso evita falsos erros quando executada por CI ou por um terminal em outra pasta.
