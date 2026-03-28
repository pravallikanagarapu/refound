# Refound — Lost & Found Platform

**Next.js 14 App Router · Supabase · OpenAI · Tailwind CSS · Vercel**

Deploy live in under 15 minutes. No separate backend. No localhost dependency.

---

## Folder Structure

```
refound/
├── app/
│   ├── layout.tsx          # Root layout, Navbar, Footer
│   ├── page.tsx            # Home / landing
│   ├── globals.css         # Tailwind + design system
│   ├── not-found.tsx
│   ├── auth/page.tsx       # Login + Signup
│   ├── browse/page.tsx     # Browse with filters
│   ├── report/page.tsx     # Report lost/found item
│   ├── items/[id]/page.tsx # Item detail + map
│   ├── ai/page.tsx         # AI search
│   ├── my-items/page.tsx   # User dashboard
│   └── api/ai/route.ts     # OpenAI API endpoint
├── components/
│   ├── Navbar.tsx
│   ├── ItemCard.tsx
│   └── Toast.tsx
├── lib/
│   └── supabase.ts         # Client, server client, types
├── .env.local.example
├── next.config.js
├── tailwind.config.js
└── package.json
```

---

## Step 1 — Supabase Setup (5 min)

### 1.1 Create a project
1. Go to **https://supabase.com** → Sign in → New project
2. Choose a name, region closest to your users, strong password
3. Wait ~60 seconds for it to initialize

### 1.2 Run the SQL schema
Go to your project → **SQL Editor** → New query → paste and run:

```sql
-- ── Items table ──────────────────────────────────────────
CREATE TABLE items (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  type          TEXT CHECK (type IN ('lost', 'found')) NOT NULL,
  title         TEXT NOT NULL,
  description   TEXT NOT NULL,
  category      TEXT NOT NULL,
  location      TEXT NOT NULL,
  date          DATE DEFAULT CURRENT_DATE,
  image_url     TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  status        TEXT DEFAULT 'active' CHECK (status IN ('active', 'resolved')),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ── Row Level Security ────────────────────────────────────
ALTER TABLE items ENABLE ROW LEVEL SECURITY;

-- Public: read active items
CREATE POLICY "public_read_active"
  ON items FOR SELECT
  USING (status = 'active');

-- Auth: read own items (including resolved)
CREATE POLICY "auth_read_own"
  ON items FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Auth: insert own items
CREATE POLICY "auth_insert_own"
  ON items FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Auth: update own items
CREATE POLICY "auth_update_own"
  ON items FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

-- Auth: delete own items
CREATE POLICY "auth_delete_own"
  ON items FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- AI route: read all active items (service role or anon with this policy)
CREATE POLICY "anon_read_active_for_ai"
  ON items FOR SELECT
  TO anon
  USING (status = 'active');
```

### 1.3 Create Storage bucket
1. In your Supabase project → **Storage** → **New bucket**
2. Name: **`item-photos`**
3. Toggle **Public bucket** ON
4. Click **Save**

Then run this SQL for storage policies:

```sql
-- Allow authenticated users to upload
INSERT INTO storage.buckets (id, name, public) VALUES ('item-photos', 'item-photos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

CREATE POLICY "auth_upload_photos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'item-photos');

CREATE POLICY "public_read_photos"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'item-photos');

CREATE POLICY "auth_delete_own_photos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'item-photos' AND auth.uid()::text = (storage.foldername(name))[1]);
```

### 1.4 Copy your API keys
Go to **Settings → API**:
- **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
- **anon / public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

---

## Step 2 — OpenAI Setup

1. Go to **https://platform.openai.com/api-keys**
2. Create a new secret key → copy it
3. This becomes `OPENAI_API_KEY`

> Uses `gpt-4o-mini` (fast & affordable). Change in `app/api/ai/route.ts` if desired.

---

## Step 3 — Environment Variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
OPENAI_API_KEY=sk-...your-openai-key-here
```

---

## Step 4 — Run Locally

```bash
npm install
npm run dev
# → http://localhost:3000
```

---

## Step 5 — Deploy to Vercel

### Option A — Vercel CLI (fastest, ~2 min)
```bash
npm install -g vercel
vercel

# When prompted, add environment variables:
# NEXT_PUBLIC_SUPABASE_URL
# NEXT_PUBLIC_SUPABASE_ANON_KEY
# OPENAI_API_KEY
```

### Option B — GitHub + Vercel Dashboard
1. Push code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "initial commit"
   git remote add origin https://github.com/your-username/refound.git
   git push -u origin main
   ```
2. Go to **https://vercel.com** → New Project → Import your repo
3. Add the 3 environment variables under **Environment Variables**
4. Click **Deploy**

Your app is live at `https://your-app.vercel.app` 🎉

---

## Step 6 — Supabase Auth URL Config (important for production)

In Supabase → **Authentication → URL Configuration**:
- **Site URL**: `https://your-app.vercel.app`
- **Redirect URLs**: add `https://your-app.vercel.app/**`

---

## Features

| Feature | Implementation |
|---------|---------------|
| Auth (signup/login) | Supabase Auth |
| Report lost/found item | Supabase DB insert |
| Photo upload | Supabase Storage |
| Browse + filter + search | Supabase queries + client filter |
| Item detail | Next.js server component |
| Embedded map | Google Maps iframe (no API key) |
| AI matching | OpenAI gpt-4o-mini via API route |
| Match notifications | Shown instantly after report submit |
| My reports dashboard | User-scoped Supabase queries |
| Mark resolved | Server action |
| Mobile responsive | Tailwind CSS mobile-first |
| Animations | Tailwind keyframes + CSS |

---

## Customization

- **Colors**: Edit `tailwind.config.js` → `colors` (moss = green accent, clay = red, amber = orange)
- **AI model**: Change `gpt-4o-mini` → `gpt-4o` in `app/api/ai/route.ts` for better accuracy
- **Categories**: Edit `CATEGORIES` array in `lib/supabase.ts`
- **Font**: Change `Playfair Display` / `Inter` imports in `app/globals.css`
