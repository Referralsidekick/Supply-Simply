import { cn } from "@/lib/utils";

export function BrandMark({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span className="relative grid h-10 w-10 place-items-center rounded-xl bg-signal text-white shadow-[0_10px_30px_rgba(232,93,4,0.35)]">
        <span className="absolute inset-0 rounded-xl animate-pulse-ring" />
        <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="none">
          <path
            d="M7 12c2.8-4.5 7.2-4.5 10 0"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M12 7v10M9.5 17.5 12 20l2.5-2.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {!compact && (
        <div className="leading-tight">
          <div className="font-[family-name:var(--font-display)] text-lg tracking-tight text-paper-bright">
            Referral Sidekick
          </div>
          <div className="text-xs uppercase tracking-[0.18em] text-steel">
            for the trades
          </div>
        </div>
      )}
    </div>
  );
}
