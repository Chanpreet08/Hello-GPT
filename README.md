# Hello GPT

A ChatGPT-style web app built with Next.js. It supports authenticated chat sessions, streaming responses, web search tools, conversation branching, and multiple model providers.

## Features

- **Streaming chat** — AI SDK + UI message streaming for assistant replies
- **Auth** — Clerk sign-in / sign-up
- **Conversations** — create, pin, archive, and browse chats in a sidebar
- **Message branching** — fork a conversation from an earlier message
- **Tools** — Tavily web search and extract
- **Model providers** — Google Gemini (default) or OpenAI-compatible APIs (e.g. OpenRouter)
- **Persistence** — PostgreSQL via Prisma

## Stack

- [Next.js](https://nextjs.org) 16 (App Router)
- [React](https://react.dev) 19
- [Clerk](https://clerk.com) auth
- [Prisma](https://www.prisma.io) + PostgreSQL
- [Vercel AI SDK](https://sdk.vercel.ai)
- [Tavily](https://tavily.com) search tools
- [Tailwind CSS](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com)

## Prerequisites

- [Bun](https://bun.sh) (recommended; this repo includes `bun.lock`)
- PostgreSQL (local or hosted)
- Accounts / API keys for:
  - [Clerk](https://dashboard.clerk.com)
  - [Google AI](https://aistudio.google.com/apikey) (Gemini) and/or an OpenAI-compatible provider
  - [Tavily](https://tavily.com) (for web search tools)

## Installation

1. **Clone the repository**

```bash
git clone <your-repo-url>
cd chat-gpt-build
```

2. **Install dependencies**

```bash
bun install
```

3. **Configure environment variables**

Copy the sample env file and fill in your values:

```bash
cp .env.example .env
```

See [Environment variables](#environment-variables) below.

4. **Set up the database**

Ensure PostgreSQL is running and `DATABASE_URL` points at your database, then apply migrations:

```bash
bunx prisma migrate dev
```

Generate the Prisma client if needed:

```bash
bunx prisma generate
```

5. **Start the development server**

```bash
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment variables

Use `.env.example` as a template. Required variables:

| Variable | Description |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key |
| `CLERK_SECRET_KEY` | Clerk secret key |
| `NEXT_PUBLIC_CLERK_SIGN_IN_URL` | Sign-in path (default `/sign-in`) |
| `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` | Post sign-in redirect |
| `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` | Post sign-up redirect |
| `MODEL_PROVIDER` | `GOOGLE` or `OPENAI` |
| `DEFAULT_MODEL` | Default model id (e.g. `gemini-3.5-flash`) |
| `GEMINI_API_KEY` | Required when `MODEL_PROVIDER=GOOGLE` |
| `OPENAI_API_KEY` | Required when `MODEL_PROVIDER=OPENAI` |
| `OPENAI_BASE_URL` | Optional OpenAI-compatible base URL (e.g. OpenRouter) |
| `TAVILY_API_KEY` | Tavily API key for web search / extract tools |

Sample `.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/chatgpt"

NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
CLERK_SECRET_KEY=sk_test_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx

NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL=/
NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL=/

MODEL_PROVIDER=GOOGLE
DEFAULT_MODEL=gemini-3.5-flash

GEMINI_API_KEY=
OPENAI_API_KEY=
OPENAI_BASE_URL=https://openrouter.ai/api/v1

TAVILY_API_KEY=
```

## Scripts

| Command | Description |
| --- | --- |
| `bun run dev` | Start Next.js in development |
| `bun run build` | Production build |
| `bun run start` | Start the production server |
| `bun run lint` | Run ESLint |

## Project structure

```
app/                 # Next.js routes (auth, chat pages, API)
components/          # Shared UI and AI elements
features/            # Feature modules (ai, auth, conversation, messages, home)
lib/                 # DB client and shared utilities
prisma/              # Schema and migrations
```

## License

Private project — all rights reserved.
