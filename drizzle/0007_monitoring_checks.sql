CREATE TABLE `monitoring_checks` (
  `id` int AUTO_INCREMENT NOT NULL,
  `deploymentId` int NOT NULL,
  `success` int NOT NULL,
  `httpStatus` int,
  `responseTimeMs` int,
  `errorMessage` varchar(500),
  `checkedAt` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `monitoring_checks_id` PRIMARY KEY (`id`),
  KEY `monitoring_checks_deployment_checked_idx` (`deploymentId`, `checkedAt`),
  CONSTRAINT `monitoring_checks_deploymentId_deployments_id_fk` FOREIGN KEY (`deploymentId`) REFERENCES `deployments` (`id`) ON DELETE CASCADE ON UPDATE no action
);
--> statement-breakpoint
CREATE TABLE `monitoring_alerts` (
  `id` int AUTO_INCREMENT NOT NULL,
  `deploymentId` int NOT NULL,
  `severity` enum('degradado','indisponivel') NOT NULL,
  `status` enum('aberto','resolvido') NOT NULL DEFAULT 'aberto',
  `message` varchar(500) NOT NULL,
  `openedAt` timestamp NOT NULL DEFAULT (now()),
  `lastTriggeredAt` timestamp NOT NULL DEFAULT (now()),
  `resolvedAt` timestamp,
  CONSTRAINT `monitoring_alerts_id` PRIMARY KEY (`id`),
  KEY `monitoring_alerts_deployment_status_idx` (`deploymentId`, `status`),
  KEY `monitoring_alerts_status_triggered_idx` (`status`, `lastTriggeredAt`),
  CONSTRAINT `monitoring_alerts_deploymentId_deployments_id_fk` FOREIGN KEY (`deploymentId`) REFERENCES `deployments` (`id`) ON DELETE CASCADE ON UPDATE no action
);
