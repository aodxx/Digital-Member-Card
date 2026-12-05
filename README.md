ทางเข้า # https://digital-member-card.vercel.app/

# Digital Member Card

A digital membership card application built with Next.js, LINE LIFF, and Supabase.

## Quick start

1. Create the Supabase schema by running [`supabase/schema.sql`](supabase/schema.sql) in the Supabase SQL Editor.
2. Copy `.env.example` to `.env.local` and replace every placeholder with your own values. Never commit `.env.local` or publish service-role keys.
3. Install dependencies with `npm install`, then run `npm run dev`.

See the complete Thai setup guide at [`docs/SETUP_TH.md`](docs/SETUP_TH.md) for Supabase, LINE LIFF, environment variables, deployment, and security notes.

## Environment variables

See `.env.example` for the required variables. `SUPABASE_SERVICE_ROLE_KEY` must remain server-side and must never be exposed to the browser or committed to GitHub.

## Attribution

This project is based on code from [notcis/DigitalMember](https://github.com/notcis/DigitalMember). The original repository owner granted permission to use, publish, and present the project as my own, as confirmed by the owner in a direct message on December 5, 2026.
