CREATE TABLE `customer_files` (
	`id` int AUTO_INCREMENT NOT NULL,
	`customerId` int NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`contentType` varchar(160) NOT NULL,
	`sizeBytes` bigint NOT NULL,
	`notes` text,
	`objectKey` varchar(700) NOT NULL,
	`status` enum('pendente','atual','arquivada','cancelada') NOT NULL DEFAULT 'pendente',
	`uploadedBy` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	`expiresAt` timestamp NOT NULL,
	CONSTRAINT `customer_files_id` PRIMARY KEY(`id`),
	CONSTRAINT `customer_files_object_key_uq` UNIQUE(`objectKey`)
);
--> statement-breakpoint
ALTER TABLE `customer_files` ADD CONSTRAINT `customer_files_customerId_customers_id_fk` FOREIGN KEY (`customerId`) REFERENCES `customers`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `customer_files` ADD CONSTRAINT `customer_files_uploadedBy_users_id_fk` FOREIGN KEY (`uploadedBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `customer_files_customer_status_idx` ON `customer_files` (`customerId`,`status`);
--> statement-breakpoint
INSERT IGNORE INTO `catalog_categories` (`name`, `slug`, `sortOrder`, `status`) VALUES
	('Sistemas de gestão CEO IA - FUTURE TECH', 'sistemas-de-gestao-ceo-ia-future-tech', 1, 'ativa'),
	('Sites (arquivos completos)', 'sites-arquivos-completos', 2, 'ativa'),
	('Plataformas', 'plataformas', 3, 'ativa'),
	('Aplicativos mobile', 'aplicativos-mobile', 4, 'ativa'),
	('Aplicativos desktop', 'aplicativos-desktop', 5, 'ativa'),
	('Desenvolvimentos específicos', 'desenvolvimentos-especificos', 6, 'ativa'),
	('Outros', 'outros', 7, 'ativa');
