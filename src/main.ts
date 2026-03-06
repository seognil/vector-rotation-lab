import { VectorScene } from "./scene";
import { SimulationController } from "./simulation";
import "./style.css";
import { Hud } from "./ui/hud";
import { createPanel } from "./ui/panel";
import { World } from "./world";

const app = document.querySelector<HTMLDivElement>("#app");

if (!app) {
  throw new Error("Missing #app container");
}

app.innerHTML = '<div class="viewport-card"><div id="scene-root" class="scene-root"></div></div>';

const sceneRoot = document.querySelector<HTMLDivElement>("#scene-root");

if (!sceneRoot) {
  throw new Error("Missing scene root");
}

const hud = new Hud();
sceneRoot.parentElement?.append(hud.element);

const scene = new VectorScene(sceneRoot);
const simulation = new SimulationController();
const world = new World(scene, simulation.trailLimit());

const syncView = (): void => {
  world.sync(simulation.state);
  scene.syncFollowTarget(simulation.state.point);
  hud.update(simulation.state);
};

createPanel({
  mountTarget: document.body,
  simulation,
  scene,
  onChange: syncView,
});

syncView();

let lastTime = performance.now();
let tickAccumulator = 0;

const animate = (time: number): void => {
  const frameDelta = Math.min((time - lastTime) / 1000, 0.1);
  lastTime = time;

  if (!simulation.params.paused) {
    tickAccumulator += frameDelta * simulation.params.ticksPerSecond;

    while (tickAccumulator >= 1) {
      simulation.tick();
      tickAccumulator -= 1;
    }
  }

  syncView();
  world.render();
  requestAnimationFrame(animate);
};

requestAnimationFrame(animate);

window.addEventListener(
  "keydown",
  (event) => {
    if (event.code !== "Space" || isTypingTarget(document.activeElement)) {
      return;
    }

    event.preventDefault();
    simulation.params.paused = !simulation.params.paused;
    tickAccumulator = 0;
    syncView();
  },
  true,
);

window.addEventListener(
  "keyup",
  (event) => {
    if (event.code !== "Space" || isTypingTarget(document.activeElement)) {
      return;
    }

    event.preventDefault();
  },
  true,
);

window.addEventListener("beforeunload", () => {
  scene.dispose();
});

function isTypingTarget(element: Element | null): boolean {
  return (
    element instanceof HTMLInputElement ||
    element instanceof HTMLTextAreaElement ||
    element instanceof HTMLSelectElement
  );
}
