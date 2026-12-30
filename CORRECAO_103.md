# Correção 103 — Normalização dos caminhos de patch
Caminhos absolutos, com separadores invertidos ou segmentos `.` e `..` são rejeitados. As referências devem usar caminhos relativos normalizados dentro do projeto.
