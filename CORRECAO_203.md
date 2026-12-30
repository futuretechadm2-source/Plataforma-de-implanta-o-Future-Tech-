# Etapa 203 — retenção de histórico

- Histórico de verificações continua limitado a 90 dias.
- Alertas resolvidos são removidos somente após 180 dias.
- Limpeza ocorre na rotina já executada pelo scheduler; não foi criada migration.

Validação: auditoria automatizada verifica os dois prazos e a condição que protege alertas abertos.
