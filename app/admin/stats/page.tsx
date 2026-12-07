import AdminNav from "../AdminNav";
import { requireStaff } from "@/lib/admin";

type Row = { kind: string; visitors: number; events: number };
type Funnel = Record<string, number>;

const DAY = 86400000;

/** Unique visitors per step between two dates. */
async function funnel(supabase: Awaited<ReturnType<typeof requireStaff>>["supabase"], from: Date, to: Date): Promise<Funnel> {
  const { data } = await supabase.rpc("admin_funnel", { p_from: from.toISOString(), p_to: to.toISOString() });
  return Object.fromEntries(((data ?? []) as Row[]).map((r) => [r.kind, r.visitors]));
}

const pct = (part: number, whole: number) => (whole > 0 ? `${Math.round((part / whole) * 100)} %` : "—");
const weekLabel = (d: Date) => d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", timeZone: "Africa/Casablanca" });

/** Booking funnel: who opens /jouer, opens a booking, and books. Anonymous counts, staff excluded. */
export default async function AdminStatsPage({ searchParams }: { searchParams: Promise<{ ok?: string; erreur?: string }> }) {
  const { supabase, role } = await requireStaff({ adminOnly: true });
  const { ok, erreur } = await searchParams;
  const now = new Date();
  const [last7, last30, ...weeks] = await Promise.all([
    funnel(supabase, new Date(now.getTime() - 7 * DAY), now),
    funnel(supabase, new Date(now.getTime() - 30 * DAY), now),
    ...Array.from({ length: 8 }, (_, i) => funnel(supabase, new Date(now.getTime() - (i + 1) * 7 * DAY), new Date(now.getTime() - i * 7 * DAY))),
  ]);

  return (
    <>
      <AdminNav role={role} current="/admin/stats" title="Stats" ok={ok} erreur={erreur} />
      <p className="-mt-4 mb-8 max-w-2xl text-ink-muted">
        Combien de visiteurs ouvrent la page des matchs, ouvrent une réservation, puis réservent. Chaque visiteur compte une fois par étape
        (compteur anonyme dans le navigateur, sans compte ni adresse IP). Les visites de l&apos;équipe ne comptent pas.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <FunnelCard title="7 derniers jours" f={last7} />
        <FunnelCard title="30 derniers jours" f={last30} />
      </div>

      <section className="mt-10">
        <h2 className="headline text-3xl">Semaine par semaine</h2>
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-[36rem] text-sm">
            <thead>
              <tr className="border-b border-line text-left text-xs uppercase tracking-wide text-ink-muted">
                <th className="p-3">Semaine</th>
                <th className="p-3 text-right">Page Jouer</th>
                <th className="p-3 text-right">Ouvrent</th>
                <th className="p-3 text-right">Réservent</th>
                <th className="p-3 text-right">Taux</th>
                <th className="p-3 text-right">Training : vues → inscrits</th>
              </tr>
            </thead>
            <tbody>
              {weeks.map((w, i) => {
                const booked = (w.booking_done ?? 0) + (w.booking_whatsapp ?? 0);
                return (
                  <tr key={i} className="border-b border-line last:border-0">
                    <td className="p-3 font-semibold">
                      {i === 0 ? "Cette semaine" : `Sem. du ${weekLabel(new Date(now.getTime() - (i + 1) * 7 * DAY))}`}
                    </td>
                    <td className="p-3 text-right">{w.jouer_view ?? 0}</td>
                    <td className="p-3 text-right">{w.booking_open ?? 0}</td>
                    <td className="p-3 text-right">{booked}</td>
                    <td className="p-3 text-right font-bold text-primary">{pct(booked, w.jouer_view ?? 0)}</td>
                    <td className="p-3 text-right">
                      {w.training_view ?? 0} → {w.training_join ?? 0}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-3 text-xs text-ink-muted">Fenêtres glissantes de 7 jours, de la plus récente à la plus ancienne. Le suivi a commencé le 8 décembre 2026.</p>
      </section>
    </>
  );
}

function FunnelCard({ title, f }: { title: string; f: Funnel }) {
  const views = f.jouer_view ?? 0;
  const opened = f.booking_open ?? 0;
  const online = f.booking_done ?? 0;
  const whatsapp = f.booking_whatsapp ?? 0;
  const steps = [
    { label: "Ouvrent la page Jouer", value: views, note: "" },
    { label: "Ouvrent une réservation", value: opened, note: pct(opened, views) },
    { label: "Réservent", value: online + whatsapp, note: `${pct(online + whatsapp, views)} · ${online} en ligne, ${whatsapp} via WhatsApp` },
  ];
  return (
    <section className="card p-5 sm:p-6">
      <h2 className="eyebrow">{title}</h2>
      <ol className="mt-4 space-y-3">
        {steps.map((s) => (
          <li key={s.label}>
            <div className="flex items-baseline justify-between gap-3">
              <span className="text-sm font-semibold">{s.label}</span>
              <span className="headline text-3xl">{s.value}</span>
            </div>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-line">
              <div className="h-full rounded-full bg-primary" style={{ width: views > 0 ? `${Math.min(100, (s.value / views) * 100)}%` : "0%" }} />
            </div>
            {s.note && <p className="mt-1 text-xs text-ink-muted">{s.note}</p>}
          </li>
        ))}
      </ol>
      <p className="mt-5 border-t border-line pt-4 text-sm text-ink-muted">
        Training : <strong className="text-ink">{f.training_view ?? 0}</strong> visiteurs, <strong className="text-ink">{f.training_join ?? 0}</strong>{" "}
        inscrits ({pct(f.training_join ?? 0, f.training_view ?? 0)}).
      </p>
    </section>
  );
}
