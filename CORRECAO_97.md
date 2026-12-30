# Correção 97 — Cabeçalho único e indentação YAML segura
O lockfile precisa conter exatamente um cabeçalho `lockfileVersion` no nível superior. Tabulações usadas na indentação são rejeitadas para evitar interpretações YAML ambíguas.
