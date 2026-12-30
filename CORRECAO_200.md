# Etapa 200 — logs operacionais estruturados

- Criado logger JSON com timestamp, nível e nome de evento validado.
- Campos de log passam por lista explícita; propriedades arbitrárias, tokens, URLs e mensagens livres são descartados.
- Testes nativos cobrem formato, allowlist e rejeição de entradas inválidas.

Validação executável: `node --test server/_core/operationalLogger.test.mjs`.
