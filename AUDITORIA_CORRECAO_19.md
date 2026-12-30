# Auditoria da Correção 19

- [x] Baseada no pacote completo da Correção 18.
- [x] Validação de sessão permanece restrita a HS256.
- [x] Idade máxima de `iat` limitada a 365 dias, com tolerância de relógio de 5 segundos.
- [x] Teste acrescentado para token antigo ainda não expirado.
- [x] Logout define `Cache-Control: no-store`.
- [x] Teste de logout verifica cabeçalho e atributos originais do cookie.
- [x] Pré-verificação estrutural aprovada.
- [x] `node --check` dos scripts JS/MJS executado.
- [x] Testes nativos do middleware de segurança: 2 aprovados.
- [x] Nenhum módulo, rota, papel, tabela, migration ou funcionalidade removido.
- [x] Lockfile e dependências preservados; nenhuma dependência adicionada.
- [ ] Vitest/TypeScript/build não executados: `pnpm` indisponível (`spawnSync pnpm ENOENT`).
- [ ] Teste HTTP ponta a ponta, banco, pentest e homologação do ambiente real pendentes.

**Ressalva de arquitetura:** a sessão permanece stateless; logout limpa o cookie do navegador, mas não revoga instantaneamente cópias de tokens já exfiltradas.

**Status:** correção parcial implementada e validada estruturalmente; release não homologado.
