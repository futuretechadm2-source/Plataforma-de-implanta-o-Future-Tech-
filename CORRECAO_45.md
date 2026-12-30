# Correção 45 — Validação integral de chaves privadas

A geração de URLs de download agora valida a chave privada completa, bloqueando traversal, segmentos vazios, separadores codificados e caracteres de controle. Antes, o fluxo verificava apenas o prefixo `private/`. Nenhuma rota ou tipo de documento foi removido.
