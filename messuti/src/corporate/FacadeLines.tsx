/**
 * Ritmo de fachada abstracto (líneas verticales y horizontales) dibujado con SVG.
 * Gráfico decorativo: no representa ningún edificio.
 */
export function FacadeLines({ columns = 28, rows = 18 }: { columns?: number; rows?: number }) {
  const w = 1000;
  const h = 1200;
  const xs = Array.from({ length: columns + 1 }, (_, i) => (i / columns) * w);
  const ys = Array.from({ length: rows + 1 }, (_, i) => (i / rows) * h);
  return (
    <svg className="facade-lines" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
      {ys.map((y, i) => (
        <line key={`h${i}`} x1={0} x2={w} y1={y} y2={y} style={{ animationDelay: `${i * 40}ms` }} className="facade-lines__h" />
      ))}
      {xs.map((x, i) => (
        <line key={`v${i}`} x1={x} x2={x} y1={0} y2={h} style={{ animationDelay: `${300 + i * 35}ms` }} className={i % 4 === 0 ? "facade-lines__v facade-lines__v--major" : "facade-lines__v"} />
      ))}
    </svg>
  );
}
