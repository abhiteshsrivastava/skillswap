# SkillSwap — Peer Skill Exchange & Time-Credit Platform

A zero-build, responsive web application built with modular ES6 JavaScript, HTML5, CSS3, and `localStorage` persistence.

## Implemented Features
- **Landing & Member Switcher**: Displays student roll number on the landing banner/header/footer, live local time, dark mode toggle, Reset Demo Data button, and instant demo member switching (`m1`–`m6`).
- **Skill Marketplace**: 14 skill offers across 6 categories and 3 levels, live search (by title or mentor), category + level filters, sorting (credit cost ascending/descending, rating, open slots), `Fully Booked` handling, self-booking prevention, and category-based **Recommended for You** suggestions.
- **Credit Wallet**: 10 starting credits per member, live balance KPI cards, full transaction ledger (`booking`, `refund`, `earning`) with running balance and live reconciliation check (`balance === 10 + sum(ledger)`), plus CSV ledger export.
- **Session Booking**: Slot viewer over the next 7 days, immediate credit deduction on booking, unique booking IDs (`BK-1007`, etc.), and strict enforcement of all 5 booking blocks (insufficient credits, taken/past slot, 3 active booking cap, overlapping session time, self-booking).
- **My Sessions**: Learner session list and 7-day calendar view, cancellation enforcing the 2-hour refund rule (100% >= 2 hours, 50% rounded down < 2 hours) with slot reopening and ledger refund, and one-time 1–5 star rating for completed sessions.
- **Mentor Desk**: Offer creation form with strict validation (title, category, level, duration 30/60m, cost 1–5, >= 1 future non-overlapping slot), incoming bookings sorted by start time, `Mark Completed` gated strictly after start time (crediting the mentor on completion, blocking cancelled sessions), and Top Mentors Leaderboard.

## Setting Your Roll Number
Edit `rollNumber` in `src/config.js` before deploying (or click the **Roll No** badge on the landing page to set it in `localStorage` for local testing).

## Running Locally & Testing
- Run unit/scenario tests:
  ```sh
  /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc -m tests/engine.test.js
  ```
- Serve locally:
  ```sh
  python3 -m http.server 8000
  ```
  Then open `http://localhost:8000`.
