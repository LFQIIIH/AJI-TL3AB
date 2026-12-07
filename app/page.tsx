import type { Metadata } from "next";
import Link from "next/link";
import InfoStrip from "@/components/InfoStrip";
import EmptyState from "@/components/EmptyState";
import PhotoStrip from "@/components/home/PhotoStrip";
import { getSitePhotos } from "@/lib/site-photos";
import MatchAlertButton from "@/components/MatchAlertButton";
import DrawInfo from "@/components/community/DrawInfo";
import ResultsGrid from "@/components/community/ResultsGrid";
import TeamOfMonth from "@/components/community/TeamOfMonth";
import { NEXT_MATCH_CANDIDATES } from "@/components/home/NextMatchCard";
import HeroVisual from "@/components/home/HeroVisual";
import UpcomingCards from "@/components/home/UpcomingCards";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isFull } from "@/lib/matches";
import { getRecentResults, getUpcomingMatches } from "@/lib/matches-source";
import { whatsappLink } from "@/lib/config";
import { pageMetadata } from "@/lib/seo";
import { FAQ } from "@/data/faq";
import { getDrawStatus, getDrawWinners, getTeamOfMonth } from "@/lib/community-source";
import PageSeo from "@/components/PageSeo";
import RelatedLinks from "@/components/RelatedLinks";
import { businessSchema, faqSchema, websiteSchema } from "@/lib/structured-data";

export const metadata: Metadata = pageMetadata("home");

// Re-render every 5 min (MATCHES_REVALIDATE_SECONDS) to pick up sheet edits.
export const revalidate = 300;

const STEPS = [
  {
    n: "01",
    title: "Choisis un match",
    text: "5v5, 7v7 ou 9v9 — filtre par jour, quartier et niveau. Y a toujours un match pour toi.",
  },
  {
    n: "02",
    title: "Réserve",
    text: "Avec ton compte, c'est un clic : ta place est payée avec ton portefeuille et confirmée tout de suite. Sinon, on réserve pour toi sur WhatsApp.",
  },
  {
    n: "03",
    title: "Pointe-toi",
    text: "Arrive 10 min avant avec tes crampons. Les équipes, le ballon, les chasubles : c'est nous.",
  },
];


export default async function HomePage() {
  const [allUpcoming, results, team, drawStatus, winners, photos] = await Promise.all([
    getUpcomingMatches(),
    getRecentResults(4),
    getTeamOfMonth(),
    getDrawStatus(),
    getDrawWinners(1),
    getSitePhotos(8),
  ]);
  const upcoming = allUpcoming.slice(0, 3);
  const openMatches = allUpcoming.filter((m) => !isFull(m));
  const minPrice = allUpcoming.length > 0 ? Math.min(...allUpcoming.map((m) => m.priceMad)) : null;
  const pitchCount = new Set(allUpcoming.map((m) => m.pitch)).size;
  const formats = ["5v5", "7v7", "9v9"].filter((f) => allUpcoming.some((m) => m.format === f));

  return (
    <>
      <PageSeo page="home" schema={[businessSchema(), websiteSchema(), faqSchema(FAQ)]} />
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #1E8E5A 1px, transparent 1px), linear-gradient(to bottom, #1E8E5A 1px, transparent 1px)",
            backgroundSize: "56px 56px",
          }}
        />
        <div className="container-page relative grid items-end gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_24rem] lg:py-28">
          <div>
            <h1 className="eyebrow">Matchs de foot à Marrakech</h1>
            <p className="headline mt-4 text-[22vw] sm:text-[11rem] lg:text-[8.5rem] xl:text-[9.5rem]">
              Aji tl3ab<span className="text-primary">.</span>
            </p>
            <p className="mt-6 max-w-xl text-lg text-ink-muted sm:text-xl">
              Rejoins des matchs <strong className="text-ink">5v5, 7v7 et 9v9</strong> partout à Marrakech.
              Seul ou avec tes potes, tu réserves ta place, on s&apos;occupe du terrain et des équipes.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link href="/jouer" className="btn-primary px-8 py-4 text-base">
                Réserve ta place
              </Link>
              <a href="#comment-ca-marche" className="btn-ghost px-8 py-4 text-base">
                Kifach ? Comment ça marche
              </a>
            </div>
          </div>

          <HeroVisual photo={photos[0]} matches={allUpcoming} />
        </div>
      </section>

      {/* Quick facts */}
      {allUpcoming.length > 0 && (
        <section className="container-page -mt-px pt-10 sm:pt-12" aria-label="En bref">
          <InfoStrip
            items={[
              { icon: "cash", label: "Prix", value: minPrice !== null ? `Dès ${minPrice} MAD / joueur` : "Sur chaque match" },
              { icon: "ball", label: "Formats", value: formats.join(" · ") },
              { icon: "pin", label: "Terrains", value: `${pitchCount} ${pitchCount > 1 ? "terrains" : "terrain"} à Marrakech` },
              { icon: "calendar", label: "À venir", value: `${openMatches.length} ${openMatches.length > 1 ? "matchs ouverts" : "match ouvert"}` },
            ]}
          />
        </section>
      )}

      {/* How it works */}
      <section id="comment-ca-marche" className="container-page scroll-mt-20 py-12 sm:py-24">
        <p className="eyebrow">Comment ça marche</p>
        <h2 className="headline mt-3 text-4xl sm:text-7xl">3 étapes, c&apos;est tout</h2>
        <ol className="mt-8 grid gap-3 sm:mt-10 sm:gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="card grid grid-cols-[auto_1fr] gap-x-4 p-5 sm:block sm:p-6">
              <span className="headline row-span-2 text-4xl text-primary sm:text-6xl">{s.n}</span>
              <h3 className="headline text-2xl sm:mt-4 sm:text-3xl">{s.title}</h3>
              <p className="mt-1 text-sm text-ink-muted sm:mt-2 sm:text-base">{s.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* The newest photo is in the hero; the strip shows the others. */}
      <PhotoStrip photos={photos.slice(1)} />

      {/* Upcoming matches */}
      <section className="border-y border-line bg-canvas-deep">
        <div className="container-page py-12 sm:py-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Prochains matchs</p>
              <h2 className="headline mt-3 text-4xl sm:text-7xl">Ça joue bientôt</h2>
            </div>
            <Link href="/jouer" className="inline-flex min-h-11 items-center text-sm font-bold uppercase tracking-wide text-primary hover:underline">
              Voir tous les matchs →
            </Link>
          </div>
          {upcoming.length > 0 ? (
            <UpcomingCards matches={upcoming} countIds={allUpcoming.slice(0, NEXT_MATCH_CANDIDATES).map((m) => m.id)} />
          ) : (
            <EmptyState
              className="mt-10"
              title="Nouveaux matchs très bientôt"
              text="Les prochains créneaux arrivent. Laisse-nous ton WhatsApp, on te prévient dès qu'ils sont en ligne."
            >
              <MatchAlertButton />
            </EmptyState>
          )}
        </div>
      </section>

      {/* Results history */}
      {results.length > 0 && (
        <section id="historique" className="container-page scroll-mt-20 pt-12 sm:pt-24">
          <p className="eyebrow">Historique</p>
          <h2 className="headline mt-3 text-4xl sm:text-7xl">Derniers résultats</h2>
          <p className="mt-4 max-w-xl text-ink-muted">Chkoun rbe7 ? Les scores des derniers matchs et les joueurs élus par leurs coéquipiers.</p>
          <ResultsGrid results={results} phoneLimit={2} />
          <Link href="/jouer/historique" className="mt-4 inline-flex min-h-11 items-center text-sm font-bold uppercase tracking-wide text-primary hover:underline sm:hidden">
            Tous les résultats →
          </Link>
        </section>
      )}

      {/* Community: team of the month + monthly draw */}
      {isSupabaseConfigured && (
        <section className="container-page space-y-4 pt-12 sm:pt-24">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Communauté</p>
              <h2 className="headline mt-3 text-4xl sm:text-7xl">Joue, vote, gagne</h2>
            </div>
            <Link href="/classement" className="inline-flex min-h-11 items-center text-sm font-bold uppercase tracking-wide text-primary hover:underline">
              Voir le classement →
            </Link>
          </div>
          <TeamOfMonth initial={team} />
          <DrawInfo compact initialStatus={drawStatus} initialWinners={winners} />
        </section>
      )}

      {/* Kids + Merch teasers */}
      <section className="container-page grid gap-4 py-12 sm:py-24 md:grid-cols-2">
        <Link href="/kids" className="card group relative overflow-hidden p-6 transition hover:border-primary sm:p-10">
          <p className="eyebrow">Enfants · La fierté de demain</p>
          <h2 className="headline mt-3 text-4xl sm:text-6xl">
            Sghar f l&apos;3mer, <span className="text-primary">kbar</span> f terrain
          </h2>
          <p className="mt-4 max-w-sm text-ink-muted">
            Matchs et activités encadrés pour les 5–14 ans. Vous réservez, vous les amenez, on s&apos;occupe du reste.
          </p>
          <span className="mt-5 inline-block text-sm font-bold uppercase tracking-wide text-primary group-hover:underline sm:mt-8">
            Découvrir les activités →
          </span>
        </Link>
        <Link href="/merch" className="group relative overflow-hidden rounded-2xl bg-forest p-6 text-white transition hover:bg-forest-light sm:p-10">
          <p className="eyebrow text-highlight">L7wayej</p>
          <h2 className="headline mt-3 text-4xl sm:text-6xl">
            Porte les <span className="text-highlight">couleurs</span>
          </h2>
          <p className="mt-4 max-w-sm opacity-80">
            Maillots des grands clubs en stock, de S à XL. Commande sur WhatsApp, paiement à la livraison.
          </p>
          <span className="mt-5 inline-block text-sm font-bold uppercase tracking-wide text-highlight group-hover:underline sm:mt-8">
            Voir la boutique →
          </span>
        </Link>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 border-t border-line">
        <div className="container-page grid gap-8 py-12 sm:gap-10 sm:py-24 lg:grid-cols-[1fr_2fr]">
          <div>
            <p className="eyebrow">FAQ</p>
            <h2 className="headline mt-3 text-4xl sm:text-7xl">Des questions ?</h2>
            <p className="mt-4 text-ink-muted">Ma l9itich jawab ? Écris-nous directement.</p>
            <a
              href={whatsappLink("Salam, 3ndi wa7d so2al :")}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-ghost mt-6"
            >
              Poser une question
            </a>
          </div>
          <div className="divide-y divide-line border-y border-line">
            {FAQ.map((f) => (
              <details key={f.q} className="group py-5">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <span className="headline text-3xl text-primary transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-ink-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <RelatedLinks page="home" title="Aussi chez AJI TL3AB" className="container-page border-t border-line py-16 sm:py-20" />
    </>
  );
}
