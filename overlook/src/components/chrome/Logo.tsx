/** Marca: un punto sobre el horizonte, el lugar desde donde se mira. */
export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 22 22" width="22" height="22" aria-hidden="true" focusable="false">
      <line x1="1" y1="15.5" x2="21" y2="15.5" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="11" cy="8" r="2.9" fill="var(--color-signal)" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`logo-word ${className}`} data-logo-word>
      OVERLOOK
    </span>
  );
}
