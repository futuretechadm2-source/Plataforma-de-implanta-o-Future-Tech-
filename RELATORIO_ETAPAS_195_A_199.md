# Relatório — etapas 195 a 199 do Portal Future Technologies

## Implementado

- Busca de usuários por nome, e-mail, login e ID.
- Filtro de perfis (todos, administradores e usuários).
- Contagem de usuários e administradores no painel.
- Bloqueio visual de alteração da própria conta.
- Identificação e proteção visual da conta proprietária, sem enviar o `openId` ao navegador.
- Bloqueio visual da remoção do último administrador.
- Feedback de operação em andamento e atualização conjunta da lista e do histórico.
- Ordenação determinística do histórico por data e ID.
- Controles de busca e filtro com nomes acessíveis e quebra de linha em telas estreitas.

## Validação executada

- `node scripts/admin-access-audit.mjs`: 13/13 verificações aprovadas.
- `node --test scripts/admin-access-audit.test.mjs`: 1 teste aprovado, 0 falhas.

## Limitações

- `tsc --noEmit` não pôde ser concluído porque as dependências e tipos do projeto não estão instalados nesta cópia (`@types/node` e `vite/client` ausentes).
- Não foi possível executar Vitest, build Vite ou teste integrado com banco real.
- Não foi feita alteração de dados nem conexão com banco de produção.
- A verificação visual em dispositivos físicos permanece pendente.

## Segurança

As regras de autorização continuam no servidor: somente administradores acessam o módulo, não é permitido alterar a própria conta, a conta proprietária não pode ser rebaixada, somente a proprietária pode conceder perfil administrativo e o sistema mantém pelo menos um administrador. A auditoria é gravada na mesma transação da alteração de perfil.

Nenhum pagamento foi adicionado.
