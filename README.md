# FormCraft - No-Code Form Builder SaaS

## Overview
FormCraft is a Typeform/Google Forms alternative where users visually build forms with drag-and-drop, share them via public links, and get analytics on responses.

## Tech Stack
- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL + Prisma ORM
- **Auth**: JWT (httpOnly cookies)
- **UI**: Custom components with Tailwind, Lucide icons
- **DnD**: @dnd-kit for drag-and-drop form builder
- **Charts**: Recharts for response analytics
- **Validation**: Zod for API validation

## Project Structure
```
src/
├── app/
│   ├── (auth)/           # Login & register pages
│   │   ├── login/
│   │   └── register/
│   ├── (dashboard)/      # Authenticated pages
│   │   ├── dashboard/    # Form list & management
│   │   └── forms/[id]/
│   │       ├── edit/     # Drag-drop form builder
│   │       └── responses/# Response table & analytics
│   ├── f/[slug]/         # Public form page
│   │   └── thank-you/    # Post-submission page
│   └── api/
│       ├── auth/         # Register, login, me
│       ├── forms/        # CRUD forms, fields, responses, duplicate
│       └── public/       # Public form fetch & submit
├── lib/
│   ├── prisma.ts         # Prisma client singleton
│   ├── auth.ts           # JWT helpers
│   ├── utils.ts          # Utility functions
│   └── field-types.ts    # Field type definitions
prisma/
└── schema.prisma         # Database schema
```

## Database Models
- **User**: Auth credentials + owns forms
- **Form**: Title, slug, settings, theme, status
- **FormField**: Type, label, position, config (JSONB)
- **FormResponse**: Submission with timestamp, IP, duration
- **ResponseValue**: Per-field value for each response

## Key Features
- 16 field types (text, email, rating, scale, choices, date, etc.)
- Drag-and-drop field reordering
- Per-field settings (required, placeholder, validation, conditional logic)
- Public form sharing via unique slug URL
- One-at-a-time or all-at-once display modes
- Response analytics with bar charts, pie charts, stats
- CSV export
- Form duplication, status toggling (active/paused)

## Running
- `npm run dev` starts on port 5000
- Database schema managed via `npx prisma db push`
