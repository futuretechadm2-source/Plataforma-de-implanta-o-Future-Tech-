# Correção 93 — Estrutura inequívoca do lockfile
A pré-verificação detecta seções estruturais de primeiro nível ausentes ou duplicadas e exige que o importer raiz (`.`) esteja dentro do bloco `importers`, não apenas em qualquer ponto do YAML.
