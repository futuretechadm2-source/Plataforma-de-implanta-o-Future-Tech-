import {
  bigint,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const adminAuditLogs = mysqlTable(
  "admin_audit_logs",
  {
    id: int("id").autoincrement().primaryKey(),
    actorId: int("actorId").notNull().references(() => users.id),
    action: varchar("action", { length: 100 }).notNull(),
    targetType: varchar("targetType", { length: 80 }).notNull(),
    targetId: int("targetId"),
    details: text("details"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  table => [
    index("admin_audit_logs_actor_created_idx").on(table.actorId, table.createdAt),
    index("admin_audit_logs_target_idx").on(table.targetType, table.targetId),
  ],
);

const createdAt = () => timestamp("createdAt").defaultNow().notNull();
const updatedAt = () => timestamp("updatedAt").defaultNow().onUpdateNow().notNull();

export const catalogCategories = mysqlTable(
  "catalog_categories",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 180 }).notNull(),
    slug: varchar("slug", { length: 200 }).notNull(),
    sortOrder: int("sortOrder").notNull().default(0),
    status: mysqlEnum("status", ["ativa", "arquivada"]).notNull().default("ativa"),
    createdBy: int("createdBy").references(() => users.id),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  table => [
    uniqueIndex("catalog_categories_slug_uq").on(table.slug),
    index("catalog_categories_status_order_idx").on(table.status, table.sortOrder),
  ],
);

export const products = mysqlTable(
  "products",
  {
    id: int("id").autoincrement().primaryKey(),
    name: varchar("name", { length: 200 }).notNull(),
    type: mysqlEnum("type", ["sistema", "site", "aplicativo"]).notNull(),
    categoryId: int("categoryId").references(() => catalogCategories.id, {
      onDelete: "set null",
    }),
    description: text("description"),
    currentVersion: varchar("currentVersion", { length: 80 }),
    status: mysqlEnum("status", [
      "em_desenvolvimento",
      "demonstracao",
      "implantado",
      "arquivado",
    ])
      .default("em_desenvolvimento")
      .notNull(),
    demoUrl: varchar("demoUrl", { length: 2048 }),
    monitoringMethod: mysqlEnum("monitoringMethod", ["desativado", "health_endpoint", "webhook"])
      .notNull()
      .default("desativado"),
    monitoringEndpoint: varchar("monitoringEndpoint", { length: 2048 }),
    monitoringIntervalMinutes: int("monitoringIntervalMinutes").notNull().default(5),
    monitoringFailureThreshold: int("monitoringFailureThreshold").notNull().default(2),
    alertRepeatMinutes: int("alertRepeatMinutes").notNull().default(30),
    createdBy: int("createdBy").notNull().references(() => users.id),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    archivedAt: timestamp("archivedAt"),
  },
  table => [index("products_category_idx").on(table.categoryId)],
);

export const customers = mysqlTable("customers", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 200 }).notNull(),
  company: varchar("company", { length: 200 }),
  contactName: varchar("contactName", { length: 200 }),
  email: varchar("email", { length: 320 }),
  phone: varchar("phone", { length: 60 }),
  notes: text("notes"),
  status: mysqlEnum("status", ["ativo", "arquivado"]).default("ativo").notNull(),
  createdBy: int("createdBy").notNull().references(() => users.id),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  archivedAt: timestamp("archivedAt"),
});

export const customerFiles = mysqlTable(
  "customer_files",
  {
    id: int("id").autoincrement().primaryKey(),
    customerId: int("customerId").notNull().references(() => customers.id),
    fileName: varchar("fileName", { length: 255 }).notNull(),
    contentType: varchar("contentType", { length: 160 }).notNull(),
    sizeBytes: bigint("sizeBytes", { mode: "number" }).notNull(),
    notes: text("notes"),
    objectKey: varchar("objectKey", { length: 700 }).notNull(),
    status: mysqlEnum("status", ["pendente", "atual", "arquivada", "cancelada"])
      .default("pendente")
      .notNull(),
    uploadedBy: int("uploadedBy").notNull().references(() => users.id),
    createdAt: createdAt(),
    completedAt: timestamp("completedAt"),
    expiresAt: timestamp("expiresAt").notNull(),
  },
  table => [
    index("customer_files_customer_status_idx").on(table.customerId, table.status),
    uniqueIndex("customer_files_object_key_uq").on(table.objectKey),
  ],
);

export const deployments = mysqlTable(
  "deployments",
  {
    id: int("id").autoincrement().primaryKey(),
    productId: int("productId").notNull().references(() => products.id),
    customerId: int("customerId").notNull().references(() => customers.id),
    environment: mysqlEnum("environment", ["producao", "demonstracao", "staging"]).notNull(),
    url: varchar("url", { length: 2048 }),
    installedVersion: varchar("installedVersion", { length: 80 }),
    deployedAt: timestamp("deployedAt"),
    status: mysqlEnum("status", ["planejada", "ativa", "suspensa", "encerrada"])
      .default("planejada")
      .notNull(),
    health: mysqlEnum("health", [
      "nao_monitorada",
      "operando",
      "degradado",
      "indisponivel",
      "manutencao",
    ])
      .default("nao_monitorada")
      .notNull(),
    healthUpdatedAt: timestamp("healthUpdatedAt"),
    healthUpdateSource: mysqlEnum("healthUpdateSource", ["manual", "monitoramento"])
      .default("manual")
      .notNull(),
    monitoringMethod: mysqlEnum("monitoringMethod", ["desativado", "health_endpoint", "webhook"])
      .notNull()
      .default("desativado"),
    monitoringEndpoint: varchar("monitoringEndpoint", { length: 2048 }),
    monitoringIntervalMinutes: int("monitoringIntervalMinutes").notNull().default(5),
    monitoringFailureThreshold: int("monitoringFailureThreshold").notNull().default(2),
    alertRepeatMinutes: int("alertRepeatMinutes").notNull().default(30),
    monitoringStatus: mysqlEnum("monitoringStatus", ["nao_configurado", "pendente", "ativo"])
      .notNull()
      .default("nao_configurado"),
    notes: text("notes"),
    createdBy: int("createdBy").notNull().references(() => users.id),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  table => [
    index("deployments_product_idx").on(table.productId),
    index("deployments_customer_idx").on(table.customerId),
  ],
);

export const monitoringChecks = mysqlTable(
  "monitoring_checks",
  {
    id: int("id").autoincrement().primaryKey(),
    deploymentId: int("deploymentId").notNull().references(() => deployments.id, { onDelete: "cascade" }),
    success: int("success").notNull(),
    httpStatus: int("httpStatus"),
    responseTimeMs: int("responseTimeMs"),
    errorMessage: varchar("errorMessage", { length: 500 }),
    checkedAt: timestamp("checkedAt").defaultNow().notNull(),
  },
  table => [
    index("monitoring_checks_deployment_checked_idx").on(table.deploymentId, table.checkedAt),
  ],
);

export const monitoringAlerts = mysqlTable(
  "monitoring_alerts",
  {
    id: int("id").autoincrement().primaryKey(),
    deploymentId: int("deploymentId").notNull().references(() => deployments.id, { onDelete: "cascade" }),
    severity: mysqlEnum("severity", ["degradado", "indisponivel"]).notNull(),
    status: mysqlEnum("status", ["aberto", "resolvido"]).notNull().default("aberto"),
    message: varchar("message", { length: 500 }).notNull(),
    openedAt: timestamp("openedAt").defaultNow().notNull(),
    lastTriggeredAt: timestamp("lastTriggeredAt").defaultNow().notNull(),
    resolvedAt: timestamp("resolvedAt"),
  },
  table => [
    index("monitoring_alerts_deployment_status_idx").on(table.deploymentId, table.status),
    index("monitoring_alerts_status_triggered_idx").on(table.status, table.lastTriggeredAt),
  ],
);

export const deploymentArtifacts = mysqlTable(
  "deployment_artifacts",
  {
    id: int("id").autoincrement().primaryKey(),
    deploymentId: int("deploymentId").notNull().references(() => deployments.id),
    productId: int("productId").notNull().references(() => products.id),
    versionLabel: varchar("versionLabel", { length: 120 }).notNull(),
    fileName: varchar("fileName", { length: 255 }).notNull(),
    contentType: varchar("contentType", { length: 160 }).notNull(),
    sizeBytes: bigint("sizeBytes", { mode: "number" }).notNull(),
    source: varchar("source", { length: 240 }).notNull(),
    notes: text("notes"),
    objectKey: varchar("objectKey", { length: 700 }).notNull(),
    status: mysqlEnum("status", ["pendente", "atual", "arquivada", "cancelada"])
      .default("pendente")
      .notNull(),
    uploadedBy: int("uploadedBy").notNull().references(() => users.id),
    createdAt: createdAt(),
    completedAt: timestamp("completedAt"),
    expiresAt: timestamp("expiresAt").notNull(),
  },
  table => [
    index("deployment_artifacts_deployment_status_idx").on(table.deploymentId, table.status),
    index("deployment_artifacts_product_idx").on(table.productId),
    uniqueIndex("deployment_artifacts_object_key_uq").on(table.objectKey),
  ],
);

export const supportTickets = mysqlTable("support_tickets", {
  id: int("id").autoincrement().primaryKey(),
  customerId: int("customerId").notNull().references(() => customers.id),
  productId: int("productId").notNull().references(() => products.id),
  deploymentId: int("deploymentId").references(() => deployments.id),
  subject: varchar("subject", { length: 240 }).notNull(),
  description: text("description").notNull(),
  priority: mysqlEnum("priority", ["baixa", "normal", "alta", "urgente"])
    .default("normal")
    .notNull(),
  status: mysqlEnum("status", [
    "aberto",
    "em_andamento",
    "aguardando_cliente",
    "resolvido",
    "encerrado",
  ])
    .default("aberto")
    .notNull(),
  assignee: varchar("assignee", { length: 200 }),
  createdBy: int("createdBy").notNull().references(() => users.id),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
  resolvedAt: timestamp("resolvedAt"),
  alertSilencedAt: timestamp("alertSilencedAt"),
  investigationStatus: mysqlEnum("investigationStatus", [
    "nao_iniciada",
    "pendente_integracao",
    "investigacao_em_andamento",
    "analise_pronta",
  ])
    .notNull()
    .default("nao_iniciada"),
  investigationReport: text("investigationReport"),
  investigatedAt: timestamp("investigatedAt"),
});

export const ticketComments = mysqlTable(
  "ticket_comments",
  {
    id: int("id").autoincrement().primaryKey(),
    ticketId: int("ticketId").notNull().references(() => supportTickets.id),
    authorId: int("authorId").notNull().references(() => users.id),
    body: text("body").notNull(),
    createdAt: createdAt(),
  },
  table => [index("ticket_comments_ticket_idx").on(table.ticketId)],
);

export const materialGroups = mysqlTable(
  "material_groups",
  {
    id: int("id").autoincrement().primaryKey(),
    productId: int("productId").notNull().references(() => products.id),
    category: mysqlEnum("category", [
      "implantacao",
      "comercial",
      "catalogo",
      "manual",
      "video_comercial",
      "outros",
    ]).notNull(),
    title: varchar("title", { length: 240 }).notNull(),
    createdBy: int("createdBy").notNull().references(() => users.id),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  table => [index("material_groups_product_idx").on(table.productId)],
);

export const materialVersions = mysqlTable(
  "material_versions",
  {
    id: int("id").autoincrement().primaryKey(),
    groupId: int("groupId").notNull().references(() => materialGroups.id),
    versionLabel: varchar("versionLabel", { length: 120 }),
    fileName: varchar("fileName", { length: 255 }).notNull(),
    contentType: varchar("contentType", { length: 160 }).notNull(),
    sizeBytes: bigint("sizeBytes", { mode: "number" }).notNull(),
    notes: text("notes"),
    objectKey: varchar("objectKey", { length: 700 }),
    status: mysqlEnum("status", ["pendente", "atual", "arquivada", "cancelada"])
      .default("pendente")
      .notNull(),
    uploadedBy: int("uploadedBy").notNull().references(() => users.id),
    createdAt: createdAt(),
    completedAt: timestamp("completedAt"),
    expiresAt: timestamp("expiresAt").notNull(),
  },
  table => [
    index("material_versions_group_status_idx").on(table.groupId, table.status),
    uniqueIndex("material_versions_object_key_uq").on(table.objectKey),
  ],
);
