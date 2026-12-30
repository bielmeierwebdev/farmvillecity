CREATE TABLE "accounts" (
	"id" uuid PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"recovery_hash" text NOT NULL,
	"created_at" bigint NOT NULL,
	CONSTRAINT "accounts_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "save_backups" (
	"account_id" uuid NOT NULL,
	"day_index" integer NOT NULL,
	"state" jsonb NOT NULL,
	"made_at" bigint NOT NULL,
	CONSTRAINT "save_backups_account_id_day_index_pk" PRIMARY KEY("account_id","day_index")
);
--> statement-breakpoint
CREATE TABLE "save_clock" (
	"account_id" uuid PRIMARY KEY NOT NULL,
	"day_index" integer NOT NULL,
	"weather" text NOT NULL,
	"tomorrow" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "save_profile" (
	"account_id" uuid PRIMARY KEY NOT NULL,
	"player_name" text NOT NULL,
	"farm_name" text NOT NULL,
	"birth_season" text NOT NULL,
	"birth_day" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "save_wallet" (
	"account_id" uuid PRIMARY KEY NOT NULL,
	"coins" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "saves" (
	"account_id" uuid PRIMARY KEY NOT NULL,
	"version" integer NOT NULL,
	"revision" integer NOT NULL,
	"last_command_id" uuid,
	"last_events" jsonb,
	"created_at" bigint NOT NULL,
	"updated_at" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"token_hash" text PRIMARY KEY NOT NULL,
	"account_id" uuid NOT NULL,
	"created_at" bigint NOT NULL,
	"seen_at" bigint NOT NULL
);
--> statement-breakpoint
ALTER TABLE "save_backups" ADD CONSTRAINT "save_backups_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "save_clock" ADD CONSTRAINT "save_clock_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "save_profile" ADD CONSTRAINT "save_profile_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "save_wallet" ADD CONSTRAINT "save_wallet_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "saves" ADD CONSTRAINT "saves_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_account_id_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "accounts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "sessions_account" ON "sessions" USING btree ("account_id");