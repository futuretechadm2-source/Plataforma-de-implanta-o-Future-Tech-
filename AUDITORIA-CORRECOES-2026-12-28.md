# Portal Future Technologies — primeira rodada de correções

Data de referência: 28/12/2026

## Alterações realizadas nesta cópia

1. **Nova interface como padrão:** o roteamento do Portal agora abre `Portal.next.tsx` diretamente, sem depender do parâmetro `portalPreview=next` ou de uma flag persistida na sessão. A implementação anterior (`Portal.tsx`) foi preservada no repositório.
2. **Integridade dos chamados:** criação e edição de chamados agora verificam se cliente e produto existem e, quando uma implantação é informada, se ela pertence exatamente ao cliente e produto selecionados. Na edição, os campos não enviados são conferidos usando os valores atuais do chamado.
3. **Reordenação de categorias:** incluída operação administrativa para mover categorias ativas para cima/baixo. A ordem é normalizada dentro de transação, evitando que registros legados com `sortOrder` duplicado ou zerado impeçam a movimentação. A tela de configurações ganhou os controles correspondentes; categorias arquivadas aparecem agrupadas depois das ativas.

## O que não foi alterado / ainda exige trabalho

- Não foram implementados monitoramento automático, agente de IA operacional, notificações externas ou implantação/atualização remota. Esses recursos dependem de decisões de arquitetura, credenciais e integrações externas.
- A reordenação foi adicionada ao código, mas ainda precisa ser exercitada contra MySQL real para validar transação e comportamento com categorias antigas/arquivadas.
- Não foi feita migração de banco de dados.
- Não foram alterados dados de produção nem credenciais.
- A confirmação de upload ainda precisa ser reforçada com verificação do objeto no provedor de armazenamento; isso exige confirmar o contrato/API do serviço de armazenamento usado pelo ambiente Manus.
- MFA próprio e gestão avançada de colaboradores/permissões continuam pendentes.

## Validação

A revisão foi feita sobre o código-fonte do ZIP recebido. Foi tentado executar o TypeScript globalmente, mas a validação foi interrompida porque faltam as definições de tipos `node` e `vite/client` (dependências do projeto). O download do pnpm também não foi possível por indisponibilidade de rede para o registry npm. Portanto, não foi possível executar `pnpm check`, `pnpm test` ou `pnpm build`. A cópia deve passar por instalação de dependências e execução da suíte em ambiente de desenvolvimento antes de publicação.

## Preservação

O ZIP original não foi modificado. Esta é uma cópia de trabalho independente.

## Retificação de pontos da análise preliminar

A leitura direta de `ActiveClients.next.tsx` confirmou que a versão nova já separa a pasta geral do cliente dos materiais gerais do produto e já apresenta implantações ativas, pausadas/encerradas e planejadas. Portanto, esses itens não devem ser tratados como defeitos da versão nova. O problema de acesso identificado era a versão nova não ser a experiência padrão; isso foi corrigido nesta rodada.
