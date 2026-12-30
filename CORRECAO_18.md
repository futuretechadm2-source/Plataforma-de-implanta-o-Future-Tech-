# Correção 18 — baseline de cabeçalhos HTTP e revisão de controles de acesso

## Implementado
- Adicionado middleware Express independente de dependências para aplicar `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` restritiva para câmera/microfone/localização e `X-Permitted-Cross-Domain-Policies: none`.
- Middleware registrado globalmente antes das rotas HTTP.
- Criados testes nativos Node para verificar os cabeçalhos, continuidade da cadeia Express e ausência deliberada de CSP/HSTS automáticos.
- Revisados os pontos de autorização existentes: `adminProcedure` exige usuário autenticado e papel `admin`; operações de equipe e Central de Conhecimento usam `adminProcedure`; alterações de papel preservam a conta proprietária, impedem autoalteração e impedem remover o último administrador, com registro de auditoria.

## Decisões de compatibilidade
- Não foi imposta Content-Security-Policy: o projeto possui OAuth, Vite e mídia possivelmente hospedada em origens externas; uma política sem inventário de origens poderia interromper fluxos legítimos.
- Não foi imposto HSTS: depende de HTTPS efetivo e da configuração de proxy/domínio da implantação.
- Não foram alteradas rotas, papéis, tabelas, migrations, módulos ou funcionalidades existentes.
- Nenhuma dependência foi adicionada e o lockfile foi preservado.

## Validações executadas
- Testes nativos do middleware: 2 testes aprovados.
- Revisão estática do middleware e do ponto de registro: concluída.
- TypeScript, suíte Vitest, build, teste HTTP ponta a ponta e homologação de banco: não executados neste ambiente; continuam pendentes de instalação de dependências e ambiente de implantação.

## Limites
Esta correção adiciona uma camada básica de hardening do navegador e documenta controles existentes. Não equivale a pentest, auditoria completa de autorização, revisão de infraestrutura, TLS, cookies em produção ou homologação de segurança.
