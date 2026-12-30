# Correção 42 — Controle de acesso aos anexos

Auditoria estática das rotas de arquivos de clientes e materiais: operações de listagem, criação, conclusão, cancelamento e geração de URL estão protegidas por `adminProcedure`; a emissão de URL de download consulta o registro e aceita somente estados atual/arquivada. O teste não substitui teste de autorização HTTP com usuários reais e banco de dados.
