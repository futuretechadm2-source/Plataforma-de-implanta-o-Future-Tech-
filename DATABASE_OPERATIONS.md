# Operação segura do banco de dados — Correções 30–34

Este pacote adiciona auditoria local e documentação operacional. Ele **não executa** backup, restauração ou migrations automaticamente e não substitui a política de backup do provedor MySQL.

## Antes de qualquer migration

1. Confirmar ambiente e instância pelo painel do provedor.
2. Gerar backup consistente pelo mecanismo oficial do provedor (ou `mysqldump` com credenciais fornecidas por cofre de segredos, nunca na linha de comando compartilhada).
3. Guardar o backup em armazenamento privado, criptografado e com retenção definida.
4. Registrar responsável, horário, versão do release e identificador do backup; nunca registrar senha ou URL completa com credenciais.
5. Executar `pnpm audit:db-integrity` e revisar todos os alertas, especialmente snapshots Drizzle.
6. Aplicar migrations primeiro em homologação; produção exige janela aprovada e plano de reversão compatível com a migration.

## Restauração / teste de recuperação

- Restaurar somente em instância isolada de homologação, nunca sobre produção durante um teste.
- Verificar contagens e integridade funcional das tabelas críticas após a restauração.
- Validar login, permissões, chamados, anexos e trilha de auditoria.
- Registrar duração, ponto de recuperação, resultado e responsável.
- Não considerar backup válido até que uma restauração de teste tenha sido concluída.

## Limites desta versão

A auditoria verifica a consistência dos arquivos de migration e calcula um SHA-256 reproduzível. Não comprova que migrations foram aplicadas no servidor, que o backup existe ou que uma restauração real funciona. Isso depende do acesso autorizado à instância MySQL e ao provedor.
