CREATE TABLE `price_pages` (
	`page` integer PRIMARY KEY NOT NULL,
	`checked` integer DEFAULT 0 NOT NULL,
	`lease` integer DEFAULT 0 NOT NULL,
	`rate` text,
	`payload` text DEFAULT '[]' NOT NULL
);
