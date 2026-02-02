type ChecklistCardProps = {
  items: string[];
};

export default function ChecklistCard({ items }: ChecklistCardProps) {
  return (
    <div className="rounded-3xl border border-black/10 bg-white/80 p-6 text-sm text-[var(--ink-muted)]">
      <h4 className="text-base font-semibold text-[var(--foreground)]">
        Upload checklist
      </h4>
      <ul className="mt-3 grid gap-2">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
