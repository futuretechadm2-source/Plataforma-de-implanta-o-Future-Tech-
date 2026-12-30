# Correção 22 — auditoria da idade do token e logout

- Revisada a validação de `iat` e o limite temporal já introduzidos na Correção 19.
- Confirmado o controle baseado em `ONE_YEAR_MS` no SDK.
- Confirmado `Cache-Control: no-store` no fluxo de logout.
- Mantida a ressalva: JWT stateless copiado antes do logout não é revogado centralmente de imediato.
- Adicionadas verificações estáticas para os dois controles.

**Resultado:** controles encontrados no código. Testes Vitest integrados não executados nesta etapa.
