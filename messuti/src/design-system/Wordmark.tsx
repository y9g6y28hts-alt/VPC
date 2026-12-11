/** Logotipo PROVISIONAL compuesto en texto. Se reemplaza por el logo vectorial oficial de MESSUTI. */
export function Wordmark({ sub }: { sub?: string }) {
  return (
    <span className="wordmark" data-provisional-brand="true">
      MESSUTI{sub ? <small>{sub}</small> : null}
    </span>
  );
}
