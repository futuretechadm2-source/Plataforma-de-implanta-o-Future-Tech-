# Correção 105 — Auditoria de segurança no pipeline offline
A auditoria estática de segurança da aplicação (`scripts/security-audit.mjs`) passa a integrar a validação offline de release. Falhas nessa auditoria reprovam o pipeline.
