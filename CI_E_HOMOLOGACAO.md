# CI e homologação — Portal Future Technologies

Foi incluído `.github/workflows/ci.yml` para executar automaticamente no GitHub Actions:

1. Node.js 22 e pnpm 10.34.5;
2. instalação reproduzível com `pnpm install --frozen-lockfile`;
3. auditoria de dependências (`pnpm audit --audit-level=high`);
4. verificação TypeScript (`pnpm check`);
5. testes Vitest (`pnpm test`);
6. verificações offline de release (`pnpm validate:offline`);
7. build de produção (`pnpm build`).

## Comportamento esperado

O workflow é intencionalmente bloqueante: qualquer falha interrompe a validação. A auditoria de dependências pode falhar enquanto os advisories já identificados não forem corrigidos e o lockfile for regenerado/validado. Não foi incluído deploy automático.

## Segredos e banco

Nenhum segredo, arquivo `.env`, credencial, URL privada de banco ou aprovação de release deve ser commitado. Os segredos de homologação devem ser cadastrados diretamente no cofre de Secrets do ambiente GitHub/Manus, com escopo mínimo. Não executar migrations contra banco de produção durante CI.

## Próxima sequência

1. Enviar o pacote reconciliado para uma branch de preparação, não diretamente para produção.
2. Executar o workflow e corrigir cada falha com o ambiente de dependências disponível.
3. Reexecutar instalação congelada, auditoria, TypeScript, testes e build.
4. Validar integrações reais em homologação isolada.
5. Só então revisar e aprovar o release manualmente.
