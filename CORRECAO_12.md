# Correção 12 — Indicadores operacionais e priorização preventiva

## Objetivo
Dar à equipe uma visão consolidada da saúde operacional das implantações, usando somente verificações e alertas que já foram registrados no Portal. Esta etapa não cria monitoramento novo nem promete previsão automática de falhas.

## Implementado
- Novo endpoint administrativo `support.operationalIndicators`.
- Consolidação dos health checks dos últimos 30 dias: total de verificações, sucessos, falhas e percentual observado de disponibilidade.
- Cálculo do tempo médio e do percentil 95 de resposta, considerando apenas tempos registrados e não negativos.
- Contagem de alertas abertos no período e dos que permanecem abertos.
- Ranking das implantações com mais falhas e alertas, incluindo taxa de falha por implantação.
- Novo painel na área de Suporte, com atualização periódica e tabela para ajudar a equipe a priorizar a investigação.
- Layout responsivo para os indicadores em telas menores.

## Regras e limites
- O período é fixo em 30 dias e usa a data dos registros existentes.
- Disponibilidade observada é calculada a partir das verificações registradas; não equivale a SLA contratual nem garante cobertura contínua.
- Percentil 95 é calculado sobre os tempos de resposta disponíveis, sem estimar tempos ausentes.
- Implantação sem verificações aparece somente se tiver alerta no período; a taxa de falha fica sem valor quando não há verificações.
- A consulta exige sessão administrativa e não expõe credenciais nem chama endpoints dos clientes.
- Nenhuma ação corretiva é executada pela IA ou pelo painel.
- Nenhuma migration é necessária: são reutilizadas `monitoring_checks`, `monitoring_alerts`, `deployments`, `customers` e `products`.

## Validação
- Revisão estática dos arquivos alterados e conferência do conteúdo do pacote ZIP.
- Não foi possível executar `pnpm check`, `pnpm test` ou `pnpm build`: o diretório fornecido contém apenas uma pasta parcial de `node_modules`, sem os executáveis do TypeScript, Vite e Vitest. A validação integrada com MySQL também depende do ambiente configurado.
- Antes de publicar, instalar as dependências pelo lockfile e executar `pnpm check`, `pnpm test` e `pnpm build`; depois homologar com dados reais de monitoramento.
