# Correção 115 — Isolamento seguro dos testes E2E

Os testes de integração do portal criam, consultam e arquivam registros. A execução foi protegida por confirmação explícita de ambiente isolado, autorização de mutações e identificação do banco de teste. Quando a URL de destino coincide com a origem de produção configurada, a suíte é bloqueada antes das operações.

Validação: `node --test scripts/homologation-safety.test.mjs`. A proteção não substitui a confirmação operacional de que as credenciais e o banco realmente pertencem à homologação.
