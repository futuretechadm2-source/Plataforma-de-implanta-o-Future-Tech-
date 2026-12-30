# Correção 14 — Central de conhecimento técnico pesquisável

## Implementado
- Novo endpoint administrativo `support.knowledgeSearch`, com validação do termo (2–200 caracteres) e filtro opcional por produto.
- Pesquisa em chamados com status resolvido/encerrado, usando assunto, descrição e relatório de investigação.
- Priorização textual simples por quantidade de termos encontrados, com limite de 20 resultados apresentados e consulta limitada a 50 registros.
- Exibição da origem da evidência e ressalva explícita quando não existe relatório de investigação.
- Reutiliza dados existentes; não cria tabelas nem migrations.

## Segurança e limites
- Endpoint protegido por `adminProcedure`.
- Não retorna comentários privados nem dados de autenticação.
- Busca textual não é busca semântica, não confirma causa raiz e não transforma descrição do chamado em solução validada.
- A interface pode consumir `api.support.knowledgeSearch`; nesta correção foi implementada a camada de consulta do servidor, sem presumir comportamento visual ainda não integrado.

## Validação
- Revisão estática do endpoint e conferência da estrutura do projeto.
- `pnpm check`, `pnpm test` e `pnpm build` precisam ser executados em ambiente com dependências instaladas antes da homologação.
