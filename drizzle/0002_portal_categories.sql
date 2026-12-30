CREATE TABLE `catalog_categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(180) NOT NULL,
	`slug` varchar(200) NOT NULL,
	`sortOrder` int NOT NULL DEFAULT 0,
	`status` enum('ativa','arquivada') NOT NULL DEFAULT 'ativa',
	`createdBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `catalog_categories_id` PRIMARY KEY(`id`),
	CONSTRAINT `catalog_categories_slug_uq` UNIQUE(`slug`)
);
--> statement-breakpoint
ALTER TABLE `material_groups` MODIFY COLUMN `category` enum('implantacao','comercial','catalogo','manual','video_comercial','outros') NOT NULL;--> statement-breakpoint
ALTER TABLE `products` ADD `categoryId` int;--> statement-breakpoint
ALTER TABLE `catalog_categories` ADD CONSTRAINT `catalog_categories_createdBy_users_id_fk` FOREIGN KEY (`createdBy`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `catalog_categories_status_order_idx` ON `catalog_categories` (`status`,`sortOrder`);--> statement-breakpoint
ALTER TABLE `products` ADD CONSTRAINT `products_categoryId_catalog_categories_id_fk` FOREIGN KEY (`categoryId`) REFERENCES `catalog_categories`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `products_category_idx` ON `products` (`categoryId`);
--> statement-breakpoint
INSERT INTO `catalog_categories` (`name`, `slug`, `sortOrder`, `status`) VALUES
  ('Sistemas de gestão CEO IA - FUTURE TECH', 'sistemas-de-gestao-ceo-ia-future-tech', 1, 'ativa'),
  ('Sites (arquivos completos)', 'sites-arquivos-completos', 2, 'ativa'),
  ('Plataformas', 'plataformas', 3, 'ativa'),
  ('Aplicativos mobile', 'aplicativos-mobile', 4, 'ativa'),
  ('Aplicativos desktop', 'aplicativos-desktop', 5, 'ativa'),
  ('Desenvolvimentos específicos', 'desenvolvimentos-especificos', 6, 'ativa'),
  ('Outros', 'outros', 7, 'ativa');
