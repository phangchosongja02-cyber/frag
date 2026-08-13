import Link from "next/link";

const GAMES = [
  { id: "mobile-legends", name: "Mobile Legends", from: 39, live: true },
  { id: "free-fire", name: "Free Fire", from: 25, live: true },
  { id: "pubg-mobile", name: "PUBG Mobile", from: 79, live: false },
  { id: "genshin-impact", name: "Genshin Impact", from: 79, live: false },
];

export default function Home() {
  return (
    <div>
      <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/85 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 h-16 flex items-center justify-between">
          <Link href="/" className="f-display text-lg font-bold">Frag</Link>
          <nav className="hidden sm:flex items-center gap-1 text-sm text-slate-400">
            <Link href="/orders/lookup" className="px-3 py-2 hover:text-white">Orders</Link>
            <Link href="/support" className="px-3 py-2 hover:text-white">Help Center</Link>
            <Link href="/account" className="px-3 py-2 hover:text-white">Account</Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <span className="f-mono text-[11px] uppercase tracking-wider text-violet-300 bg-violet-500/10 border border-violet-500/20 rounded-full px-3 py-1">
          Live pricing · Instant delivery
        </span>
        <h1 className="f-display mt-4 text-4xl sm:text-5xl font-bold leading-tight">
          Game top-ups, done right.
        </h1>
        <p className="f-body mt-3 text-slate-400 max-w-lg">
          Fast top-ups, secure checkout, clear pricing, and orders you can actually track.
        </p>
        <Link
          href="/games/mobile-legends"
          className="inline-block mt-6 f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 rounded-lg px-5 py-2.5"
        >
          Browse games
        </Link>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-10">
        <h2 className="f-display text-xl font-bold mb-4">Games &amp; top-ups</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {GAMES.map((g) => (
            <Link
              key={g.id}
              href={`/games/${g.id}`}
              className="rounded-xl border border-white/10 bg-slate-900/60 p-4 hover:border-violet-500/40 transition-colors"
            >
              <h3 className="f-display text-sm font-semibold">{g.name}</h3>
              <p className="f-mono text-xs text-slate-400 mt-1">From ₹{g.from}</p>
              {g.live && <p className="f-body text-[11px] text-emerald-400 mt-1">Live checkout</p>}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
