# Correção 65 — Bloqueio de symlinks na auditoria do modelo

A auditoria de modelo só lê migrations que sejam arquivos regulares dentro de `drizzle/`. Referências simbólicas ou caminhos externos são reportados como inseguros.
