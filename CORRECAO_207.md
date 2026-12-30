# Etapa 207 — Implantação controlada

O gate de release foi separado da validação estrutural. A execução padrão é somente leitura. A validação de variáveis de produção exige a opção explícita `--production` e nunca imprime credenciais.

Nenhuma migration ou ação de publicação é iniciada por estes scripts. Migrations continuam sendo uma operação separada, sujeita a backup e aprovação.
