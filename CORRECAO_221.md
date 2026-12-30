# Etapa 221 — bloqueio de traversal com codificação múltipla no armazenamento

## Problema encontrado
A validação de chaves privadas e caminhos relativos verificava traversal e separadores codificados em uma única camada. Valores com codificação percentual aninhada poderiam permanecer codificados durante a validação inicial e ser interpretados de forma diferente por componentes posteriores.

## Correção
- Adicionada decodificação percentual iterativa, com limite de oito camadas e exigência de estabilização.
- Rejeitados segmentos vazios, `.` e `..`, barras invertidas, caracteres de controle e sequências percentuais malformadas.
- Aplicada a mesma validação a chaves privadas e caminhos relativos usados na geração de objetos.
- Atualizadas as auditorias estáticas para reconhecer a validação centralizada e exigir a decodificação iterativa.

## Testes e limites
- Testes nativos específicos: 4/4 aprovados.
- Pipeline offline: 96 testes nativos aprovados; auditorias de segurança do armazenamento e da aplicação devem permanecer aprovadas após atualização dos verificadores.
- Não houve chamada a provedor externo, acesso ao banco ou execução de migrations.
