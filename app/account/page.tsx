import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import GoogleSignInButton from "@/components/GoogleSignInButton";

export default async function AccountPage() {
  const supabase = createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="mx-auto max-w-sm px-4 py-16 text-center">
        <h1 className="f-display text-lg font-bold mb-2">Log in to Frag</h1>
        <p className="f-body text-sm text-slate-400 mb-5">Sign in with Google to continue.</p>
        <GoogleSignInButton />
      </div>
    );
  }

  const { data: orders } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <Link href="/" className="f-body text-sm text-slate-400 hover:text-white">← Home</Link>
      <div className="flex items-center justify-between mt-4 mb-6">
        <div>
          <h1 className="f-display text-xl font-bold">Your account</h1>
          <p className="f-body text-sm text-slate-400 mt-1">{user.email} · verified via Google</p>
        </div>
        <form action="/auth/signout" method="post">
          <button className="f-body text-sm border border-white/10 hover:bg-white/5 rounded-lg px-3 py-2">
            Log out
          </button>
        </form>
      </div>

      <h2 className="f-display text-sm font-semibold mb-3">Order history</h2>
      {!orders?.length && <p className="f-body text-sm text-slate-500">No orders yet.</p>}
      <div className="space-y-2">
        {orders?.map((o) => (
          <div key={o.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-slate-900/40 px-4 py-3">
            <div>
              <p className="f-mono text-xs text-slate-400">{o.id}</p>
              <p className="f-body text-sm text-white">{o.game} · {o.package_label}</p>
            </div>
            <span className="f-body text-xs text-slate-300">{o.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
