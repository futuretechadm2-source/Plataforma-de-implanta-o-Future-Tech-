# Correção 24 — auditoria de prontidão do pacote

- Adicionado o comando `pnpm audit:security` para executar verificações estáticas de autorização, sessão, logout, cabeçalhos e artefatos essenciais.
- O script falha com código diferente de zero se qualquer condição auditada deixar de existir.
- Preservados `pnpm-lock.yaml`, dependências e estrutura do projeto.
- Nenhum módulo ou funcionalidade existente foi removido.

**Resultado:** 8/8 verificações estáticas aprovadas; 4/4 testes nativos executados com Node aprovados. TypeScript, Vitest completo, build, banco, teste HTTP ponta a ponta e homologação real continuam pendentes porque o pnpm/dependências não estão disponíveis offline neste ambiente.
