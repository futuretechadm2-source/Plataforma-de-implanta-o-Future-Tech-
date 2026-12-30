# Etapa 197 — consistência do histórico de segurança

- O histórico de alterações de perfil agora usa ordenação determinística por data e ID decrescente.
- Isso evita ordem instável quando vários registros compartilham o mesmo timestamp.
- O registro de auditoria continua inserido na mesma transação que altera a permissão.

Validação: auditoria automatizada `scripts/admin-access-audit.mjs`.
