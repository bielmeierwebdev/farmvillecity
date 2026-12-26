CREATE TABLE "inventory" (
	"player_id" uuid NOT NULL,
	"item" text NOT NULL,
	"qty" integer NOT NULL,
	CONSTRAINT "inventory_player_id_item_pk" PRIMARY KEY("player_id","item"),
	CONSTRAINT "inventory_not_negative" CHECK ("inventory"."qty" >= 0)
);
--> statement-breakpoint
CREATE TABLE "objects" (
	"id" uuid PRIMARY KEY NOT NULL,
	"player_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"x" integer NOT NULL,
	"y" integer NOT NULL,
	"rot" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "photos" (
	"id" uuid PRIMARY KEY NOT NULL,
	"player_id" uuid NOT NULL,
	"at" bigint NOT NULL,
	"data" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "players" (
	"id" uuid PRIMARY KEY NOT NULL,
	"token_hash" text NOT NULL,
	"name" text NOT NULL,
	"avatar" jsonb NOT NULL,
	"coins" integer NOT NULL,
	"gems" integer NOT NULL,
	"xp" integer NOT NULL,
	"stats" jsonb NOT NULL,
	"claimed" jsonb NOT NULL,
	"daily" jsonb NOT NULL,
	"play_seconds" integer DEFAULT 0 NOT NULL,
	"created_at" bigint NOT NULL,
	CONSTRAINT "players_token_hash_unique" UNIQUE("token_hash"),
	CONSTRAINT "players_not_negative" CHECK ("players"."coins" >= 0 and "players"."gems" >= 0 and "players"."xp" >= 0)
);
--> statement-breakpoint
CREATE TABLE "plots" (
	"player_id" uuid NOT NULL,
	"x" integer NOT NULL,
	"y" integer NOT NULL,
	"crop" text,
	"progress" double precision NOT NULL,
	"at" bigint NOT NULL,
	"wet_until" bigint NOT NULL,
	CONSTRAINT "plots_player_id_x_y_pk" PRIMARY KEY("player_id","x","y")
);
--> statement-breakpoint
ALTER TABLE "inventory" ADD CONSTRAINT "inventory_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "objects" ADD CONSTRAINT "objects_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "photos" ADD CONSTRAINT "photos_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "plots" ADD CONSTRAINT "plots_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "objects_player" ON "objects" USING btree ("player_id");--> statement-breakpoint
CREATE INDEX "photos_player" ON "photos" USING btree ("player_id");