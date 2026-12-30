# Correção 06 — Segurança, permissões e auditoria administrativa

## Base de trabalho

Esta rodada parte do arquivo `Portal_Future_Technologies_correcao_05.zip`. O ZIP original e as versões anteriores não foram alterados.

## Alterações incluídas

1. **Gestão de usuários existentes**
   - Nova tela `Acessos e segurança` em `/settings/users`.
   - Lista usuários já autenticados, com nome, e-mail, método de login, perfil e último acesso.
   - Permite ao proprietário conceder perfil de administrador e aos administradores rebaixar outros administradores para usuário comum, respeitando as proteções abaixo.
   - Não cria convites nem revoga sessões/contas; isso depende de integração adicional com o provedor de identidade.

2. **Proteções de privilégio**
   - Operações continuam protegidas por `adminProcedure` no servidor.
   - Um usuário não pode alterar o próprio perfil.
   - A conta configurada em `OWNER_OPEN_ID` não pode perder o perfil administrativo.
   - Somente a conta proprietária configurada em `OWNER_OPEN_ID` pode conceder perfil administrativo.
   - A aplicação impede remover o último administrador.
   - A verificação e alteração de perfil são feitas em transação, com bloqueio das linhas de administradores durante a checagem.

3. **Trilha de auditoria**
   - Nova tabela `admin_audit_logs` registra alterações de perfil com autor, alvo, ação, perfil anterior, novo perfil e data.
   - A gravação do log ocorre na mesma transação da alteração de perfil.
   - Nova consulta administrativa exibe até 100 eventos recentes.

4. **Banco de dados**
   - Novo schema Drizzle `adminAuditLogs`.
   - Nova migration `drizzle/0006_admin_audit_logs.sql`.
   - Journal Drizzle atualizado para incluir a migration 0006.

## Ação necessária antes de testar em ambiente conectado

Aplicar a migration `0006_admin_audit_logs` no banco MySQL antes de abrir a tela. Sem essa migration, as consultas de auditoria retornarão erro de tabela inexistente.

Também é necessário confirmar que `OWNER_OPEN_ID` está configurado com o `openId` da conta proprietária. Se estiver ausente ou incorreto, a concessão de novos administradores ficará bloqueada por segurança.

## Verificações executadas nesta rodada

- ZIP de origem aberto e estrutura inspecionada.
- Alterações aplicadas ao código e ao schema.
- Transpilação sintática TypeScript/TSX de 122 arquivos: zero erros de sintaxe.
- Não foi possível executar `pnpm check`, `pnpm test` ou `pnpm build`: `pnpm` não está instalado e o ambiente não conseguiu baixar o gerenciador do npm.
- Não houve conexão com banco MySQL nem teste real de OAuth nesta sessão.

## Limitações conhecidas

- A gestão abrange contas que já foram criadas pelo fluxo de autenticação. Convites, suspensão de conta, revogação de sessões e exclusão de usuário ainda não estão implementados.
- A trilha desta rodada registra mudanças de perfil; não é ainda uma trilha global de todas as operações administrativas do Portal.
- A tela de gestão é uma funcionalidade administrativa e não substitui controles de acesso no provedor Manus.
