-- Safe additive migration for ImageKit media storage and Associated Website attribution.
-- Preserves all existing customer_reviews and admin_auth rows and legacy columns.

ALTER TABLE customer_reviews ADD COLUMN video_url TEXT;
ALTER TABLE customer_reviews ADD COLUMN photo_url TEXT;
ALTER TABLE customer_reviews ADD COLUMN video_file_id TEXT;
ALTER TABLE customer_reviews ADD COLUMN photo_file_id TEXT;
ALTER TABLE customer_reviews ADD COLUMN purchase_website TEXT NOT NULL DEFAULT 'authentic_narmadeshwar';
ALTER TABLE customer_reviews ADD COLUMN website_verified INTEGER NOT NULL DEFAULT 0;
