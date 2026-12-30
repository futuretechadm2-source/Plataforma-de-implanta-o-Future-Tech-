# Etapa 220 — bloqueio de traversal codificado no proxy público

## Problema encontrado
A validação anterior decodificava a chave do proxy no máximo três vezes. Caminhos com codificação percentual em camadas adicionais poderiam manter segmentos codificados após a última verificação e depender da interpretação posterior do provedor.

## Correção
- Extraída a validação de caminho para módulo isolado e testável.
- Decodificação repetida até estabilização, com limite de oito camadas.
- Rejeição de caminhos que não estabilizam dentro do limite.
- Rejeição de traversal, separadores codificados, barras invertidas, segmentos vazios e escapes percentuais malformados.
- Mantida a política de bloqueio de objetos privados e o modo `strict_public_only`.

## Testes
- Testes nativos para traversal literal e codificado em múltiplas camadas.
- Testes para separadores codificados, caminho malformado e modos de acesso.
- Nenhum serviço externo ou banco de dados foi acessado.
