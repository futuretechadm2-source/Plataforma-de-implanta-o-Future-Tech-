# Correção 16 — preparação e padronização da validação de release

## Implementado
- Adicionado `pnpm validate:release` para executar, em sequência e com interrupção no primeiro erro, `pnpm check`, `pnpm test` e `pnpm build`.
- O script retorna código diferente de zero quando uma etapa falha ou quando o gerenciador de pacotes não pode ser iniciado.
- Mensagens deixam explícito que um pacote com validação reprovada/inconclusiva não deve ser publicado.
- Nenhuma dependência foi adicionada ou atualizada; o lockfile permanece inalterado.
- Nenhum módulo, rota, ferramenta, função, tabela ou migration foi removido ou alterado nesta correção.

## Revisão estática realizada
- Confirmado que `client/src/App.tsx` mantém o fluxo de entrada e direciona o Portal para `Portal.next.tsx`.
- Confirmada a presença da Central de Conhecimento na rota/tela de Suporte e o consumo do procedimento `support.knowledgeSearch`.
- Confirmado que a consulta continua protegida por `adminProcedure`, limitada a chamados `resolvido`/`encerrado`, com filtro opcional por produto e limite de resultados.
- Confirmada a presença dos testes automatizados existentes em `server/**/*.test.ts` e dos testes de integração isolados.
- Conferidos os arquivos de histórico das Correções 06 a 15 e os documentos de arquitetura/requisitos no pacote de entrada.

## Execução e limitações
- Ambiente desta execução: Node.js v22.16.0.
- `pnpm` não está instalado globalmente e o Corepack não conseguiu obter a versão declarada (`pnpm@10.18.0`) porque o registry npm estava inacessível por falha DNS (`EAI_AGAIN`).
- Não foi possível instalar dependências nem executar `pnpm check`, `pnpm test` ou `pnpm build`.
- Portanto, a validação automatizada e a homologação com MySQL permanecem **pendentes**. O script criado padroniza a execução quando o projeto estiver em ambiente com pnpm e acesso às dependências.
- Nenhum teste foi declarado como aprovado sem execução.

## Próxima etapa
Executar `pnpm install --frozen-lockfile` em ambiente com acesso ao registry e depois `pnpm validate:release`. Corrigir somente falhas reproduzíveis, preservando as funcionalidades existentes. Em seguida, executar testes integrados em banco isolado; nunca usar banco de produção para testes destrutivos.
