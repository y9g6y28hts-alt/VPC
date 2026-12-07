type Props = { index: string; label: string; className?: string };

/** Rótulo de capítulo: cruz de replanteo, índice y nombre en monoespaciada. */
export function Eyebrow({ index, label, className = "" }: Props) {
  return (
    <p className={`micro flex items-center gap-3 ${className}`} data-eyebrow>
      <span className="cross" aria-hidden="true" />
      <span className="opacity-60">({index})</span>
      <span>{label}</span>
    </p>
  );
}
