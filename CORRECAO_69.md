# Correção 69 — Regressão de execução fora da raiz

Foram adicionados testes de integração que executam as auditorias de banco e modelo a partir de diretórios temporários externos e verificam que ambas encontram o projeto correto sem depender do `cwd`.
