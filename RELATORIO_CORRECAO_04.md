# Portal Future Technologies — Correção 04

## Alterações desta rodada

### Integridade das implantações
- A edição de uma implantação agora confirma que o registro existe antes de atualizar.
- Quando o usuário troca o produto vinculado, o servidor carrega o perfil de monitoramento do novo produto e atualiza os parâmetros correspondentes da implantação.
- A troca de produto invalida o estado operacional anterior: o estado volta para `nao_monitorada` (salvo se um novo estado for explicitamente informado) e a última verificação é reiniciada. Isso evita exibir como atual uma medição feita para o produto anterior.
- O monitoramento da nova implantação fica `pendente` quando o produto possui método e endpoint configurados; caso contrário, fica `nao_configurado`.
- A troca de produto rejeita produtos inexistentes ou arquivados; a troca de cliente rejeita clientes inexistentes.
- A leitura, validação e atualização são executadas dentro de uma transação para reduzir inconsistências entre a verificação e a gravação.

## Limites e pontos ainda pendentes
- Esta alteração não cria monitoramento automático nem executa requisições aos endpoints. O estado `pendente` significa apenas que existe configuração aguardando integração.
- A verificação do conteúdo real dos objetos no armazenamento ainda depende de uma API de metadados/HEAD compatível com o serviço Manus; não foi simulada nem presumida nesta rodada.
- Não foram implementados agente de IA operacional, notificações externas ou publicação remota de pacotes.

## Verificações realizadas
- Revisão estática do fluxo `deployments.update`.
- Verificação sintática dos arquivos TypeScript/TSX com o compilador TypeScript global (`transpileModule`).
- A checagem completa de tipos e os testes Vitest não puderam ser executados: o pacote recebido não contém as dependências locais e o ambiente não conseguiu baixar o pnpm/dependências.
