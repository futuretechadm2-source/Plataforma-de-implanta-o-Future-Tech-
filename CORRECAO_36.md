# Correção 36 — detecção estática de operações destrutivas
A auditoria verifica `DROP TABLE` e `TRUNCATE` nos SQL registrados. É uma barreira simples e não substitui revisão de `ALTER TABLE`, scripts externos ou execução real.
