# Correção 17 — pré-verificação estrutural e validação controlada de release

## Implementado
- Criado `scripts/release-preflight.mjs`, sem dependências externas, para verificar o manifesto, versão exata do pnpm, lockfile, scripts essenciais e arquivos estruturais do projeto.
- Criados testes nativos de Node (`node:test`) para os cenários de estrutura válida e falhas de lockfile/script.
- Adicionado o comando `pnpm validate:preflight`.
- Fortalecido `pnpm validate:release`: executa a pré-verificação, confere a versão efetiva do pnpm e somente então executa TypeScript, testes e build em sequência, interrompendo no primeiro erro.
- Não foram adicionadas dependências nem alterados módulos funcionais, rotas, permissões, tabelas ou migrations.

## Validações executadas neste ambiente
- Testes unitários da pré-verificação: registrados para execução com `node --test scripts/release-preflight.test.mjs`.
- Pré-verificação estrutural: registrada para execução com `node scripts/release-preflight.mjs`.
- TypeScript, suíte completa, build e homologação MySQL: dependem da instalação reproduzível das dependências e continuam não homologados até execução em ambiente com pnpm compatível e acesso ao registry.

## Limites
A pré-verificação comprova apenas a presença e consistência estrutural dos itens verificados. Ela não comprova funcionamento da aplicação, segurança em produção, integração real nem compatibilidade do banco.

## Próxima etapa
Executar `pnpm install --frozen-lockfile`, `pnpm validate:preflight`, `node --test scripts/release-preflight.test.mjs` e `pnpm validate:release` em ambiente com pnpm 10.18.0; depois tratar falhas reproduzíveis e homologar integrações em banco isolado.
