# Correção 27 — proteção do proxy de armazenamento

- O proxy valida a URL assinada antes de emitir o redirect HTTP 307.
- Respostas inválidas do provedor resultam em HTTP 502, sem redirecionamento.
