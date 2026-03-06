import * as THREE from "three";

const EPSILON = 1e-6;
const FIXED_TRAIL_POINTS = 4000;
const ORIGIN = new THREE.Vector3();

export interface SimulationParams {
  initialVectorX: number;
  initialVectorY: number;
  initialVectorZ: number;
  initialDeltaX: number;
  initialDeltaY: number;
  initialDeltaZ: number;
  vectorMagnitude: number;
  deltaMagnitude: number;
  secondDeltaMagnitude: number;
  paused: boolean;
  ticksPerSecond: number;
  stepsPerUnit: number;
}

export interface SimulationState {
  point: THREE.Vector3;
  vector: THREE.Vector3;
  delta: THREE.Vector3;
  secondDelta: THREE.Vector3;
  trail: THREE.Vector3[];
  elapsedUnits: number;
}

export class SimulationController {
  readonly params: SimulationParams = {
    initialVectorX: 0,
    initialVectorY: 1,
    initialVectorZ: 0,
    initialDeltaX: 1,
    initialDeltaY: 0,
    initialDeltaZ: 0,
    vectorMagnitude: 1,
    deltaMagnitude: 1,
    secondDeltaMagnitude: 1,
    paused: false,
    ticksPerSecond: 60,
    stepsPerUnit: 60,
  };

  readonly state: SimulationState = {
    point: new THREE.Vector3(),
    vector: new THREE.Vector3(0, 1, 0),
    delta: new THREE.Vector3(1, 0, 0),
    secondDelta: new THREE.Vector3(0, 0, -1),
    trail: [new THREE.Vector3()],
    elapsedUnits: 0,
  };

  tick(): void {
    this.integrate(this.tickSize());
  }

  applyMagnitudeChanges(): void {
    this.state.vector.copy(
      safeNormalizeToLength(this.state.vector, this.params.vectorMagnitude, new THREE.Vector3(0, 1, 0)),
    );

    const perpendicularDelta = projectPerpendicular(this.state.delta, this.state.vector);
    this.state.delta.copy(
      safeNormalizeToLength(perpendicularDelta, this.params.deltaMagnitude, stablePerpendicular(this.state.vector)),
    );

    this.state.secondDelta.copy(
      computeSecondDelta(this.state.vector, this.state.delta, this.params.secondDeltaMagnitude),
    );
  }

  reset(): void {
    const nextVector = safeNormalizeToLength(
      new THREE.Vector3(this.params.initialVectorX, this.params.initialVectorY, this.params.initialVectorZ),
      this.params.vectorMagnitude,
      new THREE.Vector3(0, 1, 0),
    );

    let nextDelta = safeNormalizeToLength(
      new THREE.Vector3(this.params.initialDeltaX, this.params.initialDeltaY, this.params.initialDeltaZ),
      this.params.deltaMagnitude,
      new THREE.Vector3(1, 0, 0),
    );

    nextDelta = projectPerpendicular(nextDelta, nextVector);
    nextDelta = safeNormalizeToLength(nextDelta, this.params.deltaMagnitude, stablePerpendicular(nextVector));

    this.state.point.copy(ORIGIN);
    this.state.vector.copy(nextVector);
    this.state.delta.copy(nextDelta);
    this.state.secondDelta.copy(computeSecondDelta(nextVector, nextDelta, this.params.secondDeltaMagnitude));
    this.state.trail = [this.state.point.clone()];
    this.state.elapsedUnits = 0;
  }

  tickSize(): number {
    return 1 / Math.max(this.params.stepsPerUnit, 1);
  }

  trailLimit(): number {
    return FIXED_TRAIL_POINTS;
  }

  private integrate(dt: number): void {
    const secondDelta = computeSecondDelta(this.state.vector, this.state.delta, this.params.secondDeltaMagnitude);
    const nextDelta = safeNormalizeToLength(
      this.state.delta.clone().addScaledVector(secondDelta, dt),
      this.params.deltaMagnitude,
      this.state.delta,
    );
    const perpendicularDelta = projectPerpendicular(nextDelta, this.state.vector);
    const correctedDelta = safeNormalizeToLength(
      perpendicularDelta,
      this.params.deltaMagnitude,
      stablePerpendicular(this.state.vector),
    );
    const nextVector = safeNormalizeToLength(
      this.state.vector.clone().addScaledVector(correctedDelta, dt),
      this.params.vectorMagnitude,
      this.state.vector,
    );
    const finalDelta = safeNormalizeToLength(
      projectPerpendicular(correctedDelta, nextVector),
      this.params.deltaMagnitude,
      stablePerpendicular(nextVector),
    );
    const nextPoint = this.state.point.clone().addScaledVector(nextVector, dt);

    this.state.point.copy(nextPoint);
    this.state.vector.copy(nextVector);
    this.state.delta.copy(finalDelta);
    this.state.secondDelta.copy(computeSecondDelta(nextVector, finalDelta, this.params.secondDeltaMagnitude));
    this.state.elapsedUnits += dt;
    this.state.trail.push(nextPoint);

    if (this.state.trail.length > FIXED_TRAIL_POINTS) {
      this.state.trail.shift();
    }
  }
}

function computeSecondDelta(vector: THREE.Vector3, delta: THREE.Vector3, magnitude: number): THREE.Vector3 {
  const normal = new THREE.Vector3().crossVectors(delta, vector);

  if (normal.lengthSq() <= EPSILON) {
    return safeNormalizeToLength(stablePerpendicular(vector), magnitude, new THREE.Vector3(0, 0, 1));
  }

  return normal.normalize().multiplyScalar(magnitude);
}

function projectPerpendicular(vector: THREE.Vector3, normal: THREE.Vector3): THREE.Vector3 {
  if (normal.lengthSq() <= EPSILON) {
    return vector.clone();
  }

  const direction = normal.clone().normalize();
  return vector.clone().sub(direction.multiplyScalar(vector.dot(direction)));
}

function safeNormalizeToLength(vector: THREE.Vector3, magnitude: number, fallback: THREE.Vector3): THREE.Vector3 {
  if (magnitude <= EPSILON) {
    return new THREE.Vector3();
  }

  const source = vector.lengthSq() > EPSILON ? vector : fallback;

  if (source.lengthSq() <= EPSILON) {
    return new THREE.Vector3(magnitude, 0, 0);
  }

  return source.clone().normalize().multiplyScalar(magnitude);
}

function stablePerpendicular(vector: THREE.Vector3): THREE.Vector3 {
  const axisCandidates = [new THREE.Vector3(1, 0, 0), new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, 1)];

  for (const axis of axisCandidates) {
    const perpendicular = new THREE.Vector3().crossVectors(vector, axis);
    if (perpendicular.lengthSq() > EPSILON) {
      return perpendicular.normalize();
    }
  }

  return new THREE.Vector3(1, 0, 0);
}
