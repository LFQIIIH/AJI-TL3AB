import Image from "next/image";
import type { Match } from "@/data/matches";
import type { SitePhoto } from "@/lib/site-photos";
import NextMatchCard from "@/components/home/NextMatchCard";

/**
 * Right side of the homepage hero.
 * - With a photo (newest one from /admin/photos): the photo, with the next match on top of it.
 * - Without: the next match card, or a drawn pitch when no match is announced yet.
 */
export default function HeroVisual({ photo, matches }: { photo?: SitePhoto; matches: Match[] }) {
  if (photo) {
    return (
      <div className="relative">
        <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-canvas-deep shadow-xl shadow-forest/20 lg:aspect-[4/5]">
          <Image
            src={photo.url}
            alt="Match AJI TL3AB sur un terrain à Marrakech"
            fill
            priority
            sizes="(min-width: 1024px) 24rem, 100vw"
            className="object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-forest/60 via-transparent to-transparent" />
        </div>
        <div className="relative -mt-20 px-3 sm:px-5">
          <NextMatchCard matches={matches} />
        </div>
      </div>
    );
  }
  if (matches.length > 0) return <NextMatchCard matches={matches} />;
  return <PitchPanel />;
}

/** Decorative pitch (seen from above) when there's no photo and no match yet. */
function PitchPanel() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-forest p-6 text-white shadow-xl shadow-forest/20">
      <svg viewBox="0 0 200 130" aria-hidden="true" className="w-full text-highlight/40" fill="none" stroke="currentColor" strokeWidth="1.2">
        <rect x="4" y="4" width="192" height="122" rx="3" />
        <line x1="100" y1="4" x2="100" y2="126" />
        <circle cx="100" cy="65" r="16" />
        <rect x="4" y="38" width="22" height="54" />
        <rect x="174" y="38" width="22" height="54" />
        <circle cx="128" cy="52" r="3.5" fill="#C7F36B" stroke="none" className="motion-safe:animate-[hero-ball_6s_ease-in-out_infinite]" />
      </svg>
      <p className="eyebrow mt-5 text-highlight">5v5 · 7v7 · 9v9</p>
      <p className="headline mt-2 text-3xl">Terrain, ballon, équipes : fournis</p>
      <p className="mt-2 text-sm text-white/70">Tu viens seul ou avec tes potes, on fait les équipes sur place.</p>
    </div>
  );
}
