CREATE TABLE `conversations` (
	`id` varchar(64) NOT NULL,
	`userId` int NOT NULL,
	`title` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `conversations_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `indexedFiles` (
	`id` varchar(64) NOT NULL,
	`oneDriveId` varchar(256) NOT NULL,
	`name` varchar(512) NOT NULL,
	`path` varchar(1024) NOT NULL,
	`mimeType` varchar(128) NOT NULL,
	`sizeBytes` bigint NOT NULL,
	`lastModifiedAt` timestamp NOT NULL,
	`indexedAt` timestamp,
	`chunkCount` int DEFAULT 0,
	`status` enum('pending','indexing','indexed','failed','skipped') DEFAULT 'pending',
	`errorMessage` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `indexedFiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `indexedFiles_oneDriveId_unique` UNIQUE(`oneDriveId`)
);
--> statement-breakpoint
CREATE TABLE `messages` (
	`id` varchar(64) NOT NULL,
	`conversationId` varchar(64) NOT NULL,
	`role` enum('user','assistant') NOT NULL,
	`content` text NOT NULL,
	`sources` json,
	`tokensUsed` int,
	`feedback` enum('positive','negative','neutral'),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `messages_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `syncFileLogs` (
	`id` varchar(64) NOT NULL,
	`syncRunId` varchar(64) NOT NULL,
	`indexedFileId` varchar(64) NOT NULL,
	`action` enum('created','updated','skipped','failed','deleted') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `syncFileLogs_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `syncRuns` (
	`id` varchar(64) NOT NULL,
	`startedAt` timestamp NOT NULL DEFAULT (now()),
	`completedAt` timestamp,
	`status` enum('running','completed','failed') DEFAULT 'running',
	`filesFound` int DEFAULT 0,
	`filesIndexed` int DEFAULT 0,
	`filesSkipped` int DEFAULT 0,
	`filesFailed` int DEFAULT 0,
	`errorMessage` text,
	CONSTRAINT `syncRuns_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `conversations` ADD CONSTRAINT `conversations_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `messages` ADD CONSTRAINT `messages_conversationId_conversations_id_fk` FOREIGN KEY (`conversationId`) REFERENCES `conversations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `syncFileLogs` ADD CONSTRAINT `syncFileLogs_syncRunId_syncRuns_id_fk` FOREIGN KEY (`syncRunId`) REFERENCES `syncRuns`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `syncFileLogs` ADD CONSTRAINT `syncFileLogs_indexedFileId_indexedFiles_id_fk` FOREIGN KEY (`indexedFileId`) REFERENCES `indexedFiles`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX `conversations_userId_idx` ON `conversations` (`userId`);--> statement-breakpoint
CREATE INDEX `indexedFiles_oneDriveId_idx` ON `indexedFiles` (`oneDriveId`);--> statement-breakpoint
CREATE INDEX `indexedFiles_status_idx` ON `indexedFiles` (`status`);--> statement-breakpoint
CREATE INDEX `messages_conversationId_idx` ON `messages` (`conversationId`);--> statement-breakpoint
CREATE INDEX `syncFileLogs_syncRunId_idx` ON `syncFileLogs` (`syncRunId`);--> statement-breakpoint
CREATE INDEX `syncFileLogs_indexedFileId_idx` ON `syncFileLogs` (`indexedFileId`);--> statement-breakpoint
CREATE INDEX `syncRuns_status_idx` ON `syncRuns` (`status`);--> statement-breakpoint
CREATE INDEX `syncRuns_startedAt_idx` ON `syncRuns` (`startedAt`);