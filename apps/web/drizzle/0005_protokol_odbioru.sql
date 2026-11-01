CREATE TABLE `handovers` (
	`id` text PRIMARY KEY NOT NULL,
	`company_id` text NOT NULL,
	`job_id` text NOT NULL,
	`handover_date` text NOT NULL,
	`defects` text,
	`fix_by` text,
	`notes` text,
	`status` text DEFAULT 'draft' NOT NULL,
	`sent_at` integer,
	`decided_at` integer,
	`decided_name` text,
	`decided_ip` text,
	`decided_user_agent` text,
	`client_comment` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `handovers_job_unique` ON `handovers` (`job_id`);--> statement-breakpoint
CREATE INDEX `handovers_company_idx` ON `handovers` (`company_id`);