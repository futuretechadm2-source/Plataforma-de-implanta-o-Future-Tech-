# Future Technologies — Portal de Gestão

React / Express / tRPC / Drizzle starter, adapted from the Sandbox web-db-user template.

- `pnpm dev`: development server; honors `PORT` (default 3000).
- `pnpm build` / `pnpm start`: build and serve `dist/index.js` and `dist/public/`.
- `pnpm db:generate`: generate migration SQL and Drizzle metadata from the schema; review the generated files before use.
- `pnpm db:migrate`: apply reviewed, checked-in migrations to the database. Run only in the intended Manus environment after a verified backup and explicit approval. There is intentionally no `db:push` shortcut.
- `pnpm check` / `pnpm test`: types and application tests.

Start with the Webdev skill's default-template guide. Platform login, storage and service contracts live in its shared references; read the relevant capability before extending its helper.

`server/_core/publicConfig.ts` exposes only named public runtime values. Private keys stay server-side. The platform serves managed `/manus-storage/` assets; the application does not register a second proxy.

Platform configuration is readable and editable through `webdev.config`. Default settings are initial values, not enforced constraints. The agent may modify the files, commands and configuration or follow the flexible guide for another stack.

## Monitoramento operacional (Correção 08)

- A migration `drizzle/0007_monitoring_checks.sql` cria histórico de health checks e alertas internos.
- Configure `MONITORING_CALLBACK_SECRET` (32+ caracteres, somente no servidor), `MANUS_API_URL` e `MANUS_API_KEY`.
- Na inicialização, o servidor cria ou atualiza o job Heartbeat `future-technologies-monitoring`, com execução a cada 5 minutos.
- Configure o endpoint HTTPS de health check no perfil do produto e mantenha as implantações monitoradas como `ativa`.
- A modalidade `webhook` e notificações externas ainda não são executadas por esta versão. Consulte `CORRECAO_08.md` para detalhes, limitações e homologação.

## Indicadores operacionais (Correção 12)

- A área de Suporte apresenta indicadores dos últimos 30 dias calculados a partir do histórico de health checks e alertas.
- O painel exibe disponibilidade observada, tempos médio e P95 de resposta, falhas, alertas abertos e implantações mais afetadas.
- Os indicadores são descritivos, não constituem SLA e não executam correções. Consulte `CORRECAO_12.md` para fórmulas, limites e validação pendente.

## Auditorias de integridade (Correções 60–69)

- As auditorias de migrations e modelo localizam a raiz do projeto pela localização dos scripts, não pelo diretório atual.
- Referências SQL por links simbólicos ou caminhos externos são rejeitadas.
- O comando `pnpm validate:offline` inclui testes de regressão para journal, tags e execução fora da raiz.
- Consulte `AUDITORIA_CORRECAO_60_A_69.md` para resultados, alertas e limites desta validação.


## Validação de release (Correções 105–109)

- `pnpm validate:offline` executa testes nativos, auditorias estáticas de banco/modelo/armazenamento/segurança e a pré-verificação estrutural.
- A auditoria de segurança da aplicação integra agora o pipeline offline; uma falha em qualquer etapa reprova o comando.
- A validação offline não equivale a `pnpm check`, `pnpm test` (Vitest completo), `pnpm build` nem a testes com banco e serviços externos.
- Antes de produção, execute a lista de `RELEASE_CHECKLIST.md` no ambiente de homologação e registre os resultados.


## Preparação de banco para a Manus

- O projeto usa MySQL e mantém SQL versionado em `drizzle/`.
- O snapshot `drizzle/meta/0008_snapshot.json` acompanha a migration `0008_support_ai_investigation`. Ele foi reconstruído a partir do snapshot 0007, do schema atual e das duas colunas adicionadas pelo SQL; valide-o com `pnpm db:generate`/Drizzle Kit no ambiente Manus antes de criar novas migrations.
- Não execute `db:generate` para aplicar alterações: geração de arquivos e aplicação ao banco são operações distintas.
- Depois de configurar `DATABASE_URL` na Manus, revisar a cadeia, gerar backup recuperável e aprovar a janela, aplicar migrations revisadas com `pnpm db:migrate`.
- Não usar sincronização direta de schema. Nenhum banco foi acessado ou alterado durante a preparação deste pacote.
- O sistema não inclui fluxo de pagamento, checkout ou gateway de cobrança.

## Informação preservada do repositório inicial

# Portal Future Technologies

Repositório inicial do projeto Portal Future Technologies.

Os arquivos da aplicação serão adicionados em seguida.
