CREATE TABLE `detail_prices` (
	`id` text PRIMARY KEY NOT NULL,
	`cny` text NOT NULL,
	`rate` text NOT NULL,
	`checked` integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE `detail_cursor` (
	`id` integer PRIMARY KEY NOT NULL,
	`offset` integer NOT NULL,
	`lease` integer NOT NULL
);

CREATE INDEX IF NOT EXISTS latest_detail ON detail_prices(checked);
