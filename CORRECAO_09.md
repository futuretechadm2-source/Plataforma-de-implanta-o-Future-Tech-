# Correção 09 — Investigação assistida por IA

## Implementado
- Nova mutation administrativa `support.investigate` para iniciar a triagem de um chamado.
- Bloqueio de chamados resolvidos/encerrados e de investigações duplicadas simultâneas.
- Contexto enviado ao modelo limitado aos dados do chamado, cliente, produto, implantação, verificações recentes de monitoramento e últimos comentários.
- Instruções explícitas para separar fatos, hipóteses e recomendações; o modelo não pode alegar acesso a servidores/logs/código, inventar causa raiz ou executar ações.
- Persistência do relatório e data da análise no chamado.
- Registro da ação no histórico administrativo.
- Botão “Investigar com IA” e visualização do relatório na tela de Suporte.
- Migration `0008_support_ai_investigation.sql`.

## Configuração necessária
A integração usa o serviço LLM já existente no projeto (`MANUS_API_URL` e `MANUS_API_KEY`). Essas variáveis devem estar configuradas no servidor. Nenhuma chave foi incluída no ZIP.

## Ativação
Antes de usar, aplique a migration 0008 no banco de dados:

```bash
pnpm db:migrate
```

Depois, confirme as variáveis do serviço LLM e reinicie a aplicação.

## Limites e segurança
- A IA produz triagem e hipóteses, não diagnóstico certificado.
- A IA não recebe credenciais ou segredos.
- A IA não executa correções, comandos ou alterações nos ambientes dos clientes.
- O relatório deve ser revisado por uma pessoa antes de qualquer intervenção.
- Chamados encerrados não podem ser investigados.

## Validação
A alteração foi revisada estaticamente. A compilação, testes automatizados, migration em MySQL e chamada real ao serviço LLM ainda precisam ser executados em ambiente com dependências, banco e credenciais configurados.
