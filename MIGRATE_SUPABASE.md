# Move Project To A New Supabase

## 1) Create your new project in Supabase
- Go to https://supabase.com/dashboard and create a new project.
- Copy these values from Project Settings -> API:
  - Project URL
  - `anon` public key
- Copy project reference (project id), e.g. `abcdxyz...`.

## 2) Update frontend env values
Set these in `.env`:
- `VITE_SUPABASE_PROJECT_ID`
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

## 3) Link Supabase CLI to your new project
Install CLI (if needed):
```bash
npm i -g supabase
```

Login and link:
```bash
supabase login
supabase link --project-ref ttzrktlrljgrbgxhbpop
```

## 4) Push database schema from this repo
```bash
supabase db push
```

This runs SQL files in `supabase/migrations/` on your new database.

## 5) Deploy edge functions
```bash
supabase functions deploy travel-planner
```

If your function needs secrets, set them in Supabase:
```bash
supabase secrets set OPENAI_API_KEY=YOUR_KEY
```

## 6) Run app locally
```bash
npm install
npm run dev
```

## Notes
- Generated build files under `dist/` or `android/app/src/main/assets/public/` may still contain old values until you rebuild.
- To refresh generated assets:
```bash
npm run build
npx cap sync
```
