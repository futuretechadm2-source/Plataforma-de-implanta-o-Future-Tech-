# Correção 23 — auditoria dos cabeçalhos HTTP

- Revisado `server/_core/securityHeaders.mjs`.
- Confirmados `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy` e `Permissions-Policy`.
- Confirmada aplicação global do middleware em `server/_core/index.ts`.
- CSP e HSTS não foram adicionados às cegas: exigem conhecer origens externas, OAuth e terminação TLS/proxy para evitar quebra de integrações.

**Resultado:** middleware e registro global confirmados; testes nativos do middleware aprovados.
