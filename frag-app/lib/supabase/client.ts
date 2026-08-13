import { createBrowserClient } from "@supabase/ssr";

// Used in Client Components. The anon key is safe here — real access
// control happens via Supabase Row Level Security policies on each table.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}
