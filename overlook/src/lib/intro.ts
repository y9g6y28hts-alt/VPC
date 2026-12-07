/**
 * Sincroniza la apertura cinematográfica con el resto de la página.
 * - reveal: la pantalla de apertura empieza a abrirse (la portada entra).
 * - done: la apertura terminó y se retiró del DOM.
 */
type Listener = () => void;

function createSignal() {
  let fired = false;
  const listeners = new Set<Listener>();
  return {
    get fired() {
      return fired;
    },
    on(listener: Listener) {
      if (fired) {
        listener();
        return () => {};
      }
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    fire() {
      if (fired) return;
      fired = true;
      listeners.forEach((listener) => listener());
      listeners.clear();
    },
  };
}

export const introReveal = createSignal();
export const introDone = createSignal();
