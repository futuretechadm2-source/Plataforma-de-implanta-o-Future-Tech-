# Etapa 185 — otimização de consultas e uso de recursos

- Definidos tempos padrão de cache para reduzir consultas repetidas ao navegar entre telas.
- Limitadas tentativas automáticas e desativada repetição automática de mutações para evitar duplicidade de gravações.
- Reduzida a frequência de atualização automática de painéis e listas operacionais de 10 para 30 segundos; monitoramento permanece em 30 segundos e indicadores preventivos em 60 segundos.
- Auditoria automatizada verifica cache, retentativas e frequências de atualização.

Validação: `node scripts/performance-audit.mjs` e `node --test scripts/performance-audit.test.mjs`.
