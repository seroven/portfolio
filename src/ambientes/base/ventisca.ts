import { Group } from 'three';
import { ponerCabana, ponerFaro } from '../../motor/elementos/ayuda';
import { Caminante, repartirCaminantes } from '../../motor/elementos/caminante';
import { Fila } from '../../motor/elementos/fila';
import { Taller } from '../../motor/elementos/taller';
import { Ventisca, Viento } from '../../motor/elementos/ventisca';
import { ruido, suavizar } from '../../motor/nucleo/matematicas';
import type { AmbienteBase } from '../tipos';
import { costa, orillaAbierta } from './comun';

/** Tormenta de nieve con un faro que la barre y una fila hacia la cabaña. */
export const ventisca: AmbienteBase = {
  fondo: 'mar',
  lamina: (celular) => {
    const faro: [number, number] = celular ? [6.4, -23] : [15, -7.6];
    return costa({
      paleta: 'ventisca',
      faro,
      lamparas: celular ? [] : [[15, 7.4]],
      borde: (x) =>
        0.4 +
        ruido(x * 0.35, 14) * 2.4 -
        (celular ? 0 : suavizar(6, 16, x) * 2.5),
      islas: celular
        ? [
            [6.4, -23, 3.4, 6, 3.2],
            [-7, -31, 3, 4, 3],
          ]
        : [
            [15, -8, 4.2, 8, 3.2],
            [3, -24, 3, 4.6, 3],
            [-27, -14, 3.4, 5, 3.4],
          ],
      poblar(mundo) {
        const { terreno, actores } = mundo;
        const taller = new Taller(mundo.grupo, mundo.azar);
        const [x, z] = faro;
        const torre = new Group();
        torre.position.set(x, terreno.suelo(x, z), z);
        mundo.agregar(torre);
        ponerFaro(torre, taller.animar);

        if (!celular) {
          const cabana = new Group();
          cabana.position.set(15.2, terreno.suelo(15, 3.6), 3.6);
          cabana.rotation.y = -0.35;
          mundo.agregar(cabana);
          ponerCabana(cabana, taller.animar);
          actores.push(
            new Caminante(mundo, 15.4, 5.9, {
              escala: 0.78,
              giro: -1.4,
              gorro: true,
            }),
          );
        }
        actores.push(
          taller,
          new Fila(mundo, celular ? 5 : 8, {
            desde: celular ? -13 : -24,
            hasta: celular ? 13 : 13.6,
            z: (x) => (celular ? 5.2 : 7.1 + Math.sin(x * 0.3) * 0.35),
          }),
          new Ventisca(
            mundo,
            celular ? 46 : 120,
            celular ? [-14, -34, 14, 24] : [-28, -24, 28, 16],
          ),
        );
        repartirCaminantes(mundo, 2, [-14, 2.6, 2, 5]);
      },
    });
  },
  orilla: (celular) =>
    orillaAbierta(celular, {
      paleta: 'ventisca',
      poblar: (mundo) => {
        mundo.actores.push(new Viento(mundo, celular ? 16 : 44));
      },
    }),
};
