# Relatório de reconciliação final — Portal Future Technologies

**Estado:** concluída a reconciliação técnica na cópia temporária; **liberação/publicação bloqueada**. Nenhuma pendência está aprovada sem evidência.

## Escopo e integridade

O trabalho foi restrito à cópia temporária mais recente em `/tmp/ftportal-revisao-final-staging/Portal_Future_Technologies_PACOTE_MANUS_REVISAO_FINAL`. Não houve publicação, alteração do projeto Webdev ativo, execução de migration no banco compartilhado/produção ou uso de credenciais reais. Os testes com banco usaram instâncias TiDB efêmeras, identificadas como `portal_reconcile_homolog_test`, `portal_reconcile_drizzle_homolog` e `portal_reconcile_backup_homolog`.

O ZIP original `Portal_Future_Technologies_PACOTE_MANUS_REVISAO_FINAL.zip` foi mantido intacto. SHA-256 confirmado: `1fa5838a502f8e526aaee4872f8318c4e0acf53247831c37853c4ba4b3519914`. O ZIP consolidado anterior também foi preservado; seu SHA-256 registrado na comparação anterior é `9361b0ce364b5f8edba50fa388b78505c3c77d3c1254e8a6677ad990a9d3dff1`. O pacote reconciliado é um terceiro arquivo separado.

## Identidade e explicação da divergência do manifesto

A cópia examinada mantém a identidade `ftportal@1.0.0`, a mesma identidade/nome e versão de aplicação presentes nos snapshots comparados. Ela **não é byte a byte idêntica**: a cópia consolidada alterou o pin do pnpm de `10.18.0` para `10.34.5` em `package.json`, `pnpm-lock.yaml`, `Dockerfile` e `DEPLOYMENT_MANUS.md`, entre outras adições/modificações de homologação.

A divergência sobre `homologation/evidence.json` é temporal, não evidência de que o original tenha sido alterado: o ZIP original não contém esse manifesto e seu relatório histórico diz que ele ainda não existia; no ZIP consolidado posterior, o manifesto foi criado e o relatório passou a descrevê-lo corretamente como existente. Na cópia reconciliada, o manifesto agora aponta somente para logs gerados nesta reconciliação. Seus três itens dependentes de ambiente externo/liberação permanecem `pending`, e `approver`/`approvedAt` continuam vazios.

## Verificações repetidas nesta reconciliação

| Etapa | Resultado observado | Evidência desta execução |
|---|---|---|
| Instalação congelada | Passou com pnpm 10.34.5 | `homologation/artifacts/reconciliation-install.log` |
| TypeScript (`pnpm check`) | Passou | `homologation/artifacts/reconciliation-check.log` |
| Vitest local | Passou o conjunto local; a integração sem runner é ignorada | `homologation/artifacts/reconciliation-test-local.log` |
| E2E em runner efêmero | 14 arquivos e 157 testes aprovados; migration e health-check ocorreram no runner isolado | `homologation/artifacts/reconciliation-e2e-isolated.log` |
| Build | Passou; avisos Vite descritos abaixo | `homologation/artifacts/reconciliation-build.log` |
| Validação offline | Passou; 97 testes nativos e auditorias estáticas descritos no log | `homologation/artifacts/reconciliation-validate-offline.log` |
| `drizzle-kit check` | Passou após aplicar migrations em banco TiDB efêmero distinto | `homologation/artifacts/reconciliation-drizzle-check.log` |
| Backup/restauração lógica | Passou em runner efêmero: 16 tabelas restauradas na ordem de dependência, contagens conferidas e linha-canário confirmada | `homologation/artifacts/reconciliation-backup-restore.log` |
| `pnpm audit` | **Falhou**: 5 vulnerabilidades (1 alta, 3 moderadas, 1 baixa) | `homologation/artifacts/pnpm-audit-reconciliation-current.log`, `homologation/artifacts/reconciliation-pnpm-audit.json` e `homologation/artifacts/reconciliation-pnpm-audit-stderr.log` |
| Gate do manifesto | **Bloqueado**, como esperado | `homologation/artifacts/reconciliation-evidence-gate.log` |

O teste de restauração é uma prova lógica/isolada em TiDB temporário; não certifica o serviço de backup gerenciado do ambiente de publicação. Nenhum resultado de uma execução anterior foi reutilizado como prova das etapas repetidas nesta reconciliação.

## Vulnerabilidades pendentes

O audit atual lista:

- **Alta — `parse5` 7.3.0**, caminho `streamdown > rehype-raw > hast-util-raw > parse5`; versão corrigida indicada: `>=8.1.1` (GHSA-wp8c-jm64-5g84).
- **Moderada — `esbuild` 0.18.20**, transitivo de `drizzle-kit`; versão corrigida indicada: `>=0.25.0` (GHSA-67mh-4wv8-2f99).
- **Moderada — `postcss-selector-parser` 6.0.10**, transitivo de `@tailwindcss/typography`; advisories GHSA-rj75-hqrm-r3gf (>=6.1.5) e GHSA-67xj-gfww-g738 (>=6.1.6).
- **Baixa — `katex` 0.16.47**; versão corrigida indicada: `>=0.18.2` (GHSA-238p-pmpm-9mq7).

O audit saiu com código 1. Não foram aplicados overrides incompatíveis, upgrade de major nem substituição de renderizador; qualquer correção exige compatibilidade e repetição da suíte.

## Avisos do build

O build passou, mas ainda informa que `/api/platform/config.js` é um script clássico e não pode ser incluído no bundle sem `type="module"`; o arquivo é gerado separadamente pela plataforma, e alterar seu tipo pode mudar o carregamento da configuração. Também há chunk JavaScript minificado de 578,73 kB, acima do aviso padrão de 500 kB (157,48 kB gzip). Não foi feita alteração funcional nem divisão especulativa de chunks.

## Pendências de homologação e liberação

O gate de evidências retorna código 1 e lista expressamente `externalIntegrations`, `observability` e `releaseApproval` como pendentes. Também requer uma identidade real em `approver` e data ISO válida em `approvedAt`; ambos permanecem vazios. Não foi criada nem inserida qualquer chave/segredo fictício.

Dependem de ambiente isolado e validação humana: confirmar valores/escopo das variáveis sem expor segredos; configurar `MONITORING_CALLBACK_SECRET` pelo cofre protegido; validar OAuth real, Storage e upload/download, cookies HTTPS no domínio de homologação, callbacks/heartbeat e observabilidade; confirmar o processo oficial de backup do ambiente-alvo; e registrar aprovação responsável. Até lá, não declarar homologação externa nem release aprovados.

## Inventário final e conclusão

O inventário comparativo completo desta cópia contra o ZIP original está em `INVENTARIO_RECONCILIACAO_FINAL.md` e inclui os arquivos adicionados/modificados e hashes dos ZIPs. A cópia mantém funcionalidades existentes e contém evidências históricas preservadas, diferenciadas dos logs da reconciliação atual.

**Conclusão:** identidade e versão de aplicação conferem; o manifesto está reconciliado com evidências atuais; verificações locais e isoladas listadas acima passaram; o audit de dependências falha com cinco vulnerabilidades e o gate permanece bloqueado por integrações/observabilidade/aprovação humana. Portanto, o pacote **não está liberado para publicação**.


### Contagem comparativa

A comparação normalizada encontrou 452 arquivos no ZIP original e 495 na cópia reconciliada: 43 adições, cinco modificações e nenhuma remoção. Os modificados são `AUDITORIA_FINAL_PREPARACAO_MANUS.md`, `DEPLOYMENT_MANUS.md`, `Dockerfile`, `package.json` e `pnpm-lock.yaml`. O inventário integral, com SHA-256 por arquivo, está em `INVENTARIO_RECONCILIACAO_FINAL.md`.
