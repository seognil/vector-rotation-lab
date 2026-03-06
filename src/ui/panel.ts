import GUI from "lil-gui";
import { VectorScene } from "../scene";
import { SimulationController } from "../simulation";

interface CreatePanelOptions {
  mountTarget: HTMLElement;
  simulation: SimulationController;
  scene: VectorScene;
  onChange: () => void;
}

export function createPanel(options: CreatePanelOptions): GUI {
  const { mountTarget, simulation, scene, onChange } = options;
  const gui = new GUI({ container: mountTarget });
  const { params } = simulation;
  const cameraControls = { followPoint: false };
  const resetSimulation = (): void => {
    simulation.reset();
    onChange();
  };
  const applyMagnitudeChanges = (): void => {
    simulation.applyMagnitudeChanges();
    onChange();
  };

  const vectorFolder = gui.addFolder("V");
  vectorFolder.add(params, "initialVectorX", -2, 2, 0.01).name("x").onFinishChange(resetSimulation);
  vectorFolder.add(params, "initialVectorY", -2, 2, 0.01).name("y").onFinishChange(resetSimulation);
  vectorFolder.add(params, "initialVectorZ", -2, 2, 0.01).name("z").onFinishChange(resetSimulation);
  vectorFolder.add(params, "vectorMagnitude", 0, 2, 0.01).name("|V|").onChange(applyMagnitudeChanges);

  const deltaFolder = gui.addFolder("dV");
  deltaFolder.add(params, "initialDeltaX", -2, 2, 0.01).name("x").onFinishChange(resetSimulation);
  deltaFolder.add(params, "initialDeltaY", -2, 2, 0.01).name("y").onFinishChange(resetSimulation);
  deltaFolder.add(params, "initialDeltaZ", -2, 2, 0.01).name("z").onFinishChange(resetSimulation);
  deltaFolder.add(params, "deltaMagnitude", 0, 2, 0.01).name("|dV|").onChange(applyMagnitudeChanges);

  const secondDeltaFolder = gui.addFolder("ddV");
  secondDeltaFolder.add(params, "secondDeltaMagnitude", 0, 2, 0.01).name("|ddV|").onChange(applyMagnitudeChanges);

  const simFolder = gui.addFolder("Simulation");
  simFolder.add(params, "ticksPerSecond", 1, 120, 1).name("ticks/sec");
  simFolder.add(params, "stepsPerUnit", 1, 240, 1).name("steps/unit").onChange(resetSimulation);
  simFolder.add(params, "paused").name("pause");
  simFolder
    .add(cameraControls, "followPoint")
    .name("follow point")
    .onChange((enabled: boolean) => {
      scene.setFollowPoint(enabled);
      onChange();
    });

  const actions = {
    step: (): void => {
      simulation.params.paused = true;
      simulation.tick();
      onChange();
    },
    reset: (): void => {
      resetSimulation();
    },
  };

  const actionFolder = gui.addFolder("Actions");
  actionFolder.add(actions, "step").name("single tick");
  actionFolder.add(actions, "reset").name("reset sim");

  vectorFolder.open();
  deltaFolder.open();
  secondDeltaFolder.open();
  simFolder.open();
  actionFolder.open();
  onChange();

  return gui;
}
