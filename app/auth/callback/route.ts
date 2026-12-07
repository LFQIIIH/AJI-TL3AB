import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

/** Only allow same-site relative paths, so ?next= can't redirect off-site. */
function safeNext(next: string | null): string {
  return next && next.startsWith("/") && !next.startsWith("//") && !next.startsWith("/\\") ? next : "/compte";
}

// Google → Supabase → here with ?code=…; exchange it for a session cookie.
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const failure = NextResponse.redirect(`${origin}/connexion?erreur=1`);

  if (!isSupabaseConfigured || !code) return failure;

  // Sign-ins started from a page (e.g. "Je viens" on a training) come back to it:
  // /connexion stores that page in a short-lived cookie. A specific ?next= (password
  // reset) always wins.
  const asked = safeNext(searchParams.get("next"));
  const remembered = request.cookies.get("aji_next")?.value;
  let target = asked;
  if (asked === "/compte" && remembered) {
    try {
      target = safeNext(decodeURIComponent(remembered));
    } catch {}
  }
  const response = NextResponse.redirect(`${origin}${target}`);
  response.cookies.set("aji_next", "", { path: "/", maxAge: 0 });
  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (cookiesToSet, headers) => {
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers).forEach(([key, value]) => response.headers.set(key, value));
      },
    },
  });

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  return error ? failure : response;
}
