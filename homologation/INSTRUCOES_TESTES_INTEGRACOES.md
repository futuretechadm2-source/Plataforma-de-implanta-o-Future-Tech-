# Roteiro de testes de integrações — homologação

Este roteiro deve ser executado apenas depois de importar a cópia consolidada em um ambiente de homologação separado. Não usar o banco compartilhado nem credenciais de produção.

## Pré-condições

- Confirmar no painel protegido que o ambiente aponta para um banco MySQL de homologação vazio ou restaurado a partir de um backup aprovado.
- Configurar `DATABASE_URL`, `MANUS_PROJECT_ID`, `MANUS_JWT_SECRET`, `MANUS_OAUTH_API_URL`, `MANUS_API_URL`, `MANUS_API_KEY` e `OWNER_OPEN_ID` nos campos protegidos do servidor. Validar o escopo e o proprietário sem copiar valores para logs ou arquivos.
- Cadastrar no cofre protegido `MONITORING_CALLBACK_SECRET` com pelo menos 32 caracteres gerados pelo gerenciador seguro. Não usar valor de demonstração, não o escrever neste documento e não o transmitir pelo chat.
- Para o proxy de armazenamento, configurar `MANUS_STORAGE_GATEWAY_MODE=strict_public_only` no ambiente de servidor, se essa configuração for aplicável ao gateway escolhido.
- Registrar domínio/callback OAuth de homologação e domínio HTTPS de teste. Usar contas e arquivos sintéticos sem dados pessoais.
- Salvar os logs sanitizados e os resultados com data, ambiente e versão da cópia. Redigir cookies, cabeçalhos `Authorization`, URLs assinadas e qualquer identificador sensível.

## OAuth e sessão

1. Abrir a página de login pelo domínio HTTPS de homologação e iniciar o fluxo OAuth oficial.
2. Confirmar que o redirecionamento e o callback retornam ao host cadastrado, sem parâmetros de credencial expostos.
3. Confirmar login válido, sessão persistente após recarregar, logout e invalidação da sessão.
4. Confirmar que state ausente ou adulterado, callback com host divergente e credencial inválida são rejeitados.
5. Inspecionar o cookie no navegador sem copiar seu valor: `Secure`, `HttpOnly`, política `SameSite` e escopo esperado devem estar presentes.
6. Registrar evidência sem token, cookie, código OAuth ou URL com segredo.

## Storage e uploads

1. Com perfil administrativo autorizado, carregar um arquivo sintético permitido e pequeno; verificar o ciclo de presign, upload e conclusão.
2. Confirmar listagem e download do objeto autorizado e negar o acesso a um usuário sem permissão.
3. Testar upload vazio, tipo MIME não permitido, limite de tamanho e upload expirado; cada caso deve falhar sem ativar arquivo incompleto.
4. Confirmar que objeto privado não pode ser acessado por caminho público, que traversal/separadores codificados são negados e que URL assinada expirada deixa de funcionar.
5. Verificar arquivamento e download de versão arquivada, sem sobrescrever o histórico.
6. Excluir os arquivos sintéticos após guardar somente logs sanitizados.

## HTTPS e cabeçalhos

1. Abrir o site pelo domínio HTTPS cadastrado; confirmar que HTTP redireciona ou não é servido, conforme a plataforma.
2. Confirmar cookies de sessão seguros e cabeçalhos de segurança efetivamente recebidos no navegador.
3. Verificar console e rede em login, navegação interna, upload, download e logout; registrar falhas com URL e valores sensíveis redigidos.

## Monitoramento e callbacks

1. Com `MONITORING_CALLBACK_SECRET` cadastrado apenas no cofre, iniciar um callback válido de homologação e confirmar resposta autorizada e evento esperado.
2. Repetir com segredo ausente e incorreto; confirmar rejeição sem revelar se o valor esperado é correto.
3. Confirmar que nenhum log ou resposta HTTP contém o segredo ou cabeçalho recebido.
4. Executar um health check e o agendamento/heartbeat de homologação; provocar falha controlada num serviço de teste, observar o alerta e confirmar que ele cessa somente após resolução/ack autorizado.
5. Registrar horários, status e identificadores não secretos. Não testar callbacks do ambiente ativo de produção.

## Condições para concluir

Marcar `externalIntegrations` como `passed` somente depois dos fluxos reais de OAuth, Storage/upload/download e HTTPS/cookies concluírem no domínio de homologação. Marcar `observability` como `passed` somente depois do callback/heartbeat e da trilha de logs serem verificados. Anexar evidência não vazada ao diretório `homologation/artifacts/` e preencher o manifesto com os caminhos relativos. A aprovação de release deve ser inserida pelo responsável humano, com nome e data ISO 8601 reais.
