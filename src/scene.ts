import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

export class VectorScene {
  private readonly host: HTMLElement;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly controls: OrbitControls;
  private readonly resizeObserver: ResizeObserver;
  private readonly unitCircle: THREE.LineLoop<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private followPoint = false;

  constructor(host: HTMLElement) {
    this.host = host;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0d1419);
    this.scene.fog = new THREE.Fog(0x0d1419, 18, 34);

    this.camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    this.camera.position.set(7.4, 6.6, 7.8);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.host.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.target.set(0, 0, 0);
    this.controls.minDistance = 3;
    this.controls.maxDistance = 30;
    this.controls.update();

    this.scene.add(new THREE.AmbientLight(0xf7e7c6, 0.7));

    const keyLight = new THREE.DirectionalLight(0xf5c156, 1.2);
    keyLight.position.set(4, 5, 3);
    this.scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0x9dd9d2, 0.7);
    fillLight.position.set(-3, 2, -4);
    this.scene.add(fillLight);

    const grid = new THREE.GridHelper(20, 20, 0x8aa8b7, 0x30454f);
    grid.rotation.x = Math.PI / 2;
    grid.material.opacity = 0.4;
    grid.material.transparent = true;
    this.scene.add(grid);

    const axes = new THREE.AxesHelper(1.8);
    this.scene.add(axes);

    this.unitCircle = createUnitCircle();
    this.scene.add(this.unitCircle);

    const plane = new THREE.Mesh(
      new THREE.CircleGeometry(1.02, 80),
      new THREE.MeshBasicMaterial({
        color: 0xf5c156,
        opacity: 0.05,
        transparent: true,
        side: THREE.DoubleSide,
      }),
    );
    plane.position.z = -0.001;
    this.scene.add(plane);

    this.resizeObserver = new ResizeObserver(() => {
      this.resize();
    });
    this.resizeObserver.observe(this.host);
    this.resize();
  }

  add(object: THREE.Object3D): void {
    this.scene.add(object);
  }

  render(): void {
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  setFollowPoint(enabled: boolean): void {
    this.followPoint = enabled;
  }

  syncFollowTarget(point: THREE.Vector3): void {
    if (!this.followPoint) {
      return;
    }

    const delta = point.clone().sub(this.controls.target);
    this.controls.target.copy(point);
    this.camera.position.add(delta);
  }

  dispose(): void {
    this.resizeObserver.disconnect();
    this.controls.dispose();
    this.renderer.dispose();
  }

  private resize(): void {
    const width = this.host.clientWidth;
    const height = Math.max(this.host.clientHeight, 320);

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  }
}

function createUnitCircle(): THREE.LineLoop<THREE.BufferGeometry, THREE.LineBasicMaterial> {
  const segments = 128;
  const points: THREE.Vector3[] = [];

  for (let index = 0; index < segments; index += 1) {
    const angle = (index / segments) * Math.PI * 2;
    points.push(new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0));
  }

  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const material = new THREE.LineBasicMaterial({ color: 0xf5c156, transparent: true, opacity: 0.65 });
  return new THREE.LineLoop(geometry, material);
}
