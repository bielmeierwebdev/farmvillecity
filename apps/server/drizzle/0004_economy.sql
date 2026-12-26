CREATE TABLE "animals" (
	"id" uuid PRIMARY KEY NOT NULL,
	"player_id" uuid NOT NULL,
	"home" uuid NOT NULL,
	"kind" text NOT NULL,
	"name" text NOT NULL,
	"food" double precision NOT NULL,
	"care" double precision NOT NULL,
	"progress" double precision NOT NULL,
	"at" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "jobs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"player_id" uuid NOT NULL,
	"building" uuid NOT NULL,
	"recipe" text NOT NULL,
	"start_at" bigint NOT NULL,
	"end_at" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "offers" (
	"id" uuid PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"from_id" uuid NOT NULL,
	"to_id" uuid,
	"item" text,
	"give" jsonb NOT NULL,
	"give_coins" integer NOT NULL,
	"want" jsonb NOT NULL,
	"want_coins" integer NOT NULL,
	"note" text NOT NULL,
	"at" bigint NOT NULL,
	"until" bigint NOT NULL,
	"state" text NOT NULL,
	"done_at" bigint,
	"by_id" uuid,
	CONSTRAINT "offers_not_negative" CHECK ("offers"."give_coins" >= 0 and "offers"."want_coins" >= 0)
);
--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "store" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "animals" ADD CONSTRAINT "animals_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "animals" ADD CONSTRAINT "animals_home_objects_id_fk" FOREIGN KEY ("home") REFERENCES "public"."objects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_building_objects_id_fk" FOREIGN KEY ("building") REFERENCES "public"."objects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offers" ADD CONSTRAINT "offers_from_id_players_id_fk" FOREIGN KEY ("from_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offers" ADD CONSTRAINT "offers_to_id_players_id_fk" FOREIGN KEY ("to_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "offers" ADD CONSTRAINT "offers_by_id_players_id_fk" FOREIGN KEY ("by_id") REFERENCES "public"."players"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "animals_player" ON "animals" USING btree ("player_id");--> statement-breakpoint
CREATE INDEX "jobs_player" ON "jobs" USING btree ("player_id");--> statement-breakpoint
CREATE INDEX "offers_market" ON "offers" USING btree ("kind","state","until");--> statement-breakpoint
CREATE INDEX "offers_from" ON "offers" USING btree ("from_id","state");--> statement-breakpoint
CREATE INDEX "offers_to" ON "offers" USING btree ("to_id","state");