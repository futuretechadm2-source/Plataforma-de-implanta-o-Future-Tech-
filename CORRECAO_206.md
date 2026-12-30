# Etapa 206 — Plano de rollback

Adicionada validação de manifesto de rollback com procedimento, responsável, data e referência a artefato de backup local regular e não vazio. Caminhos externos e links simbólicos são bloqueados.

O validador comprova somente a existência do artefato referenciado; não comprova que o backup é íntegro ou restaurável. A restauração deve ser demonstrada em homologação isolada.
