# Mini Inventory - Supabase + cPanel Deployment

## Setup Supabase Database

1. Buka dashboard Supabase project Anda
2. Buka SQL Editor
3. Jalankan isi file `supabase-schema.sql`
4. **Untuk anon key**: Nonaktifkan RLS di tabel:
   ```sql
   ALTER TABLE products DISABLE ROW LEVEL SECURITY;
   ALTER TABLE stock_adjustments DISABLE ROW LEVEL SECURITY;
   ```

## Environment Variables

Buat file `.env.local` dengan:
```env
NEXT_PUBLIC_SUPABASE_URL=https://ldvbsgyurpbufpplksaw.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Development

```bash
npm install
npm run dev
```

## Deploy ke cPanel (Static Hosting)

```bash
npm run build
```

Folder `out/` akan terbuat. Upload semua isi folder `out/` ke `public_html/` di cPanel.

## Catatan

- Project ini menggunakan Supabase anon key untuk client-side database access
- Untuk keamanan lebih baik di production, gunakan service_role key atau setup RLS policies yang ketat