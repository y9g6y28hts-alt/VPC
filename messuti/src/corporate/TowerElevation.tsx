/** Alzado abstracto de una torre. ILUSTRATIVO: no representa MESSUTI ONE. */
export function TowerElevation() {
  const slabs = Array.from({ length: 22 }, (_, i) => i);
  return (
    <svg className="tower-elev" viewBox="0 0 400 600" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="te-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b1a18" />
          <stop offset="0.65" stopColor="#3a3027" />
          <stop offset="1" stopColor="#8c6b45" />
        </linearGradient>
        <linearGradient id="te-glass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#2a2723" />
          <stop offset="0.5" stopColor="#4a4038" />
          <stop offset="1" stopColor="#201e1b" />
        </linearGradient>
      </defs>
      <rect width="400" height="600" fill="url(#te-sky)" />
      <g transform="translate(140 70)">
        {slabs.map((i) => (
          <g key={i} transform={`translate(0 ${i * 21})`}>
            <rect width="120" height="17" fill="url(#te-glass)" />
            <rect y="17" width="120" height="4" fill="#d9d2c6" opacity="0.9" />
            {i % 3 === 1 ? <rect x={14 + ((i * 37) % 80)} y="4" width="14" height="10" fill="#e9c48d" opacity="0.75" /> : null}
          </g>
        ))}
        <rect x="-18" y={22 * 21} width="156" height="40" fill="#d9d2c6" />
      </g>
      <rect y="572" width="400" height="28" fill="#141312" />
    </svg>
  );
}
