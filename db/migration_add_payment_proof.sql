-- Migration: Add payment_proof column to orders table
-- Added: 15 janvier 2026

ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_proof VARCHAR(500);

-- Comment: This column stores the URL/path to the payment proof image
-- Used for payment methods: mtn, orange
