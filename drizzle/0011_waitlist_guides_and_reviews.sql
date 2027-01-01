CREATE TABLE "guides" (
	"id" uuid PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"excerpt" text NOT NULL,
	"body" text NOT NULL,
	"category" text NOT NULL,
	"cover_design" text NOT NULL,
	"service_id" uuid,
	"is_published" boolean DEFAULT false NOT NULL,
	"published_at" timestamp with time zone,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ck_guides_category" CHECK ("guides"."category" in ('secim', 'bakim', 'randevu')),
	CONSTRAINT "ck_guides_cover" CHECK ("guides"."cover_design" ~ '^1[kobrs][kou][1-6][pmks](-[0-9a-f]{6}[dfyocpawbi][0-9a-f]{6}){5}$'),
	CONSTRAINT "ck_guides_slug" CHECK ("guides"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
	CONSTRAINT "ck_guides_published" CHECK (not "guides"."is_published" or "guides"."published_at" is not null)
);
--> statement-breakpoint
CREATE TABLE "waitlist_entries" (
	"id" uuid PRIMARY KEY NOT NULL,
	"service_id" uuid NOT NULL,
	"date" date NOT NULL,
	"day_part" text DEFAULT 'any' NOT NULL,
	"customer_name" text NOT NULL,
	"customer_phone" text NOT NULL,
	"note" text,
	"status" text DEFAULT 'open' NOT NULL,
	"notified_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "ck_waitlist_entries_status" CHECK ("waitlist_entries"."status" in ('open', 'notified', 'closed')),
	CONSTRAINT "ck_waitlist_entries_day_part" CHECK ("waitlist_entries"."day_part" in ('any', 'morning', 'afternoon', 'evening'))
);
--> statement-breakpoint
ALTER TABLE "leads" ADD COLUMN "details" jsonb;--> statement-breakpoint
ALTER TABLE "site_settings" ADD COLUMN "announcement" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "testimonials" ADD COLUMN "appointment_id" uuid;--> statement-breakpoint
ALTER TABLE "guides" ADD CONSTRAINT "guides_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "waitlist_entries" ADD CONSTRAINT "waitlist_entries_service_id_services_id_fk" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "ux_guides_slug" ON "guides" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "ix_guides_sort" ON "guides" USING btree ("sort_order");--> statement-breakpoint
CREATE INDEX "ix_guides_service" ON "guides" USING btree ("service_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ux_waitlist_entries_open" ON "waitlist_entries" USING btree ("customer_phone","service_id","date") WHERE "waitlist_entries"."status" = 'open';--> statement-breakpoint
CREATE INDEX "ix_waitlist_entries_status_date" ON "waitlist_entries" USING btree ("status","date");--> statement-breakpoint
CREATE INDEX "ix_waitlist_entries_service" ON "waitlist_entries" USING btree ("service_id");--> statement-breakpoint
ALTER TABLE "testimonials" ADD CONSTRAINT "testimonials_appointment_id_appointments_id_fk" FOREIGN KEY ("appointment_id") REFERENCES "public"."appointments"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "ux_testimonials_appointment" ON "testimonials" USING btree ("appointment_id");