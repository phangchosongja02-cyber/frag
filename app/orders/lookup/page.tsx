"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function OrderLookupPage() {
  const [orderId, setOrderId] = useState("");
  const router = useRouter();

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <Link href="/" className="f-body text-sm text-slate-400 hover:text-white">← Home</Link>
      <h1 className="f-display text-xl font-bold mt-4 mb-1">Track an order</h1>
      <p className="f-body text-sm text-slate-400 mb-5">Enter your order ID to see its status.</p>
      <div className="flex gap-2">
        <input
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          placeholder="e.g. FRG-8F2K9D"
          className="flex-1 f-mono text-sm bg-white/5 border border-white/10 rounded-lg px-3 py-2.5"
        />
        <button
          onClick={() => orderId && router.push(`/orders/${orderId}`)}
          className="f-body text-sm font-semibold bg-violet-600 hover:bg-violet-500 rounded-lg px-4 py-2.5"
        >
          Track
        </button>
      </div>
    </div>
  );
}
