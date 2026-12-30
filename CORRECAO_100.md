# Correção 100 — Unicidade da seção patchedDependencies
A pré-verificação agora rejeita declarações duplicadas da seção `patchedDependencies` no nível superior do lockfile, evitando interpretações ambíguas da lista de patches.
