ALTER TABLE `deployments` ADD `monitoringMethod` enum('desativado','health_endpoint','webhook') DEFAULT 'desativado' NOT NULL;--> statement-breakpoint
ALTER TABLE `deployments` ADD `monitoringEndpoint` varchar(2048);--> statement-breakpoint
ALTER TABLE `deployments` ADD `monitoringIntervalMinutes` int DEFAULT 5 NOT NULL;--> statement-breakpoint
ALTER TABLE `deployments` ADD `monitoringFailureThreshold` int DEFAULT 2 NOT NULL;--> statement-breakpoint
ALTER TABLE `deployments` ADD `alertRepeatMinutes` int DEFAULT 30 NOT NULL;--> statement-breakpoint
ALTER TABLE `deployments` ADD `monitoringStatus` enum('nao_configurado','pendente','ativo') DEFAULT 'nao_configurado' NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `monitoringMethod` enum('desativado','health_endpoint','webhook') DEFAULT 'desativado' NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `monitoringEndpoint` varchar(2048);--> statement-breakpoint
ALTER TABLE `products` ADD `monitoringIntervalMinutes` int DEFAULT 5 NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `monitoringFailureThreshold` int DEFAULT 2 NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `alertRepeatMinutes` int DEFAULT 30 NOT NULL;--> statement-breakpoint
ALTER TABLE `support_tickets` ADD `alertSilencedAt` timestamp;--> statement-breakpoint
ALTER TABLE `support_tickets` ADD `investigationStatus` enum('nao_iniciada','pendente_integracao','investigacao_em_andamento','analise_pronta') DEFAULT 'nao_iniciada' NOT NULL;