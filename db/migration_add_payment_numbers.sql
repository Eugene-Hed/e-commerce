-- Migration: Add MTN and Orange Money payment numbers to site_config
-- Added: 15 janvier 2026

ALTER TABLE site_config ADD COLUMN IF NOT EXISTS mtn_number VARCHAR(20);
ALTER TABLE site_config ADD COLUMN IF NOT EXISTS orange_number VARCHAR(20);
