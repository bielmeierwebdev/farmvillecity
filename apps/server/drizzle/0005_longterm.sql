CREATE TABLE "fests" (
	"key" text PRIMARY KEY NOT NULL,
	"points" integer DEFAULT 0 NOT NULL,
	"people" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "life" jsonb DEFAULT '{}'::jsonb NOT NULL;