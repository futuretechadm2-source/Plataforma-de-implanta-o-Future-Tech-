# Etapa 177 — testes dos limites de recuperação

Criada cobertura executável independente de banco de dados para os critérios temporais e de estado que protegem downloads e recuperação de pacotes. Os testes usam o executor nativo `node:test`; não exigem acesso ao banco nem ao armazenamento externo.

Validação: `node --test scripts/backup-lifecycle.test.mjs`.
