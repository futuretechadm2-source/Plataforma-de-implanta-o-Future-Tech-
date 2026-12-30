# Arquitetura — Portal de Gestão Future Technologies

## Direção visual

Estilos considerados: console de operações industrial contemporâneo (0,07); caderno editorial de engenharia (0,06); painel corporativo suíço minimalista (0,05). A opção industrial contemporânea foi selecionada por combinar leitura rápida de estados operacionais com identidade técnica, sem transformar o painel numa landing page.

**Movimento:** console de operações industriais contemporâneo, com hierarquia editorial e superfícies claras.  
**Princípios:** informação primeiro; estados operacionais legíveis; ações primárias próximas do contexto; histórico preservado em vez de apagar registros.  
**Cores:** azul-marinho para estrutura e confiança, branco e cinza-azulado para superfícies, ciano para ações e saúde positiva, âmbar para atenção e vermelho somente para falhas ou riscos.  
**Layout:** landing institucional simples e área interna com navegação lateral persistente em telas largas, menu recolhível no celular e área de trabalho focada em dados.  
**Motivos visuais:** marca tipográfica Future Technologies, monograma FT em moldura geométrica, marcadores de status e linhas técnicas. Sem imagem decorativa de banco de imagens.  
**Interação:** feedback após salvar, confirmação para arquivar, busca/filtros úteis, formulários validados no cliente e servidor.  
**Animação:** transições curtas de 120–180 ms; sem movimento contínuo que pareça monitoramento.  
**Tipografia:** sans-serif de interface com números tabulares para versões e contagens.  
**Essência:** centro interno para organizar produtos digitais, clientes, implantações e suporte; confiável, prático e técnico.  
**Voz:** direta e operacional. Exemplos: “Acesse o painel interno” e “Esta implantação ainda não tem monitoramento configurado.”  
**Cor proprietária:** azul-petróleo profundo com acento ciano.

## Stack, rotas e estrutura

O projeto usa React 19, TypeScript, Vite e Wouter no cliente; Express e tRPC no servidor; Drizzle ORM com MySQL gerenciado. APIs de negócio permanecem em procedimentos tRPC protegidos e com validação Zod no servidor. O cliente nunca decide se alguém é administrador.

Rotas estáveis: `/` (página institucional), `/login`, `/seguranca`, `/dashboard`, `/products`, `/products/:id`, `/customers`, `/customers/:id/files`, `/deployments`, `/support`, `/active-clients`, `/active-clients/:productId` e `/active-clients/:productId/:customerId/:deploymentId/:section`. A rota `/products` é a área de catálogo/produtos; categorias apontam para produtos filtrados. O mapa público de rotas fica em `client/public/manus-routes.json` e é mantido em sincronia. A versão em avaliação é selecionada por `portalPreview=next` na sessão do navegador; sem essa escolha, o Portal original continua sendo o padrão.

## Acesso e segurança

A autenticação funcional atual é Manus OAuth; operações de gestão exigem `adminProcedure`, com verificação no servidor. A tela de login/senha e a etapa de segundo fator podem ser apresentadas visualmente, mas não aceitam credenciais nem simulam validação. O método de segundo fator não foi escolhido. Até sua implementação posterior, o site informa que MFA não está ativo e não declara a segurança adicional como concluída. Não adicionar bypass, sessão fictícia, senha demonstrativa ou cadastro público.

A fase inicial é para uma pessoa com conta individual. Planejar futura gestão de usuários/permissões sem compartilhamento de credenciais. O catálogo e os dados de implantação do Portal são separados do banco operacional do produto CEO IA/oficina; não compartilhar tabelas, conexão ou dados de negócio entre esses produtos.

## Modelo de dados e operações

- `catalog_categories`: nome, identificador estável, ordem, estado ativo/arquivado e datas. As sete categorias iniciais vêm da lista exata fornecida pelo usuário. Remoção da lista ativa é arquivamento, com restauração possível; registros relacionados são preservados.
- `products`: manter `type` técnico (`sistema`, `site`, `aplicativo`) e referência opcional a `catalog_categories`; armazenar também perfil padrão de monitoramento (método, endpoint HTTPS, intervalo, limiar e intervalo pretendidos para alertas). O perfil é configuração, não evidência de monitoramento ativo.
- `customers`: identidade, contatos, notas, status e datas.
- `customer_files`: índice documental associado ao cliente, metadados, estado de upload e chave privada do objeto; a pasta lógica nasce com o cadastro do cliente, mesmo vazia.
- `deployments`: cliente/produto, ambiente, URL, versão, status, saúde, origem/tempo da última atualização e notas; no cadastro, copia o perfil do produto como snapshot próprio e mantém estado `pendente` até validação real.
- `deployment_artifacts`: pacotes privados vinculados ao produto e à implantação do cliente; mantêm arquivo atual no Portal e histórico arquivado, com origem declarada, versão, tipo, tamanho, notas, responsável, data, status e chave de objeto privada.
- `support_tickets`: cliente/produto, implantação opcional, assunto, descrição, prioridade, status, responsável, alerta silenciado e estado de investigação.
- `ticket_comments`: histórico append-only com autor.
- `material_groups` e `material_versions`: metadados dos materiais e respectivas versões.

O atalho de clientes navega categoria → produto → grupos de implantação ativa, pausada/encerrada e planejada; a consulta atualiza a cada 10 segundos enquanto aberta. Cadastro completo do cliente permanece consultável mesmo se arquivado. Cada implantação oferece áreas de metadados, estado operacional e manutenção/arquivos, sempre filtradas por `deploymentId`, `productId` e `customerId`. Saúde é manual e explicitamente identificada até existir integração real; sem push/websocket, não há atualização instantânea em segundo plano.

O botão **Implantar** de qualquer produto oferece fluxo manual ou roteiro guiado. O roteiro atual é estático e identifica que IA não está conectada. O formulário manual com produto selecionado permite selecionar cliente existente ou cadastrar um novo; a API exige exatamente uma opção e grava cliente e implantação na mesma transação. A implantação herda o perfil de monitoramento pendente/não configurado. O armazenamento de cliente mantém documentos gerais e lista atual/histórica por status de implantação.

## Auxiliar IA

O requisito futuro é um agente investigador e operador assistido, não apenas uma janela de chat. A implementação atual persiste `pendente_integracao` no chamado e declara que não há análise de IA conectada; não inventa diagnóstico ou proposta. Após integração aprovada, a investigação read-only deverá mostrar evidências, diagnóstico provável, confiança, correção proposta, impacto e reversão. Toda correção/implantação exigirá aprovação explícita por chamado antes da execução. Uma opção tecnicamente compatível é um Agent dedicado no Cue; isso exige integração autenticada server-side, não uma chamada direta à conversa atual.

Arquitetura de suporte: chamado novo/reaberto → persistir alerta e deduplicar evento → notificar proprietário → recuperar contexto mínimo autorizado (chamado, implantação, materiais/playbooks do Portal e fontes conectadas) → executar análise read-only → apresentar diagnóstico e proposta no chamado → aguardar aprovação inequívoca → executar a ação permitida → verificar pós-condição → registrar aprovação/resultado e atualizar o chamado. Nunca interpretar a análise do modelo como consentimento. Cada ferramenta precisa de autorização server-side, escopo mínimo, idempotência e trilha de auditoria. Separar implantação/configuração do produto para cliente de publicação de código do Portal; cada integração e ambiente exige escolha, autorização e credenciais próprias. O banco operacional do CEO IA continua fora do escopo e segregado.

Monitoramento persistente exige fonte real (health check, webhook/evento ou integração do suporte), serviço publicado e execução agendada/event-driven; a configuração hoje é apenas armazenada no perfil do produto e herdada pelo snapshot da implantação como `pendente`. Não há conexão nem execução de health checks. Alertas de chamados reais permanecem no Portal e podem ser silenciados por chamado; a fila refaz consulta a cada 10 segundos enquanto aberta. Não há lembretes agendados, push/celular ou WhatsApp. Heartbeat Webdev exige publicação e tem intervalo mínimo de cinco minutos; eventos/webhooks são preferíveis a polling frequente quando disponíveis.

Não há preço público fixo por mensagem do Cue: o plano Manus descreve créditos variáveis pela complexidade da tarefa. Uma automação recorrente acrescenta chamadas/execuções contínuas; o site Webdev tem medidores separados de cloud, AI e API, franquias incluídas de US$ 10, US$ 1 e US$ 1 mensais respectivamente, e cobra tarifas padrão após esgotamento (a recarga automática pode existir). A relação exata entre uma chamada Cue específica e cada medidor não está estabelecida nestes contratos. Sob a regra atual de custo zero, não fazer chamada real, não criar agendamento, não solicitar nem armazenar credencial e não ativar operação contínua até que limites verificáveis de gasto e comportamento fail-closed sejam definidos e autorizados.

Chamados em aberto, andamento ou aguardando cliente compõem o badge de suporte. A interface atualiza a consulta em intervalo curto e não mostra badge para zero; não prometer push instantâneo. Contagens e atalhos vêm de dados reais do Portal.

## Materiais, monitoramento e implantação

Materiais internos ficam em armazenamento privado; o backend autoriza uploads/downloads e guarda metadados no MySQL. As chaves privadas não são enviadas ao navegador. Nova versão de material mantém versões antigas arquivadas. Para artefatos de implantação, cada pacote fica sob caminho privado por cliente e implantação; a conclusão serializa por implantação, arquiva o pacote atual do Portal e define o novo pacote atual. A pasta Backups apresenta nome, origem informada, versão, conteúdo/tamanho, autor e data; atual e históricos baixam por URL assinada de até cinco minutos. Isso versiona arquivos armazenados no Portal, não faz deploy nem altera a versão instalada.

O perfil por produto guarda método (desativado, health endpoint ou webhook), endpoint HTTPS, frequência pretendida, limiar e repetição pretendida; a API valida forma e HTTPS, mas não faz requisição ao endpoint. Nova implantação copia os dados do perfil e define estado `pendente` quando configurado, ou `nao_configurado` quando desativado. Nada é registrado em provedor/scheduler e nenhum monitoramento vira ativo até integração e teste reais. Chamados manuais persistem alerta no próprio ticket; silenciamento não resolve o ticket. Abertura/deduplicação por falha e análise IA continuam aguardando as integrações correspondentes.

Registrar uma implantação ou atualizar o pacote no Portal não dispara deploy. A substituição preserva backup e muda apenas qual arquivo é atual no acervo. Publicar código em ambiente de cliente exige adaptador por produto/ambiente, autorização e credenciais de privilégio mínimo; publicação do próprio Portal é fluxo separado. Enquanto isso não existir, a interface informa que o arquivo não foi enviado ao cliente e a versão instalada não mudou. Não ativar billing ou agendamentos pagos sem autorização.

## Segurança e migrações

Todas as operações privadas exigem autorização no servidor e validação de entrada. Arquivamento preserva histórico. Migrações são aditivas, determinísticas e primeiro testadas em ambiente isolado (`manus-webdev-test`); a migration documental também semeia as sete categorias iniciais com `INSERT IGNORE`, sem substituir categorias existentes com o mesmo slug. A base gerenciada é compartilhada entre desenvolvimento e publicação, portanto testes de escrita não a usam. Mudança não habilita billing nem um serviço adicional.

## Sequência e validação

1. Entregar landing institucional e rotas visuais de login/segurança sem alegar login local ou MFA real.
2. Integrar categorias configuráveis persistidas, vínculo de produtos, área inicial e atalhos para clientes/suporte.
3. Continuar os fluxos de produtos, clientes, implantações e chamados já previstos.
4. Aprimorar biblioteca de materiais, monitoramento e deploy quando as escolhas correspondentes forem feitas.

Usar diagnósticos TypeScript registrados, `pnpm check`, testes focados, migrações no executor isolado, requisições HTTP e revisão visual conforme necessário. O desenvolvimento e a publicação compartilham a base gerenciada. Auto-publicação está desligada; não publicar sem solicitação.
