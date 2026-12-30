# Correção 101 — Integridade do hash dos patches
Cada patch declarado no lockfile deve possuir exatamente um hash SHA-256 hexadecimal com 64 caracteres. Hash ausente, duplicado ou malformado é reprovado.
