CREATE TABLE `deployment_artifacts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`deploymentId` int NOT NULL,
	`productId` int NOT NULL,
	`versionLabel` varchar(120) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`contentType` varchar(160) NOT NULL,
	`sizeBytes` bigint NOT NULL,
	`source` varchar(240) NOT NULL,
	`notes` text,
	`objectKey` varchar(700) NOT NULL,
	`status` enum('pendente','atual','arquivada','cancelada') NOT NULL DEFAULT 'pendente',
	`uploadedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	`expiresAt` timestamp NOT NULL,
	CONSTRAINT `deployment_artifacts_id` PRIMARY KEY(`id`),
	CONSTRAINT `deployment_artifacts_object_key_uq` UNIQUE(`objectKey`)
);
--> statement-breakpoint
ALTER TABLE `deployment_artifacts` ADD CONSTRAINT `deployment_artifacts_deploymentId_deployments_id_fk` FOREIGN KEY (`deploymentId`) REFERENCES `deployments`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `deployment_artifacts` ADD CONSTRAINT `deployment_artifacts_productId_products_id_fk` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `deployment_artifacts` ADD CONSTRAINT `deployment_artifacts_uploadedBy_users_id_fk` FOREIGN KEY (`uploadedBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `deployment_artifacts_deployment_status_idx` ON `deployment_artifacts` (`deploymentId`,`status`);--> statement-breakpoint
CREATE INDEX `deployment_artifacts_product_idx` ON `deployment_artifacts` (`productId`);