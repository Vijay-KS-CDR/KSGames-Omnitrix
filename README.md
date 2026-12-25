# KSGames — Alien Card Battle

A mobile-friendly card battle web app for **4 or 5 adult players** in the style of a classic kids' alien card game, powered by **React + Tailwind CSS + Supabase** (Auth, PostgreSQL, Row-Level Security, Server RPCs, and Realtime).

## Features
- **40 Original Alien Cards:** Every card has **Power**, **Speed**, and **Brain** totalling **150 points**, with custom SVG alien art.
- **Private Game Rooms (4 or 5 Players):** Create a private room with a 6-character code and share it with friends.
- **Server-Enforced Gameplay & Privacy:**
  - Cards are shuffled and dealt equally on the server (`10` each for 4 players, `8` each for 5 players).
  - Row-Level Security (`player_hands`) ensures **each player can see only their own cards**.
  - Highest stat wins all played cards; ties stay in the middle pot for the next round's winner.
  - Round winner picks the next stat.
  - **15-minute match timer:** Highest card count when time expires wins.
  - **1 Power Card per player per game:** `Double` (2x stat), `Switch` (lowest stat wins), or `Shield` (protects your card if you lose).
- **Free Points & Weekly Leaderboard:**
  - Everyone starts with `1,000` free points; +100 for a win and +25 for participating.
  - Points are calculated strictly on the server and **cannot be bought, sold, lent, or exchanged for money or prizes**.
  - Weekly leaderboard awards the **Card Champion** title to the #1 player.

## Setup
1. **Create a Supabase project** at [supabase.com](https://supabase.com).
2. **Run the database schema:** Open your Supabase SQL Editor and execute [`supabase/schema.sql`](./supabase/schema.sql). This creates all tables, seeds the 40 alien cards, configures RLS, enables Realtime, and creates all server-side RPCs.
3. **Configure environment variables:**
   ```bash
   cp .env.example .env
   ```
   Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. **Install & run locally:**
   ```bash
   npm install
   npm run dev
   ```
