CREATE TABLE "third_party_payment_notices" (
	"id" serial PRIMARY KEY NOT NULL,
	"wire_transfer_id" integer NOT NULL,
	"payer_name" varchar(100) NOT NULL,
	"payer_company" varchar(100),
	"payer_email" varchar(100),
	"payer_phone" varchar(20),
	"payer_address" text,
	"payment_method" varchar(50) NOT NULL,
	"payment_reference" varchar(100),
	"amount" numeric(15, 2) NOT NULL,
	"currency" varchar(3) DEFAULT 'USD' NOT NULL,
	"status" varchar(20) DEFAULT 'pending' NOT NULL,
	"admin_notes" text,
	"notice_text" text NOT NULL,
	"is_template" boolean DEFAULT false,
	"created_by" integer,
	"approved_by" integer,
	"approved_at" timestamp,
	"created_at" timestamp DEFAULT now(),
	"updated_at" timestamp DEFAULT now()
);
--> statement-breakpoint
ALTER TABLE "third_party_payment_notices" ADD CONSTRAINT "third_party_payment_notices_wire_transfer_id_wire_transfers_id_fk" FOREIGN KEY ("wire_transfer_id") REFERENCES "public"."wire_transfers"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "third_party_payment_notices" ADD CONSTRAINT "third_party_payment_notices_created_by_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "third_party_payment_notices" ADD CONSTRAINT "third_party_payment_notices_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;