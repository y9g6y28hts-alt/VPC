// Recorrido MESSUTI ONE, grabado cuadro a cuadro. Uso: node tour.js <p1|p2|p3|p4|mobile>
const { Recorder } = require('./rec.js');
const OUT = __dirname + '/seg';
require('fs').mkdirSync(OUT, { recursive: true });

const READY = () => document.fonts.status === 'loaded' && [...document.images].filter((i) => i.loading !== 'lazy').every((i) => i.complete);
const READY_BX = () => !!document.querySelector('.bx[data-status=ready]');
const READY_U3D = () => !!document.querySelector('.u3d[data-status=ready]');
const READY_STORY = () => !!document.querySelector('.story__poster[data-hidden]');

async function storyTo(r, f, sec) {
  const from = await r.page.evaluate(() => { const s = document.querySelector('.story'); return (scrollY - (s.getBoundingClientRect().top + scrollY)) / (s.offsetHeight - innerHeight); });
  const n = Math.max(1, Math.round(sec * 30));
  const e = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  for (let i = 1; i <= n; i++) {
    const k = from + (f - from) * e(i / n);
    await r.page.evaluate((k) => { const s = document.querySelector('.story'); const top = s.getBoundingClientRect().top + scrollY; scrollTo(0, top + k * (s.offsetHeight - innerHeight)); }, k);
    await r.frame();
  }
}

const P = {
  // 01 corporativo → 02 portada y relato
  async p1(r) {
    await r.goto('/es', READY, 1.2);
    r.open('01-corporativo'); await r.cursor(true); await r.page.mouse.move(1180, 640); r.mouse = [1180, 640];
    await r.hold(0.8);
    await r.caption('01 · Sitio corporativo', 'MESSUTI INVESTMENTS presenta su identidad, su visión y sus desarrollos.', 'Textos institucionales provisionales, a validar con la empresa.', 'm r w');
    await r.hold(1.2); await r.moveTo(1040, 420, 1.8); await r.waitCaption();
    await r.caption('01 · Sitio corporativo', 'Los principios que guían cada proyecto: arquitectura, visión, calidad y seriedad.', '', 'r w');
    await r.scrollTo(900, 2.4); await r.hold(1.2);
    await r.safe('hover principio', async () => { await r.moveTo(560, 640, 1.2); await r.hold(0.6); await r.moveTo(1180, 640, 1.4); });
    await r.waitCaption();
    await r.caption('01 · Sitio corporativo', 'La cartera de desarrollos, preparada para sumar proyectos sin rediseñar el sitio.', '', 'r w');
    await r.scrollTo(1660, 2.6); await r.hold(1.5); await r.waitCaption();
    await r.caption('01 · Sitio corporativo', 'Consultas de inversión y contacto institucional.', 'Español, inglés y portugués.', 'r w');
    await r.scrollTo(2745, 2.4); await r.hold(1.6); await r.scrollTo(3328, 2.2); await r.hold(1.4); await r.waitCaption();
    await r.caption('01 · Sitio corporativo', 'Desde el sitio corporativo se entra al showroom de MESSUTI ONE.', '', 'm r w');
    await r.scrollTo(0, 3.0); await r.hold(1.2);
    await r.safe('cta showroom', async () => {
      await r.click('.c-hero__actions .btn >> nth=0', { pre: 0.5, post: 0 });
    });
    await r.uncaption();
    await r.until(() => location.pathname.endsWith('/messuti-one'), 15); await r.hold(0.4);
    await r.cursor(false);
    // 02 portada: la apertura corre sola; luego el relato por scroll
    r.open('02-portada');
    await r.until(() => !document.querySelector('.intro'), 20);
    await r.hold(1.6); await r.cursor(true);
    await r.caption('02 · Portada', 'MESSUTI ONE en 3D, al atardecer: la entrada al showroom.', 'Modelo conceptual de demostración: no es el edificio aprobado.', 't r w');
    await r.hold(2.2); await r.moveTo(980, 520, 1.6); await r.waitCaption();
    await r.caption('02 · Relato', 'Al desplazarse, la cámara se acerca a la torre.', '', 't r w');
    await storyTo(r, 0.16, 5.5); await r.hold(1.5); await r.waitCaption();
    await r.caption('02 · Relato', 'La torre se abre en un corte: cada nivel se ve como una maqueta.', '', 't r w');
    await storyTo(r, 0.3, 5.5); await r.hold(1.8); await r.waitCaption();
    await r.caption('02 · Relato', 'La maqueta gira y pasa del blanco a los materiales.', '', 't r w');
    await storyTo(r, 0.47, 6.5); await r.hold(1.8); await r.waitCaption();
    await r.caption('02 · Relato', 'Después, un recorrido por los ambientes, cada uno con su tarjeta de datos.', 'Interiores ilustrativos del modelo conceptual.', 't r w');
    await storyTo(r, 0.62, 4.5); await r.hold(2.2); await storyTo(r, 0.72, 3.5); await r.hold(2.2); await storyTo(r, 0.84, 3.5); await r.hold(2.2); await r.waitCaption();
    await r.caption('02 · Relato', 'Al final del relato se pasa a explorar el edificio.', '', 't r w');
    await storyTo(r, 1, 4.5); await r.hold(1.5);
    await r.waitCaption(); await r.uncaption(); await r.hold(0.6);
  },

  // 03 edificio → 04 planta
  async p2(r) {
    await r.goto('/es/messuti-one/edificio', READY_BX, 2.5);
    r.open('03-edificio'); await r.cursor(true); await r.page.mouse.move(900, 600); r.mouse = [900, 600];
    await r.hold(1);
    await r.caption('03 · Edificio', 'La torre en su entorno: se puede girar, acercar y elegir un nivel.', '', 'm');
    await r.hold(2.5); await r.waitCaption();
    await r.caption('03 · Edificio', 'Tres luces para ver la torre: día, atardecer y noche.', '', 'm');
    await r.safe('vistas', async () => {
      await r.click('.bx__views button:nth-child(1)'); await r.hold(2.6);
      await r.click('.bx__views button:nth-child(3)'); await r.hold(2.6);
      await r.click('.bx__views button:nth-child(2)'); await r.hold(1.6);
    });
    await r.waitCaption();
    await r.caption('03 · Edificio', 'Arrastrando, la cámara gira alrededor de la torre.', '', 'm');
    await r.safe('girar', async () => { await r.drag(860, 420, 1080, 430, 2.2); await r.hold(0.8); await r.drag(1080, 430, 760, 420, 2.4); await r.hold(1); });
    await r.safe('reencuadre', async () => { await r.click('.bx__tools button >> nth=-1'); await r.hold(1.8); });
    await r.waitCaption();
    await r.caption('03 · Edificio', 'El selector muestra cada nivel con el estado de sus unidades.', 'Estados de demostración hasta tener la tabla oficial.', 'm');
    await r.safe('selector', async () => {
      await r.moveToSel('.bx__rail li:nth-child(8) button', 1.2); await r.hold(1.2);
      await r.moveToSel('.bx__rail li:nth-child(5) button', 0.9); await r.hold(1.2);
      await r.click('.bx__rail li:nth-child(6) button'); await r.hold(2.8);
    });
    await r.waitCaption();
    await r.caption('03 · Edificio', 'El nivel elegido se ilumina en la torre y lleva a su planta.', '', 'm');
    await r.hold(1.5);
    await r.safe('ver planta', async () => { await r.click('.level-panel__cta', { pre: 0.5, post: 0 }); });
    await r.uncaption();
    await r.until(() => location.pathname.includes('/pisos/') && !!document.querySelector('.plan__hit'), 15); await r.hold(1.2);
    // 04 planta
    r.open('04-planta');
    await r.caption('04 · Planta', 'Cada unidad del nivel, con su estado y su tipología.', 'Distribución ilustrativa: no es el plano oficial.', 'b r w');
    await r.safe('hover unidades', async () => {
      for (const k of [0, 1, 3]) { await r.moveToSel(`.plan__hit >> nth=${k}`, 1.1); await r.hold(1.3); }
    });
    await r.waitCaption();
    await r.caption('04 · Planta', 'La planta se acerca con la rueda y se desplaza arrastrando.', '', 'b r w');
    await r.safe('zoom', async () => {
      const vp = await r.box('.floor__viewport');
      await r.wheel(-420, 1.4, vp.x + vp.width * 0.42, vp.y + vp.height * 0.45); await r.hold(1);
      await r.drag(vp.x + vp.width * 0.42, vp.y + vp.height * 0.45, vp.x + vp.width * 0.58, vp.y + vp.height * 0.38, 1.6); await r.hold(1);
      await r.click('.floor__tools button:nth-child(3)'); await r.hold(1.6);
    });
    await r.waitCaption();
    await r.caption('04 · Planta', 'Al tocar una unidad se abre su ficha rápida.', '', 'b r w');
    await r.safe('ficha rapida', async () => { await r.click('.plan__hit >> nth=2'); await r.hold(3); });
    await r.waitCaption();
    await r.caption('04 · Planta', 'El selector lateral cambia de nivel, incluida la planta baja.', '', 'b r w');
    await r.safe('cambio nivel', async () => {
      await r.click('.unit-sheet button[aria-label]'); await r.hold(0.8);
      const before = await r.page.evaluate(() => location.pathname);
      await r.click('.level-rail a:has-text("PB")', { post: 0 }); await r.until(`location.pathname !== ${JSON.stringify(before)}`, 8); await r.hold(3.2);
      await r.click('.level-rail a:has-text("07")', { post: 0 }); await r.until(() => location.pathname.endsWith('/07') && !!document.querySelector('.plan__hit'), 8); await r.hold(1.6);
    });
    await r.waitCaption();
    await r.caption('04 · Planta', 'Unidad 07B: de la ficha rápida a la ficha completa.', '', 'b r w');
    await r.safe('07B', async () => { await r.click('.plan__hit[aria-label^="Unidad 07B"]'); await r.hold(2.4); await r.click('.unit-sheet .btn--line', { pre: 0.4, post: 0 }); });
    await r.uncaption();
    await r.until(() => location.pathname.includes('/unidades/07B'), 12); await r.hold(1.2);
  },

  // 05 ficha → 06 unidad modelo
  async p3(r) {
    await r.goto('/es/messuti-one/unidades/07B', READY, 2);
    r.open('05-ficha'); await r.cursor(true); await r.page.mouse.move(1200, 520); r.mouse = [1200, 520];
    await r.hold(0.8);
    await r.caption('05 · Ficha de unidad', 'Cada unidad tiene su ficha: datos, galería, planos y recorrido.', 'Superficies, precio y orientación: a confirmar.', 'r w y232');
    await r.hold(2.4); await r.waitCaption();
    await r.caption('05 · Ficha de unidad', 'La galería avanza con flechas, miniaturas o teclado.', '', 'r w y232');
    await r.safe('galeria', async () => { await r.click('.gallery__nav--next'); await r.hold(2.2); await r.click('.gallery__nav--next'); await r.hold(2.2); await r.page.keyboard.press('ArrowRight'); await r.hold(2.2); });
    await r.waitCaption();
    await r.caption('05 · Ficha de unidad', 'Planta 3D: la unidad amoblada, para girar y acercar.', '', 'r w y232');
    await r.safe('planta 3d', async () => {
      await r.click('.viewer__tabs button:has-text("Planta 3D")', { post: 0 });
      await r.until(READY_U3D, 20); await r.hold(1.4);
      await r.drag(820, 520, 1040, 500, 2.4); await r.hold(1.6);
    });
    await r.waitCaption();
    await r.caption('05 · Ficha de unidad', 'Plano amoblado y ubicación de la unidad dentro del nivel.', 'Sin medidas hasta tener el plano oficial.', 'r w y232');
    await r.safe('planos', async () => { await r.click('.viewer__tabs button:has-text("Planos")'); await r.hold(3.5); });
    await r.waitCaption();
    await r.caption('05 · Ficha de unidad', 'Recorrido en tiempo real: se avanza tocando los puntos del piso.', 'Escena 3D del modelo conceptual, no una foto 360°.', 'r w y232');
    await r.safe('recorrido', async () => {
      await r.click('.viewer__tabs button:has-text("Recorrido")', { post: 0 });
      await r.until(READY_U3D, 20); await r.hold(2.2);
      await r.drag(900, 500, 700, 490, 2.4); await r.hold(1.4);
      await r.click('.u3d__strip li:nth-child(3) button'); await r.hold(3.6);
      await r.click('.spot:not([data-hidden]) >> nth=0'); await r.hold(3.6);
    });
    await r.waitCaption();
    await r.caption('05 · Ficha de unidad', 'Compartir copia el enlace de la unidad con la vista elegida.', '', 'r w y232');
    await r.safe('compartir', async () => { await r.click('.unit-panel__row button'); await r.hold(2.6); });
    await r.waitCaption(); await r.uncaption(); await r.hold(0.5);
    // 06 unidad modelo
    await r.goto('/es/messuti-one/unidad-modelo?tipologia=C', READY_U3D, 2);
    r.open('06-unidad-modelo'); await r.cursor(true);
    await r.caption('06 · Unidad modelo', 'La unidad modelo recorre cada tipología de punta a punta.', 'Tipologías ilustrativas del modelo conceptual.', 'b r w');
    await r.hold(2.5);
    await r.safe('modelo strip', async () => { await r.click('.u3d__strip li:nth-child(2) button'); await r.hold(3.8); });
    await r.waitCaption();
    await r.caption('06 · Unidad modelo', 'El selector cambia de tipología y la unidad se carga de nuevo para recorrerla.', '', 'b r w');
    await r.safe('modelo tipologia', async () => {
      await r.click('.model-unit__typ a:has-text("Tipo A")', { post: 0.3 });
      await r.until(() => !location.search.includes('tipologia') && !!document.querySelector('.u3d[data-status=ready]'), 20); await r.hold(3.2);
    });
    await r.waitCaption(); await r.uncaption(); await r.hold(0.5);
  },

  // 07 unidades · 08 ubicación · 09 menú · 10 consulta · 11 idiomas
  async p4(r) {
    await r.goto('/es/messuti-one/unidades', READY, 1.2);
    r.open('07-unidades'); await r.cursor(true); await r.page.mouse.move(1200, 420); r.mouse = [1200, 420];
    await r.hold(0.8);
    await r.caption('07 · Unidades', 'Listado de unidades con un resumen por tipología.', 'Precios y disponibilidad: a confirmar.', 't r w');
    await r.hold(1.6); await r.scrollTo(520, 2.4); await r.hold(1.4); await r.waitCaption();
    await r.caption('07 · Unidades', 'Los filtros se combinan y quedan guardados en la dirección.', '', 't r w');
    await r.safe('filtros', async () => {
      await r.click('.chip-btn:has-text("07")'); await r.hold(2.2);
      await r.click('.typ-card >> nth=1'); await r.hold(2.4);
      await r.click('.filters__head button'); await r.hold(1.8);
    });
    await r.waitCaption(); await r.uncaption(); await r.hold(0.4);

    await r.goto('/es/messuti-one/ubicacion', READY, 0.3);
    r.open('08-ubicacion'); await r.cursor(true);
    await r.caption('08 · Ubicación', 'Vuelo de entrada sobre el mapa, del país a la ciudad.', 'El marcador indica el centro de la ciudad hasta tener la dirección exacta.', 't w');
    await r.hold(6.5);
    await r.safe('pasos mapa', async () => { await r.click('.map__steps button:nth-child(1)'); await r.hold(2.8); await r.click('.map__steps button:nth-child(3)'); await r.hold(3); });
    await r.waitCaption();
    await r.caption('08 · Ubicación', 'El mapa se arrastra y se acerca como cualquier mapa.', '', 't w');
    await r.safe('arrastre mapa', async () => { const mp = await r.box('.map__svg'); await r.drag(mp.x + mp.width * 0.45, mp.y + mp.height * 0.5, mp.x + mp.width * 0.56, mp.y + mp.height * 0.44, 1.8); await r.hold(1.6); });
    await r.waitCaption();
    await r.caption('09 · Menú', 'El menú lateral reúne todas las secciones del showroom.', '', 'b r w');
    await r.safe('menu', async () => { await r.click('.sr-menu-btn'); await r.hold(2.6); });
    await r.waitCaption();
    await r.caption('09 · Menú', 'Las secciones sin material oficial dicen qué falta, sin inventar contenido.', '', 'b r w');
    await r.safe('amenities', async () => {
      await r.click('.side-menu__item[href$="/amenities"]', { post: 0 }); await r.until(() => location.pathname.endsWith('/amenities'), 10); await r.hold(3.2);
      await r.click('.sr-menu-btn'); await r.hold(1.4);
      await r.click('.side-menu__item[href$="/avance-de-obra"]', { post: 0 }); await r.until(() => location.pathname.endsWith('/avance-de-obra'), 10); await r.hold(3.2);
    });
    await r.waitCaption(); await r.uncaption(); await r.hold(0.4);

    await r.goto('/es/messuti-one/unidades/07B', READY, 1);
    r.open('10-consulta'); await r.cursor(true);
    await r.caption('10 · Consulta', 'Desde una unidad, la consulta llega con su contexto.', '', 't r w');
    await r.hold(1.2);
    await r.safe('a contacto', async () => { await r.click('.unit-panel__actions a[href*="contacto"]', { post: 0 }); await r.until(() => location.pathname.endsWith('/contacto') && !!document.querySelector('form'), 12); await r.hold(2.2); });
    await r.waitCaption();
    await r.caption('10 · Consulta', 'El formulario revisa cada campo antes de enviar.', '', 't r w');
    await r.safe('vacio', async () => { await r.click('form button[type=submit]'); await r.hold(2.4); });
    await r.safe('tipeo', async () => {
      await r.click('form input[name=name]', { pre: 0.2, post: 0.1 }); await r.typeText('form input[name=name]', 'María Pérez', 12);
      await r.click('form input[name=email]', { pre: 0.2, post: 0.1 }); await r.typeText('form input[name=email]', 'maria@ejemplo.com', 14);
      await r.click('form textarea[name=message]', { pre: 0.2, post: 0.1 }); await r.typeText('form textarea[name=message]', 'Quisiera recibir información de MESSUTI ONE.', 18);
      await r.click('form input[name=consent]'); await r.hold(1.4);
    });
    await r.waitCaption();
    await r.caption('10 · Consulta', 'Sin la base de datos conectada, avisa que no pudo enviar: nunca simula un envío.', 'Se activa al conectar el servicio de consultas.', 't r w');
    await r.safe('enviar', async () => { await r.click('form button[type=submit]'); await r.hold(4); });
    await r.waitCaption(); await r.uncaption(); await r.hold(0.4);

    await r.goto('/en/messuti-one/edificio', READY_BX, 2.5);
    r.open('11a-idiomas'); await r.cursor(false);
    await r.caption('11 · Idiomas', 'Todo el showroom funciona en español, inglés y portugués.', 'Acá, el edificio en inglés.', 'm');
    await r.hold(3); await r.waitCaption(); await r.uncaption(); await r.hold(0.6);
    await r.goto('/pt/messuti-one/pisos/12', READY, 0.8);
    r.open('11b-idiomas'); await r.cursor(false);
    await r.caption('11 · Idiomas', 'Y la planta del nivel 12, en portugués.', '', 'b r w');
    await r.hold(2); await r.waitCaption(); await r.uncaption(); await r.hold(0.6);
  },

  async mobile(r) {
    await r.goto('/es/messuti-one', READY_STORY, 1);
    await r.page.evaluate(() => sessionStorage.setItem('messuti-one-intro', '1'));
    await r.goto('/es/messuti-one', READY_STORY, 2);
    r.open('m1-portada'); await r.cursor(true);
    await r.caption('Celular · Portada', 'La portada y el relato se adaptan a la pantalla vertical.');
    await r.hold(2.5); await storyTo(r, 0.3, 5); await r.hold(1.5); await storyTo(r, 0.62, 5); await r.hold(1.8);
    await r.waitCaption(); await r.uncaption();
    await r.goto('/es/messuti-one/edificio', READY_BX, 2.5);
    r.open('m2-edificio'); await r.cursor(true);
    await r.caption('Celular · Edificio', 'La torre y el selector de niveles, al alcance del pulgar.');
    await r.hold(2.4); await r.safe('m nivel', async () => { await r.tap('.bx__rail li:nth-child(6) button'); await r.hold(3); });
    await r.waitCaption(); await r.uncaption();
    await r.goto('/es/messuti-one/pisos/07', READY, 1);
    r.open('m3-planta'); await r.cursor(true);
    await r.caption('Celular · Planta', 'La planta del nivel, con un selector que se desliza.');
    await r.hold(2);
    await r.safe('m swipe', async () => { await r.scrollTo(320, 1.6); await r.hold(1.4); });
    await r.waitCaption();
    await r.caption('Celular · Planta', 'La ficha rápida se abre como una hoja inferior.');
    await r.safe('m ficha', async () => { await r.tap('.plan__hit[aria-label^="Unidad 07B"]'); await r.hold(3.2); await r.tap('.unit-sheet button[aria-label]'); await r.hold(1); });
    await r.waitCaption();
    await r.caption('Celular · Menú', 'El menú se abre a pantalla completa.');
    await r.safe('m menu', async () => { await r.tap('.sr-menu-btn'); await r.hold(2.6); await r.tap('.side-menu__close'); await r.hold(1); });
    await r.waitCaption(); await r.uncaption();
    await r.goto('/es/messuti-one/unidades/07B', READY, 1.5);
    r.open('m4-ficha'); await r.cursor(true);
    await r.caption('Celular · Ficha de unidad', 'La ficha completa se recorre con el dedo.');
    await r.hold(2.4); await r.scrollTo(520, 1.8); await r.hold(1.6); await r.scrollTo(1100, 1.8); await r.hold(1.8);
    await r.waitCaption(); await r.uncaption(); await r.hold(0.4);
  },
};

(async () => {
  const which = process.argv[2];
  const r = new Recorder({ out: OUT, mobile: which === 'mobile' });
  await r.start();
  const t0 = Date.now();
  try { await P[which](r); } catch (e) { console.log('ERROR', which, e.message); }
  await r.finish();
  console.log(which, 'listo', r.frames, 'cuadros', ((Date.now() - t0) / 60000).toFixed(1), 'min', 'errores:', JSON.stringify(r.errs.slice(0, 8)));
})();
