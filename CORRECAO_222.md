# Etapa 222 — redução de exposição de configuração e erros externos em logs

## Problema encontrado
- O SDK OAuth imprimia a URL configurada do serviço durante a inicialização. URLs de ambiente podem conter nomes internos, caminhos sensíveis ou credenciais indevidamente embutidas.
- A configuração do agendador e falhas de inicialização imprimiam mensagens de erro arbitrárias de bibliotecas externas, que podem conter detalhes de requisições.

## Correção
- Removida a impressão da URL OAuth.
- Erros de configuração do Heartbeat e falhas de inicialização passaram a usar mensagens fixas e não sensíveis.
- Falha de bind do servidor também deixou de imprimir a mensagem bruta do sistema operacional.
- Auditoria estática passou a verificar esses controles.

## Validação
- Verificação estática específica adicionada à auditoria de segurança.
- Nenhuma chamada externa, autenticação real ou acesso ao banco foi executado.
