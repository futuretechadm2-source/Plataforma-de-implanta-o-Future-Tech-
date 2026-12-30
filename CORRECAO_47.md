# Correção 47 — Proteção contra traversal na criação de objetos

O gerador de chaves rejeita caminhos absolutos, segmentos `.`/`..`, separadores codificados, barras invertidas e caracteres de controle antes de criar a chave única. Caminhos relativos legítimos usados pelos recursos existentes continuam aceitos.
