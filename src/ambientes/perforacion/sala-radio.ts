import { Mesh, PlaneGeometry, SphereGeometry, TorusGeometry } from 'three';
import { caja, malla, sinSombra } from '../../motor/nucleo/formas';
import { con, crearMaterial, liso } from '../../motor/nucleo/materiales';
import { revolver, ruido } from '../../motor/nucleo/matematicas';
import type { Taller } from '../../motor/elementos/taller';

/** Al fondo: la sala de radio, desde donde se escribe. */
export function ponerSalaRadio(taller: Taller) {
  const { raiz, poner, agrupar, animar, pinguino } = taller;

  const izq = -4.4;
  const der = 8.4;
  const alto = 4.7;
  const centro = (izq + der) / 2;
  raiz.add(
    sinSombra(
      malla(new PlaneGeometry(der - izq, alto), crearMaterial('sala', 5, 1), [
        centro,
        alto / 2,
        -3.2,
      ]),
    ),
  );
  for (let i = 0; i < 5; i++) {
    poner(
      caja(1.1 + ruido(i, 1) * 0.8, 1, 3.6),
      con('hielo'),
      izq - 0.6,
      0.5 + i,
      -1.5,
    );
    poner(
      caja(1.1 + ruido(i, 4) * 0.8, 1, 3.6),
      con('hielo'),
      der + 0.6,
      0.5 + i,
      -1.5,
    );
  }
  poner(caja(der - izq + 3, 0.7, 3.8), con('hielo'), centro, -0.35, -1.4);
  poner(
    caja(-izq - 0.95 + 1.2, 0.8, 3.7),
    con('hielo'),
    (izq - 1.2 - 0.95) / 2,
    alto + 0.35,
    -1.5,
  );
  poner(
    caja(der + 1.2 - 0.95, 0.8, 3.7),
    con('hielo'),
    (der + 1.2 + 0.95) / 2,
    alto + 0.35,
    -1.5,
  );
  poner(caja(3.4, 0.16, 1.2), con('blanco'), 4.9, 1.1, -1.9);
  for (const x of [-1.5, 1.5])
    poner(caja(0.16, 1.1, 1), con('hielo'), 4.9 + x, 0.55, -1.9);
  poner(caja(1.9, 1.2, 0.8), con('negro'), 4.6, 1.8, -2.2);
  const luces = [0, 1, 2, 3].map((i) =>
    poner(
      caja(0.2, 0.2, 0.08),
      liso(i % 2 ? 'naranja' : 'calido', i % 2 ? 3 : 4),
      3.95 + i * 0.36,
      2.05,
      -1.77,
    ),
  );
  animar((t) =>
    luces.forEach(
      (pieza, i) => (pieza.visible = revolver(Math.floor(t * 4) + i, 3) > 0.35),
    ),
  );
  poner(caja(1.3, 0.1, 0.08), liso('hielo', 4), 4.6, 1.55, -1.77);
  poner(caja(0.1, 1.7, 0.1), con('negro'), 5.9, 2, -2.2);
  const plato = new Mesh(
    new SphereGeometry(0.72, 12, 6, 0, 6.3, 0, 1.1),
    con('blanco'),
  );
  plato.position.set(6, 3.1, -2);
  plato.rotation.set(1.1, 0, 1.9);
  raiz.add(plato);
  const ondas = [0, 1, 2].map(() => {
    const pieza = sinSombra(
      new Mesh(new TorusGeometry(1, 0.07, 4, 14, 1.3), liso('calido', 4)),
    );
    raiz.add(pieza);
    return pieza;
  });
  animar((t) =>
    ondas.forEach((pieza, i) => {
      const q = (t * 0.5 + i / 3) % 1;
      pieza.position.set(5.9, 3.2, -1.6);
      pieza.rotation.z = 1.9;
      pieza.scale.setScalar(0.5 + q * 1.3);
      pieza.visible = q < 0.85;
    }),
  );
  pinguino(3.4, 0, -0.9, 0.95, 'trabajar', 1.1);
  pinguino(-2.6, 0, -1, 0.85, 'quieto', 0.9);
  pinguino(7.2, 0, -0.8, 0.7, 'quieto', -0.9);
  const sobre = agrupar(-2.6, 3, -2.8);
  sobre.rotation.z = -0.08;
  sobre.add(
    malla(caja(1.9, 1.25, 0.1), con('blanco')),
    malla(caja(0.32, 0.32, 0.08), liso('naranja', 2), [0, -0.05, 0.09]),
  );
  for (const x of [-1, 1])
    sobre.add(
      malla(
        caja(1.12, 0.08, 0.05),
        liso('hielo', 2),
        [x * 0.47, 0.27, 0.08],
        [0, 0, x * 0.6],
      ),
    );
  animar((t) => (sobre.position.y = 2.9 + Math.sin(t * 1.3) * 0.1));
  for (let i = 0; i < 9; i++) {
    const x = izq + 0.8 + i * 1.45;
    if (Math.abs(x) < 1.3) continue;
    const pieza = poner(
      caja(0.2, 0.26, 0.2),
      liso('calido', 4),
      x,
      alto - 0.35 - Math.sin((i / 8) * Math.PI * 3) * 0.18,
      -1,
    );
    animar(
      (t) =>
        (pieza.material = liso(
          'calido',
          (Math.floor(t * 1.5) + i) % 3 ? 4 : 3,
        )),
    );
  }
}
