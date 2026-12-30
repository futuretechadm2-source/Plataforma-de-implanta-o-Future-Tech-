# Auditoria — Correções 100 a 104

## Escopo
Continuidade do endurecimento da pré-verificação de release, restrita à seção `patchedDependencies` do `pnpm-lock.yaml`, seus hashes e caminhos de arquivo. Nenhum módulo operacional, schema, migration, credencial ou integração foi alterado.

## Implementações
- Correção 100: rejeição de seção `patchedDependencies` duplicada no nível superior.
- Correção 101: exigência de hash SHA-256 hexadecimal de 64 caracteres para cada patch.
- Correção 102: rejeição de reutilização do mesmo caminho de patch por dependências distintas.
- Correção 103: rejeição de caminhos absolutos, separadores invertidos e segmentos `.` ou `..`.
- Correção 104: rejeição de arquivos de patch vazios, mantendo a inspeção de arquivo regular e proteção contra links simbólicos.

## Validação executada
- `node --check scripts/release-preflight.mjs`: aprovado.
- `node --test scripts/release-preflight.test.mjs`: 32 testes aprovados.
- `node scripts/release-preflight.mjs`: pré-verificação estrutural aprovada.
- `node scripts/release-offline.mjs`: concluído com código 0; 50 testes nativos aprovados.
- Auditoria do banco: 8 aprovados, 1 alerta, 0 falhas.
- Auditoria do modelo de dados: 8/8 aprovados.
- Auditoria de segurança do armazenamento: 10/10 aprovados.
- Auditoria de ciclo de vida do armazenamento: 6/6 aprovados.

## Alerta que permanece
A auditoria do banco continua reportando snapshot Drizzle ausente para `0008_support_ai_investigation`. O alerta foi preservado; nenhuma migration ou snapshot foi criado artificialmente.

## Limitações da validação
O ZIP de entrada não contém `node_modules`. Portanto, não foi possível executar `pnpm check`, a suíte Vitest completa ou `pnpm build`. A validação offline não equivale à homologação completa do portal.

## Preservação
O projeto completo recebido foi mantido. As alterações deste bloco ficaram limitadas à pré-verificação, seus testes e documentação. Nenhum banco de dados, credencial ou ambiente de produção foi alterado.
