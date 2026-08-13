"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import GoogleSignInButton from "@/components/GoogleSignInButton";

const PACKAGES = [
  { id: "pk_1", label: "56 Diamonds", price: 49 },
  { id: "pk_2", label: "112 Diamonds", price: 95 },
  { id: "pk_3", label: "570 + 90 Diamonds", price: 469 },
];

type ValidationState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "confirmed"; username: string }
  | { status: "error"; message: string };

export default function MobileLegendsCheckout() {
  const supabase = createClient();
  const [user, setUser] = useState<{ email?: string } | null | undefined>(undefined); // undefined = loading
  const [step, setStep] = useState(0);
  const [playerId, setPlayerId] = useState("");
  const [zoneId, setZoneId] = useState("");
  const [validation, setValidation] = useState<ValidationState>({ status: "idle" });
  const [selectedPkg, setSelectedPkg] = useState<typeof PACKAGES[number] | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));
  }, [supabase]);

  const runValidation = async () => {
    setValidation({ status: "checking" });
    try {
      const res = await fetch("/api/game-id/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: "mobile-legends", id: playerId, zone: zoneId }),
      });
      const data = await res.json();
      if (data.ok) {
        setValidation({ status: "confirmed", username: data.username });
      } else {
        setValidation({ status: "error", message: data.error ?? "Account not found" });
      }
    } catch {
      setValidation({ status: "error", message: "Validation service unavailable — try again shortly." });
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/" className="f-body text-sm text-slate-400 hover:text-white">← Back to games</Link>
      <h1 className="f-display text-xl font-bold mt-4 mb-1">Mobile Legends: Bang Bang</h1>
      <p className="f-body text-sm text-slate-500 mb-6">Region: SEA / India · Diamond top-up</p>

      {step === 0 && (
        <div className="rounded-xl border border-white/10 bg-slate-900/50 p-5">
          <h2 className="f-display text-base font-semibold mb-1">Sign in to continue</h2>
          <p className="f-body text-sm text-slate-400 mb-4">Checkout requires a verified Frag account.</p>
          {user === undefined && <p className="f-body text-sm text-slate-500">Checking sign-in status…</p>}
          {user === null && <GoogleSignInButton />}
          {user && (
            <>
              <p className="f-body text-sm text-emerald-300 mb-4">Signed in as {user.email}</p>
              <button
                onClick={() => setStep(1)}
                className="f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 rounded-lg px-5 py-2.5"
              >
                Continue
              </button>
            </>
          )}
        </div>
      )}

      {step === 1 && (
        <div className="rounded-xl border border-white/10 bg-slate-900/50 p-5">
          <h2 className="f-display text-base font-semibold mb-1">Player details</h2>
          <p className="f-body text-sm text-slate-400 mb-4">Find your Player ID and Zone ID in-game under Profile.</p>
          <div className="grid grid-cols-2 gap-3">
            <input
              value={playerId}
              onChange={(e) => { setPlayerId(e.target.value.replace(/\D/g, "")); setValidation({ status: "idle" }); }}
              placeholder="Player ID"
              inputMode="numeric"
              className="f-mono text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5"
            />
            <input
              value={zoneId}
              onChange={(e) => { setZoneId(e.target.value.replace(/\D/g, "")); setValidation({ status: "idle" }); }}
              placeholder="Zone ID"
              inputMode="numeric"
              className="f-mono text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5"
            />
          </div>

          <button
            onClick={runValidation}
            disabled={!playerId || !zoneId || validation.status === "checking"}
            className="mt-4 f-body text-sm font-medium border border-white/15 hover:bg-white/5 disabled:opacity-50 rounded-lg px-4 py-2.5"
          >
            {validation.status === "checking" ? "Verifying with Volsever…" : "Verify player ID"}
          </button>

          {validation.status === "error" && (
            <p className="f-body text-sm text-red-300 mt-3">{validation.message}</p>
          )}
          {validation.status === "confirmed" && (
            <div className="mt-3 rounded-lg border border-emerald-800/50 bg-emerald-950/40 px-3 py-2">
              <p className="f-body text-sm text-emerald-200">
                Confirmed — nickname <span className="f-mono font-semibold">{validation.username}</span>
              </p>
            </div>
          )}

          <div className="mt-5 flex justify-between">
            <button onClick={() => setStep(0)} className="f-body text-sm text-slate-400">Back</button>
            <button
              disabled={validation.status !== "confirmed"}
              onClick={() => setStep(2)}
              className="f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-600 rounded-lg px-5 py-2.5"
            >
              Continue
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="rounded-xl border border-white/10 bg-slate-900/50 p-5">
          <h2 className="f-display text-base font-semibold mb-4">Choose a package</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {PACKAGES.map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPkg(p)}
                className={`rounded-lg border p-3 text-left ${
                  selectedPkg?.id === p.id ? "border-violet-500 bg-violet-500/10" : "border-white/10"
                }`}
              >
                <p className="f-display text-sm font-semibold">{p.label}</p>
                <p className="f-mono text-sm text-violet-300 mt-1">₹{p.price}</p>
              </button>
            ))}
          </div>
          <p className="f-body text-[11px] text-slate-600 mt-3">
            Prices shown are illustrative — the server re-verifies the authoritative package price before payment.
          </p>
          <div className="mt-5 flex justify-between">
            <button onClick={() => setStep(1)} className="f-body text-sm text-slate-400">Back</button>
            <button
              disabled={!selectedPkg}
              className="f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 disabled:bg-slate-800 disabled:text-slate-600 rounded-lg px-5 py-2.5"
            >
              Continue to payment
            </button>
          </div>
          <p className="f-body text-xs text-slate-600 mt-4">
            Payment (Razorpay) + order creation aren't wired yet — that's the next integration to add
            once Razorpay Test Mode keys are in place.
          </p>
        </div>
      )}
    </div>
  );
}
