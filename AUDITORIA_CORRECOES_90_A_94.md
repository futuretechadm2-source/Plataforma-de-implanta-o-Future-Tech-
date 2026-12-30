# Auditoria — Correções 90 a 94

## Escopo
Continuidade do endurecimento da pré-verificação de release iniciado nas correções 70–89. As mudanças ficaram restritas à validação estrutural de manifesto e lockfile; não alteraram módulos operacionais, banco de dados, migrations, credenciais ou integrações do portal.

## Implementações
- Correção 90: validação conservadora de nomes de pacote no formato npm, incluindo nomes com escopo.
- Correção 91: validação semântica estrita de `version`, com suporte a prerelease e metadados de build válidos.
- Correção 92: `packageManager` exige versão semântica exata do pnpm.
- Correção 93: seções obrigatórias do lockfile são verificadas no nível superior e não podem estar duplicadas; importer raiz deve estar dentro de `importers`.
- Correção 94: cobertura de testes positivos e negativos para os novos limites.

## Validação executada
- `node --test scripts/release-preflight.test.mjs`: 21 testes aprovados.
- `node scripts/release-preflight.mjs`: pré-verificação estrutural aprovada.
- `node scripts/release-offline.mjs`: concluído com código 0; 39 testes nativos aprovados.
- Auditoria do banco: 8 aprovados, 1 alerta, 0 falhas.
- Auditoria do modelo de dados: 8/8 aprovados.
- Auditoria de segurança do armazenamento: 10/10 aprovados.
- Auditoria de ciclo de vida do armazenamento: 6/6 aprovados.

## Alerta que permanece
A auditoria do banco continua reportando snapshot Drizzle ausente para `0008_support_ai_investigation`. O alerta foi preservado; nenhuma migration ou snapshot foi criado artificialmente.

## Limitações da validação
O ZIP recebido não contém `node_modules`. Portanto, não foi possível executar `pnpm check`, a suíte Vitest completa ou `pnpm build`. A validação offline cobre os testes nativos e auditorias listados acima, mas não equivale à homologação completa do portal.

## Preservação
As alterações foram feitas na cópia de trabalho extraída do ZIP recebido. O projeto completo foi mantido no pacote; nenhum banco de dados, credencial ou ambiente de produção foi alterado.
