import * as THREE from "three";

interface CurveTrailOptions {
  color: number;
  maxPoints: number;
}

export class CurveTrail {
  readonly object: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private readonly maxPoints: number;

  constructor(options: CurveTrailOptions) {
    this.maxPoints = options.maxPoints;
    this.object = new THREE.Line(
      new THREE.BufferGeometry(),
      new THREE.LineBasicMaterial({ color: options.color, transparent: true, opacity: 0.95 }),
    );
  }

  setPoints(points: THREE.Vector3[]): void {
    const visiblePoints = points.slice(-this.maxPoints);
    this.object.geometry.dispose();
    this.object.geometry = new THREE.BufferGeometry().setFromPoints(visiblePoints);
  }
}
