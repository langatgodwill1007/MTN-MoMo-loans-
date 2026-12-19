# MTN MoMo Zambia – Independent Loan Application Portal

> **IMPORTANT DISCLAIMER:** This is an **independent** loan application
> facilitation service. It is **not** an official MTN Zambia product, is **not**
> endorsed by, affiliated with, or operated by MTN Group or MTN Zambia Limited.
> MTN MoMo is a trademark of MTN Group. All loan products are provided by
> licensed third-party lenders. We do **not** request mobile money PINs, OTPs,
> passwords, or bank login credentials.

## Features

- Welcome page with Apply Now CTA
- Applicant information form (name, NRC, phone +260, purpose)
- Loan amount selection with presets and custom input
- Application review and consent
- Submission confirmation
- Responsive design (Android, tablet, desktop)
- Client-side + server-side validation
- Secure backend submission via Vercel Serverless Function → Telegram

## Tech stack

- **Frontend:** React 18 + Vite
- **Backend:** Vercel Serverless Function (`api/apply.js`)
- **Hosting:** Vercel (single project)

## Environment variables (set in Vercel dashboard)

| Variable | Description |
|---|---|
| `TELEGRAM_BOT_TOKEN` | Token from @BotFather — **server-side only** |
| `TELEGRAM_CHAT_ID` | Chat ID where applications are sent |

These variables are **not** prefixed with `VITE_`, so they are **never** exposed to the browser bundle.

## Local development

### Prerequisites
- Node.js 18+
- Vercel CLI (recommended): `npm install -g vercel`

### Run locally with API support

```bash
npm install
vercel dev
