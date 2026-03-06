import { CurveTrail } from "./renderers/curve";
import { PointMarker } from "./renderers/point";
import { VectorArrow } from "./renderers/vector";
import { VectorScene } from "./scene";
import type { SimulationState } from "./simulation";

export class World {
  private readonly scene: VectorScene;
  private readonly pointMarker = new PointMarker({ color: 0xe7edf3, radius: 0.045 });
  private readonly vectorArrow = new VectorArrow({ color: 0xf5c156, headLength: 0.13, headWidth: 0.05 });
  private readonly deltaArrow = new VectorArrow({ color: 0xf06c54, headLength: 0.12, headWidth: 0.045 });
  private readonly secondDeltaArrow = new VectorArrow({ color: 0x80d5ff, headLength: 0.11, headWidth: 0.04 });
  private readonly trail: CurveTrail;

  constructor(scene: VectorScene, trailLimit: number) {
    this.scene = scene;
    this.trail = new CurveTrail({ color: 0x9dd9d2, maxPoints: trailLimit });

    this.scene.add(this.pointMarker.object);
    this.scene.add(this.vectorArrow.object);
    this.scene.add(this.deltaArrow.object);
    this.scene.add(this.secondDeltaArrow.object);
    this.scene.add(this.trail.object);
  }

  sync(state: SimulationState): void {
    this.pointMarker.setPosition(state.point);

    this.vectorArrow.setOrigin(state.point);
    this.vectorArrow.setVector(state.vector);

    this.deltaArrow.setOrigin(state.point.clone().add(state.vector));
    this.deltaArrow.setVector(state.delta);

    this.secondDeltaArrow.setOrigin(state.point.clone().add(state.vector).add(state.delta));
    this.secondDeltaArrow.setVector(state.secondDelta);

    this.trail.setPoints(state.trail);
  }

  render(): void {
    this.scene.render();
  }
}
