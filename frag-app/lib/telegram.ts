// Thin wrapper around the Telegram Bot API. Server-only — every call needs
// TELEGRAM_BOT_TOKEN, which must never reach the client.

const TELEGRAM_API = "https://api.telegram.org";

function apiUrl(method: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");
  return `${TELEGRAM_API}/bot${token}/${method}`;
}

export type InlineKeyboardButton = { text: string; callback_data?: string; url?: string };

export async function sendMessage(
  chatId: number | string,
  text: string,
  options?: { keyboard?: InlineKeyboardButton[][] }
) {
  const res = await fetch(apiUrl("sendMessage"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: "HTML",
      reply_markup: options?.keyboard ? { inline_keyboard: options.keyboard } : undefined,
    }),
  });
  if (!res.ok) console.error("Telegram sendMessage failed", await res.text());
  return res.ok;
}

export async function answerCallbackQuery(callbackQueryId: string, text?: string) {
  const res = await fetch(apiUrl("answerCallbackQuery"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ callback_query_id: callbackQueryId, text }),
  });
  if (!res.ok) console.error("Telegram answerCallbackQuery failed", await res.text());
  return res.ok;
}

// One-time setup call — run manually (see README), not called by the app.
// curl "https://api.telegram.org/bot<TOKEN>/setWebhook?url=https://frag.gg/api/telegram/webhook&secret_token=<TELEGRAM_WEBHOOK_SECRET>"
