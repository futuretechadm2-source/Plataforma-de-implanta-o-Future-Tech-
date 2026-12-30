# Correção 127 — Integridade de migrations e snapshot

O gate exige evidência do snapshot Drizzle e da aplicação/validação de migrations em homologação. O snapshot 0008 ausente permanece pendente: não foi fabricado nem gerado sem reconstrução confiável do histórico. Nenhuma migration foi aplicada a banco remoto.
