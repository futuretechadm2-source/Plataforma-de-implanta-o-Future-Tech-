# Correção 31 — detecção de migrations órfãs

A auditoria agora identifica arquivos SQL numerados que não estejam registrados no journal Drizzle, evitando que uma migration seja esquecida no controle de versão. Nenhum SQL existente foi alterado.
