# Correção 56 — Integridade sem seguir links simbólicos

A coleta SHA-256 usa metadados sem seguir links simbólicos. Links para diretórios/arquivos externos são ignorados, evitando percorrer ou incluir conteúdo fora da árvore real do projeto.
