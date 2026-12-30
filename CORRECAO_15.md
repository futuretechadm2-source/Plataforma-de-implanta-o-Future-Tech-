# Correção 15 — integração visual da Central de Conhecimento Técnico

## Implementado
- Integração da pesquisa `support.knowledgeSearch` na área de Suporte do Portal.
- Campo de pesquisa com validação mínima de 2 e máxima de 200 caracteres, alinhada ao endpoint existente.
- Filtro opcional por produto, com opção para pesquisar em todos os produtos.
- Exibição de quantidade de resultados, cliente, produto, data de resolução, descrição e quantidade de termos coincidentes.
- Acesso expansível ao relatório de investigação quando existente.
- Identificação da origem da evidência e aviso explícito quando o chamado não possui relatório de investigação.
- Mensagem de limitação: registros relacionados por texto não comprovam causa raiz nem solução.
- Estilos responsivos para uso em telas menores.

## Segurança e preservação
- A interface consome o endpoint administrativo existente; não cria rota pública nem altera autorização.
- A pesquisa continua limitada a chamados resolvidos/encerrados e ao escopo de produto selecionado.
- Não expõe comentários privados, credenciais ou dados de autenticação.
- Nenhuma ferramenta, módulo, função anterior ou registro foi removido.
- Nenhuma migration, integração externa, chamada de IA ou operação automática foi adicionada.

## Validação
- Revisão estática da integração cliente/servidor e conferência dos nomes e formatos retornados pelo endpoint.
- A execução de `pnpm check`, `pnpm test` e `pnpm build` depende da instalação das dependências declaradas no `pnpm-lock.yaml`. O ZIP de entrada não contém `node_modules`; portanto, esses comandos não foram executados nesta cópia.
- Homologação com banco MySQL e chamados reais permanece necessária antes da publicação.

## Resultado
A Central de Conhecimento Técnico agora está acessível visualmente dentro de Suporte, com pesquisa, filtro por produto e consulta do histórico documentado. A funcionalidade não afirma que uma hipótese seja solução comprovada.
