import * as THREE from "three";

interface PointMarkerOptions {
  color: number;
  radius: number;
}

export class PointMarker {
  readonly object: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;

  constructor(options: PointMarkerOptions) {
    this.object = new THREE.Mesh(
      new THREE.SphereGeometry(options.radius, 24, 24),
      new THREE.MeshStandardMaterial({ color: options.color, emissive: options.color, emissiveIntensity: 0.18 }),
    );
  }

  setPosition(position: THREE.Vector3): void {
    this.object.position.copy(position);
  }
}
