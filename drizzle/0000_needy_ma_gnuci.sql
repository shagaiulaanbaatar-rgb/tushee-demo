CREATE TABLE `member_feedback` (
	`member` text NOT NULL,
	`voter` text NOT NULL,
	`topic` text NOT NULL,
	PRIMARY KEY(`member`, `voter`)
);
