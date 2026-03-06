import * as THREE from "three";

interface VectorArrowOptions {
  color: number;
  headLength: number;
  headWidth: number;
  origin?: THREE.Vector3;
}

export class VectorArrow {
  readonly object: THREE.Group;

  private readonly origin: THREE.Vector3;
  private readonly fallbackDirection = new THREE.Vector3(0, 1, 0);
  private readonly shaft: THREE.Line<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private readonly cone: THREE.Mesh<THREE.ConeGeometry, THREE.MeshBasicMaterial>;
  private readonly baseHeadLength: number;
  private readonly baseHeadWidth: number;

  constructor(options: VectorArrowOptions) {
    this.origin = options.origin?.clone() ?? new THREE.Vector3();
    this.baseHeadLength = options.headLength;
    this.baseHeadWidth = options.headWidth;

    this.object = new THREE.Group();
    this.object.position.copy(this.origin);

    this.shaft = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 1, 0)]),
      new THREE.LineBasicMaterial({ color: options.color }),
    );

    const coneGeometry = new THREE.ConeGeometry(1, 1, 20);
    coneGeometry.translate(0, 0.5, 0);
    this.cone = new THREE.Mesh(coneGeometry, new THREE.MeshBasicMaterial({ color: options.color }));

    this.object.add(this.shaft);
    this.object.add(this.cone);
  }

  setOrigin(origin: THREE.Vector3): void {
    this.origin.copy(origin);
    this.object.position.copy(this.origin);
  }

  setVector(vector: THREE.Vector3): void {
    const length = vector.length();
    const direction = length > 1e-6 ? vector.clone().normalize() : this.fallbackDirection;
    const headLength = Math.min(this.baseHeadLength, Math.max(length * 0.35, length * 0.2));
    const shaftLength = Math.max(length - headLength, 0);
    const headWidth = Math.min(this.baseHeadWidth, Math.max(headLength * 0.6, length * 0.12));
    const shaftPoints = [new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, shaftLength, 0)];

    this.object.position.copy(this.origin);
    this.object.quaternion.setFromUnitVectors(this.fallbackDirection, direction);

    this.shaft.geometry.dispose();
    this.shaft.geometry = new THREE.BufferGeometry().setFromPoints(shaftPoints);

    this.cone.visible = length > 1e-6;
    this.cone.position.set(0, shaftLength, 0);
    this.cone.scale.set(headWidth, headLength, headWidth);
  }
}
