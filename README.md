# Vector Rotation Lab

A small Three.js playground for exploring chained vector dynamics in 3D.

The scene models four linked geometric objects:

- `P`: the current point / trajectory position
- `V`: a vector attached at `P`
- `dV`: a vector attached at `P + V`
- `ddV`: a vector attached at `P + V + dV`

The update rule is intentionally geometric:

- `P` moves along `V`
- `V` changes along `dV`
- `dV` changes along `ddV`
- `ddV` is computed from the handed normal of `dV x V`

To stay close to the continuous math model, vector lengths are renormalized after each discrete tick.

## Run

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Controls

- Drag: orbit camera
- Scroll: zoom
- `Space`: pause / resume
- Panel:
  - `V`, `dV`, `ddV`: edit initial directions and magnitudes
  - `ticks/sec`: playback speed
  - `steps/unit`: integration granularity
  - `follow point`: move the camera with the evolving point
  - `single tick`: advance one discrete tick
  - `reset sim`: restart from the current panel parameters

## Timing model

- `|V| = 1` means the point advances by `1` over one unit of simulation time
- `steps/unit` splits one unit of simulation time into small discrete steps
- `ticks/sec` controls how many of those discrete steps execute per real second

Example:

- `steps/unit = 60`
- `ticks/sec = 30`

Then the simulation advances at half speed: it takes 2 real seconds to complete 1 simulation unit.

## Project structure

- `src/main.ts`: app bootstrap and animation loop
- `src/simulation.ts`: vector dynamics and normalization rules
- `src/world.ts`: scene object wiring
- `src/scene.ts`: Three.js scene and orbit controls
- `src/ui/panel.ts`: lil-gui controls
- `src/ui/hud.ts`: compact numeric readout

## Notes

- The app is built for experimentation rather than symbolic proof
- The trajectory often becomes a spatial spiral once `ddV` is enabled, because the rotation plane itself evolves over time
