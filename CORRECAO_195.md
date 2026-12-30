# Etapa 195 — busca e filtragem de usuários administrativos

- Adicionada busca no painel de acessos por nome, e-mail, método de login ou ID.
- Adicionado filtro por todos os perfis, administradores ou usuários comuns.
- Busca e filtro são combinados no cliente sem nova consulta ao banco a cada tecla.
- Mensagem de estado vazio diferencia ausência de usuários de ausência de correspondências.

Validação: auditoria automatizada `scripts/admin-access-audit.mjs`.
