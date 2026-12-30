# Correção 08 — Monitoramento operacional

## O que foi adicionado

- Tabelas `monitoring_checks` e `monitoring_alerts` para histórico de verificações e incidentes internos por implantação.
- Verificação HTTP GET real para endpoints `health_endpoint` HTTPS.
- Timeout de 10 segundos, sem seguir redirecionamentos.
- Bloqueio de URLs com credenciais, query strings, fragmentos, hosts locais e endereços IP privados/reservados detectáveis.
- Revalidação da implantação dentro de transação antes de gravar a resposta, evitando registrar resultado de endpoint antigo após mudança de configuração.
- Estado operacional atualizado com base no resultado: sucesso = `operando`; falha abaixo do limite = `degradado`; falhas consecutivas no limite configurado = `indisponivel`.
- Histórico de status HTTP, latência, data e mensagem de erro, com retenção de 90 dias.
- Alertas internos que abrem em caso de falha, respeitam o intervalo `alertRepeatMinutes` e são resolvidos quando o endpoint volta a responder com HTTP 2xx.
- Procedimento tRPC administrativo para verificar uma implantação manualmente e consultar histórico.
- Tela `Monitoramento` na nova interface, com estado, endpoint, última execução, botão de verificação e histórico.
- Endpoint de execução agendada: `POST /api/scheduled/monitoring-checks`.

## Ativação obrigatória em ambiente hospedado

1. Aplicar a migration `drizzle/0007_monitoring_checks.sql` (ou executar `pnpm db:migrate`).
2. Criar uma variável de ambiente **server-only** chamada `MONITORING_CALLBACK_SECRET`, com pelo menos 32 caracteres aleatórios. Não usar prefixo público `VITE_`.
3. Manter `MANUS_API_URL` e `MANUS_API_KEY` configurados no servidor. No início do servidor, o Portal procura o job `future-technologies-monitoring` e o cria ou atualiza automaticamente no Heartbeat para executar a cada cinco minutos. O callback envia o segredo no JSON.
4. Garantir que o scheduler não execute duas instâncias simultâneas. Cada execução processa até 20 implantações vencidas; se houver mais, as demais serão processadas nas execuções seguintes.
5. Configurar no produto um endpoint HTTPS público de health check e manter a implantação em situação `ativa`. O monitoramento é copiado do perfil do produto para a implantação no cadastro ou quando o produto é alterado.

## Limitações e segurança

- O agendador é reconciliado na inicialização do servidor, mas depende de `MANUS_API_URL`, `MANUS_API_KEY` e `MONITORING_CALLBACK_SECRET`. Se algum deles faltar ou o serviço Heartbeat recusar a chamada, o monitoramento periódico não roda; a inicialização registra um aviso e a tela não inventa telemetria.
- O método `webhook` continua sendo apenas uma modalidade de perfil/configuração e não é consultado por polling nesta versão. O monitoramento implementado nesta entrega é `health_endpoint`.
- O bloqueio de destinos privados inclui validação DNS antes da requisição e recusa redirecionamentos. Para proteção forte contra DNS rebinding e mudanças de resolução, a hospedagem também deve aplicar política de saída de rede (egress) que bloqueie redes privadas e metadados de cloud.
- Health check confirma resposta HTTP 2xx, não valida a saúde interna completa da aplicação. O endpoint do cliente deve realizar suas próprias verificações de dependências essenciais.
- Nenhum acesso a logs, banco de dados ou infraestrutura do cliente é realizado.

## Validação desta entrega

A alteração foi feita sobre a Correção 07. A migration e o código foram adicionados, mas esta cópia ainda precisa de instalação das dependências, `pnpm check`, `pnpm test`, `pnpm build` e homologação com MySQL, scheduler e endpoints reais antes de produção.
