# Etapa 217 — endurecimento da URL de integração em produção

## Problema encontrado
O gate de produção verificava a presença de `MANUS_API_URL` quando havia chave de API, mas não validava o protocolo nem rejeitava credenciais embutidas na própria URL.

## Correção
- A URL de integração, quando configurada, deve ser absoluta e usar HTTPS.
- URLs com usuário ou senha embutidos são rejeitadas.
- A validação não imprime valores de variáveis ou credenciais.

## Testes
- Adicionado teste para endpoint HTTP e URL com credenciais embutidas.
- A suíte do gate de produção cobre os casos positivos e negativos.

## Limites
A validação não realiza chamadas de rede nem confirma disponibilidade/autenticidade do serviço externo. Nenhuma chave real foi utilizada.
