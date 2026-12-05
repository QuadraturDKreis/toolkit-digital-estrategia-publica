CREATE TABLE `strategies` (
	`id` text PRIMARY KEY NOT NULL,
	`owner_id` text NOT NULL,
	`title` text NOT NULL,
	`data` text NOT NULL,
	`revision` integer NOT NULL,
	`updated_at` text NOT NULL,
	`consent_version` text NOT NULL,
	`consent_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `strategies_owner_updated` ON `strategies` (`owner_id`,`updated_at`);