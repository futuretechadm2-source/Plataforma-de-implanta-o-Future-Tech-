# Correção 46 — Destinos de upload assinados

Os helpers genéricos de upload público e privado agora validam o destino presignado como HTTPS sem credenciais embutidas antes de enviar bytes ao provedor. A validação já aplicada aos uploads privados diretos foi estendida aos fluxos genéricos.
