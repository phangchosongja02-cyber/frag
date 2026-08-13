import { NextResponse } from "next/server";

// POST /api/game-id/check
// Body: { slug: string, id: string, zone?: string }
//
// Proxies to Volsever's Game ID Checker API. The X-API-KEY never reaches
// the browser — this route is the only place it's read from env.
// https://volsever.com/docs/game-id-checker
//
// Maintain this map as you add games. `slug` is Volsever's route slug,
// not necessarily the same as our own game id.
const GAME_SLUGS: Record<string, string> = {
  "mobile-legends": "mobile-legends-wr", // Mobile Legends With Region
  "free-fire": "free-fire-global-with-region",
  "pubg-mobile": "pubg-mobile-global",
  "genshin-impact": "genshin-impact-global",
  "honkai-star-rail": "honkai-star-rail",
  // "valorant" and others: Volsever's checker is ID/zone based and doesn't
  // cover every game we sell (e.g. Riot ID-based games) — verify against
  // https://volsever.com/health-check before wiring a new game here.
};

export async function POST(request: Request) {
  let body: { slug?: string; id?: string; zone?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request body" }, { status: 400 });
  }

  const { slug, id, zone } = body;

  if (!slug || !id) {
    return NextResponse.json({ ok: false, error: "slug and id are required" }, { status: 400 });
  }

  const volseverSlug = GAME_SLUGS[slug];
  if (!volseverSlug) {
    return NextResponse.json({ ok: false, error: `No validator configured for "${slug}"` }, { status: 400 });
  }

  const apiKey = process.env.GAME_ID_CHECKER_API_KEY;
  if (!apiKey) {
    console.error("GAME_ID_CHECKER_API_KEY is not set");
    return NextResponse.json({ ok: false, error: "Validation service not configured" }, { status: 500 });
  }

  const url = new URL(`https://gate.volsever.com/proxy/api/game/${volseverSlug}`);
  url.searchParams.set("id", id);
  if (zone) url.searchParams.set("zone", zone);

  try {
    const upstream = await fetch(url.toString(), {
      headers: { "X-API-KEY": apiKey },
      // Don't cache account lookups.
      cache: "no-store",
    });

    const data = await upstream.json();

    if (!upstream.ok || data?.status !== true) {
      return NextResponse.json(
        { ok: false, error: data?.message ?? "Account not found", raw: data },
        { status: upstream.status === 200 ? 404 : upstream.status }
      );
    }

    // Normalize the shape our frontend expects — don't leak the full
    // upstream payload (region/game metadata beyond what checkout needs).
    return NextResponse.json({
      ok: true,
      username: data.data?.username ?? null,
      userId: data.data?.user_id ?? id,
      zone: data.data?.zone ?? zone ?? null,
      region: data.data?.region ?? null,
    });
  } catch (err) {
    console.error("Volsever request failed", err);
    return NextResponse.json({ ok: false, error: "Validation service unavailable" }, { status: 502 });
  }
}
