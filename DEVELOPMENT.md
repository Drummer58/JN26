# Journal App — Development Guide

## What Has Been Built

This is an AI-powered personal journal application. You write (or speak) a journal entry and the app automatically:

1. **Identifies people** mentioned → checks Contacts list → adds a comment to their record, or creates a temporary contact with a review Task
2. **Identifies dates/events** → checks Calendar → links to existing events, or creates a temporary calendar entry with a review Task
3. **Generates Fleeting Notes** → distils remaining insights into atomic Zettelkasten-style notes

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, TypeScript) |
| Styling | Tailwind CSS |
| Database | SQLite via Prisma 7 (local, no cloud) |
| AI | Claude API — `claude-opus-4-6` with adaptive thinking |
| Voice Input | Web Speech API (browser-native, free) |

---

## Project Structure

```
D:\JN26\
├── prisma/
│   ├── schema.prisma          # All database models
│   └── migrations/            # SQLite migration history
├── src/
│   ├── app/
│   │   ├── layout.tsx         # Root layout with sidebar + mobile nav
│   │   ├── page.tsx           # Redirects → /journal
│   │   ├── journal/           # Journal entry list, new entry, detail view
│   │   ├── contacts/          # Contact list and detail pages
│   │   ├── calendar/          # Calendar event list and detail pages
│   │   ├── fleeting-notes/    # Zettelkasten Fleeting Notes list + detail
│   │   ├── tasks/             # Pending temp-record review queue
│   │   └── api/               # REST API routes (journal, contacts, calendar, notes, tasks)
│   ├── components/
│   │   ├── layout/            # AppShell, Sidebar (desktop), MobileNav (mobile)
│   │   ├── journal/           # JournalEntryForm (text + voice input)
│   │   ├── tasks/             # TaskCard (Save / Delete temp records)
│   │   └── ui/                # Badge (reusable status badges)
│   ├── lib/
│   │   ├── prisma.ts          # Prisma client singleton (better-sqlite3 adapter)
│   │   ├── anthropic.ts       # Anthropic client singleton
│   │   ├── ai/
│   │   │   ├── types.ts       # AI response TypeScript types
│   │   │   ├── prompts.ts     # System + user prompt builders
│   │   │   └── processEntry.ts # Core AI orchestration (Claude call + all DB writes)
│   │   └── utils/
│   │       └── jsonFields.ts  # JSON string ↔ array helpers for SQLite
│   └── types/
│       └── index.ts           # Shared domain types
├── .env.local                 # 🔑 Your API key + DB path (not committed)
├── .env.example               # Template for .env.local
├── jn.bat                     # One-click launcher (start server + open browser)
└── DEVELOPMENT.md             # This file
```

---

## Getting Started

### 1. Set your Anthropic API key

Edit `.env.local` and replace the placeholder:

```
ANTHROPIC_API_KEY=sk-ant-your-real-key-here
```

Get a key from: https://console.anthropic.com

### 2. Start the development server

**Option A — Double-click `jn.bat`** (Windows launcher — starts server and opens browser automatically)

**Option B — Command line:**
```bash
cd D:\JN26
npm run dev
```
Then open http://localhost:3000

### 3. Use the app

1. Go to **Journal** → click **New Entry**
2. Type or use 🎤 voice input to write an entry mentioning people and dates
3. Click **Analyse Entry** — the AI processes in the background
4. Go to **Tasks** to review any new temporary contacts or calendar entries
5. Check **Fleeting Notes** for AI-extracted key insights

---

## Database Models

```
JournalEntry ──→ ContactMention ──→ Contact (isTemp?)
             ──→ EventMention   ──→ CalendarEvent (isTemp?)
             ──→ FleetingNote

Contact (isTemp=true)      ──→ Task (resolve_contact)
CalendarEvent (isTemp=true) ──→ Task (resolve_event)
```

**The Temp Record + Task Pattern:**
When Claude identifies an unknown person or new event, it creates the record with `isTemp: true` and a linked `Task`. The Tasks page shows these for review with **Save** or **Discard** actions. Saving sets `isTemp: false` and promotes the record permanently.

---

## AI Processing Pipeline

Each journal entry is processed by a single Claude API call (`claude-opus-4-6`, adaptive thinking, streaming):

1. Loads the entry + existing contacts + recent calendar events
2. Sends a structured JSON prompt asking Claude to return `{ people, events, fleetingNotes, summary }`
3. Parses the response
4. Writes all results atomically via a Prisma `$transaction`

The entry is saved instantly (status: `pending`), and processing fires asynchronously so the UI stays responsive. The entry detail page polls until `processingStatus === 'done'`.

---

## Planned Features (Next Phases)

### Phase 4 — Contacts Enhancement
- [ ] Contact merge UI (link a temp contact to an existing one)
- [ ] Aliases management (nicknames, alternate spellings)
- [ ] Contact search

### Phase 5 — Calendar Enhancement
- [ ] Month/week grid calendar view
- [ ] Date range filtering
- [ ] iCal export

### Phase 6 — Fleeting Notes Evolution (Zettelkasten)
- [ ] Tag taxonomy and tag cloud
- [ ] Note-to-note linking (permanent note connections)
- [ ] Export to markdown files
- [ ] Full-text search

### Phase 7 — Voice Improvements
- [ ] OpenAI Whisper integration for higher accuracy
- [ ] Automatic language detection
- [ ] Audio recording fallback for unsupported browsers

### Phase 8 — Polish
- [ ] Toast notifications on task resolution
- [ ] Entry edit/delete
- [ ] Dark mode
- [ ] PWA manifest for "Add to Home Screen" on mobile
- [ ] Entry search

### Phase 9 — Advanced AI
- [ ] Weekly/monthly summary generation
- [ ] Mood tracking from entries
- [ ] Pattern detection (recurring themes, frequent contacts)

### Phase 10 — Integrations (Optional)
- [ ] Google Contacts sync
- [ ] Google Calendar sync
- [ ] Markdown export for Obsidian compatibility

---

## Development Commands

```bash
# Start dev server
npm run dev

# Type-check (no emit)
npx tsc --noEmit

# Database: create new migration after schema change
npx prisma migrate dev --name <description>

# Database: view data in browser UI
npx prisma studio

# Generate Prisma client after schema changes
npx prisma generate

# Build for production
npm run build
```

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ Yes | Your Anthropic API key |
| `DATABASE_URL` | ✅ Yes | SQLite file path (default: `file:./dev.db`) |

---

## Notes for Future Development

- **Adding a new AI extraction category**: Update the Claude prompt in `src/lib/ai/prompts.ts`, add the new type to `src/lib/ai/types.ts`, and handle the new data in `processEntry.ts`
- **Switching to PostgreSQL**: Update `prisma/schema.prisma` datasource provider, update `prisma.config.ts` with the new URL, replace the `better-sqlite3` adapter with `@prisma/adapter-pg`, run `prisma migrate dev`
- **Adding user accounts**: Add a `userId` FK to `JournalEntry`, `Contact`, `CalendarEvent`, and `FleetingNote` models, add authentication middleware
