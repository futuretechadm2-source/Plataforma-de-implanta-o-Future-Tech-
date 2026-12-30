# Etapa 171 — APIs e integrações: validação do identificador da API

## Escopo
Impedir chamadas à integração externa quando o identificador obrigatório da API estiver vazio ou contiver apenas espaços. Nenhum provedor novo, cobrança ou fluxo de pagamento foi adicionado.

## Alteração
- `callDataApi` agora valida `apiId` antes de consultar configurações ou executar `fetch`.
- Adicionado teste unitário garantindo que um identificador em branco seja rejeitado e nenhuma requisição seja enviada.
- A validação não altera identificadores válidos nem o contrato da integração existente.

## Validação
A alteração e o teste foram gravados. A execução com Vitest permanece pendente porque as dependências de desenvolvimento não estão instaladas neste ambiente.
