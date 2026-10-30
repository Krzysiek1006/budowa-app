CREATE TABLE `subcontractors` (
	`id` text PRIMARY KEY NOT NULL,
	`company_id` text NOT NULL,
	`name` text NOT NULL,
	`trade` text,
	`nip` text,
	`phone` text,
	`email` text,
	`notes` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `subcontractors_company_idx` ON `subcontractors` (`company_id`);--> statement-breakpoint
CREATE TABLE `subcontracts` (
	`id` text PRIMARY KEY NOT NULL,
	`company_id` text NOT NULL,
	`job_id` text NOT NULL,
	`subcontractor_id` text NOT NULL,
	`scope` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`subcontractor_id`) REFERENCES `subcontractors`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE INDEX `subcontracts_job_idx` ON `subcontracts` (`job_id`);--> statement-breakpoint
CREATE INDEX `subcontracts_subcontractor_idx` ON `subcontracts` (`subcontractor_id`);--> statement-breakpoint
CREATE TABLE `time_entries` (
	`id` text PRIMARY KEY NOT NULL,
	`company_id` text NOT NULL,
	`worker_id` text NOT NULL,
	`job_id` text,
	`work_date` text NOT NULL,
	`minutes` integer NOT NULL,
	`hourly_rate_cents` integer NOT NULL,
	`note` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`worker_id`) REFERENCES `workers`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `time_entries_company_date_idx` ON `time_entries` (`company_id`,`work_date`);--> statement-breakpoint
CREATE INDEX `time_entries_worker_idx` ON `time_entries` (`worker_id`);--> statement-breakpoint
CREATE INDEX `time_entries_job_idx` ON `time_entries` (`job_id`);--> statement-breakpoint
CREATE TABLE `worker_payments` (
	`id` text PRIMARY KEY NOT NULL,
	`company_id` text NOT NULL,
	`worker_id` text NOT NULL,
	`kind` text DEFAULT 'zaliczka' NOT NULL,
	`month` text NOT NULL,
	`amount_cents` integer NOT NULL,
	`paid_on` text NOT NULL,
	`note` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`worker_id`) REFERENCES `workers`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE INDEX `worker_payments_company_month_idx` ON `worker_payments` (`company_id`,`month`);--> statement-breakpoint
CREATE INDEX `worker_payments_worker_idx` ON `worker_payments` (`worker_id`);--> statement-breakpoint
CREATE TABLE `workers` (
	`id` text PRIMARY KEY NOT NULL,
	`company_id` text NOT NULL,
	`name` text NOT NULL,
	`phone` text,
	`trade` text,
	`hourly_rate_cents` integer DEFAULT 0 NOT NULL,
	`crew_id` text,
	`active` integer DEFAULT true NOT NULL,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`crew_id`) REFERENCES `crews`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `workers_company_idx` ON `workers` (`company_id`);--> statement-breakpoint
CREATE INDEX `workers_crew_idx` ON `workers` (`crew_id`);--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_assignments` (
	`id` text PRIMARY KEY NOT NULL,
	`company_id` text NOT NULL,
	`job_id` text NOT NULL,
	`crew_id` text,
	`worker_id` text,
	`subcontractor_id` text,
	`start_date` text NOT NULL,
	`end_date` text NOT NULL,
	`note` text,
	`created_at` integer NOT NULL,
	FOREIGN KEY (`company_id`) REFERENCES `companies`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`job_id`) REFERENCES `jobs`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`crew_id`) REFERENCES `crews`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`worker_id`) REFERENCES `workers`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`subcontractor_id`) REFERENCES `subcontractors`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_assignments`("id", "company_id", "job_id", "crew_id", "worker_id", "subcontractor_id", "start_date", "end_date", "note", "created_at") SELECT "id", "company_id", "job_id", "crew_id", NULL, NULL, "start_date", "end_date", "note", "created_at" FROM `assignments`;--> statement-breakpoint
DROP TABLE `assignments`;--> statement-breakpoint
ALTER TABLE `__new_assignments` RENAME TO `assignments`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `assignments_company_dates_idx` ON `assignments` (`company_id`,`start_date`);--> statement-breakpoint
CREATE INDEX `assignments_job_idx` ON `assignments` (`job_id`);--> statement-breakpoint
CREATE INDEX `assignments_crew_idx` ON `assignments` (`crew_id`);--> statement-breakpoint
CREATE INDEX `assignments_worker_idx` ON `assignments` (`worker_id`);--> statement-breakpoint
CREATE INDEX `assignments_subcontractor_idx` ON `assignments` (`subcontractor_id`);--> statement-breakpoint
ALTER TABLE `companies` ADD `plan` text DEFAULT 'zespol' NOT NULL;--> statement-breakpoint
ALTER TABLE `costs` ADD `subcontract_id` text REFERENCES subcontracts(id) ON UPDATE no action ON DELETE set null;--> statement-breakpoint
CREATE INDEX `costs_subcontract_idx` ON `costs` (`subcontract_id`);--> statement-breakpoint
-- Firmy, które już mają ekipy, dostają pakiet Firma, żeby nie straciły widocznych funkcji.
UPDATE `companies` SET `plan` = 'firma' WHERE `id` IN (SELECT DISTINCT `company_id` FROM `crews`);