# Project Architecture Rules

- Keep primary navigation aligned across desktop and mobile around Matchday, Intelligence, Nganya, and My Hub, because users should experience one coherent football journey.
- Keep AI inference and prompts inside server-side Supabase Edge Functions, because model credentials and inference controls must never reach browser code.
