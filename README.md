# JaydenPrivate

Premium private game hosting portal built on Next.js + Prisma + NextAuth with Discord guild gating, email verification, application review, and backend-only AMP orchestration.

## Setup

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env`
3. Run Prisma: `npx prisma migrate dev && npx prisma generate`
4. Start app: `npm run dev`

## Security model

- Discord guild membership is validated on every login.
- Email verification with hashed short-lived one-time codes.
- AMP credentials/API remain server-side only.
- Admin routes enforce server-side authorization.
- Email send endpoint has per-user rate limiting.
