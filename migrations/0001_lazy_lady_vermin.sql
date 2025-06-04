CREATE TABLE "wire_transfers" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"from_account_id" integer NOT NULL,
	"amount" numeric(15, 2) NOT NULL,
	"currency" varchar(3) DEFAULT 'USD' NOT NULL,
	"recipient_name" varchar(255) NOT NULL,
	"recipient_address" text NOT NULL,
	"recipient_account_number" varchar(50) NOT NULL,
	"recipient_bank_name" varchar(255) NOT NULL,
	"recipient_bank_address" text NOT NULL,
	"routing_number" varchar(20),
	"swift_code" varchar(11),
	"iban" varchar(34),
	"wire_type" varchar(20) NOT NULL,
	"purpose" varchar(100) NOT NULL,
	"reference" varchar(100),
	"instructions" text,
	"wire_amount" numeric(15, 2) NOT NULL,
	"fee" numeric(10, 2) DEFAULT '0.00' NOT NULL,
	"exchange_rate" numeric(10, 6),
	"status" varchar(50) DEFAULT 'pending' NOT NULL,
	"confirmation_number" varchar(50),
	"processed_at" timestamp,
	"estimated_arrival" timestamp,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "wire_transfers" ADD CONSTRAINT "wire_transfers_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wire_transfers" ADD CONSTRAINT "wire_transfers_from_account_id_accounts_id_fk" FOREIGN KEY ("from_account_id") REFERENCES "public"."accounts"("id") ON DELETE no action ON UPDATE no action;