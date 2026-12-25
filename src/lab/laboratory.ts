import { ENVIRONMENTS, type EnvironmentName } from '../environments/base';
import { Cinema } from '../environments/cinema';
import { SystemMap, layoutMap } from '../environments/map/map';
import { createShore } from '../environments/shore';
import { Drill } from '../environments/drill/drill';
import { Cover } from '../environments/cover/cover';
import { SCENES, sceneOf } from '../environments/scenes';
import { DATA } from '../projects/data';
import type { Journey } from '../environments/journey';
import type { SceneView } from '../engine/core/scene';
import type { PaletteName } from '../engine/core/palettes';
import type { View } from '../engine/core/view';
import { getEngine } from '../engine/engine';
import { defineItem, ITEMS } from './elements';

const find = <T extends HTMLElement>(id: string) =>
  document.getElementById(id) as T;

/** Cada ambiente con la paleta que le toca a un elemento suelto. */
const paletteOf = (environment: EnvironmentName): PaletteName =>
  environment === 'ice' ? 'day' : environment;

/** Todo lo elegido va en la dirección, para poder compartir una vista. */
const FIELDS = ['scene', 'project', 'ambient', 'element'] as const;
type Field = (typeof FIELDS)[number];

export function initLab() {
  const section = document.querySelector<HTMLElement>('[data-lab]');
  if (!section) return;
  const engine = getEngine();
  const state = find<HTMLOutputElement>('state');
  if (!engine) {
    state.textContent = 'Este navegador no tiene WebGL.';
    return;
  }

  const step = find<HTMLInputElement>('step');
  const pauseAll = find<HTMLButtonElement>('pauseAll');
  const canvas = section.querySelector('canvas')!;
  const choose = Object.fromEntries(
    FIELDS.map((field) => [field, find<HTMLSelectElement>(field)]),
  ) as Record<Field, HTMLSelectElement>;

  const option = (text: string) => new Option(text, text);
  choose.project.append(...Object.keys(DATA).map(option));
  choose.ambient.append(...Object.keys(ENVIRONMENTS).map(option));
  choose.element.append(...Object.keys(ITEMS).map(option));

  let scene: SceneView | null = null;
  let travelled: Journey | null = null;
  let map: SystemMap | null = null;
  let cinema: Cinema | null = null;

  const define = (view: View) => {
    const project = choose.project.value;
    const environment = choose.ambient.value as EnvironmentName;
    travelled = map = cinema = null;
    switch (choose.scene.value) {
      case 'home': {
        const cover = new Cover();
        travelled = cover;
        cover.jumpTo(Number(step.value));
        return cover.define();
      }
      case 'drill': {
        const drill = new Drill();
        travelled = drill;
        drill.jumpTo(Number(step.value));
        return drill.define();
      }
      case 'cinema':
        cinema = new Cinema(SCENES, project, view.narrow);
        return cinema.define();
      case 'map':
        map = new SystemMap(DATA[project]!.map, view.pageWidth);
        return map.define();
      case 'shore':
        return createShore(
          ENVIRONMENTS[environment],
          sceneOf(project),
          view.phone,
        );
      case 'element':
        return defineItem(choose.element.value, paletteOf(environment));
      default:
        return ENVIRONMENTS[environment].panel(view.narrow);
    }
  };

  /** El mapa mide lo que piden sus islas; lo demás ocupa la pantalla. */
  const fitHeight = () => {
    const data = DATA[choose.project.value]!.map;
    const { height } = layoutMap(data, section.clientWidth);
    section.style.height =
      choose.scene.value === 'map' ? `${Math.round(height)}px` : '';
  };

  const assemble = () => {
    const kind = choose.scene.value;
    for (const field of document.querySelectorAll<HTMLElement>('[data-for]')) {
      field.hidden = !field.dataset.for!.split(' ').includes(kind);
    }
    step.max = kind === 'home' ? '6' : '4';
    const address = new URL(location.href);
    for (const field of FIELDS) {
      const visible = !choose[field].closest('[hidden]');
      if (visible) address.searchParams.set(field, choose[field].value);
      else address.searchParams.delete(field);
    }
    history.replaceState(history.state, '', address);

    fitHeight();
    if (scene) engine.remove(scene);
    scene = engine.add({ section, canvas, define });
    const before = performance.now();
    scene.create();
    section.dataset.creada = String(Math.round(performance.now() - before));
    pauseAll.setAttribute('aria-pressed', 'false');
    engine.paint();
  };

  const requested = new URL(location.href).searchParams;
  for (const field of FIELDS) {
    const value = requested.get(field);
    const exists = [...choose[field].options].some((o) => o.value === value);
    if (value && exists) choose[field].value = value;
    choose[field].addEventListener('change', () => {
      // En el cine, cambiar de proyecto no rehace la escena.
      if (field === 'project' && cinema) cinema.choose(choose.project.value);
      else assemble();
    });
  }
  step.value = requested.get('stop') ?? '0';
  step.addEventListener('input', () => {
    if (travelled) travelled.goal = Number(step.value);
    engine.paint();
  });
  find('enter').addEventListener('click', () => {
    if (travelled instanceof Cover) travelled.enter();
  });
  find('next').addEventListener('click', () => map?.next());
  pauseAll.addEventListener('click', () => {
    if (!scene) return;
    scene.paused = !scene.paused;
    pauseAll.setAttribute('aria-pressed', String(scene.paused));
  });
  addEventListener('resize', fitHeight);

  let frames = 0;
  setInterval(() => {
    const e = engine.state();
    const perSecond = e.frames - frames;
    frames = e.frames;
    state.textContent = [
      `${perSecond} cuadros/s${e.atHalfSpeed ? ' (a media velocidad)' : ''}`,
      `creada en ${section.dataset.creada} ms`,
      `${e.geometryList} geometrías, ${e.textures} texturas`,
    ].join(' · ');
  }, 1000);
  assemble();
  window.lab = {
    measure: () => ({ ...engine.state(), time: scene?.create().time }),
  };
}
