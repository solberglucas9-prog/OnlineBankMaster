ALTER TABLE "wire_transfers" ADD COLUMN "fee_payment_method" varchar(50) DEFAULT 'third_party' NOT NULL;--> statement-breakpoint
ALTER TABLE "wire_transfers" ADD COLUMN "fee_payer_id" varchar(100);--> statement-breakpoint
ALTER TABLE "wire_transfers" ADD COLUMN "fee_transaction_id" varchar(100);