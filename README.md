# Real-time Chat App

A production-ready real-time messaging web application built with React, Vite, Tailwind CSS, and Supabase.

## Features

- 🔐 Authentication (Email/Password + Google OAuth)
- 💬 One-to-one real-time messaging
- 👤 User profiles with optional usernames
- 📱 Responsive design (mobile + desktop)
- ⚡ Real-time updates using Supabase Realtime
- 🎨 WhatsApp/Telegram-style UI

## Tech Stack

- **Frontend**: React + Vite
- **Styling**: Tailwind CSS
- **Backend**: Supabase (Auth, PostgreSQL, Realtime)
- **Routing**: React Router

## Prerequisites

- Node.js 18+ and npm
- A Supabase account and project

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor in your Supabase dashboard
3. Run the SQL migration file: `supabase/migrations/001_initial_schema.sql`
   - This creates the `profiles` and `messages` tables
   - Sets up RLS policies
   - Creates the profile auto-creation trigger
   - Enables Realtime on the messages table

### 3. Configure Google OAuth (Optional)

1. In Supabase Dashboard, go to Authentication > Providers
2. Enable Google provider
3. Add your Google OAuth credentials (Client ID and Client Secret)
4. Add your redirect URL: `https://<your-project-ref>.supabase.co/auth/v1/callback`

### 4. Configure Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Fill in your Supabase credentials:
   - Go to Supabase Dashboard > Settings > API
   - Copy your Project URL to `VITE_SUPABASE_URL`
   - Copy your `anon` public key to `VITE_SUPABASE_ANON_KEY`

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Run the Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
src/
  components/        # Reusable UI components
    ChatSidebar.jsx
    ChatWindow.jsx
    MessageBubble.jsx
    Navbar.jsx
    PrivateRoute.jsx
  hooks/             # Custom React hooks
    useAuth.js
    useConversations.js
    useMessages.js
    useProfile.js
  lib/               # Utility functions and API clients
    messages.js
    profiles.js
    supabase.js
    utils.js
  pages/             # Page components
    Chat.jsx
    Login.jsx
    Profile.jsx
  App.jsx            # Main app component with routing
  main.jsx           # React entry point
  index.css          # Global styles
```

## Usage

1. **Sign Up/Login**: Create an account or sign in with email/password or Google
2. **Profile**: Set an optional username in the Profile page
3. **Chat**: Start messaging with users you've had conversations with
   - Conversations appear in the sidebar once messages are exchanged
   - Messages update in real-time
   - Sent messages appear on the right (green), received on the left (gray)

## Database Schema

### Profiles Table
- `id` (UUID, primary key, references auth.users)
- `display_name` (TEXT, required)
- `username` (TEXT, unique, nullable)
- `avatar_url` (TEXT, nullable)
- `created_at` (TIMESTAMPTZ)

### Messages Table
- `id` (UUID, primary key)
- `sender_id` (UUID, references auth.users)
- `receiver_id` (UUID, references auth.users)
- `content` (TEXT, required)
- `created_at` (TIMESTAMPTZ)
- `is_read` (BOOLEAN, default false)

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import your repository in Vercel
3. Add environment variables in Vercel dashboard:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Deploy

The app will build and deploy automatically.

## Notes

- Profiles are automatically created when a user signs up (via database trigger)
- Username is optional - the app works fully without it
- Real-time updates use Supabase Realtime (PostgreSQL changes)
- Row Level Security (RLS) is enabled for data protection

## License

MIT

