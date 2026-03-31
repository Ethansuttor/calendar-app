# Assignment Tracker

A mobile-friendly web app for managing assignments. Upload assignment PDFs or paste text to get AI-generated summaries, time estimates, suggested start dates, and subtasks. Includes email reminders and a dashboard.

## Features

- **AI-Powered Analysis**: Uploads PDFs or paste text, get instant summaries, time estimates, and subtasks powered by Gemini
- **Smart Scheduling**: Automatically suggests start dates based on due dates and time estimates
- **Assignment Dashboard**: View all assignments sorted by due date with workload overview
- **Email Reminders**: Get notified when to start and before deadlines (coming soon)
- **Mobile Friendly**: Responsive design works great on mobile and desktop

## Tech Stack

- **Frontend**: Next.js 15 with TypeScript & Tailwind CSS
- **Backend**: Next.js API routes
- **Database**: Supabase (PostgreSQL)
- **AI**: Google Gemini API
- **Email**: Resend (coming soon)
- **Hosting**: Vercel

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a free account at [supabase.com](https://supabase.com)
2. Create a new project
3. Copy your project URL and anon key
4. Go to the SQL Editor and run the migration in `supabase/migrations/001_init.sql`

### 3. Get Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Create a new API key

### 4. Configure Environment Variables

Copy `.env.local.example` to `.env.local` and fill in your keys:

```bash
cp .env.local.example .env.local
```

Edit `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
```

### 5. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the app.

## Project Structure

```
app/
  ├── layout.tsx          # Root layout with navigation
  ├── page.tsx            # Dashboard view
  ├── add/
  │   └── page.tsx        # Add assignment page
  └── globals.css         # Global styles

lib/
  ├── supabase.ts         # Supabase client
  └── gemini.ts           # Gemini API utilities

types/
  └── index.ts            # TypeScript types

supabase/
  └── migrations/
      └── 001_init.sql    # Database schema
```

## Development Roadmap

- **Phase 1**: Core app (PDF/text upload, Gemini analysis, dashboard) ✅
- **Phase 2**: Due dates, suggested start dates, status tracking (in progress)
- **Phase 3**: Email reminders with Resend
- **Phase 4**: Blackboard scraper integration

## Contributing

Feel free to submit issues and enhancement requests.

## License

MIT