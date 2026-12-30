# Etapa 218 — validação da autoridade pública no OAuth

## Problema encontrado
A URL de callback OAuth era construída diretamente com `Host`/`X-Forwarded-Host`. O valor não era validado como autoridade HTTP, permitindo que valores malformados incluíssem sintaxe de URL indevida e alterassem a estrutura da URL de retorno.

## Correção
- Validar hostname ou IPv6 entre colchetes, com porta numérica opcional.
- Rejeitar portas fora do intervalo 1–65535.
- Rejeitar caminhos, credenciais, query strings, fragmentos e demais caracteres fora da autoridade.
- Construir a URL com `URL` e calcular o callback dentro do tratamento de erro da rota.
- Em caso de cabeçalho inválido, interromper o início do login sem chamar o provedor nem emitir cookie de estado.

## Testes adicionados
- Cabeçalho encaminhado contendo caminho/query é recusado antes da chamada OAuth.
- Porta inválida é recusada.
- Testes nativos executáveis cobrem origem encaminhada, desenvolvimento local, autoridade malformada, porta inválida e IPv6 inválido.
- O fluxo válido existente permanece coberto pela suíte de provedores OAuth.

## Execução
- `node --test server/_core/publicOrigin.test.mjs`: 5 testes aprovados.
- `node scripts/release-offline.mjs`: 92 testes nativos aprovados, zero falhas (inclui os 5 novos testes da origem OAuth).
- A suíte Vitest de integração OAuth não pôde ser executada porque o ambiente não contém `pnpm` nem as dependências instaladas.

## Limite da correção
A validação impede autoridades malformadas. Uma lista explícita de domínios confiáveis exigiria uma configuração canônica de domínio público, que não existe atualmente nas variáveis de ambiente deste projeto.
