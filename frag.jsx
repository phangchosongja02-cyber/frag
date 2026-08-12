import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  Search, ShoppingCart, User, ChevronRight, ChevronLeft, Check, Shield,
  Clock, Headphones, Gamepad2, Menu, X, Loader2, CheckCircle2, AlertCircle,
  Zap, Package, CreditCard, Ticket, Swords, Target, Sparkles, Trophy,
  Rocket, Mail, MessageCircle, Send, ChevronDown, Info, LogOut, ListOrdered,
  MapPin, Crosshair, Flame, Boxes,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* Fonts                                                               */
/* ------------------------------------------------------------------ */
const FontLoader = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500;600&display=swap');
    .f-display { font-family: 'Space Grotesk', sans-serif; }
    .f-body { font-family: 'Inter', sans-serif; }
    .f-mono { font-family: 'IBM Plex Mono', monospace; }
    * { scrollbar-color: #4c1d95 #0f0f16; }
    ::-webkit-scrollbar { width: 8px; height: 8px; }
    ::-webkit-scrollbar-track { background: #0f0f16; }
    ::-webkit-scrollbar-thumb { background: #4c1d95; border-radius: 4px; }
    @keyframes ticket-pulse { 0%,100% { opacity: 1; } 50% { opacity: .55; } }
    .pulse-dot { animation: ticket-pulse 1.6s ease-in-out infinite; }
  `}</style>
);

/* ------------------------------------------------------------------ */
/* Mock data                                                           */
/* ------------------------------------------------------------------ */
const GAMES = [
  { id: "mobile-legends", name: "Mobile Legends", sub: "Bang Bang · SEA/IN", icon: Swords, from: 39, grad: "from-violet-700 via-fuchsia-800 to-slate-900", live: true, tag: "Player ID + Zone" },
  { id: "free-fire", name: "Free Fire", sub: "Garena · Global", icon: Flame, from: 25, grad: "from-orange-700 via-red-800 to-slate-900", live: true, tag: "Player ID" },
  { id: "pubg-mobile", name: "PUBG Mobile", sub: "Krafton · Global", icon: Target, from: 79, grad: "from-amber-700 via-yellow-800 to-slate-900", live: false, tag: "Character ID" },
  { id: "valorant", name: "Valorant", sub: "Riot · India", icon: Crosshair, from: 99, grad: "from-rose-700 via-pink-800 to-slate-900", live: true, tag: "Riot ID" },
  { id: "genshin-impact", name: "Genshin Impact", sub: "HoYoverse · Global", icon: Sparkles, from: 79, grad: "from-cyan-700 via-blue-800 to-slate-900", live: false, tag: "UID + Server" },
  { id: "cod-mobile", name: "Call of Duty Mobile", sub: "Activision · Global", icon: Boxes, from: 39, grad: "from-emerald-700 via-teal-800 to-slate-900", live: true, tag: "Open ID" },
  { id: "honkai-star-rail", name: "Honkai: Star Rail", sub: "HoYoverse · Global", icon: Rocket, from: 79, grad: "from-indigo-700 via-purple-800 to-slate-900", live: false, tag: "UID + Server" },
  { id: "efootball", name: "eFootball", sub: "Konami · Global", icon: Trophy, from: 49, grad: "from-lime-700 via-green-800 to-slate-900", live: false, tag: "Player ID" },
];

const ML_ZONES = ["1111", "2222", "3131", "4045", "6712", "8017"];

const ML_PACKAGES = [
  { id: "pk_1", label: "56 Diamonds", note: "Starter pack", price: 49 },
  { id: "pk_2", label: "112 Diamonds", note: "", price: 95 },
  { id: "pk_3", label: "224 + 12 Diamonds", note: "Bonus included", price: 189 },
  { id: "pk_4", label: "336 + 42 Diamonds", note: "Bonus included", price: 285 },
  { id: "pk_5", label: "570 + 90 Diamonds", note: "Best value", price: 469, featured: true },
  { id: "pk_6", label: "1163 + 210 Diamonds", note: "Bonus included", price: 949 },
  { id: "pk_7", label: "Weekly Pass", note: "7-day pass", price: 149 },
  { id: "pk_8", label: "Twilight Pass", note: "Season pass", price: 999 },
];

const ORDER_STATUSES = [
  { key: "pending", label: "Order placed", icon: ListOrdered },
  { key: "payment_pending", label: "Payment pending", icon: CreditCard },
  { key: "paid", label: "Payment confirmed", icon: CheckCircle2 },
  { key: "fulfilling", label: "Fulfilling", icon: Loader2 },
  { key: "completed", label: "Completed", icon: Check },
];

const MOCK_ORDERS = [
  { id: "FRG-8F2K9D", game: "Mobile Legends", pkg: "570 + 90 Diamonds", amount: 469, status: "completed", date: "11 Aug 2026" },
  { id: "FRG-3M7QAL", game: "Valorant", pkg: "1750 VP", amount: 1499, status: "fulfilling", date: "12 Aug 2026" },
  { id: "FRG-9P1XZR", game: "Free Fire", pkg: "310 Diamonds", amount: 259, status: "paid", date: "13 Aug 2026" },
];

/* ------------------------------------------------------------------ */
/* Small shared bits                                                   */
/* ------------------------------------------------------------------ */
const INR = (n) => `₹${n.toLocaleString("en-IN")}`;

function StatusPill({ status }) {
  const map = {
    pending: { c: "text-slate-300 bg-slate-800 border-slate-700", icon: ListOrdered, label: "Pending" },
    payment_pending: { c: "text-amber-300 bg-amber-950/60 border-amber-800/60", icon: Clock, label: "Payment pending" },
    paid: { c: "text-emerald-300 bg-emerald-950/60 border-emerald-800/60", icon: CheckCircle2, label: "Paid" },
    fulfilling: { c: "text-violet-300 bg-violet-950/60 border-violet-800/60", icon: Loader2, label: "Fulfilling" },
    completed: { c: "text-emerald-300 bg-emerald-950/60 border-emerald-800/60", icon: Check, label: "Completed" },
    failed: { c: "text-red-300 bg-red-950/60 border-red-800/60", icon: AlertCircle, label: "Failed" },
  };
  const s = map[status] || map.pending;
  const Icon = s.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium f-body ${s.c}`}>
      <Icon size={13} className={status === "fulfilling" ? "animate-spin" : ""} />
      {s.label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Header + announcement bar                                           */
/* ------------------------------------------------------------------ */
function AnnouncementBar({ onDismiss }) {
  return (
    <div className="bg-violet-950/70 border-b border-violet-900/60 text-violet-100 text-xs sm:text-sm">
      <div className="mx-auto max-w-7xl px-4 py-2 flex items-center justify-between gap-3">
        <p className="f-body flex items-center gap-2 min-w-0">
          <Zap size={14} className="shrink-0 text-violet-400" />
          <span className="truncate">
            <span className="font-semibold text-white">Test mode</span>
            <span className="text-violet-300"> · </span>
            Razorpay Test Mode is active — no real charges are made.
            <span className="hidden sm:inline text-violet-300"> · </span>
            <button className="hidden sm:inline underline decoration-violet-500 underline-offset-2 hover:text-white">
              Learn more
            </button>
          </span>
        </p>
        <button
          onClick={onDismiss}
          aria-label="Dismiss announcement"
          className="shrink-0 rounded-md p-1 text-violet-300 hover:text-white hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
        >
          <X size={14} />
        </button>
      </div>
    </div>
  );
}

function Logo() {
  return (
    <div className="flex items-center gap-2 shrink-0">
      <div className="grid place-items-center h-8 w-8 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-700 shadow-[0_0_20px_-4px_rgba(139,92,246,0.6)]">
        <Crosshair size={16} className="text-white" strokeWidth={2.5} />
      </div>
      <span className="f-display text-lg font-bold tracking-tight text-white">Frag</span>
    </div>
  );
}

function Header({ page, setPage, cartCount, authed, setSearchOpen, searchOpen }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const nav = [
    { key: "home", label: "Home" },
    { key: "games", label: "Games" },
    { key: "orders", label: "Orders" },
    { key: "support", label: "Help Center" },
  ];
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/85 backdrop-blur-md shadow-[0_1px_0_0_rgba(0,0,0,0.4)]">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex h-16 items-center justify-between gap-4">
          <button onClick={() => setPage("home")} className="focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 rounded-md">
            <Logo />
          </button>

          <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
            {nav.map((n) => (
              <button
                key={n.key}
                onClick={() => setPage(n.key)}
                className={`f-body text-sm px-3 py-2 rounded-lg transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 ${
                  page === n.key ? "text-white bg-white/5" : "text-slate-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {n.label}
              </button>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-2 flex-1 max-w-xs">
            <div className="relative w-full">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
              <input
                type="search"
                placeholder="Search games..."
                aria-label="Search games"
                className="w-full f-body text-sm bg-white/5 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/60 focus:border-violet-500/60"
              />
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 text-xs f-mono text-slate-400 border border-white/10 rounded-md px-2 py-1">
              <MapPin size={12} /> IN · INR
            </span>
            <button
              onClick={() => setPage("cart")}
              aria-label={`Cart, ${cartCount} items`}
              className="relative p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
            >
              <ShoppingCart size={19} />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-violet-500 text-[10px] font-bold grid place-items-center text-white">
                  {cartCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setPage("account")}
              className="hidden sm:flex items-center gap-1.5 f-body text-sm border border-white/10 rounded-lg px-3 py-2 text-slate-200 hover:bg-white/5 hover:border-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
            >
              <User size={15} />
              {authed ? "Account" : "Log in / Sign up"}
            </button>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              className="md:hidden p-2 rounded-lg text-slate-300 hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <div className="md:hidden pb-3">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="search"
              placeholder="Search games..."
              aria-label="Search games"
              className="w-full f-body text-sm bg-white/5 border border-white/10 rounded-lg pl-9 pr-3 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/60"
            />
          </div>
        </div>

        {menuOpen && (
          <nav className="md:hidden pb-3 flex flex-col gap-1" aria-label="Mobile">
            {nav.map((n) => (
              <button
                key={n.key}
                onClick={() => { setPage(n.key); setMenuOpen(false); }}
                className={`text-left f-body text-sm px-3 py-2.5 rounded-lg ${page === n.key ? "text-white bg-white/5" : "text-slate-400"}`}
              >
                {n.label}
              </button>
            ))}
            <button
              onClick={() => { setPage("account"); setMenuOpen(false); }}
              className="text-left f-body text-sm px-3 py-2.5 rounded-lg text-violet-300 flex items-center gap-2"
            >
              <User size={15} /> {authed ? "Account" : "Log in / Sign up"}
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                 */
/* ------------------------------------------------------------------ */
function Hero({ goGames, goOrders }) {
  return (
    <section className="relative overflow-hidden border-b border-white/10">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_-10%,rgba(139,92,246,0.18),transparent_45%),radial-gradient(circle_at_85%_10%,rgba(217,70,239,0.12),transparent_40%)]" />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:py-16">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 f-mono text-[11px] uppercase tracking-wider text-violet-300 bg-violet-500/10 border border-violet-500/20 rounded-full px-3 py-1">
            <Zap size={12} /> Live pricing · Instant delivery
          </span>
          <h1 className="f-display mt-4 text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-[1.1]">
            Game top-ups, done right.
          </h1>
          <p className="f-body mt-3 text-sm sm:text-base text-slate-400 leading-relaxed">
            Fast top-ups, secure checkout, clear pricing, and orders you can actually track — for the games you already play.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              onClick={goGames}
              className="f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg px-5 py-2.5 inline-flex items-center gap-1.5 shadow-[0_0_24px_-6px_rgba(139,92,246,0.7)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 transition-colors"
            >
              Browse games <ChevronRight size={16} />
            </button>
            <button
              onClick={goOrders}
              className="f-body text-sm font-medium text-slate-200 border border-white/15 hover:bg-white/5 rounded-lg px-5 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 transition-colors"
            >
              Track an order
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Game catalogue                                                       */
/* ------------------------------------------------------------------ */
function GameCard({ game, onOpen }) {
  const Icon = game.icon;
  return (
    <button
      onClick={() => onOpen(game)}
      className="group text-left rounded-xl border border-white/10 bg-slate-900/60 overflow-hidden hover:border-violet-500/40 hover:-translate-y-0.5 transition-all duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
    >
      <div className={`relative aspect-[3/4] bg-gradient-to-br ${game.grad} flex items-center justify-center`}>
        <Icon size={40} strokeWidth={1.5} className="text-white/85 group-hover:scale-105 transition-transform duration-200" />
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/70 to-transparent" />
        {game.live && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/50 backdrop-blur px-2 py-0.5 text-[10px] f-mono text-emerald-300 border border-emerald-500/20">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 pulse-dot" /> Live price
          </span>
        )}
      </div>
      <div className="p-2.5 sm:p-3">
        <h3 className="f-display text-sm font-semibold text-white truncate">{game.name}</h3>
        <p className="f-body text-[11px] text-slate-500 truncate mt-0.5">{game.sub}</p>
        <div className="mt-2 flex items-center justify-between">
          <span className="f-mono text-xs text-slate-400">From <span className="text-violet-300 font-semibold">{INR(game.from)}</span></span>
          <ChevronRight size={14} className="text-slate-600 group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>
    </button>
  );
}

function GameCatalogue({ onOpenGame }) {
  return (
    <section id="games" className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
      <div className="flex items-end justify-between gap-4 mb-5">
        <div>
          <h2 className="f-display text-xl sm:text-2xl font-bold text-white">Games &amp; top-ups</h2>
          <p className="f-body text-sm text-slate-400 mt-1">Pick a game, choose the correct market, then select a published package.</p>
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        {GAMES.map((g) => (
          <GameCard key={g.id} game={g} onOpen={onOpenGame} />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Benefits + final CTA                                                */
/* ------------------------------------------------------------------ */
function Benefits() {
  const items = [
    { icon: Package, title: "Clear prices", desc: "Published package pricing before payment." },
    { icon: Shield, title: "Secure checkout", desc: "Account-based checkout and protected payment flow." },
    { icon: ListOrdered, title: "Order tracking", desc: "Every order gets a recoverable tracking path." },
    { icon: Headphones, title: "Real support", desc: "Telegram, email and support tickets in one system." },
  ];
  return (
    <section className="border-t border-white/10 bg-slate-900/30">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:py-14 grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        {items.map((it) => {
          const Icon = it.icon;
          return (
            <div key={it.title} className="rounded-xl border border-white/10 bg-slate-950/60 p-4">
              <div className="h-8 w-8 rounded-lg bg-violet-500/10 border border-violet-500/20 grid place-items-center mb-3">
                <Icon size={16} className="text-violet-400" />
              </div>
              <h3 className="f-display text-sm font-semibold text-white">{it.title}</h3>
              <p className="f-body text-xs text-slate-500 mt-1 leading-relaxed">{it.desc}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function FinalCTA({ goAccount, goSupport }) {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:py-14">
      <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-950/50 to-slate-900/60 p-6 sm:p-10 text-center">
        <h2 className="f-display text-xl sm:text-2xl font-bold text-white">Buy, track and get support with one Frag account.</h2>
        <p className="f-body text-sm text-slate-400 mt-2 max-w-xl mx-auto">
          No noisy dashboards during checkout. Just the player details, package, final amount and secure payment.
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button onClick={goAccount} className="f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg px-5 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400">
            Open account
          </button>
          <button onClick={goSupport} className="f-body text-sm font-medium text-slate-200 border border-white/15 hover:bg-white/5 rounded-lg px-5 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400">
            Support
          </button>
        </div>
      </div>
    </section>
  );
}

function Footer({ setPage }) {
  return (
    <footer className="border-t border-white/10 bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-10 grid grid-cols-2 sm:grid-cols-4 gap-6">
        <div className="col-span-2 sm:col-span-1">
          <Logo />
          <p className="f-body text-xs text-slate-500 mt-3 leading-relaxed">
            A demo storefront UI for game top-ups. Frontend-only preview — no live payments.
          </p>
        </div>
        <div>
          <h4 className="f-body text-xs font-semibold text-slate-300 uppercase tracking-wide mb-3">Store</h4>
          <ul className="space-y-2 f-body text-sm text-slate-500">
            <li><button onClick={() => setPage("games")} className="hover:text-white">Games</button></li>
            <li><button onClick={() => setPage("orders")} className="hover:text-white">Orders</button></li>
          </ul>
        </div>
        <div>
          <h4 className="f-body text-xs font-semibold text-slate-300 uppercase tracking-wide mb-3">Account</h4>
          <ul className="space-y-2 f-body text-sm text-slate-500">
            <li><button onClick={() => setPage("account")} className="hover:text-white">My account</button></li>
            <li><button onClick={() => setPage("support")} className="hover:text-white">Help Center</button></li>
          </ul>
        </div>
        <div>
          <h4 className="f-body text-xs font-semibold text-slate-300 uppercase tracking-wide mb-3">Contact</h4>
          <ul className="space-y-2 f-body text-sm text-slate-500">
            <li className="flex items-center gap-1.5"><Send size={13} /> Telegram</li>
            <li className="flex items-center gap-1.5"><Mail size={13} /> Email support</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 py-4 text-xs f-body text-slate-600">
          © 2026 Frag. Demo interface — not a live storefront.
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile Legends checkout flow                                        */
/* ------------------------------------------------------------------ */
function StepRail({ step }) {
  const steps = ["Account", "Player details", "Package", "Review", "Payment"];
  return (
    <div className="flex items-center gap-1 mb-6 overflow-x-auto no-scrollbar">
      {steps.map((s, i) => (
        <div key={s} className="flex items-center gap-1 shrink-0">
          <div
            className={`h-6 w-6 rounded-full grid place-items-center text-[11px] f-mono font-semibold border ${
              i < step ? "bg-violet-600 border-violet-600 text-white" :
              i === step ? "border-violet-500 text-violet-300" : "border-white/15 text-slate-600"
            }`}
          >
            {i < step ? <Check size={12} /> : i + 1}
          </div>
          <span className={`f-body text-xs ${i === step ? "text-white" : "text-slate-600"}`}>{s}</span>
          {i < steps.length - 1 && <div className="w-4 sm:w-8 h-px bg-white/10 mx-1" />}
        </div>
      ))}
    </div>
  );
}

function MLCheckout({ authed, setAuthed, onOrderCreated, onBack }) {
  const [step, setStep] = useState(0);
  const [playerId, setPlayerId] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [validation, setValidation] = useState("idle"); // idle | local_invalid | checking | confirmed | not_found
  const [nickname, setNickname] = useState("");
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [paying, setPaying] = useState(false);

  const localFormatValid = /^\d{6,10}$/.test(playerId) && /^\d{3,5}$/.test(zoneId);

  const runValidation = () => {
    if (!localFormatValid) {
      setValidation("local_invalid");
      return;
    }
    setValidation("checking");
    setTimeout(() => {
      // mock supplier response — deterministic-ish from input
      const ok = (playerId.length + zoneId.length) % 5 !== 0;
      if (ok) {
        setNickname(`Player_${playerId.slice(-4)}`);
        setValidation("confirmed");
      } else {
        setValidation("not_found");
      }
    }, 1400);
  };

  const canGoPlayer = authed;
  const canGoPackage = validation === "confirmed";
  const canGoReview = !!selectedPkg;

  const handlePay = () => {
    setPaying(true);
    setTimeout(() => {
      setPaying(false);
      onOrderCreated({
        id: `FRG-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        game: "Mobile Legends",
        pkg: selectedPkg.label,
        amount: selectedPkg.price,
        status: "paid",
        date: "13 Aug 2026",
      });
    }, 1600);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <button onClick={onBack} className="f-body text-sm text-slate-400 hover:text-white inline-flex items-center gap-1 mb-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 rounded">
        <ChevronLeft size={15} /> Back to games
      </button>

      <div className="flex items-center gap-3 mb-6">
        <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-violet-700 via-fuchsia-800 to-slate-900 grid place-items-center border border-white/10">
          <Swords size={22} className="text-white/90" />
        </div>
        <div>
          <h1 className="f-display text-xl font-bold text-white">Mobile Legends: Bang Bang</h1>
          <p className="f-body text-xs text-slate-500">Region: SEA / India · Diamond top-up</p>
        </div>
      </div>

      <StepRail step={step} />

      {/* Step 0: Account */}
      {step === 0 && (
        <div className="rounded-xl border border-white/10 bg-slate-900/50 p-5">
          <h2 className="f-display text-base font-semibold text-white mb-1">Verified Frag account</h2>
          <p className="f-body text-sm text-slate-400 mb-4">Checkout requires a signed-in, verified account. Frag uses email magic links — no passwords.</p>
          {!authed ? (
            <div className="space-y-3">
              <label htmlFor="ml-email" className="f-body text-xs text-slate-400">Email address</label>
              <input id="ml-email" type="email" placeholder="you@example.com" className="w-full f-body text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/60" />
              <button
                onClick={() => setAuthed(true)}
                className="f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg px-4 py-2.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
              >
                Send magic link (demo: signs you in)
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm f-body text-emerald-300">
              <CheckCircle2 size={16} /> Signed in as demo@frag.gg
            </div>
          )}
          <div className="mt-5 flex justify-end">
            <button
              disabled={!canGoPlayer}
              onClick={() => setStep(1)}
              className="f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-lg px-5 py-2.5 inline-flex items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
            >
              Continue <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Step 1: Player details */}
      {step === 1 && (
        <div className="rounded-xl border border-white/10 bg-slate-900/50 p-5">
          <h2 className="f-display text-base font-semibold text-white mb-1">Player details</h2>
          <p className="f-body text-sm text-slate-400 mb-4">Find your Player ID and Zone ID in-game under Profile.</p>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="pid" className="f-body text-xs text-slate-400">Player ID</label>
              <input
                id="pid" inputMode="numeric" value={playerId}
                onChange={(e) => { setPlayerId(e.target.value.replace(/\D/g, "")); setValidation("idle"); }}
                placeholder="123456789" aria-describedby="pid-help"
                className="mt-1 w-full f-mono text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-500/60"
              />
            </div>
            <div>
              <label htmlFor="zid" className="f-body text-xs text-slate-400">Zone ID</label>
              <input
                id="zid" list="zones" inputMode="numeric" value={zoneId}
                onChange={(e) => { setZoneId(e.target.value.replace(/\D/g, "")); setValidation("idle"); }}
                placeholder="1234" className="mt-1 w-full f-mono text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-500/60"
              />
              <datalist id="zones">{ML_ZONES.map((z) => <option key={z} value={z} />)}</datalist>
            </div>
          </div>
          <p id="pid-help" className="f-body text-[11px] text-slate-600 mt-1.5">Local format check only — this does not confirm the account exists.</p>

          <button
            onClick={runValidation}
            disabled={validation === "checking"}
            className="mt-4 f-body text-sm font-medium border border-white/15 hover:bg-white/5 disabled:opacity-60 text-slate-200 rounded-lg px-4 py-2.5 inline-flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
          >
            {validation === "checking" && <Loader2 size={14} className="animate-spin" />}
            {validation === "checking" ? "Verifying with supplier…" : "Verify player ID"}
          </button>

          <div className="mt-3" role="status">
            {validation === "local_invalid" && (
              <p className="f-body text-sm text-red-300 flex items-center gap-1.5"><AlertCircle size={14} /> Check the format — Player ID and Zone ID look incomplete.</p>
            )}
            {validation === "not_found" && (
              <p className="f-body text-sm text-red-300 flex items-center gap-1.5"><AlertCircle size={14} /> Supplier could not confirm this account. Double-check the IDs and try again.</p>
            )}
            {validation === "confirmed" && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-800/50 bg-emerald-950/40 px-3 py-2">
                <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                <p className="f-body text-sm text-emerald-200">
                  Confirmed by supplier — nickname <span className="f-mono font-semibold">{nickname}</span>
                </p>
              </div>
            )}
          </div>

          <div className="mt-5 flex justify-between">
            <button onClick={() => setStep(0)} className="f-body text-sm text-slate-400 hover:text-white px-2">Back</button>
            <button
              disabled={!canGoPackage}
              onClick={() => setStep(2)}
              className="f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-lg px-5 py-2.5 inline-flex items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
            >
              Continue <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Step 2: Package (ticket/voucher motif — signature element) */}
      {step === 2 && (
        <div>
          <h2 className="f-display text-base font-semibold text-white mb-1">Choose a package</h2>
          <p className="f-body text-sm text-slate-400 mb-4">Only published, currently available packages are shown. Prices are server-set.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {ML_PACKAGES.map((p) => {
              const selected = selectedPkg?.id === p.id;
              return (
                <button
                  key={p.id}
                  onClick={() => setSelectedPkg(p)}
                  className={`relative text-left rounded-lg border overflow-hidden flex focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 ${
                    selected ? "border-violet-500 bg-violet-500/10" : "border-white/10 bg-slate-900/50 hover:border-white/25"
                  }`}
                >
                  <div className="flex-1 p-3.5">
                    <div className="flex items-center gap-1.5">
                      <p className="f-display text-sm font-semibold text-white">{p.label}</p>
                      {p.featured && <span className="f-body text-[10px] bg-violet-500/20 text-violet-300 rounded-full px-1.5 py-0.5 border border-violet-500/30">Popular</span>}
                    </div>
                    {p.note && <p className="f-body text-[11px] text-slate-500 mt-0.5">{p.note}</p>}
                  </div>
                  {/* die-cut ticket notch */}
                  <div className="relative flex items-center justify-center w-24 sm:w-28 border-l border-dashed border-white/15 bg-slate-950/60">
                    <div className="absolute -top-2 -left-2 h-4 w-4 rounded-full bg-slate-950 border border-white/10" />
                    <div className="absolute -bottom-2 -left-2 h-4 w-4 rounded-full bg-slate-950 border border-white/10" />
                    <span className="f-mono text-sm font-semibold text-violet-300">{INR(p.price)}</span>
                  </div>
                  {selected && (
                    <div className="absolute top-2 right-2 h-5 w-5 rounded-full bg-violet-500 grid place-items-center">
                      <Check size={12} className="text-white" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
          <div className="mt-5 flex justify-between">
            <button onClick={() => setStep(1)} className="f-body text-sm text-slate-400 hover:text-white px-2">Back</button>
            <button
              disabled={!canGoReview}
              onClick={() => setStep(3)}
              className="f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-600 text-white rounded-lg px-5 py-2.5 inline-flex items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
            >
              Continue <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 3 && selectedPkg && (
        <div className="rounded-xl border border-white/10 bg-slate-900/50 p-5">
          <h2 className="f-display text-base font-semibold text-white mb-4">Review your order</h2>
          <dl className="divide-y divide-white/10 f-body text-sm">
            {[
              ["Game", "Mobile Legends: Bang Bang"],
              ["Region", "SEA / India"],
              ["Player", `${nickname} (ID ${playerId}, Zone ${zoneId})`],
              ["Package", selectedPkg.label],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between py-2.5">
                <dt className="text-slate-500">{k}</dt>
                <dd className="text-white text-right max-w-[60%]">{v}</dd>
              </div>
            ))}
            <div className="flex justify-between py-3">
              <dt className="text-slate-300 font-medium">Final amount</dt>
              <dd className="f-mono text-lg font-semibold text-violet-300">{INR(selectedPkg.price)}</dd>
            </div>
          </dl>
          <p className="f-body text-[11px] text-slate-600 mt-2 flex items-center gap-1.5"><Info size={12} /> The final price is re-verified by the server before payment.</p>
          <div className="mt-5 flex justify-between">
            <button onClick={() => setStep(2)} className="f-body text-sm text-slate-400 hover:text-white px-2">Back</button>
            <button
              onClick={() => setStep(4)}
              className="f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg px-5 py-2.5 inline-flex items-center gap-1.5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
            >
              Continue to payment <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      {/* Step 4: Payment */}
      {step === 4 && selectedPkg && (
        <div className="rounded-xl border border-white/10 bg-slate-900/50 p-5">
          <h2 className="f-display text-base font-semibold text-white mb-1">Secure payment</h2>
          <p className="f-body text-sm text-slate-400 mb-4">Powered by Razorpay · <span className="text-amber-300">Test Mode</span> — no real money is charged.</p>
          <div className="rounded-lg border border-white/10 bg-slate-950/60 p-4 flex items-center justify-between mb-4">
            <span className="f-body text-sm text-slate-400">Amount payable</span>
            <span className="f-mono text-xl font-bold text-white">{INR(selectedPkg.price)}</span>
          </div>
          <button
            onClick={handlePay}
            disabled={paying}
            className="w-full f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 disabled:opacity-70 text-white rounded-lg px-5 py-3 inline-flex items-center justify-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400"
          >
            {paying ? <><Loader2 size={16} className="animate-spin" /> Waiting for Razorpay confirmation…</> : <><CreditCard size={16} /> Pay with Razorpay (Test)</>}
          </button>
          <p className="f-body text-[11px] text-slate-600 mt-2 text-center">Your order is marked paid only after the server verifies the signed webhook.</p>
          <div className="mt-4 flex justify-start">
            <button onClick={() => setStep(3)} disabled={paying} className="f-body text-sm text-slate-400 hover:text-white px-2 disabled:opacity-40">Back</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Other game placeholder page                                         */
/* ------------------------------------------------------------------ */
function GenericGamePage({ game, onBack }) {
  const Icon = game.icon;
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <button onClick={onBack} className="f-body text-sm text-slate-400 hover:text-white inline-flex items-center gap-1 mb-5">
        <ChevronLeft size={15} /> Back to games
      </button>
      <div className="rounded-xl border border-white/10 bg-slate-900/50 p-8 text-center">
        <div className={`mx-auto h-14 w-14 rounded-xl bg-gradient-to-br ${game.grad} grid place-items-center mb-4`}>
          <Icon size={26} className="text-white/90" />
        </div>
        <h1 className="f-display text-lg font-bold text-white">{game.name}</h1>
        <p className="f-body text-sm text-slate-400 mt-2 max-w-sm mx-auto">
          This game's checkout follows the same account → player details → package → review → payment flow as Mobile Legends. This demo wires up Mobile Legends end-to-end as the reference implementation.
        </p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Order tracking                                                       */
/* ------------------------------------------------------------------ */
function OrderTimeline({ status }) {
  const idx = ORDER_STATUSES.findIndex((s) => s.key === status);
  return (
    <ol className="mt-5 space-y-0">
      {ORDER_STATUSES.map((s, i) => {
        const Icon = s.icon;
        const done = i <= idx;
        const current = i === idx;
        return (
          <li key={s.key} className="flex gap-3">
            <div className="flex flex-col items-center">
              <div className={`h-7 w-7 rounded-full grid place-items-center border ${done ? "bg-violet-600 border-violet-600" : "border-white/15 bg-slate-900"}`}>
                <Icon size={13} className={`${done ? "text-white" : "text-slate-600"} ${current && s.key === "fulfilling" ? "animate-spin" : ""}`} />
              </div>
              {i < ORDER_STATUSES.length - 1 && <div className={`w-px flex-1 min-h-6 ${i < idx ? "bg-violet-600" : "bg-white/10"}`} />}
            </div>
            <div className="pb-5">
              <p className={`f-body text-sm ${done ? "text-white" : "text-slate-600"}`}>{s.label}</p>
              {current && <p className="f-body text-xs text-slate-500 mt-0.5">Current status</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

function OrdersPage({ recentOrder }) {
  const [lookupId, setLookupId] = useState("");
  const [found, setFound] = useState(recentOrder || null);
  const [searchState, setSearchState] = useState("idle");

  const allOrders = recentOrder ? [recentOrder, ...MOCK_ORDERS] : MOCK_ORDERS;

  const doLookup = () => {
    setSearchState("checking");
    setTimeout(() => {
      const match = allOrders.find((o) => o.id.toLowerCase() === lookupId.trim().toLowerCase());
      setFound(match || null);
      setSearchState(match ? "found" : "not_found");
    }, 700);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="f-display text-xl font-bold text-white mb-1">Track an order</h1>
      <p className="f-body text-sm text-slate-400 mb-5">Look up any Frag order using its order ID.</p>

      <div className="flex gap-2 mb-6">
        <label htmlFor="lookup" className="sr-only">Order ID</label>
        <input
          id="lookup" value={lookupId} onChange={(e) => setLookupId(e.target.value)}
          placeholder="e.g. FRG-8F2K9D"
          className="flex-1 f-mono text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-500/60"
        />
        <button
          onClick={doLookup}
          disabled={!lookupId || searchState === "checking"}
          className="f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white rounded-lg px-4 py-2.5 inline-flex items-center gap-1.5"
        >
          {searchState === "checking" ? <Loader2 size={14} className="animate-spin" /> : <Search size={14} />}
          Track
        </button>
      </div>

      {searchState === "not_found" && (
        <p className="f-body text-sm text-red-300 flex items-center gap-1.5 mb-6"><AlertCircle size={14} /> No order found with that ID. Check it and try again.</p>
      )}

      {found && searchState !== "not_found" && (
        <div className="rounded-xl border border-white/10 bg-slate-900/50 p-5 mb-8">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <p className="f-mono text-xs text-slate-500">Order</p>
              <p className="f-mono text-sm text-white font-semibold">{found.id}</p>
            </div>
            <StatusPill status={found.status} />
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 f-body text-sm">
            <div><p className="text-slate-500 text-xs">Game</p><p className="text-white">{found.game}</p></div>
            <div><p className="text-slate-500 text-xs">Package</p><p className="text-white">{found.pkg}</p></div>
            <div><p className="text-slate-500 text-xs">Amount</p><p className="f-mono text-violet-300">{INR(found.amount)}</p></div>
            <div><p className="text-slate-500 text-xs">Placed</p><p className="text-white">{found.date}</p></div>
          </div>
          <OrderTimeline status={found.status} />
        </div>
      )}

      <h2 className="f-display text-sm font-semibold text-white mb-3">Recent orders (demo)</h2>
      <div className="space-y-2">
        {allOrders.map((o) => (
          <button
            key={o.id}
            onClick={() => { setFound(o); setLookupId(o.id); setSearchState("found"); }}
            className="w-full flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-900/40 hover:bg-slate-900/70 px-4 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-400"
          >
            <div className="min-w-0">
              <p className="f-mono text-xs text-slate-400 truncate">{o.id}</p>
              <p className="f-body text-sm text-white truncate">{o.game} · {o.pkg}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="f-mono text-sm text-slate-300 hidden sm:inline">{INR(o.amount)}</span>
              <StatusPill status={o.status} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Account                                                              */
/* ------------------------------------------------------------------ */
function AccountPage({ authed, setAuthed, setPage, recentOrder }) {
  const allOrders = recentOrder ? [recentOrder, ...MOCK_ORDERS] : MOCK_ORDERS;

  if (!authed) {
    return (
      <div className="mx-auto max-w-sm px-4 py-14 text-center">
        <div className="mx-auto h-12 w-12 rounded-xl bg-violet-500/10 border border-violet-500/20 grid place-items-center mb-4">
          <User size={20} className="text-violet-400" />
        </div>
        <h1 className="f-display text-lg font-bold text-white">Log in to Frag</h1>
        <p className="f-body text-sm text-slate-400 mt-2 mb-5">Sign in with a magic link sent to your email — no password needed.</p>
        <label htmlFor="acc-email" className="sr-only">Email</label>
        <input id="acc-email" type="email" placeholder="you@example.com" className="w-full f-body text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5 text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500/60 mb-3" />
        <button onClick={() => setAuthed(true)} className="w-full f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg px-4 py-2.5">
          Send magic link (demo: signs you in)
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="f-display text-xl font-bold text-white">Your account</h1>
          <p className="f-body text-sm text-slate-400 mt-1">demo@frag.gg · verified</p>
        </div>
        <button
          onClick={() => setAuthed(false)}
          className="f-body text-sm text-slate-300 border border-white/10 hover:bg-white/5 rounded-lg px-3 py-2 inline-flex items-center gap-1.5"
        >
          <LogOut size={14} /> Log out
        </button>
      </div>

      <h2 className="f-display text-sm font-semibold text-white mb-3">Order history</h2>
      <div className="space-y-2">
        {allOrders.map((o) => (
          <button key={o.id} onClick={() => setPage("orders")} className="w-full flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-slate-900/40 hover:bg-slate-900/70 px-4 py-3 text-left">
            <div className="min-w-0">
              <p className="f-mono text-xs text-slate-400 truncate">{o.id}</p>
              <p className="f-body text-sm text-white truncate">{o.game} · {o.pkg}</p>
              <p className="f-body text-xs text-slate-600 mt-0.5">{o.date}</p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className="f-mono text-sm text-slate-300 hidden sm:inline">{INR(o.amount)}</span>
              <StatusPill status={o.status} />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Support                                                              */
/* ------------------------------------------------------------------ */
function SupportPage() {
  const topics = [
    { icon: Package, title: "Order help", desc: "Order not delivered, wrong package, or tracking questions." },
    { icon: CreditCard, title: "Payment help", desc: "Payment failed, charged twice, or refund status." },
    { icon: User, title: "Account help", desc: "Sign-in issues, magic link not arriving, changing email." },
  ];
  const channels = [
    { icon: Send, title: "Telegram", desc: "@frag_support · fastest response" },
    { icon: Mail, title: "Email", desc: "support@frag.gg" },
    { icon: MessageCircle, title: "Support ticket", desc: "Open a ticket from any order" },
  ];
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="f-display text-xl font-bold text-white mb-1">Help Center</h1>
      <p className="f-body text-sm text-slate-400 mb-6">Find answers or reach the support team directly.</p>

      <div className="grid sm:grid-cols-3 gap-3 mb-8">
        {topics.map((t) => {
          const Icon = t.icon;
          return (
            <div key={t.title} className="rounded-xl border border-white/10 bg-slate-900/50 p-4">
              <Icon size={16} className="text-violet-400 mb-2" />
              <h3 className="f-display text-sm font-semibold text-white">{t.title}</h3>
              <p className="f-body text-xs text-slate-500 mt-1">{t.desc}</p>
            </div>
          );
        })}
      </div>

      <h2 className="f-display text-sm font-semibold text-white mb-3">Contact channels</h2>
      <div className="space-y-2">
        {channels.map((c) => {
          const Icon = c.icon;
          return (
            <div key={c.title} className="flex items-center gap-3 rounded-lg border border-white/10 bg-slate-900/40 px-4 py-3">
              <div className="h-8 w-8 rounded-lg bg-violet-500/10 border border-violet-500/20 grid place-items-center shrink-0">
                <Icon size={15} className="text-violet-400" />
              </div>
              <div>
                <p className="f-body text-sm text-white">{c.title}</p>
                <p className="f-body text-xs text-slate-500">{c.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cart (minimal, since flow is single-item checkout)                  */
/* ------------------------------------------------------------------ */
function CartPage({ setPage }) {
  return (
    <div className="mx-auto max-w-md px-4 py-16 text-center">
      <div className="mx-auto h-12 w-12 rounded-xl bg-violet-500/10 border border-violet-500/20 grid place-items-center mb-4">
        <ShoppingCart size={20} className="text-violet-400" />
      </div>
      <h1 className="f-display text-lg font-bold text-white">Your cart is empty</h1>
      <p className="f-body text-sm text-slate-400 mt-2 mb-5">Frag checkout is per-order — pick a game and package to get started.</p>
      <button onClick={() => setPage("games")} className="f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 text-white rounded-lg px-5 py-2.5">
        Browse games
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Root                                                                 */
/* ------------------------------------------------------------------ */
export default function FragApp() {
  const [page, setPage] = useState("home");
  const [announcementVisible, setAnnouncementVisible] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [activeGame, setActiveGame] = useState(null);
  const [recentOrder, setRecentOrder] = useState(null);

  const openGame = (game) => {
    setActiveGame(game);
    setPage("game");
  };

  const handleOrderCreated = (order) => {
    setRecentOrder(order);
    setPage("orders");
  };

  useEffect(() => { window.scrollTo?.(0, 0); }, [page]);

  return (
    <div className="min-h-screen bg-slate-950 f-body">
      <FontLoader />
      {announcementVisible && <AnnouncementBar onDismiss={() => setAnnouncementVisible(false)} />}
      <Header
        page={page}
        setPage={setPage}
        cartCount={0}
        authed={authed}
      />

      {page === "home" && (
        <>
          <Hero goGames={() => setPage("games")} goOrders={() => setPage("orders")} />
          <GameCatalogue onOpenGame={openGame} />
          <Benefits />
          <FinalCTA goAccount={() => setPage("account")} goSupport={() => setPage("support")} />
        </>
      )}

      {page === "games" && <GameCatalogue onOpenGame={openGame} />}

      {page === "game" && activeGame && (
        activeGame.id === "mobile-legends" ? (
          <MLCheckout authed={authed} setAuthed={setAuthed} onOrderCreated={handleOrderCreated} onBack={() => setPage("games")} />
        ) : (
          <GenericGamePage game={activeGame} onBack={() => setPage("games")} />
        )
      )}

      {page === "orders" && <OrdersPage recentOrder={recentOrder} />}
      {page === "account" && <AccountPage authed={authed} setAuthed={setAuthed} setPage={setPage} recentOrder={recentOrder} />}
      {page === "support" && <SupportPage />}
      {page === "cart" && <CartPage setPage={setPage} />}

      <Footer setPage={setPage} />
    </div>
  );
}
