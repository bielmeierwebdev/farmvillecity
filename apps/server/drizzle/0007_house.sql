CREATE TABLE "furniture" (
	"id" uuid PRIMARY KEY NOT NULL,
	"player_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"x" integer NOT NULL,
	"y" integer NOT NULL,
	"rot" integer NOT NULL,
	"is_on" boolean
);
--> statement-breakpoint
ALTER TABLE "furniture" ADD CONSTRAINT "furniture_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "furniture_player" ON "furniture" USING btree ("player_id");