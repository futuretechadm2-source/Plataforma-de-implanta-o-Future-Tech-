# Requisitos — Portal de Gestão Future Technologies

## Objetivo e limites

Construir o Portal Future Technologies como plataforma interna para catalogar sistemas, manter produtos e materiais, registrar implantações/clientes e acompanhar suporte. O CEO IA é um produto dentro do catálogo, não a plataforma central. Os dados operacionais do sistema de oficina permanecem em banco separado; o Portal guarda apenas os dados necessários para catálogo e gestão de implantação.

O projeto começa sem produtos, clientes, implantações, chamados ou arquivos fictícios. Estados vazios devem orientar o primeiro cadastro sem sugerir que haja operações reais.

## Entrada e segurança

- A página inicial apresenta informações básicas da Future Technologies Brasil e o botão **Acessar o Painel Interno**.
- O fluxo visual previsto é página inicial → login/senha → etapa adicional de segurança → área interna.
- O método de segundo fator foi deixado para decisão posterior. Até essa escolha, telas de senha e segundo fator são apenas estrutura visual e não podem alegar autenticação/MFA real nem liberar acesso por uma simulação.
- A autenticação funcional existente (Manus OAuth) e a autorização no servidor (`adminProcedure`) são preservadas como proteção atual dos dados. O painel não cria senha demonstrativa, sessão fictícia, bypass de desenvolvimento nem cadastro público. Login/senha próprio e MFA real só serão ativados quando seu método e configuração forem definidos.
- Inicialmente o acesso é individual e restrito ao proprietário. Não criar conta compartilhada. O Portal deve poder evoluir para contas individuais e permissões por pessoa, sem conceder acesso apenas por ocultação de elementos na interface.
- Rotas e operações privadas exigem autenticação; leitura e escrita também são autorizadas no backend.

## Página interna e catálogo

- Após autenticação atual, exibir sete categorias configuráveis, nesta ordem inicial:
  1. **Sistemas de gestão CEO IA - FUTURE TECH**
  2. **Sites (arquivos completos)**
  3. **Plataformas**
  4. **Aplicativos mobile**
  5. **Aplicativos desktop**
  6. **Desenvolvimentos específicos**
  7. **Outros**
- A ação **Configurações** permite incluir, editar, reordenar e retirar categorias da lista ativa. Retirar uma categoria não pode apagar produtos ou histórico relacionados; usar arquivamento/restauração quando necessário.
- Produtos pertencem a uma categoria do Portal. Tipo técnico do produto (sistema/site/aplicativo) permanece uma dimensão distinta da categoria.
- Não criar produtos demonstrativos. A primeira categoria não implica importar dados operacionais da oficina.
- Destacar dois atalhos: **Clientes ativos (suporte/dados)** e **Suporte necessário**.
- O botão de suporte mostra a contagem de chamados não concluídos, obtida de dados reais e atualizada automaticamente em intervalo curto (10–15 segundos). Quando a contagem for zero, omitir número e badge; nunca inventar contagem.

## Auxiliar IA do Portal

- O objetivo é um agente investigador e operador assistido, não apenas um chat: orientar implantações, monitorar sinais autorizados e, quando um chamado surgir, começar automaticamente uma investigação somente de leitura usando as informações permitidas.
- Avaliar um Agent dedicado do Cue como opção de implementação; não presumir que a conversa atual do assistente possa ser chamada diretamente pelo aplicativo. A ativação depende de integração e credenciais autorizadas.
- Para cada chamado, apresentar diagnóstico com evidências disponíveis, nível de confiança, causa provável, correção proposta, impacto e possibilidade de reversão. A IA pode investigar e recomendar, mas toda correção ou implantação exige autorização explícita do proprietário para aquele caso antes da execução; nunca aplicar conserto automaticamente.
- Após autorização, executar somente a ação aprovada com credencial de privilégio mínimo, verificar o resultado, registrar a auditoria e atualizar/notificar sobre o chamado. Se faltar evidência ou acesso autorizado, explicar a limitação e pedir os dados necessários, sem inventar causa.
- O chamado ativo gera um alerta persistido no Portal e a fila aberta se atualiza periodicamente. Até existir integração de IA, o estado deve indicar “aguardando integração”; não alegar notificação externa nem investigação executada. Alertas podem ser silenciados por chamado sem apagá-lo nem marcá-lo como resolvido.
- Lembretes recorrentes automáticos, notificações em segundo plano/celular e WhatsApp só podem ser considerados ativos após integração real, entrega verificada e configuração autorizada; registrar o intervalo desejado não cria um agendador.
- Canais desejados incluem alerta no Portal/celular e, se viável e autorizado, WhatsApp. A integração deve usar canal real, confirmar entrega quando houver esse dado e nunca afirmar que o proprietário leu a mensagem. Custos, permissões e requisitos do provedor de notificação devem ser verificados antes da ativação.
- Monitoramento exige uma fonte real autorizada (por exemplo, heartbeat/health check, evento ou integração de suporte); atualizar uma tela não significa que o agente está monitorando. O acesso a logs/sistemas do cliente exige conector e escopo autorizados separadamente.
- A IA não recebe acesso ao banco operacional do CEO IA/oficina, senhas, chaves ou credenciais de hospedagem por padrão. Qualquer acesso futuro é segregado, mínimo, protegido no servidor e autorizado separadamente; transmitir somente o contexto necessário e minimizar dados pessoais.
- Não habilitar faturamento, recarga ou uso além da franquia gratuita sem autorização. O custo do Agent é variável por tarefa e o monitoramento/notificações podem gerar uso recorrente; antes de ativar execução contínua, definir limites efetivos de gasto e comportamento ao esgotar a franquia. Sem esse controle, manter ações reais e chamadas do agente desativadas.

## Produtos

- Cadastrar sistemas, sites, plataformas e aplicativos do catálogo.
- Manter nome, categoria, tipo técnico, descrição, versão atual, status e URL de demonstração.
- Listar, buscar, editar e arquivar produtos.
- A página do produto pode apresentar implantações e materiais vinculados; futuramente incluir histórico de atualizações e chamadas relacionadas conforme as telas forem definidas.
- Não publicar nem implantar código automaticamente nesta etapa; uma URL ou registro de implantação não prova que houve deploy.

## Clientes

- Cadastrar, localizar, editar e arquivar clientes.
- Guardar nome, empresa, contato, e-mail, telefone e observações úteis.
- Cada produto implantável do catálogo — sistemas, sites, plataformas, aplicativos mobile/desktop, desenvolvimentos específicos e outros — deve oferecer uma ação **Implantar**. Ao iniciar por ela, coletar os dados completos do cliente e da implantação; salvar o cadastro do cliente, criar o vínculo de implantação para o produto e criar automaticamente a pasta documental lógica do cliente na área **Clientes ativos**, sem duplicar cliente já existente quando selecionado.
- Ao clicar **Implantar**, oferecer **Implantar manualmente** e **Implantar com ajuda do assistente IA**. O fluxo guiado deve apresentar as etapas de cliente, ambiente, versão/arquivo, monitoramento e revisão. Enquanto não houver IA real autorizada e integrada, identificar o roteiro como estático, sem alegar que foi gerado por IA ou ativar serviço com cobrança.
- Permitir organizar documentos gerais do cliente nessa pasta privada, com metadados e acesso administrativo. Isso é arquivo documental do Portal, não backup automático do banco, dos arquivos do sistema implantado ou dos dados operacionais do cliente.
- Associar clientes aos produtos por registros de implantação.
- Não gerar cadastros de exemplo.
- Em **Clientes ativos (suporte/dados)**, navegar por categoria e produto e manter grupos para clientes ativos, pausados, encerrados/cancelados e planejados, com dados do cliente e da implantação preservados mesmo após arquivamento do cadastro. Atualizar automaticamente a cada 10 segundos enquanto aberta; sem push/websocket, não prometer instantaneidade.
- Dentro do contexto produto/cliente, oferecer três áreas: **Armazenamento e dados**, **Tempo real** e **Suporte remoto / manutenção**. Os dados exibidos devem pertencer à implantação daquele produto e cliente.
- **Armazenamento e dados** apresenta apenas registros e materiais que o Portal tem autorização para armazenar. Não conectar, copiar nem espelhar o banco operacional da oficina CEO IA; informações sensíveis e credenciais de conexão não devem aparecer na interface.
- **Tempo real** mostra o estado, a fonte e o horário da última atualização registrados para a implantação. O health check HTTPS agora possui verificação HTTP real, histórico de latência/status e alertas internos quando o agendador Heartbeat está configurado; sem o agendador, o segredo e um endpoint validado, indicar que o monitoramento periódico não está ativo. Não gerar gráficos com leituras inventadas.
- **Suporte remoto / manutenção** permite atualizar o pacote da implantação e consultar/baixar versões anteriores em **Backups**; chamados permanecem identificados em área separada. Cada versão registra nome, origem informada, produto, cliente/implantação, versão, tipo, tamanho, observações, responsável e data. O download é autorizado e usa URL assinada curta.
- Atualizar um pacote arquiva a versão anterior e torna a nova atual no Portal. Até existir adaptador de deploy por produto/ambiente, não altera site, aplicativo, servidor ou máquina do cliente; informar que não houve publicação nem mudança da versão instalada.

## Implantações e funcionamento

- Registrar produto, cliente, ambiente, endereço, versão instalada, data, situação e observações.
- Acompanhar separadamente o estado da implantação e a saúde operacional.
- Configurar uma vez, por produto, o perfil padrão de monitoramento (método, endpoint HTTPS, frequência pretendida, limiar e intervalo pretendido de lembretes). Novas implantações copiam os valores do perfil automaticamente; guardar a configuração não instala monitoramento.
- No fluxo de implantação, coletar somente os dados específicos daquela instância que faltarem. Sem integração e teste real bem-sucedido, manter a implantação como pendente/sem monitoramento; endpoint salvo não comprova conectividade.
- Health checks automáticos por `health_endpoint` HTTPS usam o agendador Heartbeat e registram cada execução em histórico. Incidentes internos são abertos/atualizados após falhas e resolvidos quando o endpoint retorna HTTP 2xx. A ativação depende de `MONITORING_CALLBACK_SECRET`, credenciais do Heartbeat, migration aplicada e endpoint público validado. Webhook e notificações externas ainda não estão integrados; não acessar o banco operacional do CEO IA.
- Estados operacionais possíveis: sem monitoramento, operando, degradado, indisponível e em manutenção.
- Mostrar a última verificação e deixar claro quando o estado foi atualizado manualmente ou não há monitoramento automático.
- Não apresentar verificação automática como ativa sem confirmação da integração Heartbeat, configuração do segredo e uma primeira verificação real bem-sucedida.

## Materiais e versões

- Enviar vídeos e outros arquivos para um produto, organizados por categoria: implantação, comercial, catálogo, manual, vídeo comercial e outros.
- Guardar título, nome do arquivo, tipo, tamanho, versão/observação, autoria e data.
- Cada material lógico pode ter versões. Nova versão torna-se atual e a anterior passa ao histórico arquivado sem apagar o registro anterior.
- Downloads internos exigem autorização; não exibir URLs assinadas de longa duração nem chaves privadas no navegador.
- Manter metadados no banco e arquivos em armazenamento durável, fora do Git e do banco relacional.

## Suporte

- Criar chamados relacionados a cliente e produto; associar a uma implantação quando aplicável.
- Campos: assunto, descrição, prioridade, status, responsável, datas e histórico.
- Permitir comentários de acompanhamento com autor e data.
- Um chamado novo ou reaberto gera alerta persistido no Portal e estado de investigação explícito. Até a integração da IA, o estado é pendente de integração e não deve apresentar causa, evidência ou correção inventadas. Toda correção futura exigirá aprovação explícita específica do chamado.
- Permitir silenciar/reativar o alerta por chamado sem resolver nem apagar o chamado. Resolver/encerrar remove o alerta ativo e preserva histórico. O Portal atualiza a fila em intervalo curto enquanto a tela está aberta; isso não constitui push ou lembrete agendado.
- Diagnóstico, proposta, aprovação auditável e execução só serão mostrados quando provider de IA e playbooks estiverem integrados. Identificar celular/WhatsApp como não configurados até haver canal real.
- Status: aberto, em andamento, aguardando cliente, resolvido e encerrado. O contador de “Suporte necessário” inclui os estados não concluídos (aberto, em andamento e aguardando cliente).
- Prioridade: baixa, normal, alta e urgente.
- Começar com fila vazia; não simular chamados.

## Visão geral e experiência

- Dashboard com contagens reais de produtos, clientes, implantações e chamados.
- Mostrar alertas somente quando vierem de dados ou verificações reais.
- Navegação responsiva em português brasileiro com rotas estáveis para início, login/etapa de segurança, visão geral, catálogo, clientes, implantações e suporte.
- Estados de carregamento, erro, vazio e sucesso explícitos; formulários validam dados antes de enviar.
- Ações destrutivas devem ser evitadas quando arquivamento preserva histórico.

## Fases e restrições

1. Entrada institucional e estrutura visual de login/segundo fator, autenticação atual via Manus, dashboard, categorias configuráveis e atalhos operacionais.
2. Detalhamento gradual das telas de produtos, clientes, implantações e suporte, mantendo CRUD/persistência já existentes.
3. Biblioteca privada de materiais com upload, versões e arquivamento automático da versão anterior.
4. Monitoramento e notificações por fonte real autorizada, com escopo, frequência e custo aprovados.
5. Agente operador e automação de implantação/correções por playbooks, integrações e credenciais escolhidos, começando por ações aprovadas, reversíveis e verificáveis.

Não criar conteúdo, produtos, clientes ou chamados falsos; não construir marketplace público; não alegar deploy automático, monitoramento ativo ou MFA real sem integração funcional; não solicitar credenciais de hospedagem até existir fluxo específico e escolha do usuário; não apagar fisicamente versões antigas ao atualizar material. Não habilitar billing nem provisionar serviço pago sem autorização específica.
