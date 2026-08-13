import Link from "next/link";

export default function SupportPage() {
  const telegramUser = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;
  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const instagramHandle = process.env.NEXT_PUBLIC_INSTAGRAM_HANDLE;

  const channels = [
    {
      title: "Telegram",
      desc: "Fastest response — chat with the Frag support bot",
      href: telegramUser ? `https://t.me/${telegramUser}` : undefined,
      configured: !!telegramUser,
    },
    {
      title: "WhatsApp",
      desc: "Message us directly",
      href: whatsappNumber ? `https://wa.me/${whatsappNumber}` : undefined,
      configured: !!whatsappNumber,
    },
    {
      title: "Instagram",
      desc: "Follow for drops and promotions",
      href: instagramHandle ? `https://instagram.com/${instagramHandle}` : undefined,
      configured: !!instagramHandle,
    },
  ];

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/" className="f-body text-sm text-slate-400 hover:text-white">← Home</Link>
      <h1 className="f-display text-xl font-bold mt-4 mb-1">Help Center</h1>
      <p className="f-body text-sm text-slate-400 mb-6">Find answers or reach the support team directly.</p>

      <div className="space-y-2">
        {channels.map((c) => (
          <a
            key={c.title}
            href={c.href ?? "#"}
            target="_blank"
            rel="noopener noreferrer"
            aria-disabled={!c.configured}
            className={`flex items-center justify-between rounded-lg border border-white/10 bg-slate-900/40 px-4 py-3 ${
              c.configured ? "hover:bg-slate-900/70" : "opacity-50 pointer-events-none"
            }`}
          >
            <div>
              <p className="f-body text-sm text-white">{c.title}</p>
              <p className="f-body text-xs text-slate-500">{c.desc}</p>
            </div>
            {!c.configured && <span className="f-mono text-[10px] text-amber-400">not configured</span>}
          </a>
        ))}
      </div>
    </div>
  );
}
