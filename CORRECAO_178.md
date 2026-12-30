# Etapa 178 — retenção segura de versões e backups

- Revisado o ciclo de vida dos arquivos de clientes e artefatos de implantação.
- Mantida a política conservadora: arquivos `atual` e `arquivada` continuam disponíveis; `pendente` e `cancelada` não são publicados para download.
- O arquivamento altera o estado no banco e preserva a chave do objeto; não há exclusão automática de backups históricos.
- Não foi criada rotina de limpeza destrutiva. Uma política de retenção com prazo e aprovação do responsável precisa ser definida antes de apagar objetos.

Validação: auditorias de ciclo de vida e testes nativos da etapa 177.
