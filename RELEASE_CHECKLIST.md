# Checklist de release — Future Technologies

Este checklist separa verificações locais de evidências que dependem do ambiente de homologação.
Não marque uma etapa como concluída sem registrar comando, data, ambiente e resultado.

## Validação local

- [ ] `pnpm install --frozen-lockfile`
- [ ] `pnpm validate:offline`
- [ ] `pnpm check`
- [ ] `pnpm test`
- [ ] `pnpm build`
- [ ] Revisar `pnpm audit` e justificar/mitigar vulnerabilidades aplicáveis.

## Banco de dados e migrations

- [ ] Confirmar backup recuperável antes de aplicar migrations.
- [ ] Revisar `drizzle/meta/_journal.json` e snapshots.
- [x] Preparar o snapshot `0008_snapshot.json` correspondente a `0008_support_ai_investigation`; validar novamente com Drizzle Kit na Manus antes de gerar novas migrations.
- [ ] Aplicar migrations em banco de homologação e validar leitura/escrita.
- [ ] Confirmar plano de rollback ou recuperação compatível com as migrations.

## Segurança e integrações

- [ ] Confirmar segredos somente no ambiente servidor e rotacionar credenciais expostas.
- [ ] Testar autenticação e autorização com perfis permitidos e negados.
- [ ] Validar HTTPS, cookies e cabeçalhos no domínio implantado.
- [ ] Testar armazenamento privado, upload, download e expiração de links.
- [ ] Confirmar contratos e disponibilidade de integrações externas.

## Homologação e produção

- [ ] Executar fluxos críticos de ponta a ponta.
- [ ] Verificar logs, alertas, health checks e procedimento de suporte.
- [ ] Validar restauração de backup em ambiente isolado.
- [ ] Registrar aprovação do responsável pela implantação.
- [ ] Publicar somente após resolver bloqueadores e documentar riscos aceitos.

## Limites conhecidos

A aprovação de `pnpm validate:offline` comprova apenas os testes e verificações locais listados pelo script. Ela não comprova build, tipagem, execução Vitest completa, conectividade com serviços, segurança de infraestrutura ou prontidão de produção.

## Proteção obrigatória dos testes E2E (Correções 115–119)

- [ ] Definir `MANUS_WEBDEV_TEST_ACTIVE=1` somente durante a janela de homologação.
- [ ] Definir `MANUS_WEBDEV_TEST_ALLOW_MUTATIONS=1` somente após confirmar o banco isolado.
- [ ] Definir `MANUS_WEBDEV_TEST_ENV=isolated`.
- [ ] Definir `MANUS_WEBDEV_TEST_DATABASE_NAME` com identificador `test`, `sandbox` ou `homolog`.
- [ ] Configurar URL, token administrativo e token de usuário comum exclusivos de homologação.
- [ ] Configurar `MANUS_PRODUCTION_URL` (obrigatória) para bloquear acidentalmente a origem produtiva.
- [ ] Configurar `DATABASE_URL` apontando para o banco isolado e `MANUS_PRODUCTION_DATABASE_URL` para comparação; host/porta/banco de produção idênticos são bloqueados.
- [ ] Confirmar que o token Bearer administrativo e o token do usuário comum são diferentes.
- [ ] Anexar evidência de backup e restauração em ambiente isolado.
- [ ] Anexar evidência de health checks, integrações, logs e aprovação do responsável.

O gate de configuração pode ser verificado com `pnpm audit:homologation-safety`; sem as variáveis de ambiente acima, o comando deve falhar de forma segura. O mesmo validador é chamado pela suíte E2E quando ela é ativada.


## Gate verificável de evidências (Correções 125–129)

- [ ] Copiar `homologation/evidence.template.json` para `homologation/evidence.json` após coletar as provas reais.
- [ ] Registrar os dez artefatos obrigatórios: TypeScript, Vitest, build, snapshot Drizzle, migrations em homologação, backup/restauração, E2E, integrações, observabilidade e aprovação.
- [ ] Para cada artefato, usar caminho relativo dentro do projeto, arquivo regular não vazio e SHA-256 opcional/validado quando informado.
- [ ] Identificar responsável e data ISO 8601.
- [ ] Executar `pnpm audit:homologation-evidence`; qualquer pendência bloqueia a aprovação.

O manifesto de exemplo contém deliberadamente estados `pending` e não deve ser tratado como prova.

## Implantação controlada (Correções 205–209)

- [ ] Congelar alterações e identificar o commit/artefato exato a publicar.
- [ ] Executar `pnpm gate:production` no ambiente de produção; o comando valida somente presença/formato de variáveis e não imprime segredos.
- [ ] Executar `pnpm validate:release` em ambiente com dependências instaladas; não substituir esse resultado por `validate:offline`.
- [ ] Gerar backup antes de qualquer migration e comprovar restauração em ambiente isolado.
- [ ] Registrar manifesto de rollback com backup, procedimento, responsável e data; validar com `validateRollbackEvidence` via teste/script.
- [ ] Aprovar migrations separadamente, após revisar journal/snapshots; não executar `db:push` ou `db:migrate` como parte de build/start.
- [ ] Implantar primeiro em homologação; verificar autenticação, fluxos críticos, health checks, logs e integrações.
- [ ] Publicar gradualmente somente após aprovação explícita; monitorar erros e latência.
- [ ] Em caso de regressão, interromper expansão, executar o procedimento de rollback aprovado e verificar integridade/health checks.

O gate de ambiente não valida conectividade, permissões do banco, força criptográfica real dos segredos, backup nem disponibilidade externa. O validador de rollback verifica referência local, não executa restauração. Nenhum dos gates publica ou altera banco.
