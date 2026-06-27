# Mini Inventory - Supabase + cPanel Deployment

## Setup Supabase Database

1. Masuk ke dashboard Supabase project Anda
2. Buka SQL Editor
3. Copy dan jalankan isi file `supabase-schema.sql`
4. Dapatkan connection string di Settings > Database:
   - Connection string format: `postgresql://postgres:[password]@[host]:5432/postgres`

## Environment Variables

Buat file `.env` di root project dengan isi:

```env
SUPABASE_DATABASE_URL=postgresql://postgres:[password]@db.ldvbsgyurpbufpplksaw.supabase.co:5432/postgres
SUPABASE_URL=https://ldvbsgyurpbufpplksaw.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Development

```bash
npm install
npm run dev
```

## Deploy ke cPanel

### Opsi 1: Node.js App (jika hosting mendukung Node.js)

1. Build project:
   ```bash
   npm run build
   ```

2. Upload semua file ke cPanel melalui File Manager atau FTP
3. Extract jika diupload dalam bentuk zip
4. Di cPanel > Node.js, buat aplikasi dengan:
   - Startup File: `server.js`
   - Environment variables: isi dari `.env`

### Opsi 2: Static Export + PHP API Proxy

Untuk hosting shared biasa, gunakan static export:

1. Build dan export:
   ```bash
   npm run build:cpanel
   ```

2. Upload folder `out/*` ke public_html
3. Buat PHP proxy untuk API calls ke Supabase REST API atau gunakan Supabase client JS

## Database Migration (jika ingin dev lokal)

```bash
# Generate migration
npm run db:generate

# Push ke database
npm run db:push

# atau migrate
npm run db:migrate
```