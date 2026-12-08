/**
 * Entrada «/»: elige el idioma (el guardado o el del navegador) y redirige
 * sin esperar a React. Sin JS, ofrece los cuatro enlaces.
 */
const pick = `(function(){var l=['es','pt','en','ar'],s;try{s=localStorage.getItem('ovk-lang')}catch(e){}if(l.indexOf(s)<0){var n=(navigator.languages||[navigator.language||'es']);s='es';for(var i=0;i<n.length;i++){var c=String(n[i]).slice(0,2).toLowerCase();if(l.indexOf(c)>-1){s=c;break}}}location.replace('/'+s+location.search+location.hash)})();`;

export default function RootRedirect() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: pick }} />
      <noscript>
        <nav style={{ fontFamily: "sans-serif", padding: 32, display: "flex", gap: 24 }}>
          <a href="/es">Español</a>
          <a href="/pt">Português</a>
          <a href="/en">English</a>
          <a href="/ar">العربية</a>
        </nav>
      </noscript>
    </>
  );
}
