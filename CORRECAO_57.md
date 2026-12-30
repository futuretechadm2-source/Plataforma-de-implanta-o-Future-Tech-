# Correção 57 — Orquestrador de validação offline

Adicionado `scripts/release-offline.mjs`, que executa testes nativos e auditorias estáticas em sequência, interrompendo a aprovação geral quando uma etapa falha. Não executa migrations nem acessa serviços externos.
