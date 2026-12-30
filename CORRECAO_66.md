# Correção 66 — Checksum ignora referências inseguras

O checksum de migrations deixa de incorporar conteúdo de arquivos identificados como links simbólicos ou referências externas, evitando que a impressão digital represente conteúdo fora do projeto.
