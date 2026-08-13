import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const ORDER_STATUSES = [
  { key: "pending", label: "Order placed" },
  { key: "payment_pending", label: "Payment pending" },
  { key: "paid", label: "Payment confirmed" },
  { key: "fulfilling", label: "Fulfilling" },
  { key: "completed", label: "Completed" },
];

export default async function OrderDetailPage({ params }: { params: { orderId: string } }) {
  const supabase = createClient();
  // RLS means this only ever returns a row if the signed-in user owns it,
  // or nothing if they're signed out / it's someone else's order — either
  // way we show "not found" rather than leaking existence of the order.
  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", params.orderId)
    .maybeSingle();

  return (
    <div className="mx-auto max-w-xl px-4 py-8">
      <Link href="/orders/lookup" className="f-body text-sm text-slate-400 hover:text-white">← Look up another order</Link>

      {!order ? (
        <div className="mt-6 rounded-xl border border-white/10 bg-slate-900/50 p-5">
          <p className="f-body text-sm text-red-300">
            No order found with ID <span className="f-mono">{params.orderId}</span>.
          </p>
          <p className="f-body text-xs text-slate-500 mt-2">
            If you're not signed in, sign in first — order lookup only shows orders on your account.
          </p>
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-white/10 bg-slate-900/50 p-5">
          <div className="flex items-center justify-between mb-4">
            <p className="f-mono text-sm font-semibold">{order.id}</p>
            <span className="f-body text-xs text-slate-300 border border-white/10 rounded-full px-2.5 py-1">
              {order.status}
            </span>
          </div>
          <dl className="grid grid-cols-2 gap-3 f-body text-sm mb-5">
            <div><dt className="text-slate-500 text-xs">Game</dt><dd>{order.game}</dd></div>
            <div><dt className="text-slate-500 text-xs">Package</dt><dd>{order.package_label}</dd></div>
            <div><dt className="text-slate-500 text-xs">Amount</dt><dd className="f-mono text-violet-300">₹{order.amount_inr}</dd></div>
            <div><dt className="text-slate-500 text-xs">Placed</dt><dd>{new Date(order.created_at).toLocaleDateString()}</dd></div>
          </dl>

          <ol className="space-y-3">
            {ORDER_STATUSES.map((s) => {
              const currentIdx = ORDER_STATUSES.findIndex((x) => x.key === order.status);
              const idx = ORDER_STATUSES.findIndex((x) => x.key === s.key);
              const done = idx <= currentIdx;
              return (
                <li key={s.key} className="flex items-center gap-2">
                  <span className={`h-2 w-2 rounded-full ${done ? "bg-violet-500" : "bg-white/15"}`} />
                  <span className={`f-body text-sm ${done ? "text-white" : "text-slate-600"}`}>{s.label}</span>
                </li>
              );
            })}
          </ol>
        </div>
      )}
    </div>
  );
}
