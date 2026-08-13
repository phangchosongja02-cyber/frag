import { NextResponse } from "next/server";
import { sendMessage, answerCallbackQuery, type InlineKeyboardButton } from "@/lib/telegram";
import { createAdminClient } from "@/lib/supabase/server";

// POST /api/telegram/webhook
// Registered with Telegram via setWebhook (see lib/telegram.ts for the
// one-time curl command). Telegram sends every message/button-press here.

const MENU: InlineKeyboardButton[][] = [
  [{ text: "📦 Order issue", callback_data: "order_issue" }],
  [{ text: "💳 Payment issue", callback_data: "payment_issue" }],
  [{ text: "👤 Account issue", callback_data: "account_issue" }],
  [{ text: "🧑‍💻 Talk to a human", callback_data: "talk_human" }],
];

const REPLIES: Record<string, string> = {
  order_issue:
    "To look up an order, share your order ID (looks like <b>FRG-XXXXXX</b>) or open " +
    `<a href="${process.env.NEXT_PUBLIC_SITE_URL ?? "https://frag.gg"}/orders/lookup">Track an order</a> on the site. ` +
    "If your order shows <b>completed</b> but you didn't receive it, tap 'Talk to a human' below.",
  payment_issue:
    "For payment problems — charged but no order created, or a failed payment — reply here with the amount, " +
    "approximate time, and (if you have it) the order ID. A team member will follow up in this chat.",
  account_issue:
    "Account issues (sign-in trouble, wrong email linked, etc) — reply with the email you signed up with " +
    "and describe what's happening. A team member will follow up here.",
  talk_human:
    "You're through to the support queue — go ahead and describe your issue in one message. " +
    "We'll reply in this chat as soon as we can.",
};

function verifySecret(request: Request) {
  const expected = process.env.TELEGRAM_WEBHOOK_SECRET;
  const provided = request.headers.get("x-telegram-bot-api-secret-token");
  return !!expected && provided === expected;
}

export async function POST(request: Request) {
  if (!verifySecret(request)) {
    // Not from Telegram (or secret misconfigured) — reject quietly.
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const update = await request.json();

  try {
    if (update.callback_query) {
      const cq = update.callback_query;
      const chatId = cq.message?.chat?.id;
      const data = cq.data as string;

      await answerCallbackQuery(cq.id);
      if (chatId && REPLIES[data]) {
        await sendMessage(chatId, REPLIES[data]);
      }
      return NextResponse.json({ ok: true });
    }

    if (update.message) {
      const msg = update.message;
      const chatId = msg.chat?.id;
      const text: string = (msg.text ?? "").trim();
      const lower = text.toLowerCase();

      if (!chatId) return NextResponse.json({ ok: true });

      if (text === "/start" || lower === "support" || lower === "help" || lower === "/help") {
        await sendMessage(chatId, "Hey, this is Frag support. How can we help?", { keyboard: MENU });
        return NextResponse.json({ ok: true });
      }

      // Anything else free-text: log it as a support message so a human can
      // pick it up (from the Supabase table, or a future admin inbox), then
      // acknowledge and re-show the menu.
      const admin = createAdminClient();
      await admin.from("support_messages").insert({
        channel: "telegram",
        chat_id: String(chatId),
        from_username: msg.from?.username ?? null,
        message: text,
      });

      await sendMessage(
        chatId,
        "Got it — logged your message and someone from the team will reply here. " +
          "You can also pick a topic below for a faster answer:",
        { keyboard: MENU }
      );
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Telegram webhook error", err);
    // Still 200 — Telegram retries aggressively on non-2xx, which would
    // otherwise spam the same failing update.
    return NextResponse.json({ ok: false });
  }
}
