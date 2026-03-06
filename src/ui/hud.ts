import * as THREE from "three";

interface HudElements {
  point: HTMLElement;
  vector: HTMLElement;
  delta: HTMLElement;
  secondDelta: HTMLElement;
}

export class Hud {
  readonly element: HTMLDivElement;
  private readonly elements: HudElements;

  constructor() {
    this.element = document.createElement("div");
    this.element.className = "hud";
    this.element.innerHTML = `
      <div class="hud-inner">
        <div class="hud-row"><span>P</span><strong data-role="point"></strong></div>
        <div class="hud-row"><span>V</span><strong data-role="vector"></strong></div>
        <div class="hud-row"><span>dV</span><strong data-role="delta"></strong></div>
        <div class="hud-row"><span>ddV</span><strong data-role="second-delta"></strong></div>
      </div>
    `;

    const point = this.element.querySelector<HTMLElement>('[data-role="point"]');
    const vector = this.element.querySelector<HTMLElement>('[data-role="vector"]');
    const delta = this.element.querySelector<HTMLElement>('[data-role="delta"]');
    const secondDelta = this.element.querySelector<HTMLElement>('[data-role="second-delta"]');

    if (!point || !vector || !delta || !secondDelta) {
      throw new Error("Failed to create HUD");
    }

    this.elements = { point, vector, delta, secondDelta };
  }

  update(values: {
    point: THREE.Vector3;
    vector: THREE.Vector3;
    delta: THREE.Vector3;
    secondDelta: THREE.Vector3;
  }): void {
    this.elements.point.textContent = formatVector(values.point);
    this.elements.vector.textContent = formatVector(values.vector);
    this.elements.delta.textContent = formatVector(values.delta);
    this.elements.secondDelta.textContent = formatVector(values.secondDelta);
  }
}

function formatVector(vector: THREE.Vector3): string {
  return `[${vector.x.toFixed(3)}, ${vector.y.toFixed(3)}, ${vector.z.toFixed(3)}]`;
}
