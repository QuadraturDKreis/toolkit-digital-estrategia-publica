CREATE TABLE `write_windows` (
	`owner_id` text PRIMARY KEY NOT NULL,
	`minute` integer NOT NULL,
	`writes` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `write_windows_minute` ON `write_windows` (`minute`);