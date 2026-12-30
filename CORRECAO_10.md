# Correção 10 — Diagnóstico ampliado e relatórios técnicos por cliente

## Implementado
- A investigação de chamados agora considera até 30 chamados anteriores do mesmo cliente e produto.
- Recupera comentários associados aos chamados anteriores para localizar soluções e procedimentos já documentados.
- Amplia o contexto de monitoramento para até 40 verificações recentes e 30 alertas da implantação vinculada.
- A instrução do agente exige análise de padrões e reincidências, separação entre evidências e hipóteses e recomendações específicas com validação e ressalvas.
- Novo endpoint administrativo `support.customerTechnicalReport`, que consolida chamados, implantações, alertas e comentários de um cliente e gera um relatório técnico por IA.
- Nova área na tela de Suporte para selecionar um cliente e visualizar seu relatório técnico.

## Segurança e limites
- Relatórios usam somente dados já registrados no Portal.
- A IA não acessa diretamente servidores, logs ou dispositivos dos clientes.
- A IA não executa correções nem altera ambientes.
- Soluções antigas são apresentadas como documentadas, não como comprovadamente eficazes sem evidência.
- O endpoint de relatório exige sessão administrativa.

## Banco de dados
Nenhuma migration nova é necessária. A implementação reutiliza as tabelas existentes de chamados, comentários, implantações, alertas e verificações.

## Validação pendente
A revisão estática foi realizada. Compilação TypeScript, testes automatizados, integração real com MySQL e geração de relatórios com o serviço LLM precisam ser executados em ambiente configurado (`DATABASE_URL`, `MANUS_API_URL` e `MANUS_API_KEY`).
