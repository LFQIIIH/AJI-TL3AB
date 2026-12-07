import { isSupabaseConfigured } from "@/lib/supabase/config";

/** Funnel steps, see supabase/migrations/0023_funnel_events.sql and /admin/stats. */
export type FunnelEvent = "jouer_view" | "booking_open" | "booking_done" | "booking_whatsapp" | "training_view" | "training_join";

const VISITOR_KEY = "aji_visitor";

/** Random id for this browser (no account, no personal data). */
function visitorId(): string | null {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

/** Count one step of the booking funnel. Never throws, never blocks. */
export function track(kind: FunnelEvent): void {
  if (!isSupabaseConfigured || typeof window === "undefined") return;
  const visitor = visitorId();
  if (!visitor) return;
  // Signed-in client, so staff visits can be left out on the server.
  import("@/lib/supabase/client")
    .then(({ getSupabaseBrowserClient }) => getSupabaseBrowserClient().rpc("track_event", { p_kind: kind, p_visitor: visitor }))
    .catch(() => {});
}
