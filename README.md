# KCA University GPA Calculator

A mobile-first React app with Supabase backend for tracking cumulative GPA across all 8 semesters (1.1 → 4.2).

## Tech stack

- **React 18** + **Vite** — fast dev server and build
- **Tailwind CSS** — utility-first styling
- **Supabase** — auth (email/password) + PostgreSQL database with Row Level Security

---

## Setup (5 steps)

### 1. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) → New project
2. Note your **Project URL** and **anon public key** from Project Settings → API

### 2. Run the database schema

1. In your Supabase dashboard → **SQL Editor**
2. Paste the entire contents of `supabase/schema.sql`
3. Click **Run** — this creates tables, RLS policies, and triggers

### 3. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:
```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

### 4. Install and run

```bash
npm install
npm run dev
```

App runs at `http://localhost:5173`

### 5. Build for production

```bash
npm run build
# Output is in /dist — deploy to Vercel, Netlify, or any static host
```

---

## How it works

### GPA entry modes (per semester)

| Mode | When to use |
|------|-------------|
| **LMS GPA** | Paste the semester GPA directly from your KCA LMS portal |
| **Unit marks** | Enter individual unit marks (0–100) + credit hours; app computes weighted GPA |

Switching modes clears the other — one source of truth per semester.

### Grading scale (KCA Official, Sep 2021)

| Mark | Grade | GPA Points |
|------|-------|-----------|
| ≥ 73 | A     | 4.0 |
| 70–72 | A-   | 3.7 |
| 67–69 | B+   | 3.3 |
| 64–66 | B    | 3.0 |
| 60–63 | B-   | 2.7 |
| 57–59 | C+   | 2.3 |
| 54–56 | C    | 2.0 |
| 50–53 | C-   | 1.7 |
| 47–49 | D+   | 1.3 |
| 44–46 | D    | 1.0 |
| 40–43 | D-   | 0.7 |
| < 40  | F    | 0.0 |

### Degree classifications

| Cumulative GPA | Classification |
|---------------|---------------|
| ≥ 3.7 | First Class |
| ≥ 2.7 | Second Class Upper |
| ≥ 1.7 | Second Class Lower |
| ≥ 0.7 | Pass |
| < 0.7 | Fail |

---

## Database schema

```
profiles        — user profile (name, student ID, programme)
semester_gpas   — direct LMS GPA per semester per user
unit_marks      — individual unit marks per semester per user
```

All tables have Row Level Security — users can only read/write their own data.

---

## Deployment

**Vercel (recommended):**
```bash
npm i -g vercel
vercel
# Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY as environment variables
```

**Netlify:**
```bash
npm run build
# Deploy /dist folder, set env vars in Netlify dashboard
```
