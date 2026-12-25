import { prepareCinema, initCinema } from '../cinema/cinema';
import { prepareSheet, initSheet } from '../sheet/sheet';
import { initClips } from '../motion/clips';
import { initMap } from '../sheet/map';
import { prepareDive, initDive } from '../landing/dive';
import { preparePanels, initPanels } from '../landing/panels';
import { prepareDrill, initDrill } from '../landing/drill';
import { initPlace } from '../landing/place';
import type { View } from '../transitions/types';

let started = false;

/**
 * El comportamiento de todas las páginas, desde la primera que se abre: así
 * la siguiente ya está lista al empezar su transición. El motor 3D llega
 * aparte.
 */
export function initPages() {
  if (started) return;
  started = true;
  // Primero: lo demás se coloca según dónde quedó la página.
  initPlace();
  initClips();
  initDive();
  initPanels();
  initDrill();
  initCinema();
  initMap();
  initSheet();
}

/** Trae las escenas de una página antes de llegar a ella. */
export async function preparePage(kind: View['kind']) {
  await {
    landing: () =>
      Promise.all([prepareDive(), preparePanels(), prepareDrill()]),
    cinema: prepareCinema,
    sheet: prepareSheet,
  }[kind]();
}
