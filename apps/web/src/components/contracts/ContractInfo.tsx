export function ContractInfo({ label, value }: { label: string; value: string }) {
  return (
    <article className="card p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ink/50">{label}</p>
      <p className="mt-2 text-sm font-semibold">{value}</p>
    </article>
  );
}
