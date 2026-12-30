ALTER TABLE `support_tickets`
  ADD COLUMN `investigationReport` text NULL,
  ADD COLUMN `investigatedAt` timestamp NULL;
