# Auditoria — Correções 70 a 79

## Alterações
- Pré-verificação resolve a raiz do portal pela localização do script.
- package.json, lockfile e arquivos estruturais são exigidos como arquivos regulares.
- Links simbólicos em arquivos e diretórios estruturais são rejeitados.
- Raiz JSON de package.json, versão exata do pnpm e compatibilidade do lockfile são verificadas.
- Diagnósticos estruturais foram detalhados.
- Testes negativos e execução a partir de diretório externo foram adicionados.
- Duplicidade de teste no orquestrador offline foi removida.

## Verificações executadas
- `node --test scripts/release-preflight.test.mjs`: 7 aprovados, 0 falhas.
- `node scripts/release-offline.mjs`: 25 testes nativos aprovados, 0 falhas.
- Auditoria de banco: 8 aprovados, 1 alerta, 0 falhas.
- Auditoria de modelo: 8/8 aprovados.
- Auditoria de segurança do armazenamento: 10/10 aprovados.
- Auditoria de ciclo de vida: 6/6 aprovados.
- Pré-verificação estrutural: aprovada.

## Alertas e limites
- Snapshot Drizzle `0008_support_ai_investigation` continua ausente; nenhum snapshot foi fabricado e nenhuma migration foi executada.
- TypeScript, Vitest completo e build de produção não foram executados porque as dependências não estão instaladas neste ambiente.
- Não houve conexão com banco remoto, armazenamento remoto ou serviços externos.

## Preservação
As mudanças deste bloco se limitam à pré-verificação de release, testes e documentação. Não alteram funcionalidades do portal, schema, migrations ou dados de produção.
