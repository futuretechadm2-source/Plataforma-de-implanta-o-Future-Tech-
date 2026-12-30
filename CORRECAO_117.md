# Correção 117 — Recuperação e integridade de dados

Foi consolidado o procedimento obrigatório de backup e restauração no checklist de homologação: backup anterior a migrations, restauração em ambiente isolado, conferência de contagens e validação dos fluxos de leitura/escrita. Nenhum backup real foi criado ou restaurado nesta etapa; a evidência deve ser anexada pelo operador responsável.

A cadeia Drizzle continua com o snapshot `drizzle/meta/0008_snapshot.json` ausente. Não foi fabricado snapshot nem gerada/aplicada migration.
