# Etapa 172 — APIs e integrações: testes do armazenamento de objetos

## Escopo
Cobrir os limites da integração de armazenamento já existente, sem alterar o provedor, adicionar pagamentos ou acessar serviços externos reais.

## Alteração
- Criada a suíte `server/storage.test.ts`.
- Cobertos bloqueio por credenciais ausentes e rejeição de URL de upload sem HTTPS.
- Cobertos o envio ao destino assinado, o retorno de URL interna para objetos públicos e a ausência de URL pública no retorno de objetos privados.
- Todas as chamadas HTTP são simuladas nos testes.

## Validação
Os testes foram adicionados, mas a execução com Vitest ainda depende da instalação das dependências de desenvolvimento do projeto.
