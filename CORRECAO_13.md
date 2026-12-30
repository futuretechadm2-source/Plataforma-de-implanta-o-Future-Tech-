# Correção 13 — Inteligência preventiva baseada em tendências observadas

## Objetivo
Acrescentar uma camada de triagem preventiva que compare os registros dos últimos 30 dias com os 30 dias anteriores e destaque mudanças que merecem análise humana.

## Implementado
- Novo endpoint administrativo `support.preventiveInsights`, protegido por `adminProcedure`.
- Comparação por implantação de taxa de falhas, P95 dos tempos de resposta e alertas que continuam abertos.
- Regras explícitas para destacar taxa de falha recente elevada, aumento de falhas entre períodos, degradação relevante do P95 e múltiplos alertas abertos.
- Classificação em prioridade alta, atenção ou sem sinal, com os motivos apresentados para permitir conferência humana.
- Indicadores de quantidade de implantações analisadas, prioridades, atenção e amostras limitadas.
- Nova seção na tela de Suporte, atualizada periodicamente, com comparação atual/anterior e ressalva sobre amostras pequenas.
- Testes unitários da lógica pura para aumento de falhas e amostra insuficiente.

## Regras, segurança e limites
- Usa somente verificações e alertas já registrados no banco do Portal; não acessa endpoints, servidores ou dispositivos de clientes.
- O endpoint exige sessão administrativa e não expõe credenciais.
- Os critérios são regras transparentes de triagem, não machine learning, previsão garantida, diagnóstico de causa raiz ou SLA.
- A comparação considera dois períodos consecutivos de 30 dias. Menos de três verificações em qualquer período é sinalizado como amostra limitada.
- A IA não executa ações corretivas e a equipe técnica continua responsável por validar qualquer hipótese.
- Nenhuma migration foi criada: são reutilizadas `monitoring_checks`, `monitoring_alerts`, `deployments`, `customers` e `products`.

## Validação
- Revisão estática dos arquivos alterados e conferência estrutural do ZIP.
- Testes automatizados e TypeScript não puderam ser executados porque o pacote recebido não contém os executáveis instalados de Vitest e TypeScript.
- Antes de homologar/publicar, instalar dependências pelo lockfile e executar `pnpm check`, `pnpm test` e `pnpm build`; depois validar o painel com dados reais e conferir os limites de amostragem.
