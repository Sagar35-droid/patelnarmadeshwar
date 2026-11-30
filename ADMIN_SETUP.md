# Customer Reviews Backend Setup Guide (Cloudflare D1 + R2)

Your website deploys on **Cloudflare Workers Static Assets** (`wrangler.jsonc`) with a persistent backend in `worker/index.ts`.

## 1. Create Cloudflare D1 Database & R2 Media Bucket

Run these commands once from the project root after authenticating with Wrangler (`npx wrangler login`):

```bash
# 1. Create the persistent SQLite database (D1)
npx wrangler d1 create patelnarmadeshwar-reviews

# 2. Create the persistent media storage bucket (R2) for customer videos & photos
npx wrangler r2 bucket create patelnarmadeshwar-review-media
```

Copy the `database_id` printed by step 1 into `wrangler.jsonc` under `d1_databases[0].database_id`.

## 2. Apply Database Schema Migration

```bash
npx wrangler d1 execute patelnarmadeshwar-reviews --remote --file=./migrations/0001_customer_reviews.sql
```

## 3. Configure Admin Secrets on Cloudflare

Never place passwords or session secrets in GitHub or frontend files. Store them securely in Cloudflare Worker Secrets:

```bash
# Required: Admin dashboard login password
npx wrangler secret put ADMIN_PASSWORD

# Required: Long random secret string (32+ chars) for signing admin session tokens
npx wrangler secret put ADMIN_SESSION_SECRET
```

*(Note: If you deploy before setting `ADMIN_PASSWORD`, visiting `/admin` displays a one-time First-Run Admin Setup form that securely hashes your chosen password into D1.)*

## 4. Build & Deploy

```bash
npm run build
npx wrangler deploy
```

## URLs
- **Admin Reviews Dashboard**: `https://authenticnarmadeshwar.com/admin`
- **Public Customer Reviews Page**: `https://authenticnarmadeshwar.com/customer-reviews`
