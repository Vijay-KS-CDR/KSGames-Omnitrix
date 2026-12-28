# KSGames — Multi-Deck Tactical Card Battle Arena

A real-time multiplayer card battle web app (**KSCards**) featuring **Ben 10**, **Pokémon**, and **Marvel** decks, built with **React + TypeScript + Vite + Tailwind CSS + Framer Motion** on the frontend and a server-authoritative **Node.js + Express + Socket.IO** backend.

---

## Features

### Arcade Portal & Game Selection
- **Player Portal ([`AuthView.tsx`](src/components/AuthView.tsx)):** Login, Sign Up, or **Continue as Guest** with local session persistence (`localStorage`).
- **Game Hub ([`GameSelectView.tsx`](src/components/GameSelectView.tsx)):** Launch **KSCards** and view live active room counts.
- **Profile ([`ProfileView.tsx`](src/components/ProfileView.tsx)):** Track **Trophies** (`+40` per win), **Wins**, **Matches Played**, win rate, edit display name, and update password.
- **Candy Crush-Style Trophy Road ([`RewardsView.tsx`](src/components/RewardsView.tsx)):** Winding S-curve progression map that unlocks custom black-background character avatars displayed in the navbar, game hub, profile, and live rooms:
  - `0` Trophies — **Grandpa Max** (Free Starter)
  - `120` Trophies — **Pikachu**
  - `280` Trophies — **Chromastone**
  - `500` Trophies — **Andrew Spider-Man**
  - `800` Trophies — **Ultron**

### 3 Complete Card Decks (184 Cards)
- **Ben 10 (`60` DNA Cards):** `power`, `speed`, `brain`, `transformTime`, `rank`
- **Pokémon (`60` Pokémon Cards):** `hp`, `attack`, `defense`, `spAttack`, `spDefense`, `speed`, `rank`
- **Marvel (`64` Hero Cards):** `power`, `strength`, `speed`, `durability`, `intelligence`, `combat`, `rank`
- **Card Dex ([`CardDexView.tsx`](src/components/CardDexView.tsx)):** Browse and search all 184 cards across all three decks.

### Server-Authoritative Multiplayer
- **Up to 5 Active Rooms** simultaneously, supporting **2–4 players** per room.
- **Room Codes & Optional Passwords:** 6-character Room IDs and optional `scrypt`-hashed room passwords.
- **Fair Play & Timers:**
  - Server-side Fisher-Yates shuffle and equal card distribution.
  - Pure stat-based rounds with tie-pot carryover.
  - `30s` turn timer, `15m` match timer, `5m` idle room auto-close, `30s` post-game lobby timer, manual **Start Battle** by host, and **Leave Room** support.
- **Rich Animations:** Shuffle & Deal sequence, Round Clash overlay, and Winner Celebration with `+40 Trophies` reward badge.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Lucide Icons, Socket.IO Client
- **Backend:** Node.js, Express 5, Socket.IO 4 (in-memory RAM game state)

---

## Local Development

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the Socket.IO game server (port `3000`):**
   ```bash
   npm run server
   ```

3. **Start the Vite frontend dev server (in a second terminal):**
   ```bash
   npm run dev
   ```

4. **Production build & lint:**
   ```bash
   npm run build
   npm run lint
   ```

---

## Deployment (Vercel + Render)

### Backend — Render Web Service
- **Root Directory:** `.`
- **Build Command:** `npm install`
- **Start Command:** `node server/index.js`
- **Health Check Path:** `/health`
- **Environment Variables:**
  - `CLIENT_URL` — Public Vercel URL (no trailing slash; comma-separated for multiple origins)
  - `PORT` — Automatically provided by Render (defaults to `3000` locally)

### Frontend — Vercel
- **Root Directory:** `.`
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variables:**
  - `VITE_SERVER_URL` — Public Render Web Service URL (no trailing slash)

See [`.env.example`](./.env.example) for a template.

---

## Credits

Developed by **[Xytrix](https://github.com/Vijay-KS-CDR)**
