# Frag

Game top-up storefront. Next.js App Router + Supabase (auth & DB) + Volsever
(game ID validation) + Telegram support bot.

## What's real vs. not yet wired

| Piece | Status |
|---|---|
| Google sign-in | Real — Supabase Auth OAuth |
| Game ID validation (Mobile Legends) | Real — calls Volsever's live API server-side |
| Telegram support bot | Real — webhook + menu, logs free-text to `support_messages` |
| Order history / lookup | Real — reads `orders` table via Supabase, RLS-scoped to the signed-in user |
| WhatsApp / Instagram links | Real links, just need your numbers/handles in env |
| Razorpay payment + order creation | **Not wired yet.** Checkout UI stops after package selection. |
| Other games (Free Fire, PUBG, etc.) | Slugs mapped in `app/api/game-id/check/route.ts`, but no checkout page yet — only Mobile Legends has one |

## 1. Supabase setup

1. Create a project at supabase.com (or `Supabase:create_project` if using the MCP connector).
2. **SQL Editor** → paste and run `supabase/migrations/0001_init.sql`. This creates `orders` and `support_messages` with Row Level Security already on.
3. **Authentication → Providers → Google** → toggle on. You'll need a Google OAuth Client ID/Secret:
   - Google Cloud Console → APIs & Services → Credentials → Create OAuth Client ID (Web application)
   - Authorized redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`
   - Paste the Client ID/Secret into Supabase's Google provider config
4. **Authentication → URL Configuration** → set Site URL to your production domain (e.g. `https://frag.gg`) and add `http://localhost:3000` under Redirect URLs for local dev.
5. Copy **Settings → API**: `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`, `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `service_role` key → `SUPABASE_SERVICE_ROLE_KEY`.

## 2. Volsever (game ID checker)

1. Get your API key: volsever.com/user/api-keys
2. Set `GAME_ID_CHECKER_API_KEY` in env.
3. Only Mobile Legends is mapped right now (`mobile-legends-wr`). To add a game, add its Volsever slug to the `GAME_SLUGS` map in `app/api/game-id/check/route.ts` — cross-check the exact slug against volsever.com/health-check first, since it's not always the same as our own game id.

## 3. Telegram support bot

1. You already have the bot token from @BotFather → set `TELEGRAM_BOT_TOKEN`.
2. Pick a random secret and set `TELEGRAM_WEBHOOK_SECRET` (e.g. `openssl rand -hex 24`).
3. Set `NEXT_PUBLIC_TELEGRAM_BOT_USERNAME` to your bot's @username (for the support page link).
4. **After deploying to Vercel**, register the webhook once (replace both placeholders):
   ```bash
   curl "https://api.telegram.org/bot<TELEGRAM_BOT_TOKEN>/setWebhook?url=https://frag.gg/api/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>"
   ```
5. Test by messaging the bot `/start` — you should get the menu (Order issue / Payment issue / Account issue / Talk to a human).
6. Anything typed outside the menu gets logged to the `support_messages` table in Supabase — check that table (or build an admin inbox later) to reply to people. Replying isn't automated yet; it's a manual step for now.

## 4. WhatsApp & Instagram

Just env vars — no API integration, they're click-to-chat/follow links:
- `NEXT_PUBLIC_WHATSAPP_NUMBER` — full international number, digits only, e.g. `919876543210`
- `NEXT_PUBLIC_INSTAGRAM_HANDLE` — e.g. `frag.gg`

## 5. Deploy to Vercel

1. Import this repo in Vercel (or connect via the Vercel MCP connector you already have).
2. Framework preset: Next.js (auto-detected).
3. **Settings → Environment Variables** — add every variable from `.env.example` with your real values. Do this for Production (and Preview if you want PR previews to work).
4. Deploy.
5. Come back and run the Telegram `setWebhook` command above once you know the real domain.

## 6. Local dev

```bash
npm install
cp .env.example .env.local   # fill in real values
npm run dev
```

## Next steps (not done yet)

- Razorpay Test Mode integration: create order server-side, verify signed webhook, only then mark `orders.status = 'paid'`
- Checkout pages for the other games (reuse the Mobile Legends page as a template — same account → player details → package → review → payment shape)
- Admin-side reply flow for `support_messages` (right now it's read-only logging)
