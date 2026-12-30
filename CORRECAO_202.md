# Etapa 202 — ciclo de vida de alertas

- Mantida a resolução dos alertas abertos após um health check bem-sucedido.
- Alertas abertos são preservados pela rotina de retenção.
- Alertas resolvidos passam a ter retenção de 180 dias para limitar crescimento histórico.

Não foi executada exclusão em banco real; comportamento foi validado por inspeção automatizada do código.
