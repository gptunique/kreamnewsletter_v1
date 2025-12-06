CREATE TABLE `schedulerConfig` (
	`id` int AUTO_INCREMENT NOT NULL,
	`enabled` int NOT NULL DEFAULT 1,
	`interval` varchar(50) NOT NULL DEFAULT '6hours',
	`lastRun` timestamp,
	`nextRun` timestamp,
	`mode` varchar(20) NOT NULL DEFAULT 'realtime',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `schedulerConfig_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `scrapingHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`mode` varchar(20) NOT NULL,
	`status` varchar(20) NOT NULL,
	`itemsScraped` int DEFAULT 0,
	`errorMessage` varchar(500),
	`duration` int,
	`triggeredBy` varchar(50) DEFAULT 'manual',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `scrapingHistory_id` PRIMARY KEY(`id`)
);
