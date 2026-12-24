import { ConeGeometry, Group, PlaneGeometry } from 'three';
import { crearPinguino, posar } from '../../motor/elementos/pinguino';
import type { Actor, Mundo } from '../../motor/nucleo/mundo';
import { caja, cilindro, malla, sinSombra } from '../../motor/nucleo/formas';
import { con, liso } from '../../motor/nucleo/materiales';
import {
  limitar,
  mezclar,
  revolver,
  suavizar,
} from '../../motor/nucleo/matematicas';
import type { Recorrido } from '../recorrido';
import { ETAPAS, PISO_RADIO } from './medidas';

/** Altura de la broca en cada parada. */
const ALTURAS = [-1.6, ...ETAPAS, PISO_RADIO + 2.7];

/** La broca con su piloto, el pozo que deja y la nieve que salta. */
export class Broca implements Actor {
  private readonly conjunto = new Group();
  private readonly punta = new Group();
  private readonly piloto = crearPinguino({ gorro: true });
  private readonly pozo;
  private readonly cuerda;
  private readonly astillas;
  private altura: number | null = null;

  constructor(
    private readonly mundo: Mundo,
    raiz: Group,
    private readonly recorrido: Recorrido,
  ) {
    const tira = (ancho: number, x: number, z: number, material = con('mar')) =>
      sinSombra(malla(new PlaneGeometry(ancho, 1), material, [x, 0, z]));
    this.pozo = [
      tira(1.7, 0, -3.3, liso('mar', 0)),
      tira(0.12, -0.85, -3.28, liso('nieve', 1)),
      tira(0.12, 0.85, -3.28, liso('hielo', 3)),
    ];
    this.cuerda = malla(caja(0.12, 1, 0.12), con('blanco'));
    raiz.add(...this.pozo, this.cuerda, this.conjunto);

    const { conjunto, punta, piloto } = this;
    punta.add(
      malla(cilindro(0.62, 1.7), con('blanco')),
      malla(cilindro(0.7, 0.22), con('naranja'), [0, 0.55, 0]),
      malla(cilindro(0.7, 0.22), con('naranja'), [0, -0.1, 0]),
      malla(
        new ConeGeometry(0.66, 1.1, 6),
        con('naranja'),
        [0, -1.4, 0],
        [Math.PI, 0, 0],
      ),
    );
    for (let i = 0; i < 4; i++) {
      const a = i * 1.57;
      punta.add(
        malla(caja(0.16, 1.5, 0.16), con('negro'), [
          Math.cos(a) * 0.6,
          -0.1,
          Math.sin(a) * 0.6,
        ]),
      );
    }
    piloto.grupo.scale.setScalar(0.86);
    piloto.grupo.position.set(0, 1.1, 0.12);
    conjunto.add(
      punta,
      malla(cilindro(0.36, 0.3), con('negro'), [0, 0.98, 0]),
      piloto.grupo,
    );

    this.astillas = Array.from({ length: 9 }, (_, i) =>
      sinSombra(malla(caja(0.16, 0.16, 0.16), liso('nieve', 3 + (i % 2)))),
    );
    raiz.add(...this.astillas);
  }

  actualizar(dt: number, t: number) {
    const paso = limitar(this.recorrido.paso, 0, 4);
    const i = Math.min(3, Math.floor(paso));
    const q = suavizar(0.12, 0.88, paso - i);
    const y = mezclar(ALTURAS[i], ALTURAS[i + 1], q);
    // De 0 (quieta) a 1 (bajando rápido).
    const avance = Math.abs(y - (this.altura ?? y));
    const fuerza = Math.min(1, avance / (dt || 0.05) / 3);
    this.altura = y;

    const { conjunto, punta, piloto, cuerda } = this;
    conjunto.position.set(Math.sin(t * 31) * 0.03 * fuerza, y, -2.3);
    punta.rotation.y += dt * (1.2 + fuerza * 9);
    piloto.grupo.rotation.y = 0.35 + Math.sin(t * 0.7) * 0.3;
    posar(piloto, t, fuerza > 0.2 ? 'trabajar' : 'quieto');

    const hondo = -Math.max(y - 0.6, PISO_RADIO + 4.6);
    for (const tira of this.pozo) {
      tira.scale.y = hondo;
      tira.position.y = -hondo / 2;
    }
    cuerda.scale.y = 5.4 - y;
    cuerda.position.set(0, (5.4 + y) / 2 + 0.5, -2.3);
    this.astillas.forEach((astilla, n) => {
      const u = (t * 1.6 + n / 9) % 1;
      astilla.visible = fuerza > 0.12 && y > PISO_RADIO + 5;
      astilla.position.set(
        (revolver(n, 1) - 0.5) * 3.4 * u,
        y - 1.6 + u * 2.2 - u * u * 2.6,
        -1.6,
      );
    });

    // El brillo de la broca alumbra el hielo y se apaga al llegar a la sala.
    const llegada = limitar((i + q - 3.5) * 2);
    this.mundo.sol.set(0, y, mezclar(4.4, 0, llegada));
  }
}
