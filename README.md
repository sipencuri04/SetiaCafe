
# SetiaCafe

A mobile-first café menu and admin dashboard built with Next.js, Tailwind CSS, and Supabase.

## Features
- **Customer View**: Browse menu categories, view products, best sellers. No login required.
- **Admin Dashboard**: Secure login, manage categories and products (CRUD).
- **Mobile First**: Optimized for mobile devices.

## Tech Stack
- Framework: Next.js 15 (App Router)
- Styling: Tailwind CSS v4
- Backend: Supabase (PostgreSQL + Auth)
- Icons: Lucide React

## Setup Instructions

### 1. Supabase Setup
1. Create a new project at [Supabase](https://supabase.com).
2. Go to **SQL Editor** and run the contents of `migrations/schema.sql`.
   - This creates `categories` and `products` tables and sets up security policies.
3. (Optional) Create a storage bucket named `products` for image uploads.
   - Go to **Storage**, create a new bucket `products`.
   - Set it to **Public**.
   - Add a policy to allow authenticated uploads (bucket policy).

### 2. Environment Variables
1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Fill in your Supabase details from Project Settings -> API:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### 3. Run Locally
```bash
npm install
npm run dev
```
Visit `http://localhost:3000`.

### 4. Admin Access
1. Go to `http://localhost:3000/admin/login`.
2. Sign up a user in Supabase Authentication tab or use the SQL editor to create one if you want to restrict registration.
   - *Note:* The current middleware protects `/admin` routes but allows any authenticated user. You can restrict this further in `middleware.ts` if needed.

## Deployment on Vercel
1. Push this code to GitHub/GitLab.
2. Import the project in Vercel.
3. Add the Environment Variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in Vercel Project Settings.
4. Deploy!

## Folder Structure
- `app/`: Next.js App Router pages.
- `components/`: UI components.
- `utils/supabase/`: Supabase client configuration.
- `types/`: TypeScript interfaces.
- `migrations/`: SQL scripts for database setup.
