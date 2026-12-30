# Correção 32 — checksum reproduzível

Adicionado cálculo SHA-256 determinístico sobre tags e conteúdo das migrations registradas. O hash ajuda a comparar pacotes e detectar mudanças inesperadas; não substitui assinatura de release.
