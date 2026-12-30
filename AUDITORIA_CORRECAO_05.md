# Portal Future Technologies — Correção 05

## Escopo desta rodada

Foi adicionada uma verificação de presença e tamanho do objeto no armazenamento privado antes de concluir uploads em três fluxos:

- Documentos gerais do cliente (`customers.files.completeUpload`).
- Pacotes e backups por implantação (`deployments.artifacts.completeUpload`).
- Materiais e versões do produto (`materials.completeUpload`).

## Como funciona

O servidor gera uma URL temporária de leitura privada e consulta o objeto usando uma requisição HTTP com `Range: bytes=0-0`. Assim, verifica a existência e o tamanho total informado pelo armazenamento sem baixar um arquivo grande inteiro para a aplicação. O registro só muda de `pendente` para `atual` depois que essa verificação corresponde ao tamanho registrado no início do upload.

Se o objeto não existir ou o tamanho divergir, o upload não é concluído e a API retorna uma mensagem para reenviar o arquivo.

## Arquivos alterados

- `server/storage.ts`: nova função `verifyPrivateObject`.
- `server/portalRouter.ts`: validação adicionada aos três procedimentos de conclusão de upload.

## Limitações e homologação necessária

- Esta validação depende de o serviço de armazenamento aceitar leitura HTTP com cabeçalho `Range`. Isso precisa ser confirmado no ambiente Manus usado pela instalação.
- A checagem confirma existência e tamanho; não faz varredura antivírus nem valida o conteúdo real contra o MIME declarado.
- Não foi possível executar TypeScript, build ou Vitest neste ambiente: o executável `pnpm` não está instalado e não há binários locais de `tsc`, `vite` ou `vitest` em `node_modules/.bin`.
- Antes de produção, testar upload pequeno, upload grande, objeto ausente, tamanho divergente, URL expirada e cancelamento nos três fluxos.

## Segurança operacional

Nenhuma credencial ou URL assinada é gravada no relatório. O projeto original não foi alterado; esta versão foi derivada do ZIP `Portal_Future_Technologies_correcao_04.zip`.
