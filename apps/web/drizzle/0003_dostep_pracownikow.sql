ALTER TABLE `users` ADD `worker_id` text REFERENCES workers(id) ON UPDATE no action ON DELETE cascade;--> statement-breakpoint
CREATE UNIQUE INDEX `users_worker_unique` ON `users` (`worker_id`);--> statement-breakpoint
ALTER TABLE `workers` ADD `access_token` text;--> statement-breakpoint
CREATE UNIQUE INDEX `workers_access_token_unique` ON `workers` (`access_token`);