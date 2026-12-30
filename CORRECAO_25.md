# Correção 25 — validação de chaves de armazenamento

- Criada validação compartilhada para chaves privadas.
- Rejeita chaves fora do prefixo `private/`, segmentos vazios, `.`/`..`, barras invertidas, caracteres de controle e separadores codificados.
- Aplicada antes da emissão de URL de upload privado.
