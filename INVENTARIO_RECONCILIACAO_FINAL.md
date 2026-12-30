# Inventário final de reconciliação

Comparação da cópia reconciliada com os arquivos internos do ZIP original, com caminhos relativos normalizados. Excluídos da comparação os diretórios gerados `node_modules`, `dist` e `.git`; o ZIP final também exclui o script temporário de teste, removido após sua execução. As adições incluem os documentos e evidências reais desta reconciliação.

**Resumo:** base original: 452 arquivos; cópia atual: 495 arquivos; **43 adicionados, 5 modificados e 0 removidos**.

## Arquivos modificados

- `AUDITORIA_FINAL_PREPARACAO_MANUS.md` — SHA-256 original `04c7734e524a27cfa0f87c574fb05f33b5613b4afc4868f5dbd2cc003d68aaf9`; cópia `9f318568dd2a7d2210dffb29d36a1a040b021b69ce57e42b2512b6bb15ceffbe`.
- `DEPLOYMENT_MANUS.md` — SHA-256 original `be64ab1ee519f8d35615a2089025a58829f9309c5b1834fa62bde0405fa60461`; cópia `23433ba6a7cd8cfef41e42a15080babef69805104a2a53e785f008f6f684d253`.
- `Dockerfile` — SHA-256 original `1f74828d6293c42ffefae4661ede54030e40fa9ce2843cac787ea73d4aca671d`; cópia `68638c5e2237b6b1085d0fc2d0d46999f7650004ffc93c47dff84662748e6851`.
- `package.json` — SHA-256 original `7fbf9455806a81d0bf32b8678f57feee1880cfe6e723a97e5c36f33be7cd17f8`; cópia `1dca92fcba97e95eb3c635f80e369df35a052b1aad05c0c6833e0f3424af6c4c`.
- `pnpm-lock.yaml` — SHA-256 original `ced0e665804fd475b8df25f45c56ed8a74331681861cc5a5ba6a285eca662727`; cópia `b78fb8414c85d257d6b8022c78c313582f36934374a491cebf2017c3896304ab`.

## Arquivos adicionados

- `INVENTARIO_RECONCILIACAO_FINAL.md` — este inventário (hash omitido para evitar autorreferência).
- `RELATORIO_RECONCILIACAO_FINAL.md` — SHA-256 `e908ff87dbbaffe4a87cd37774b768b4953568da4868766d33e67a6e13f47fa9`.
- `homologation/INSTRUCOES_TESTES_INTEGRACOES.md` — SHA-256 `cd4103bd92c86251f674799cf093ca7f2e2760ebf366740bc265d4038ae1dac3`.
- `homologation/artifacts/README.md` — SHA-256 `6cdaf40e1392f78be88caf1befba260f49b42d54b3d789842fab4a6b065ab65a`.
- `homologation/artifacts/backup-recovery-static-audit-final.log` — SHA-256 `846d24a6fea769c5efc69375b4bda9c33490f9144cc1877dabe51fd18696820c`.
- `homologation/artifacts/backup-recovery-static-audit.log` — SHA-256 `846d24a6fea769c5efc69375b4bda9c33490f9144cc1877dabe51fd18696820c`.
- `homologation/artifacts/backup-restore-initial-failure.log` — SHA-256 `7f91c6e0b673fa59720c1c1fa0171d2ca6cd48f7ef5d0d2c00e0b04fa49e1e37`.
- `homologation/artifacts/backup-restore-isolated.log` — SHA-256 `1fe2afc8440704b290f7bdd7b09acc44ddc1d791659a975bf5c3a08a95b6bb4f`.
- `homologation/artifacts/drizzle-check-without-db.log` — SHA-256 `6a3a8c401460ce08decb498cd163b7040ca01a442811273040b2afd79c58288d`.
- `homologation/artifacts/drizzle-kit-check-isolated.log` — SHA-256 `43efd2ba8887a5a019ac34d9c725f18932081585e229b4397daeac384b34e194`.
- `homologation/artifacts/e2e-final-isolated.log` — SHA-256 `29b669b72f3c00bdb010d44b643384378f4300bf77771f5ddb5e981af9bff816`.
- `homologation/artifacts/e2e-initial-safe-block.note.md` — SHA-256 `6bc4f71851c522caa0256f68ed79f0e316949599ec64109adc93c6c0f00eb5f4`.
- `homologation/artifacts/e2e-isolated-157-tests.log` — SHA-256 `138598a29f6ebbf24f4cc2304ba3f0ea2641e4c3949e93939b4364e6a83aec67`.
- `homologation/artifacts/evidence-gate-final.log` — SHA-256 `71fa9880d9a1f4d04fedda9a80f26f236c0cdf37a95062c2809596d9a894b74c`.
- `homologation/artifacts/performance-audit-final.log` — SHA-256 `d672d817aab53147af69ca9351e4ee6910862314ff1a7d202b60d289ecee18fe`.
- `homologation/artifacts/performance-audit.log` — SHA-256 `d672d817aab53147af69ca9351e4ee6910862314ff1a7d202b60d289ecee18fe`.
- `homologation/artifacts/pnpm-audit-final.log` — SHA-256 `827aa6078d8af2b0b12f2e4067f48ab1d58ff443c8f77e63adadc9a628902041`.
- `homologation/artifacts/pnpm-audit-reconciliation-current.log` — SHA-256 `827aa6078d8af2b0b12f2e4067f48ab1d58ff443c8f77e63adadc9a628902041`.
- `homologation/artifacts/pnpm-audit.log` — SHA-256 `9b2cede8931f4a0c9b02cc7d352d6b114895fe378c3bdc4aba6ec9de3a64f342`.
- `homologation/artifacts/pnpm-build-final.log` — SHA-256 `67d740530ceb3e7d1234433b85fa69ad468adb75613570e1b84b80f963cf52c7`.
- `homologation/artifacts/pnpm-build.log` — SHA-256 `7015ecb2cf25fe4e16636f30e573512f44b9f0ee7c85583f6b70e197aedc58cd`.
- `homologation/artifacts/pnpm-check-final.log` — SHA-256 `082429c82c28f3dfa6fd5f5d978fd240ea204ebe2e096fc5dcb5a3d22e3a9776`.
- `homologation/artifacts/pnpm-check.log` — SHA-256 `082429c82c28f3dfa6fd5f5d978fd240ea204ebe2e096fc5dcb5a3d22e3a9776`.
- `homologation/artifacts/pnpm-install-final.log` — SHA-256 `1d29b9d05fb82285bd78b427ab2a35cbd44a4079295ab625751eac0e6ebaa6fe`.
- `homologation/artifacts/pnpm-lockfile-update.log` — SHA-256 `b9a876f7d736d72219851ddc2738b01fc74423b0be64f538ca0350e7d7ddeaaf`.
- `homologation/artifacts/pnpm-test-final.log` — SHA-256 `142d8ad20a9ecbb4aee4b13fcd2c5a7a32d442862ac19bd0771a93a13d8ef0dd`.
- `homologation/artifacts/pnpm-test-local.log` — SHA-256 `e129dc36cf94584c9fa077fef661f77a1754bb498c7dfa40b4a037a9466e5fe8`.
- `homologation/artifacts/pnpm-validate-offline-final.log` — SHA-256 `619b7b2fb279583ad9910199dc53243456973725c5fd164521db298af2ed7ce3`.
- `homologation/artifacts/pnpm-validate-offline.log` — SHA-256 `32dd3b65ea7d7b044b09dd0dc1400b9b19c0399461c287d2db3b47174e6fab94`.
- `homologation/artifacts/pnpm-validate-release-final.log` — SHA-256 `35c8da0b63b423ff94f329d7c21d8928e556811cb8aaf9c3272f27c827d00b6a`.
- `homologation/artifacts/pnpm-version.log` — SHA-256 `a82028df3ca327b7e19f23fbc0121aec7763353c7dc0c816422db7f52f6365bc`.
- `homologation/artifacts/reconciliation-backup-restore.log` — SHA-256 `fa25e63a9d9db8c29a0456aaad242d859d2d6a44aeeb09c73ad7d74b7c3b367e`.
- `homologation/artifacts/reconciliation-build.log` — SHA-256 `bedde2be0873235fa0928c37fb0ff2fb2216cddf69075e645b7260915db73822`.
- `homologation/artifacts/reconciliation-check.log` — SHA-256 `082429c82c28f3dfa6fd5f5d978fd240ea204ebe2e096fc5dcb5a3d22e3a9776`.
- `homologation/artifacts/reconciliation-drizzle-check.log` — SHA-256 `730e25d774d8555b90669ba2613f7fa02b7ed5dc6d45c4ff3b3f32bd4bc9ca4c`.
- `homologation/artifacts/reconciliation-e2e-isolated.log` — SHA-256 `1a0d7d835a181d1e1e3c19d6b77bfb1a26155e3040680e7f4185f867d7e8ccfb`.
- `homologation/artifacts/reconciliation-evidence-gate.log` — SHA-256 `71fa9880d9a1f4d04fedda9a80f26f236c0cdf37a95062c2809596d9a894b74c`.
- `homologation/artifacts/reconciliation-install.log` — SHA-256 `2a46478df1af63f0d643715c55d99f2d95929b47d8198637e9a56856f9a5874e`.
- `homologation/artifacts/reconciliation-pnpm-audit-stderr.log` — SHA-256 `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855`.
- `homologation/artifacts/reconciliation-pnpm-audit.json` — SHA-256 `1b3584e5c15bc73450aa8fc088024dde2bd36069a293bd554b72a424bbbe5e71`.
- `homologation/artifacts/reconciliation-test-local.log` — SHA-256 `9dac6ca953da32cfb07af51c33c35a98a37a9da89ec5ab0e71021cea833d3e84`.
- `homologation/artifacts/reconciliation-validate-offline.log` — SHA-256 `8669ad1d5970840a68be1023385aba73539cdac55342fb837f7f50a6f4b656ec`.
- `homologation/evidence.json` — SHA-256 `bccf269a6001db15e927b656b1123b485d3f42c334d6548782e72bbad432a5b5`.

## Arquivos removidos

- Nenhum.

## Integridade dos pacotes

- ZIP original: `/home/ubuntu/upload/Portal_Future_Technologies_PACOTE_MANUS_REVISAO_FINAL.zip` — SHA-256 `1fa5838a502f8e526aaee4872f8318c4e0acf53247831c37853c4ba4b3519914`.
- ZIP consolidado anterior preservado: `/home/ubuntu/upload/Portal_Future_Technologies_HOMOLOGACAO_CONSOLIDADA_2026-12-29.zip` — SHA-256 `9361b0ce364b5f8edba50fa388b78505c3c77d3c1254e8a6677ad990a9d3dff1`.
- Os ZIPs preexistentes foram verificados separadamente e não foram sobrescritos.
- A cópia reconciliada será entregue como terceiro ZIP, sem `node_modules`, `dist`, `.git` ou o script temporário.
