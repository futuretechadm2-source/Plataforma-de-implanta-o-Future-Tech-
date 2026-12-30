# Correção 98 — Escopo correto das referências de patch
A validação de caminhos agora considera apenas o bloco `patchedDependencies`, evitando tratar campos `path` de metadados de pacotes como patches. Caminhos absolutos e traversal continuam sendo reprovados.
