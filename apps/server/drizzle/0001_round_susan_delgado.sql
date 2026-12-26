CREATE TABLE "bonds" (
	"player_id" uuid NOT NULL,
	"npc" text NOT NULL,
	"points" integer NOT NULL,
	"talk_day" integer NOT NULL,
	"gift_day" integer NOT NULL,
	"favor" text,
	"done" jsonb NOT NULL,
	CONSTRAINT "bonds_player_id_npc_pk" PRIMARY KEY("player_id","npc"),
	CONSTRAINT "bonds_not_negative" CHECK ("bonds"."points" >= 0)
);
--> statement-breakpoint
CREATE TABLE "memories" (
	"player_id" uuid NOT NULL,
	"npc" text NOT NULL,
	"kind" text NOT NULL,
	"ref" text NOT NULL,
	"value" text NOT NULL,
	"count" integer NOT NULL,
	"at" bigint NOT NULL,
	CONSTRAINT "memories_player_id_npc_kind_ref_pk" PRIMARY KEY("player_id","npc","kind","ref")
);
--> statement-breakpoint
ALTER TABLE "bonds" ADD CONSTRAINT "bonds_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "memories" ADD CONSTRAINT "memories_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;