# VaultX 🔐

**A Secure Local Password Manager** — premium quality, fully offline, zero backend.

All data is AES-encrypted with a key derived from your master password (PBKDF2-SHA256) and stored only in your browser's IndexedDB. Nothing ever leaves your device.

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL. On first launch you create a master password; afterwards it unlocks your vault.

## Features

- **Master password** — create, unlock, lock, change, auto-lock after inactivity
- **Password manager** — add, edit, delete, duplicate, favorite, copy, reveal, search, sort, filter
- **Categories** — 8 defaults, custom colors and icons, full CRUD
- **Generator** — length, character sets, exclude similar/ambiguous, pronounceable mode, entropy and crack-time estimates
- **Strength checker** — length, diversity, dictionary words, repeats, sequential patterns, suggestions
- **Security Center** — weak / reused / old password detection, security score, Recharts visualizations
- **Import / Export** — encrypted JSON, plain JSON (with warning), CSV; validated imports
- **Settings** — dark/light theme, 6 accent colors, autosave drafts, auto-lock timer, backups, danger zone
- **Extras** — keyboard shortcuts, undo delete, toasts, confirmation dialogs, skeletons, empty states, activity feed, responsive sidebar

## Security model

- Key derivation: PBKDF2-SHA256, 10,000 iterations, random 128-bit salt
- Encryption: AES (CryptoJS) — every vault entry is encrypted as a whole record
- Unlock verification: decrypts a known sentinel; the master password is never stored
- The derived key lives only in memory and is wiped on lock
- **The master password cannot be recovered.** Losing it means losing the vault.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl/⌘ + K` | Focus search |
| `Alt + N` | New password entry |
| `Alt + G` | Open generator |
| `Alt + L` | Lock vault |

## Tech stack

React 19 · TypeScript · Vite · Tailwind CSS · React Router · Zustand · Framer Motion · IndexedDB · CryptoJS · React Hook Form · Zod · Recharts

## Project structure

```
src/
  components/   UI primitives, layout, entry form/card, backup controls
  pages/        8 lazy-loaded routes
  hooks/        theme, auto-lock, shortcuts, clipboard
  utils/        crypto, strength, generator, csv, import/export, security stats
  services/     IndexedDB wrapper + vault service
  store/        Zustand stores (vault, entries, categories, settings, toasts…)
  types/        shared TypeScript types
  styles/       Tailwind + design tokens
```
