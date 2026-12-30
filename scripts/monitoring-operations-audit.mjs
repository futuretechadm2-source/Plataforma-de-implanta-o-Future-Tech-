import fs from "node:fs";
import path from "node:path";
const root = process.cwd();
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const monitoring = read("server/monitoring.ts");
const index = read("server/_core/index.ts");
const logger = read("server/_core/operationalLogger.mjs");
const router = read("server/portalRouter.ts");
const checks = [
  ["histórico de checks tem retenção de 90 dias", /90 \* 24 \* 60 \* 60 \* 1000/.test(monitoring)],
  ["alertas resolvidos têm retenção de 180 dias", /resolvedAlertCutoff[\s\S]*180 \* 24 \* 60 \* 60 \* 1000/.test(monitoring)],
  ["retenção preserva alertas abertos", /eq\(monitoringAlerts\.status, "resolvido"\)/.test(monitoring)],
  ["limite de execução do scheduler está entre 1 e 50", /Math\.min\(Math\.max\(limit, 1\), 50\)/.test(monitoring)],
  ["endpoint de callback exige segredo forte", /configuredSecret\.length >= 32/.test(index)],
  ["comparação de segredo usa tempo constante", /timingSafeEqual\(expectedBuffer, suppliedBuffer\)/.test(index)],
  ["logs operacionais estruturados são emitidos", /operationalLog\("info", "monitoring\.completed"/.test(index)],
  ["logs usam lista de campos permitidos", /ALLOWED_FIELDS/.test(logger)],
  ["logs não incluem URLs, tokens ou payloads por padrão", /for \(const \[key, value\] of Object\.entries\(fields/.test(logger) && !/JSON\.stringify\(fields\)/.test(logger)],
  ["consultas do painel têm limites", /\.limit\(5000\)/.test(router) && /\.limit\(1000\)/.test(router)],
];
let failures = 0;
for (const [label, passed] of checks) {
  console.log(`${passed ? "PASS" : "FAIL"} ${label}`);
  if (!passed) failures++;
}
console.log(`Resultado: ${checks.length - failures}/${checks.length} verificações aprovadas.`);
if (failures) process.exitCode = 1;
