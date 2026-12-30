# Runbook de integridade e recuperação — Correções 35–39

Este procedimento é operacional e não executa backup, restauração ou alteração de banco automaticamente.

## Regras antes de qualquer mudança
- Fazer backup consistente e armazená-lo fora do servidor da aplicação, com criptografia e controle de acesso.
- Registrar data, responsável, ambiente, versão do pacote e checksum SHA-256 do artefato.
- Nunca testar restauração sobre a base de produção.
- Validar migrations em cópia isolada e revisar operações destrutivas manualmente.
- Definir RPO/RTO com o responsável pelo negócio antes de produção.

## Backup MySQL (executar por operador autorizado)
Use credenciais via mecanismo seguro do ambiente; não grave senha na linha de comando nem neste repositório. Exemplo de fluxo: `mysqldump --single-transaction --routines --triggers --events --databases NOME_BANCO` com saída redirecionada para arquivo protegido. Criptografar o arquivo e calcular SHA-256 após a geração.

## Teste de restauração
1. Criar instância isolada com versão compatível do MySQL.
2. Restaurar o backup sem apontar para produção.
3. Conferir tabelas, contagens, constraints e amostras de registros anonimizadas.
4. Executar testes de leitura e fluxos críticos da aplicação.
5. Registrar duração, erros e checksum do backup utilizado.

## Integridade histórica e auditoria
- Preservar logs administrativos e timestamps originais.
- Não corrigir registros históricos diretamente sem trilha de auditoria e aprovação.
- Para divergências, gerar relatório antes/depois e aplicar correção idempotente em transação, quando suportado.
- Não presumir que a existência de um backup comprova que ele pode ser restaurado.

## Limites desta versão
Nenhuma conexão MySQL foi aberta e nenhum backup real foi criado ou restaurado neste ambiente. O snapshot Drizzle `0008_snapshot.json` permanece uma pendência conhecida; não fabricar snapshot. Gerar com Drizzle Kit compatível e revisar o diff antes de novas migrations.

## Evidência mínima para declarar uma recuperação aprovada
- Registrar o SHA-256 do arquivo antes da transferência e confirmar o mesmo hash após a transferência.
- Confirmar que o arquivo não está vazio e que a ferramenta de restauração reconhece seu formato.
- Restaurar exclusivamente em ambiente isolado, com versão compatível do banco e migrations revisadas.
- Registrar início/fim, versão do banco, versão da aplicação, resultado das verificações e responsável.
- Executar leituras e operações representativas sem usar dados pessoais reais; anonimizar a amostra sempre que possível.
- Manter o backup original imutável até a validação final.
- Se qualquer etapa falhar, marcar o ensaio como reprovado e preservar logs; não tentar compensar com alterações na produção.

## Situação das etapas 176–179
As regras de expiração e elegibilidade foram cobertas por testes locais automatizados. Isso valida regras de aplicação, não a capacidade de recuperar um banco real. O ensaio operacional de restauração continua pendente por ausência de ambiente isolado e de um backup de teste fornecido.
