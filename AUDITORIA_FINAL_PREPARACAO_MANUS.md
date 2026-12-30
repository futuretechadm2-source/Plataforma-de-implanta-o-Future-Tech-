# Auditoria final de preparação — Portal Future Technologies

**Situação:** validações locais e E2E isolado concluídos; a homologação externa e o gate de release permanecem bloqueados. Não publicar ainda.

**Cópia trabalhada:** `/tmp/ftportal-revisao-final-staging/Portal_Future_Technologies_PACOTE_MANUS_REVISAO_FINAL`.

**Pacote recebido:** `Portal_Future_Technologies_PACOTE_MANUS_REVISAO_FINAL.zip`, SHA-256 `1fa5838a502f8e526aaee4872f8318c4e0acf53247831c37853c4ba4b3519914`. O ZIP original foi preservado.

## Resultado técnico

| Etapa | Resultado | Prova registrada |
|---|---|---|
| Instalação congelada | Aprovada com pnpm 10.34.5 | `homologation/artifacts/pnpm-install-final.log` |
| TypeScript | `pnpm check` aprovado | `homologation/artifacts/pnpm-check-final.log` |
| Vitest local | 156 aprovados; 1 integração ignorada por falta de runner | `homologation/artifacts/pnpm-test-final.log` |
| E2E isolado final | 157/157 testes aprovados, incluindo integração do portal | `homologation/artifacts/e2e-final-isolated.log` |
| Build | Aprovado; dois avisos Vite seguem documentados | `homologation/artifacts/pnpm-build-final.log` |
| Validação offline | 97/97 verificações nativas, segurança e cadeia estrutural; nove migrations e snapshots | `homologation/artifacts/pnpm-validate-offline-final.log` |
| Drizzle Kit | `drizzle-kit check` aprovado após aplicar migrations num TiDB efêmero | `homologation/artifacts/drizzle-kit-check-isolated.log` |
| Migrations | `0000`–`0008` aplicadas no banco efêmero usado pelo runner | `homologation/artifacts/e2e-final-isolated.log` |
| Backup/restauração lógica | 16 tabelas restauradas e linha-canário confirmada em bases efêmeras | `homologation/artifacts/backup-restore-isolated.log` |
| Auditoria estática de recuperação | 11/11 aprovada | `homologation/artifacts/backup-recovery-static-audit-final.log` |
| Auditoria de performance da aplicação | 8/8 aprovada | `homologation/artifacts/performance-audit-final.log` |
| Gate local `pnpm validate:release` | Aprovado; somente check/test/build, sem migrations nem publicação | `homologation/artifacts/pnpm-validate-release-final.log` |
| Auditoria de dependências | Reprovada pelo registry: 5 vulnerabilidades (1 alta, 3 moderadas, 1 baixa) | `homologation/artifacts/pnpm-audit-final.log` |
| Evidências | Manifesto criado com 7 itens `passed` e 3 `pending`; gate permanece bloqueado por pendências e falta de aprovação humana | `homologation/evidence.json`, `homologation/artifacts/evidence-gate-final.log` |

A suíte local isolada normalmente ignora `server/portal.integration.test.ts` quando executada sem configuração E2E. O runner isolado criou uma base efêmera identificada como homologação, aplicou as nove migrations, iniciou o servidor com autenticação temporária e aprovou os 157 testes. Uma tentativa anterior com um nome sem marcador de isolamento foi recusada pelo guard antes dos testes. A repetição com `portal_final_homolog_test` passou.

O teste de backup executou restauração lógica com mysql2. A primeira tentativa falhou porque a ordem de restauração criava uma tabela dependente antes de `users`; a segunda usou a ordem correta e passou. `mysqldump` também não funcionou contra o TiDB efêmero por incompatibilidade (`SAVEPOINT sp does not exist`). Os logs estão em `homologation/artifacts/backup-restore-initial-failure.log` e `homologation/artifacts/backup-restore-isolated.log`. Isso não valida a rotina de backup gerenciada da Manus nem prova recuperação do banco compartilhado.

A execução local de `drizzle-kit check` sem `DATABASE_URL` terminou com a mensagem de que a variável é obrigatória. A mesma verificação passou no runner isolado depois da aplicação das migrations, conforme `homologation/artifacts/drizzle-check-without-db.log` e `homologation/artifacts/drizzle-kit-check-isolated.log`.

## Vulnerabilidades de dependências

A auditoria inicial marcou 31 vulnerabilidades e apontou que o pnpm 10.18.0 fixado estava abaixo de várias versões corrigidas. Para reduzir esse risco, a cópia temporária foi atualizada para pnpm 10.34.5 em `package.json`, lockfile, Dockerfile e documentação. A instalação congelada, TypeScript, testes, build, validação offline e E2E foram repetidos com essa versão.

A nova auditoria ainda retorna código de falha e lista cinco vulnerabilidades: uma alta em `parse5` 7.x pelo caminho `streamdown > rehype-raw > hast-util-raw`, três moderadas e uma baixa, incluindo `esbuild` transitivo do `drizzle-kit` e `postcss-selector-parser`. Não foi aplicado override de versão maior nem troca de renderizador, pois isso pode afetar parsing de Markdown ou ferramentas de build. Esse resultado é um bloqueador técnico que precisa de correção compatível e nova execução de toda a suíte antes de considerar publicação.

## Avisos Vite

O build mantém a tag clássica `/api/platform/config.js` antes do módulo da aplicação. A plataforma gera o arquivo em `dist/public/api/platform/config.js` (0,09 kB). O aviso “can't be bundled without type=module” é esperado para esse script externo clássico; convertê-lo para módulo poderia alterar o carregamento de configuração. A tag foi preservada.

O bundle cliente tem 578,73 kB minificado e 157,48 kB gzip, acima do limiar padrão de 500 kB após minificação. O build termina com sucesso. A auditoria de performance passou em 8/8 verificações de cache, repetição e polling. Não alterei o limite do Vite nem fiz divisão especulativa de chunks; qualquer divisão deve ser direcionada por medição de carregamento no navegador e validada contra os fluxos internos.

## Variáveis e segredos

A leitura de ambiente disponível nesta sessão indicou os nomes de `DATABASE_URL`, `DRIZZLE_DATABASE_URL`, `MANUS_API_URL`, `MANUS_API_KEY`, `MANUS_PROJECT_ID`, `MANUS_JWT_SECRET`, endpoints OAuth, `OWNER_OPEN_ID` e chaves da plataforma. Os valores foram mantidos ocultos e não foram gravados em artefatos. Essa leitura não prova que os valores pertençam ao ambiente de produção nem que sejam válidos para homologação.

| Variável | Observação | Próxima ação segura |
|---|---|---|
| `DATABASE_URL`, `DRIZZLE_DATABASE_URL` | Disponíveis no runtime observado; escopo compartilhado não foi usado nos testes | Confirmar no painel protegido que homologação aponta para DB isolado antes de qualquer migration real |
| `MANUS_API_URL`, `MANUS_API_KEY`, `MANUS_PROJECT_ID`, `MANUS_JWT_SECRET`, `MANUS_OAUTH_API_URL`, `MANUS_OAUTH_PORTAL_URL` | Nomes disponíveis no ambiente observado; valores não exibidos | Validar no ambiente de homologação por teste real de OAuth/API |
| `OWNER_OPEN_ID` | Nome disponível no runtime; identidade e escopo de produção não foram confirmados | Validar com a conta proprietária dentro da Manus |
| `MONITORING_CALLBACK_SECRET` | Ausente na leitura de ambiente observada | Adicionar somente pelo campo protegido de segredos do ambiente de homologação. Mínimo 32 caracteres aleatórios gerados no cofre; não enviar pelo chat nem inserir em arquivo |
| `MANUS_STORAGE_GATEWAY_MODE` | Ausente na leitura de ambiente observada | Definir no servidor de homologação como `strict_public_only`, após confirmar o gateway utilizado |
| `NODE_ENV`, `PORT` | Fornecidos pelo runtime/container; não foram usados para afirmar configuração de produção | Conferir no deploy de homologação, sem iniciar publicação |

Nenhum segredo foi gerado ou configurado. O projeto Webdev ativo e seu banco compartilhado não foram alterados. A cópia temporária não tem um cofre independente conectado ao runtime, portanto não é possível cadastrar um segredo protegido nela sem modificar configuração fora do escopo autorizado.

## Testes externos a executar

OAuth real, upload e download no Storage, política de cookies no domínio HTTPS, callbacks de monitoramento e heartbeat continuam pendentes. O runner E2E usou autenticação JWT efêmera, removeu variáveis externas e não validou credenciais, OAuth, upload positivo, gateway Storage ou domínio real.

O roteiro seguro está em `homologation/INSTRUCOES_TESTES_INTEGRACOES.md`. A execução requer um projeto/ambiente de homologação isolado, callback OAuth cadastrado, domínio HTTPS de teste, Storage habilitado e `MONITORING_CALLBACK_SECRET` inserido pelo mecanismo protegido.

## Manifesto, release e limites

`homologation/evidence.json` registra evidências somente para etapas aprovadas e aponta para logs não vazios dentro desta cópia. `externalIntegrations`, `observability` e `releaseApproval` permanecem `pending`. `approver` e `approvedAt` estão vazios, sem atribuição ou data fictícia. Por isso `pnpm audit:homologation-evidence` bloqueia corretamente a liberação; a saída atual está em `homologation/artifacts/evidence-gate-final.log`.

Não foram realizadas migrations no banco compartilhado ou de produção, não houve publicação, não foram alteradas configurações do projeto Webdev ativo e nenhum pagamento foi adicionado. A cópia mudou apenas o pin do pnpm e os arquivos de lock/configuração/documentação relacionados, além dos artefatos de homologação. Nenhuma lógica funcional do portal foi removida ou modificada.

## Pendências que impedem a publicação

1. Corrigir ou mitigar de forma compatível as cinco vulnerabilidades restantes e reexecutar `pnpm audit`, instalação congelada, check, suíte, build e E2E.
2. Criar ambiente de homologação próprio e confirmar nele o escopo das variáveis de banco, OAuth, Storage e proprietário.
3. Cadastrar `MONITORING_CALLBACK_SECRET` no cofre protegido da homologação e executar os testes reais de OAuth, Storage/upload/download, cookies HTTPS e callbacks/observabilidade.
4. Registrar evidências sanitizadas desses fluxos e, se necessário, comprovar recuperação pelo serviço de backup oficial usado no deploy.
5. Obter aprovação humana real para preencher `approver` e `approvedAt`, atualizar o manifesto e então reexecutar o gate.
6. Reavaliar o bundle de 578,73 kB minificado com medição de navegador; manter o script público clássico conforme fornecido pela plataforma.

**Conclusão:** a cópia está validada em nível local e E2E isolado, mas ainda não está pronta para publicação devido ao audit de dependências e aos testes/segredos/aprovação que dependem do ambiente real de homologação.


## Adendo de reconciliação — execução posterior

Este arquivo preserva os resultados e o contexto históricos acima. Para a execução posterior, a fonte autoritativa de reconciliação é `RELATORIO_RECONCILIACAO_FINAL.md`; os logs prefixados `reconciliation-` são evidências independentes geradas nessa execução. Nela foram repetidos o check, Vitest local e E2E isolado (157/157), build, validação offline (97 testes), `drizzle-kit check`, restauração lógica em runner efêmero e `pnpm audit`. O audit continua falhando com cinco vulnerabilidades; o gate do manifesto continua bloqueado por integrações externas, observabilidade e aprovação humana. O manifesto aponta apenas a artefatos desta execução para as etapas passadas.
