# Head & Heart App (HeadApp)

A mobile app for tracking headaches and blood pressure, and sharing the trends with a doctor.

- **Platforms:** iOS and Android, one codebase (React Native + Expo, TypeScript)
- **Data:** stored only on the device (SQLite). No account in the MVP; sign-in and cloud sync are planned for v2.
- **Design:** [Figma](https://www.figma.com/design/fqN9xa9LRYJor8QnSGQlpY/HeadApp)

## MVP scope

Navigation (agreed 3–4 Dec 2026): **Home · History · Report · Profile**, no "+" button.

| Area | Status |
| --- | --- |
| Onboarding with active consent (16+, Terms & Privacy, not-a-medical-device) | Done |
| Home: last 7 days strip, Headache (plum) and Blood pressure (green) buttons, Notes, latest BP | Done |
| Headache log: intensity 0–10, location, pain type, symptoms, triggers, medication, note | Done |
| Blood pressure log: SYS/DIA, pulse, arm, position, note, ESC 2024 category | Done |
| Quick notes (free text) | Done |
| History: List (grouped by day, filter All / Headache / BP / Notes) and Calendar (intensity colours, BP dot) | Done |
| History: day details with "Add for this day" (date filled in) | Done |
| Report: last 30 days / 3 months, include toggles, PDF for the doctor via the share sheet | Done |
| Profile: delete all data, Privacy Policy & Terms | Done |
| Record details and editing, My medications, headache type (migraine / aura), report date picker | To do |
| Reminders (local notifications), export / backup | To do |

## Getting started

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** on your phone (iOS or Android) to open the app.

Checks before opening a pull request:

```bash
npx tsc --noEmit
npm test
npx expo lint
```

## Project structure

```
src/
  app/                 Screens (Expo Router: every file is a route)
    _layout.tsx        Fonts, SQLite provider, consent gate, root stack
    onboarding.tsx     Consent screen (shown until accepted)
    legal.tsx          Privacy Policy & Terms of Use
    (tabs)/            Home, History, Report, Profile
    log/               Headache, blood pressure and note forms (accept ?date=YYYY-MM-DD)
  components/          Shared UI (ui.tsx), log buttons, record row
  constants/theme.ts   Design tokens from Figma (colors, Lexend font, spacing)
  db/                  SQLite schema/migrations and data access
  lib/                 BP categories, report builder, timeline, dates, consent, hooks (+ *.test.ts)
```

## Conventions

- All code, comments, docs and records are written in English.
- Health data never leaves the device unless the user exports it.
- Schema changes go in a new entry in `MIGRATIONS` (`src/db/schema.ts`); never edit an applied migration.
