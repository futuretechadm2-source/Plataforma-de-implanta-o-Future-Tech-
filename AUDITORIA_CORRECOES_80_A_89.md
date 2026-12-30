# Auditoria — Correções 80 a 89

## Escopo

Esta rodada continuou a linha de endurecimento da pré-verificação de release iniciada nas correções 70–79. O foco foi validar a raiz do projeto, o manifesto npm/pnpm, as declarações de dependências e a estrutura do lockfile, sem alterar funcionalidades operacionais do portal ou executar migrations.

## Implementações

- A raiz informada precisa ser um diretório real, não um link simbólico.
- `package.json` precisa declarar nome e versão semântica válidos.
- `scripts` precisa ser um objeto; comandos declarados precisam ser strings não vazias e `check`, `test` e `build` continuam obrigatórios.
- Seções de dependências, quando declaradas, precisam conter nomes e especificadores válidos.
- O lockfile precisa conter as seções estruturais do formato pnpm 9 e o importer raiz (`.`).
- Caminhos de patches referenciados no lockfile são verificados; caminhos externos, arquivos ausentes e links simbólicos são rejeitados.
- Foram adicionados testes negativos cobrindo esses cenários.

## Validação executada

- `node --test scripts/release-preflight.test.mjs`: 16 testes aprovados.
- `node scripts/release-preflight.mjs`: pré-verificação estrutural aprovada.
- `node scripts/release-offline.mjs`: concluído com código 0; 34 testes nativos aprovados.
- Auditoria do banco: 8 aprovados, 1 alerta, 0 falhas.
- Auditoria do modelo de dados: 8/8 aprovados.
- Auditoria de segurança do armazenamento: 10/10 aprovados.
- Auditoria de ciclo de vida do armazenamento: 6/6 aprovados.

## Alerta que permanece

A auditoria do banco reporta snapshot Drizzle ausente para `0008_support_ai_investigation`. O relatório recomenda revisar a geração Drizzle antes de criar nova migration. O alerta não foi ocultado nem corrigido artificialmente nesta rodada.

## Limitações da validação

O ZIP não contém `node_modules` e o ambiente de execução não possui as dependências do projeto instaladas. Portanto, não foi possível executar `pnpm check`, a suíte Vitest completa ou `pnpm build`. A validação offline executada cobre os testes nativos e auditorias descritos acima; não equivale à homologação completa do portal.

## Preservação

As alterações foram feitas em uma cópia de trabalho extraída do ZIP recebido. Nenhum banco de dados, credencial ou ambiente de produção foi alterado.
