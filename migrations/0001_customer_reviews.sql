-- Cloudflare D1 Schema for Authentic Narmadeshwar Customer Reviews Management System
-- Note: Deliberately omits customer phone numbers to protect customer privacy.

CREATE TABLE IF NOT EXISTS customer_reviews (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL,
  product_name TEXT NOT NULL,
  location TEXT NOT NULL DEFAULT '',
  review_text TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
  media_type TEXT NOT NULL CHECK (media_type IN ('video', 'photo', 'both', 'text')),
  video_key TEXT,
  photo_key TEXT,
  video_mime TEXT,
  photo_mime TEXT,
  video_size INTEGER,
  photo_size INTEGER,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  source TEXT NOT NULL DEFAULT 'admin' CHECK (source IN ('admin', 'customer')),
  is_published INTEGER NOT NULL DEFAULT 0 CHECK (is_published IN (0, 1)),
  permission_confirmed INTEGER NOT NULL DEFAULT 1 CHECK (permission_confirmed IN (0, 1)),
  display_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_customer_reviews_published_order
  ON customer_reviews (is_published, status, display_order, created_at DESC);

CREATE TABLE IF NOT EXISTS admin_auth (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  password_hash TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
