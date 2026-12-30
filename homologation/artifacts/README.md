# Artefatos de homologação

Os logs deste diretório foram coletados de execuções reais na cópia temporária. Nenhum valor de segredo foi incluído intencionalmente. Os logs do runner exibem apenas nomes de ambiente, sentinelas `production.invalid` e identificadores efêmeros.

- `pnpm-install-final.log`: instalação congelada com pnpm 10.34.5.
- `pnpm-check-final.log`, `pnpm-test-final.log`, `pnpm-build-final.log`: validações locais após atualização do pnpm.
- `pnpm-validate-offline-final.log`: validação offline e verificações estruturais.
- `e2e-final-isolated.log`: execução final de 157 testes no runner isolado; migrations aplicadas ao TiDB efêmero.
- `drizzle-kit-check-isolated.log`: migrations aplicadas e `drizzle-kit check` aprovado em banco efêmero.
- `backup-restore-isolated.log`: restauração lógica de 16 tabelas e confirmação de linha-canário.
- `backup-restore-initial-failure.log`: primeira tentativa falhou pela ordem de criação com chave estrangeira; foi corrigida e a execução seguinte passou.
- `drizzle-check-without-db.log`: execução local sem `DATABASE_URL`, encerrada com mensagem explícita; a mesma checagem passou no runner isolado.
- `pnpm-validate-release-final.log`: gate local de check/test/build aprovado, sem executar migration ou publicação.
- `pnpm-audit-final.log`: cinco vulnerabilidades remanescentes; execução retorna falha.
- `performance-audit-final.log`: oito verificações estáticas aprovadas.
- `backup-recovery-static-audit-final.log`: onze verificações estáticas aprovadas.
- `evidence-gate-final.log`: execução do gate com itens externos pendentes e sem aprovação humana.

`e2e-final-isolated.log` corresponde à tentativa bem-sucedida. Uma tentativa anterior usou nome de banco que não identificava explicitamente `test`, `sandbox` ou `homolog` e foi bloqueada pelo guard antes do fluxo de teste. O guard não foi contornado; o teste foi repetido com `portal_final_homolog_test`.
