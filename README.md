# Head & Heart App (HeadApp)

A mobile app for tracking headaches and blood pressure, and sharing the trends with a doctor.

- **Platforms:** iOS and Android, one codebase (React Native + Expo, TypeScript)
- **Data:** stored only on the device (SQLite). No account in the MVP; sign-in and cloud sync are planned for v2.
- **Design:** [Figma](https://www.figma.com/design/fqN9xa9LRYJor8QnSGQlpY/HeadApp)

## MVP scope

| Area | Status |
| --- | --- |
| Onboarding with active consent (16+, Terms & Privacy, not-a-medical-device) | Done |
| Headache log: start, ongoing/over, intensity 0–10, location, pain type, symptoms, triggers, medication + "did it help", note | Done |
| Blood pressure log: systolic/diastolic, pulse, arm, position, note, category (ESC 2024, plus a "very high" safety prompt) | Done |
| Home dashboard: headache days this month, average intensity, latest BP | Done |
| Records list (long-press to delete) | Done |
| Calendar colored by daily headache intensity, BP dot | Done |
| Profile: delete all data, Privacy Policy & Terms | Done |
| Edit records, medication check-in after 2 h | To do |
| Reports and charts (trends, top triggers, medication days) | To do |
| PDF report for the doctor | To do |
| Reminders (local notifications) | To do |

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
    (tabs)/            Home, Records, "+", Calendar, Profile
    log/               "New record" sheet, headache form, blood pressure form
  components/ui.tsx    Shared UI: text, buttons, chips, checkbox, cards
  constants/theme.ts   Design tokens from Figma (colors, Lexend font, spacing)
  db/                  SQLite schema/migrations and data access
  lib/                 Options lists, date helpers, BP categories, consent, hooks
```

## Conventions

- All code, comments, docs and records are written in English.
- Health data never leaves the device unless the user exports it.
- Schema changes go in a new entry in `MIGRATIONS` (`src/db/schema.ts`); never edit an applied migration.
