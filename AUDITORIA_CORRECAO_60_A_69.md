# Auditoria — Correções 60 a 69

## Alterações
- As auditorias de integridade do banco e do modelo resolvem a raiz do projeto pela localização do script, independentemente do diretório atual.
- A auditoria do modelo valida dialeto, versão, índices sequenciais e tags do journal antes de analisar migrations.
- As duas auditorias rejeitam migrations que sejam links simbólicos ou caminhos externos.
- O checksum não incorpora conteúdo de migrations classificadas como inseguras.
- Foram adicionados testes nativos de regressão e execução a partir de diretórios externos.
- O orquestrador offline inclui os novos testes da auditoria do modelo.

## Verificações executadas
- `node scripts/release-offline.mjs`: concluído sem falhas.
- Testes nativos: 20 aprovados, 0 falhas.
- Auditoria de banco: 8 aprovados, 1 alerta, 0 falhas.
- Auditoria do modelo de dados: 8/8 aprovados.
- Auditoria estática de segurança do armazenamento: 10/10 aprovados.
- Auditoria estática de ciclo de vida: 6/6 aprovados.
- Pré-verificação estrutural: aprovada.

## Alertas e limites
- O snapshot Drizzle `0008_support_ai_investigation` continua ausente. O alerta foi preservado; nenhum snapshot foi fabricado e nenhuma migration foi executada.
- TypeScript, Vitest completo e build de produção não foram executados porque as dependências não estão instaladas neste ambiente.
- Não houve acesso a banco de dados, armazenamento remoto, credenciais ou serviços externos.

## Preservação
As mudanças deste bloco são restritas às rotinas de auditoria, testes e documentação. Não removem funcionalidades do portal nem alteram dados ou migrations existentes.
