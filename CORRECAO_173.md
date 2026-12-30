# Etapa 173 — APIs e integrações: URLs assinadas e verificação de objetos privados

## Escopo
Adicionar cobertura automatizada aos fluxos de URL assinada do armazenamento privado já existente. Sem novo provedor, pagamentos, credenciais reais ou acesso ao banco.

## Alteração
- Criada a suíte `server/storage.signed-url.test.ts`.
- Coberta a rejeição de chaves privadas inválidas antes de qualquer chamada externa.
- Coberta a emissão de URL de upload para chave privada válida e o envio da autenticação Bearer.
- Cobertos os limites de validade das URLs assinadas de download (mínimo de 60 e máximo de 3600 segundos).
- Coberta a confirmação do tamanho de objeto com requisição parcial `Range: bytes=0-0`.
- Coberta a rejeição de tamanhos inválidos sem chamada ao armazenamento.

## Validação
Os testes foram escritos com `fetch` simulado. A execução com Vitest ainda precisa ser realizada em ambiente com as dependências de desenvolvimento instaladas; não se declara aprovação nesta etapa.
