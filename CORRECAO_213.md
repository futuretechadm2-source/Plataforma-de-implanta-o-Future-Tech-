# Etapa 213 — Proteção da cadeia de migrations

Os testes da auditoria de migrations cobrem journal inválido, sequência incorreta, tag insegura, SQL ausente e snapshot ausente. Snapshot ausente é sinalizado sem gerar arquivo e sem alterar o banco. A auditoria foi incluída na suíte offline.
