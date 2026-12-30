# Correção 20 — auditoria de autorização administrativa

- Revisado o middleware `adminProcedure` em `server/_core/trpc.ts`.
- Confirmado que ausência de usuário é rejeitada e que perfis diferentes de `admin` recebem `FORBIDDEN`.
- Revisado `server/portalRouter.ts`: as operações administrativas do portal utilizam `adminProcedure`.
- Nenhum papel, rota, módulo ou funcionalidade foi removido ou alterado.
- Verificação estática automatizada adicionada em `scripts/security-audit.mjs`.

**Resultado:** verificações estáticas aprovadas. Teste dinâmico com usuários reais e banco de homologação permanece pendente.
