# Correção 26 — validação de URLs assinadas

- URLs de upload e download retornadas pelo provedor agora precisam usar HTTPS.
- URLs com credenciais embutidas ou protocolo inválido são rejeitadas.
- Evita que uma resposta inesperada do provedor redirecione o navegador para destinos inseguros.
