export function StatCards({
  items,
}: {
  items: { label: string; value: string; hint?: string }[];
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="panel p-5">
          <div className="text-xs uppercase tracking-[0.16em] text-steel">
            {item.label}
          </div>
          <div className="mt-2 font-[family-name:var(--font-display)] text-3xl text-paper-bright">
            {item.value}
          </div>
          {item.hint && (
            <div className="mt-2 text-xs text-steel">{item.hint}</div>
          )}
        </div>
      ))}
    </div>
  );
}
