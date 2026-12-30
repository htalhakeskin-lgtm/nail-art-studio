CREATE TABLE "polish_colors" (
	"id" uuid PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"hex" text NOT NULL,
	"family" text NOT NULL,
	"finish" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ck_polish_colors_hex" CHECK ("polish_colors"."hex" ~ '^#[0-9a-f]{6}$'),
	CONSTRAINT "ck_polish_colors_slug" CHECK ("polish_colors"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "ck_polish_colors_family" CHECK ("polish_colors"."family" in ('notr', 'siyah-beyaz', 'mavi', 'yesil', 'sari-turuncu', 'kirmizi', 'mor-pembe', 'metalik')),
	CONSTRAINT "ck_polish_colors_finish" CHECK ("polish_colors"."finish" in ('parlak', 'mat', 'krom', 'simli'))
);
--> statement-breakpoint
ALTER TABLE "appointments" ADD COLUMN "design" text;--> statement-breakpoint
CREATE UNIQUE INDEX "ux_polish_colors_slug" ON "polish_colors" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "ix_polish_colors_active_sort" ON "polish_colors" USING btree ("is_active","sort_order");--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "ck_appointments_design" CHECK ("appointments"."design" ~ '^1[kobrs][kou][1-6][pmks](-[0-9a-f]{6}[dfyocpawbi][0-9a-f]{6}){5}$');