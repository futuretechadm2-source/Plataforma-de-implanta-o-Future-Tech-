CREATE TABLE `admin_audit_logs` (
  `id` int AUTO_INCREMENT NOT NULL,
  `actorId` int NOT NULL,
  `action` varchar(100) NOT NULL,
  `targetType` varchar(80) NOT NULL,
  `targetId` int,
  `details` text,
  `createdAt` timestamp NOT NULL DEFAULT (now()),
  CONSTRAINT `admin_audit_logs_id` PRIMARY KEY(`id`),
  CONSTRAINT `admin_audit_logs_actorId_users_id_fk` FOREIGN KEY (`actorId`) REFERENCES `users`(`id`) ON DELETE no action ON UPDATE no action
);
--> statement-breakpoint
CREATE INDEX `admin_audit_logs_actor_created_idx` ON `admin_audit_logs` (`actorId`,`createdAt`);
--> statement-breakpoint
CREATE INDEX `admin_audit_logs_target_idx` ON `admin_audit_logs` (`targetType`,`targetId`);
