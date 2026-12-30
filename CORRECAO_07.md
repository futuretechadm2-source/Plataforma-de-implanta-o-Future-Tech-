# Correção 07 — Histórico e integridade dos documentos de clientes

## Base de trabalho

Esta rodada parte de `Portal_Future_Technologies_correcao_06.zip`. As versões anteriores não foram modificadas.

## Alterações

1. **Apenas um documento atual por cliente no fluxo de confirmação:** ao confirmar um novo arquivo, a transação promove o novo documento e arquiva os documentos anteriormente marcados como atuais para aquele cliente.
2. **Proteção contra concorrência:** a confirmação bloqueia a linha do cliente (`SELECT ... FOR UPDATE`) antes de alterar o estado dos documentos. Isso serializa promoções simultâneas do mesmo cliente e evita que dois uploads concorrentes permaneçam como atuais.
3. **Confirmação condicional:** a mudança de `pendente` para `atual` continua condicionada ao estado e à validade do prazo. Se outro processo já concluiu/cancelou o upload ou se ele expirou, a operação falha com conflito.
4. **Auditoria:** a promoção do documento e o registro `customer.file_uploaded` são gravados na mesma transação. O log registra o usuário responsável, o ID do documento, o ID do cliente e o tamanho do arquivo, sem copiar o conteúdo do arquivo.
5. **Atomicidade:** se a gravação do histórico falhar, a promoção e o arquivamento também são revertidos pela transação.

## Verificações

- O ZIP de origem foi aberto e inspecionado.
- A alteração foi aplicada ao fluxo `files.completeUpload` em `server/portalRouter.ts`.
- A transpilação sintática de TypeScript/TSX foi executada com a API do TypeScript instalada globalmente: zero erros de sintaxe.
- `tsc --noEmit` foi tentado, mas não concluiu porque o pacote do projeto não tem instaladas as definições `@types/node` e `vite/client`.
- Não foram executados testes de integração com MySQL nem chamadas reais ao armazenamento Manus nesta sessão.

## Ações antes de produção

- Instalar dependências conforme `pnpm-lock.yaml`.
- Executar `pnpm check`, `pnpm test` e `pnpm build`.
- Aplicar as migrations pendentes em ambiente de homologação.
- Testar dois uploads simultâneos para o mesmo cliente e confirmar que apenas um documento permanece como `atual`.
- Testar falha do insert em `admin_audit_logs` e confirmar rollback da troca de status.

## Limites

Esta rodada não implementa exclusão física, retenção automática, antivírus, análise de conteúdo real (MIME por assinatura), convites/revogação de sessões, monitoramento automático, agente IA ou atualização remota.
