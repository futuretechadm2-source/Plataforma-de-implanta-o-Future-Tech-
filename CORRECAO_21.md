# Correção 21 — auditoria dos atributos do cookie de sessão

- Revisado `server/_core/cookies.ts`.
- Confirmados `httpOnly`, `secure`, `sameSite: none` e `path: /`.
- Mantida a configuração atual de preview HTTPS cross-site para não interromper OAuth e o ambiente incorporado.
- Nenhuma configuração de cookie foi modificada nesta etapa; foi adicionada verificação automatizada para evitar regressões.

**Resultado:** quatro atributos essenciais confirmados por verificação estática. A homologação depende de teste no domínio/proxy definitivo.
