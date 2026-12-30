# Auditoria — Correções 95 a 99

## Escopo
Continuidade do endurecimento da pré-verificação de release. As alterações ficaram restritas à validação de metadados de dependências, estrutura do lockfile e referências de patches. Nenhum módulo operacional, schema de banco, migration, credencial ou integração foi alterado.

## Implementações
- Correção 95: validação dos nomes e especificadores em `dependencies`, `devDependencies`, `optionalDependencies` e `peerDependencies`.
- Correção 96: validação de `peerDependenciesMeta`, incluindo referência a peers declarados e tipo booleano de `optional`.
- Correção 97: exigência de um único cabeçalho `lockfileVersion` no nível superior e rejeição de tabulação de indentação.
- Correção 98: restrição da análise de caminhos ao bloco `patchedDependencies`, evitando falsos positivos em campos `path` de outros trechos do lockfile.
- Correção 99: teste de proteção contra links simbólicos em arquivos de patch e cobertura complementar dos novos limites.

## Validação executada
- `node --test scripts/release-preflight.test.mjs`: 27 testes aprovados.
- `node scripts/release-preflight.mjs`: pré-verificação estrutural aprovada.
- `node scripts/release-offline.mjs`: concluído com código 0; 45 testes nativos aprovados.
- Auditoria do banco: 8 aprovados, 1 alerta, 0 falhas.
- Auditoria do modelo de dados: 8/8 aprovados.
- Auditoria de segurança do armazenamento: 10/10 aprovados.
- Auditoria de ciclo de vida do armazenamento: 6/6 aprovados.

## Alerta que permanece
A auditoria do banco continua reportando snapshot Drizzle ausente para `0008_support_ai_investigation`. O alerta foi preservado; nenhuma migration ou snapshot foi criado artificialmente.

## Limitações da validação
O ZIP de entrada não contém `node_modules`. Portanto, não foi possível executar `pnpm check`, a suíte Vitest completa ou `pnpm build`. A validação offline não equivale à homologação completa do portal.

## Preservação
O projeto completo recebido foi mantido. As alterações desta etapa foram limitadas aos arquivos de pré-verificação, testes e documentação de correções. Nenhum banco de dados, credencial ou ambiente de produção foi alterado.
