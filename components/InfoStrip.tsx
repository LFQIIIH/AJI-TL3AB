import { Icon, type IconName } from "@/components/Icons";

export type InfoItem = { icon: IconName; label: string; value: string };

/** Key facts at a glance: icon + small label + bold value. */
export default function InfoStrip({ items, className = "" }: { items: InfoItem[]; className?: string }) {
  return (
    <ul
      className={`grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 sm:[&>*:last-child:nth-child(odd)]:col-span-2 ${
        items.length === 5 ? "lg:grid-cols-5 lg:[&>*:last-child:nth-child(odd)]:col-span-1" : "lg:grid-cols-4"
      } ${className}`}
    >
      {items.map((item) => (
        <li key={item.label} className="flex items-center gap-3 bg-surface px-4 py-3 sm:items-start sm:p-5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-highlight text-highlight-ink">
            <Icon name={item.icon} className="h-5 w-5" />
          </span>
          <p className="min-w-0">
            <span className="block text-xs font-semibold uppercase tracking-wide text-ink-muted">{item.label}</span>
            <span className="mt-0.5 block font-semibold leading-snug">{item.value}</span>
          </p>
        </li>
      ))}
    </ul>
  );
}
