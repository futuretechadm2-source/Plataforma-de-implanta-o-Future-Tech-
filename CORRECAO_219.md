# Etapa 219 — proteção de segredos nos logs do proxy de armazenamento

## Problema encontrado
O proxy de armazenamento registrava o corpo integral de respostas de erro do provedor e serializava objetos de erro de rede. Esses conteúdos são externos e podem incluir URLs assinadas, tokens ou detalhes internos.

## Correção
- Removida a leitura e gravação do corpo de erro do provedor nos logs.
- Removida a serialização do objeto de erro bruto no caminho de exceção.
- Diagnóstico limitado a uma mensagem fixa e, quando válido, ao código HTTP (100–599).
- Respostas ao cliente continuam genéricas, sem expor detalhes do provedor.

## Testes
- Criado teste nativo para garantir que somente códigos HTTP válidos entram no diagnóstico.
- Nenhum serviço externo foi chamado.
- Nenhum banco de dados foi acessado ou alterado.
