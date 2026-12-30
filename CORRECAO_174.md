# Etapa 174 — APIs e integrações: falhas no upload de objetos

## Escopo
Fechar a cobertura dos cenários de falha na integração de armazenamento existente. Sem alterar o provedor, sem credenciais reais, sem banco de dados e sem adicionar pagamentos.

## Alteração
- Ampliada `server/storage.test.ts` com teste para falha HTTP ao solicitar URL assinada.
- Adicionado teste para rejeição do upload pelo destino assinado, incluindo a confirmação de que não há chamadas extras após a falha.
- Os dois cenários usam `fetch` simulado e não transferem arquivos para serviços externos.

## Validação
- Revisão estática do teste e do fluxo correspondente em `server/storage.ts`.
- Execução da suíte Vitest ainda depende da instalação das dependências do projeto neste ambiente; não declarar aprovação sem execução.
