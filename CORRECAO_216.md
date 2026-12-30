# Etapa 216 — validação segura do artefato de backup no rollback

## Problema encontrado
O gate de rollback validava o caminho lexical do artefato e o tipo do arquivo final, mas não confirmava o caminho físico resolvido. Uma pasta intermediária representada por link simbólico poderia apontar para fora da raiz do projeto e fazer um backup externo passar pela validação.

## Correção
- Após validar que o artefato é um arquivo regular, não vazio e não é um link simbólico final, o gate agora resolve seu caminho físico (`realpath`).
- O caminho físico do artefato é comparado com a raiz física do projeto.
- Artefatos que escapam da raiz por links simbólicos em diretórios intermediários são rejeitados.
- Nenhum arquivo de backup é criado, restaurado ou alterado pela auditoria.

## Testes
- Adicionado teste com pasta intermediária simbólica apontando para diretório externo.
- Suíte `production-release-gate.test.mjs`: 7 testes aprovados, 0 falhas.

## Limites
A validação estática do caminho não substitui controles operacionais de permissões e isolamento do processo durante uma restauração real. Nenhuma restauração nem operação em banco de produção foi executada.
