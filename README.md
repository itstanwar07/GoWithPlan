# GoWithPlan

GoWithPlan is a private daily planner for tasks, study sessions, attendance, habits, notes, and routines. Plan today. Go further tomorrow. It is built with React, TypeScript, Vite, Zustand, and Supabase Auth.

## Run locally

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env` and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from your Supabase project.
3. Run `npm run dev`.

Never put a Supabase service-role key in the frontend.

## Supabase setup

Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor to create the user-scoped planner tables and row-level security policies. Email confirmation may be required based on the project's Auth settings; confirm the address before signing in.

## First use

After the first successful sign-in, GoWithPlan asks for a required display name and offers optional profile details and browser notification setup. Daily attendance is derived automatically from task completion: completing a task marks that day present, while a past day with planned but incomplete tasks is marked missed. Notification permission is only requested when the user chooses to enable it. The interface uses a warm chocolate, caramel, and cream color palette.

## Commands

- `npm run dev` — start the development server.
- `npm run build` — type-check and create a production build.
- `npm run lint` — run Oxlint.
