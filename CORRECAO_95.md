# Correção 95 — Validação completa dos mapas de dependências
A pré-verificação agora valida nomes de pacotes em `dependencies`, `devDependencies`, `optionalDependencies` e `peerDependencies`. Especificadores vazios, com espaços externos ou caracteres de controle são rejeitados.
