# Etapa 190 — responsividade e interação em dispositivos móveis

- Reforçado o encolhimento dos contêineres principais para evitar largura mínima forçada.
- Preservada a rolagem horizontal independente das tabelas.
- Ajustados alvos de toque de navegação para pelo menos 44 px.
- Aplicado `touch-action: manipulation` aos controles interativos e foco visível para teclado.
- Ajustados contêineres móveis para considerar áreas seguras do dispositivo.
- Criada auditoria automatizada para breakpoints de tablet/celular, rolagem, alvos de toque e foco.

Validação: `node scripts/responsive-audit.mjs` e `node --test scripts/responsive-audit.test.mjs`.

Limite: as verificações automatizadas confirmam as regras CSS. Não foi possível executar captura visual em navegadores Android/iOS neste ambiente; a conferência visual real em tablet e celular permanece recomendada antes da publicação.
