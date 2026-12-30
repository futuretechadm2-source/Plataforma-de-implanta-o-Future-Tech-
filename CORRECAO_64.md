# Correção 64 — Bloqueio de symlinks na auditoria do banco

A auditoria de integridade usa `lstat` e caminho real para rejeitar migrations que sejam links simbólicos ou resolvam para fora da pasta `drizzle/`.
