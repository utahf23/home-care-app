# Turning on the backend
1. Create a project at supabase.com.
2. SQL Editor: run `supabase/schema.sql`.
3. Paste the Project URL and anon key into `backend.js`.
4. Authentication > URL Configuration: set Site URL to your deployed address.

With the keys blank, the app behaves as before. Once set: email sign-up, sign-in, password reset, and bookings saved per user.

Not built yet: online payment, provider and admin dashboards, reviews, notifications, saved profiles/addresses in the database, support tickets, legal pages, PWA.
Limits: one booking per category per hour; provider weekdays are checked only in the browser; the catalogue shown is still the one in index.html.
