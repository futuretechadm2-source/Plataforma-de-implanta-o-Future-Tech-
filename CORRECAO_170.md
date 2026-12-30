# Etapa 170 — APIs e integrações: testes do cliente Data API

## Escopo
Fortalecer a verificação automatizada da integração externa já existente em `server/_core/dataApi.ts`. Nenhum provedor novo, cobrança ou fluxo de pagamento foi adicionado.

## Alteração
- Criada a suíte `server/_core/dataApi.test.ts`.
- Cobertos os bloqueios quando `MANUS_API_URL` ou `MANUS_API_KEY` não estão configurados.
- Verificado o endpoint, método HTTP, autenticação Bearer e mapeamento de `query`, `body`, `pathParams` e `formData` para o contrato externo.
- Coberta a interpretação de `jsonData`, inclusive quando o conteúdo não é JSON válido.
- Coberta a propagação de erro HTTP com status e detalhe retornados pelo serviço.
- Os testes usam `fetch` simulado; não acessam serviços externos nem banco de dados.

## Validação
A suíte foi adicionada, mas a execução depende das dependências de desenvolvimento do projeto (Vitest). Não declarar aprovação até executar `npx vitest run server/_core/dataApi.test.ts` em ambiente com dependências instaladas.
