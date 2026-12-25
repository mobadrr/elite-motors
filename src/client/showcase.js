import {
  ACESFilmicToneMapping,
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  Color,
  DataTexture,
  EdgesGeometry,
  FrontSide,
  Group,
  LineBasicMaterial,
  LineSegments,
  LinearFilter,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PMREMGenerator,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const MODEL_URL = "/models/porsche-911-turbo.glb";
const LIGHT_STAGE = new Color("#f5f5f2");
const DARK_STAGE = new Color("#17191a");
const BLUEPRINT_STAGE = new Color("#1d3f66");

// The car stands on y = 0, centred on the origin, with its nose towards +z.
const WHEELS = [
  "wheel_front_left",
  "wheel_front_right",
  "wheel_rear_left",
  "wheel_rear_right",
];

const X_AXIS = new Vector3(1, 0, 0);
const WHEEL_RADIUS = 0.251;

// How far each part drifts when the car comes apart, as [x, y, z].
const PART_DRIFT = {
  wheel_front_left: [0.62, 0, 0.12],
  wheel_front_right: [-0.62, 0, 0.12],
  wheel_rear_left: [0.62, 0, -0.12],
  wheel_rear_right: [-0.62, 0, -0.12],
  bonnet: [0, 0.5, 0.3],
  front_bumper: [0, -0.02, 0.62],
  headlights: [0, 0.2, 0.42],
  windscreen: [0, 0.42, 0.24],
  sunroof: [0, 0.52, 0],
  rear_window: [0, 0.46, -0.2],
  windows_left: [0.42, 0.2, 0],
  windows_right: [-0.42, 0.2, 0],
  mirror_left: [0.4, 0.12, 0.22],
  mirror_right: [-0.4, 0.12, 0.22],
  wing: [0, 0.42, -0.4],
  rear_lights: [0, 0.04, -0.42],
  rear_bumper: [0, -0.04, -0.8],
};

// Each colour sweeps from nose to tail while the page scrolls from -> to.
const PAINTS = [
  { color: "#262626", metalness: 1 },
  { color: "#c3c8cc", metalness: 0.95, from: 2.12, to: 2.52 },
  { color: "#8a0703", metalness: 0.45, from: 2.55, to: 2.93 },
];

// One camera stop per chapter in home.pug, in the same order.
// azimuth: degrees around the car, 0 is head-on. shift: how far the car sits
// from the centre of the screen on wide layouts, leaving room for the text.
const STOPS = [
  { azimuth: 40, elevation: 9, distance: 5.7, target: [0, 0.42, 0], shift: 0.2 },
  { azimuth: 28, elevation: 25, distance: 4.4, target: [0, 0.55, 0.65], shift: 0.2 },
  { azimuth: 90, elevation: 3, distance: 6.4, target: [0, 0.36, 0], shift: -0.19 },
  { azimuth: 112, elevation: 5, distance: 2.6, target: [0.55, 0.42, -0.8], shift: -0.31 },
  { azimuth: 130, elevation: 24, distance: 8, target: [0, 0.5, 0], shift: 0.17 },
  { azimuth: 156, elevation: 17, distance: 5.2, target: [0, 0.45, -0.2], shift: 0.2 },
  { azimuth: 332, elevation: 5, distance: 5.4, target: [0, 0.42, 0.2], shift: 0.2 },
  { azimuth: 332, elevation: 5, distance: 5.4, target: [0, 0.42, 0.2], shift: 0.2 },
];

// The scroll moments, measured in chapters.
const BONNET_OPENS = { from: 0.45, to: 0.95 };
const BONNET_CLOSES = { from: 1.06, to: 1.42 };
const STAGE_TURNS_BLUE = { from: 1.36, to: 1.54 };
const BECOMES_DRAWING = { from: 1.5, to: 1.88 }; // the first paint ends it
const STAGE_CLEARS = { from: 2.4, to: 2.58 };
const COME_APART = { from: 3.25, to: 3.9 };
const BACK_TOGETHER = { from: 4.15, to: 4.85 };
const LIGHTS_OUT = { from: 5.3, to: 5.65 };
const LAMPS_ON = { from: 5.72, to: 5.86 };
const DRIVE_OFF = { from: 6.15, to: 6.8, distance: 5.5 };
const LIGHTS_BACK = { from: 6.5, to: 6.74 };
const LABEL_FONT = '500 44px "DM Sans", sans-serif';
const WHEEL_TURNS_PER_STOP = 0.6;

// The bonnet turns around its edge below the windscreen.
const BONNET_HINGE = new Vector3(0, 0.67, 0.61);
const BONNET_ANGLE = MathUtils.degToRad(-52);

// A sweep crosses the car between these two points on its length.
const SWEEP_START = 1.85;
const SWEEP_END = -1.85;

const during = (progress, { from, to }) => MathUtils.smoothstep(progress, from, to);

// Text beside the car. The opposite of the stacked layout in showcase.css.
const WIDE_LAYOUT = window.matchMedia(
  "(min-width: 851px), (min-width: 621px) and (orientation: landscape)",
);

const createStudio = (renderer) => {
  const studio = new Scene();
  const box = new BoxGeometry();
  const addPanel = (brightness, position, size, side = FrontSide) => {
    const material = new MeshBasicMaterial({ side });
    material.color.setScalar(brightness);
    const panel = new Mesh(box, material);
    panel.position.set(...position);
    panel.scale.set(...size);
    studio.add(panel);
  };

  addPanel(0.55, [0, 4, 0], [24, 12, 24], BackSide);
  addPanel(9, [0, 7, 0], [2.6, 0.1, 13]);
  addPanel(5, [8, 3.4, 0], [0.1, 1.1, 15]);
  addPanel(5, [-8, 3.4, 0], [0.1, 1.1, 15]);
  addPanel(4, [0, 3.6, 10], [9, 1.2, 0.1]);
  addPanel(4, [0, 3.6, -10], [9, 1.2, 0.1]);

  const generator = new PMREMGenerator(renderer);
  const { texture } = generator.fromScene(studio, 0.02);
  generator.dispose();
  return texture;
};

const createShadow = () => {
  const width = 96;
  const length = 192;
  const planeSize = [3.2, 5.6];
  const halfCar = [0.62, 1.52];
  const cornerRadius = 0.4;
  const data = new Uint8Array(width * length * 4);

  for (let y = 0; y < length; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const dx = Math.abs((x / (width - 1) - 0.5) * planeSize[0]) - halfCar[0] + cornerRadius;
      const dy = Math.abs((y / (length - 1) - 0.5) * planeSize[1]) - halfCar[1] + cornerRadius;
      const outside = Math.hypot(Math.max(dx, 0), Math.max(dy, 0));
      const distance = outside + Math.min(Math.max(dx, dy), 0) - cornerRadius;
      const contact = 1 - MathUtils.smoothstep(distance, -0.18, 0.16);
      const ambient = 1 - MathUtils.smoothstep(distance, -0.3, 0.85);
      data[(y * width + x) * 4 + 3] = 255 * (contact * 0.5 + ambient ** 2 * 0.38);
    }
  }

  const texture = new DataTexture(data, width, length);
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;

  const shadow = new Mesh(
    new PlaneGeometry(...planeSize),
    new MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  return shadow;
};

const createHaloTexture = () => {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.12, "rgba(255,255,255,0.55)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.12)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
  return new CanvasTexture(canvas);
};

// Light on the floor: fades in just ahead of the bumper, then widens and fades.
const createBeamTexture = () => {
  const size = 128;
  const data = new Uint8Array(size * size * 4).fill(255);

  for (let y = 0; y < size; y += 1) {
    const reach = 1 - y / (size - 1); // 0 at the car, 1 at the far end
    const spread = 0.35 + reach * 0.6;
    const strength =
      MathUtils.smoothstep(reach, 0, 0.3) * (1 - MathUtils.smoothstep(reach, 0.2, 1));
    for (let x = 0; x < size; x += 1) {
      const side = Math.abs((x / (size - 1)) * 2 - 1);
      const alpha = strength * (1 - MathUtils.smoothstep(side, 0, spread));
      data[(y * size + x) * 4 + 3] = 255 * alpha;
    }
  }

  const texture = new DataTexture(data, size, size);
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
};

const createLampGlow = () => {
  const lamps = new Group();
  const haloMap = createHaloTexture();
  const beamMap = createBeamTexture();
  const options = {
    color: "#ffe2b0",
    transparent: true,
    blending: AdditiveBlending,
    depthWrite: false,
  };

  [-0.47, 0.47].forEach((x) => {
    const halo = new Sprite(new SpriteMaterial({ ...options, map: haloMap }));
    halo.position.set(x, 0.55, 1.56);
    halo.scale.setScalar(0.95);

    const beam = new Mesh(
      new PlaneGeometry(2.2, 4),
      new MeshBasicMaterial({ ...options, map: beamMap }),
    );
    beam.rotation.x = -Math.PI / 2;
    beam.position.set(x * 1.1, 0.004, 3.5);
    lamps.add(halo, beam);
  });

  return {
    group: lamps,
    // Drawn even at zero power, so the first use does not stutter mid-scroll.
    setPower: (power) => {
      lamps.children.forEach((lamp) => {
        lamp.material.opacity = power * (lamp.isSprite ? 0.9 : 0.32);
      });
    },
  };
};

// Repaints the car, or turns it into a line drawing, along a line that moves
// from nose to tail. Every material on the car shares these values.
const createSweep = () => {
  const uniforms = {
    paintLine: { value: 0 },
    paintGlow: { value: 0 },
    oldColor: { value: new Color() },
    newColor: { value: new Color() },
    oldMetalness: { value: 1 },
    newMetalness: { value: 1 },
    // The part of the car between these two is a drawing.
    drawnFrom: { value: 0 },
    drawnTo: { value: 0 },
    paper: { value: new Color() },
  };
  const colors = PAINTS.map(({ color }) => new Color(color));

  const patchVertex = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vAlongCar;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvAlongCar = (modelMatrix * vec4(transformed, 1.0)).z;",
      );
  };
  const drawnRange = `
    varying float vAlongCar;
    uniform float drawnFrom, drawnTo;
    float isDrawn() {
      return step(drawnFrom, vAlongCar) * step(vAlongCar, drawnTo);
    }`;

  // Drawn surfaces take the colour of the paper, so they hide the lines behind
  // them, and get an outline where they curve out of sight.
  const applyToSurface = (material) => {
    const isPaint = material.name === "paint";
    material.customProgramCacheKey = () => `sweep-${isPaint}`;
    material.onBeforeCompile = (shader) => {
      patchVertex(shader);
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>${drawnRange}\nuniform vec3 paper;`)
        .replace(
          "#include <dithering_fragment>",
          `#include <dithering_fragment>
          float facing = abs(dot(normalize(normal), normalize(vViewPosition)));
          float outline = 1.0 - smoothstep(0.6, 1.8, facing / max(fwidth(facing), 0.0001));
          vec3 drawing = mix(paper, vec3(0.9, 0.95, 1.0), outline * 0.9);
          gl_FragColor = mix(gl_FragColor, vec4(drawing, 1.0), isDrawn());`,
        );
      if (!isPaint) return;

      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform float paintLine, paintGlow, oldMetalness, newMetalness;
          uniform vec3 oldColor, newColor;`,
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
          float painted = smoothstep(paintLine - 0.015, paintLine + 0.015, vAlongCar);
          diffuseColor.rgb = mix(oldColor, newColor, painted);`,
        )
        .replace(
          "#include <metalnessmap_fragment>",
          "float metalnessFactor = mix(oldMetalness, newMetalness, painted);",
        )
        .replace(
          "#include <emissivemap_fragment>",
          `#include <emissivemap_fragment>
          float wetEdge = 1.0 - smoothstep(0.0, 0.05, abs(vAlongCar - paintLine));
          totalEmissiveRadiance += newColor * wetEdge * paintGlow;`,
        );
    };
  };

  const applyToLines = (material) => {
    material.onBeforeCompile = (shader) => {
      patchVertex(shader);
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", `#include <common>${drawnRange}`)
        .replace("void main() {", "void main() {\nif (isDrawn() < 0.5) discard;");
    };
  };

  const lineAt = (progress, { from, to }) =>
    MathUtils.mapLinear(MathUtils.clamp(progress, from, to), from, to, SWEEP_START, SWEEP_END);

  const update = (progress, stageColor) => {
    const started = PAINTS.findLastIndex(({ from = 0 }) => progress >= from);
    const next = Math.max(started, 1);
    const { from, to } = PAINTS[next];

    uniforms.paintLine.value = lineAt(progress, PAINTS[next]);
    uniforms.paintGlow.value = progress > from && progress < to ? 0.8 : 0;
    uniforms.oldColor.value.copy(colors[next - 1]);
    uniforms.newColor.value.copy(colors[next]);
    uniforms.oldMetalness.value = PAINTS[next - 1].metalness;
    uniforms.newMetalness.value = PAINTS[next].metalness;

    uniforms.drawnFrom.value = lineAt(progress, BECOMES_DRAWING);
    uniforms.drawnTo.value = lineAt(progress, PAINTS[1]);
    uniforms.paper.value.copy(stageColor).convertLinearToSRGB();
  };

  return { applyToSurface, applyToLines, update };
};

// The creases and panel edges of every part, as thin lines.
const createDrawing = (meshes, sweep) => {
  const material = new LineBasicMaterial({
    color: "#dbe8f5",
    transparent: true,
    opacity: 0.6,
    depthWrite: false,
    toneMapped: false,
  });
  sweep.applyToLines(material);

  const edges = new Map(); // the wheels share their geometry
  const drawings = meshes.map((mesh) => {
    const { geometry } = mesh;
    if (!edges.has(geometry)) edges.set(geometry, new EdgesGeometry(geometry, 28));
    const lines = new LineSegments(edges.get(geometry), material);
    lines.renderOrder = 1;
    mesh.add(lines);
    return lines;
  });

  return (visible) => {
    drawings.forEach((lines) => {
      lines.visible = visible;
    });
  };
};

// Dimension lines for the side view of the drawing.
const createDimensions = () => {
  const dimensions = new Group();
  const options = { color: "#dbe8f5", transparent: true, toneMapped: false };
  const lineMaterial = new LineBasicMaterial(options);
  const materials = [lineMaterial];

  // x is how far out from the middle of the car the measured points are.
  const addDimension = (text, x, front, back, y) => {
    const tick = 0.05;
    const points = [
      [y, front], [y, back],
      [y - tick, front], [y + tick, front],
      [y - tick, back], [y + tick, back],
    ].map(([height, z]) => new Vector3(x, height, z));
    dimensions.add(new LineSegments(new BufferGeometry().setFromPoints(points), lineMaterial));

    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = 80;
    const context = canvas.getContext("2d");
    context.font = LABEL_FONT;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = "#fff";
    context.fillText(text, 320, 42);

    const label = new Sprite(
      new SpriteMaterial({ ...options, map: new CanvasTexture(canvas), depthTest: false }),
    );
    label.position.set(x, y - 0.1, (front + back) / 2);
    label.scale.set(1.2, 0.15, 1);
    materials.push(label.material);
    dimensions.add(label);
  };

  addDimension("Wheelbase 2,272 mm", 0.65, 0.959, -0.843, -0.12);
  addDimension("Length 4,291 mm", 0.2, 1.7, -1.7, -0.4);

  return {
    group: dimensions,
    setOpacity: (opacity) => {
      dimensions.visible = opacity > 0;
      materials.forEach((material) => {
        material.opacity = opacity;
      });
    },
  };
};

// The space under the bonnet, with two suitcases in it.
const createLuggage = () => {
  const luggage = new Group();
  const lining = new MeshStandardMaterial({ color: "#17191a", roughness: 0.95, side: BackSide });
  const leather = new MeshStandardMaterial({ color: "#4a230d", roughness: 0.5 });
  const strap = new MeshStandardMaterial({ color: "#1d0f08", roughness: 0.6 });
  const brass = new MeshStandardMaterial({ color: "#c9a45c", roughness: 0.3, metalness: 1 });

  const add = (parent, geometry, material, position) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...position);
    parent.add(mesh);
  };
  const addSuitcase = (width, height, depth, position, turn) => {
    const suitcase = new Group();
    suitcase.position.set(...position);
    suitcase.rotation.set(0.12, turn, 0);
    add(suitcase, new RoundedBoxGeometry(width, height, depth, 3, 0.02), leather, [0, 0, 0]);
    [-0.28, 0.28].forEach((side) => {
      const x = side * width;
      add(suitcase, new BoxGeometry(0.028, height + 0.008, depth + 0.008), strap, [x, 0, 0]);
      add(suitcase, new BoxGeometry(0.036, 0.022, 0.012), brass, [x, 0.01, depth / 2 + 0.006]);
    });
    add(suitcase, new RoundedBoxGeometry(0.12, 0.018, 0.03, 2, 0.008), strap, [0, 0, depth / 2 + 0.018]);
    luggage.add(suitcase);
  };

  add(luggage, new BoxGeometry(0.84, 0.34, 0.8), lining, [0, 0.4, 1.02]);
  addSuitcase(0.56, 0.12, 0.34, [0, 0.42, 0.88], 0.05);
  addSuitcase(0.44, 0.1, 0.24, [-0.02, 0.35, 1.22], -0.08);
  return luggage;
};

const prepareCar = (model) => {
  const materials = {};
  const meshes = [];

  model.traverse((part) => {
    if (!part.isMesh) return;
    // Real refraction renders the scene twice. Plain transparency looks the
    // same on glass this thin.
    if (part.material.transmission) part.material.transmission = 0;
    materials[part.material.name] = part.material;
    meshes.push(part);
  });

  materials.paint.roughness = 0.42;
  materials.paint.clearcoat = 1;
  materials.paint.clearcoatRoughness = 0.04;
  materials.rim.color.setScalar(0.4);
  materials.headlight_glass.emissive.set("#ffd9a0");
  materials.taillight.emissive.set("#ff1a0a");

  materials.paint.color.set("#ffffff"); // the sweep sets the real colour
  const sweep = createSweep();
  Object.values(materials).forEach(sweep.applyToSurface);
  const showDrawing = createDrawing(meshes, sweep);

  const luggage = createLuggage();
  model.add(luggage);
  const bonnet = model.getObjectByName("bonnet");

  const wheels = WHEELS.map((name) => {
    const wheel = model.getObjectByName(name);
    return { wheel, rest: wheel.quaternion.clone() };
  });
  const parts = Object.entries(PART_DRIFT).map(([name, drift]) => {
    const part = model.getObjectByName(name);
    return { part, rest: part.position.clone(), drift: new Vector3(...drift) };
  });

  return {
    materials,
    sweep: sweep.update,
    showDrawing,
    turnWheels: (angle) => {
      wheels.forEach(({ wheel, rest }) => {
        wheel.quaternion.setFromAxisAngle(X_AXIS, angle).multiply(rest);
      });
    },
    // Both go from 0, a whole and closed car, to 1.
    moveParts: (apart, bonnetOpen) => {
      parts.forEach(({ part, rest, drift }) => {
        part.position.copy(rest).addScaledVector(drift, apart);
      });
      const offset = BONNET_HINGE.clone();
      bonnet.rotation.x = bonnetOpen * BONNET_ANGLE;
      bonnet.position.add(offset).sub(offset.clone().applyEuler(bonnet.rotation));
      luggage.visible = apart + bonnetOpen > 0;
    },
  };
};

const interpolateStops = (progress) => {
  const index = Math.min(Math.floor(progress), STOPS.length - 2);
  const from = STOPS[index];
  const to = STOPS[index + 1];
  const amount = MathUtils.smootherstep(progress - index, 0, 1);
  const mix = (key) => MathUtils.lerp(from[key], to[key], amount);

  return {
    azimuth: MathUtils.degToRad(mix("azimuth")),
    elevation: MathUtils.degToRad(mix("elevation")),
    distance: mix("distance"),
    shift: mix("shift"),
    target: new Vector3(...from.target).lerp(new Vector3(...to.target), amount),
  };
};

const startShowcase = (showcase) => {
  const stage = showcase.querySelector("[data-showcase-stage]");
  const copies = [...showcase.querySelectorAll("[data-showcase-copy]")];
  const renderer = new WebGLRenderer({ antialias: true });
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.domElement.setAttribute("aria-hidden", "true");

  const scene = new Scene();
  scene.background = LIGHT_STAGE.clone();
  scene.environment = createStudio(renderer);

  const camera = new PerspectiveCamera(30, 1, 0.1, 60);
  const lampGlow = createLampGlow();
  const shadow = createShadow();
  // Everything that moves when the car drives off.
  const vehicle = new Group();
  vehicle.add(shadow, lampGlow.group);
  scene.add(vehicle);

  let car = null;
  let dimensions = null;
  let progress = 0;
  let frame = 0;
  let previousTime = 0;
  let onScreen = true;

  // Where each chapter's text sits, and the line on screen where it is read:
  // the middle on wide layouts, below the car on narrow ones.
  const readChapters = () => {
    const line = window.innerHeight * (WIDE_LAYOUT.matches ? 0.53 : 0.76);
    const centres = copies.map((copy) => {
      const { top, height } = copy.getBoundingClientRect();
      return top + height / 2;
    });
    return { line, centres };
  };

  // 0 when the first chapter is being read, 1 for the second, and so on.
  const readProgress = () => {
    const { line, centres } = readChapters();
    if (window.scrollY <= 0 || centres[0] >= line) return 0;

    const next = centres.findIndex((centre) => centre > line);
    if (next === -1) return copies.length - 1;
    const start = centres[next - 1];
    return next - 1 + (line - start) / (centres[next] - start);
  };

  // Text fades before it can slide over the car.
  const fadeCopies = () => {
    const { line, centres } = readChapters();
    copies.forEach((copy, index) => {
      const offset = Math.abs(centres[index] - line) / window.innerHeight;
      copy.style.opacity = 1 - MathUtils.smoothstep(offset, 0.14, 0.32);
    });
  };

  const render = () => {
    const { clientWidth: width, clientHeight: height } = stage;
    const stop = interpolateStops(progress);
    const isWide = WIDE_LAYOUT.matches;
    const fit = isWide ? 1.9 / camera.aspect : (1.6 / camera.aspect) ** 0.8;
    const distance = stop.distance * Math.max(1, fit);
    // Stacked layout: centre the car in the space above the opening text.
    const lift = isWide ? 0 : copies[0].offsetHeight / 2;
    const flat = Math.cos(stop.elevation) * distance;

    camera.position.set(
      stop.target.x + Math.sin(stop.azimuth) * flat,
      stop.target.y + Math.sin(stop.elevation) * distance,
      stop.target.z + Math.cos(stop.azimuth) * flat,
    );
    camera.lookAt(stop.target);
    camera.setViewOffset(
      width,
      height,
      isWide ? -stop.shift * width : 0,
      lift,
      width,
      height,
    );

    const darkness = during(progress, LIGHTS_OUT) - during(progress, LIGHTS_BACK);
    const lamps = during(progress, LAMPS_ON);
    const [, firstPaint] = PAINTS;
    const blue = during(progress, STAGE_TURNS_BLUE) - during(progress, STAGE_CLEARS);
    const drawing = during(progress, BECOMES_DRAWING) - during(progress, firstPaint);
    scene.background
      .lerpColors(LIGHT_STAGE, BLUEPRINT_STAGE, blue)
      .lerp(DARK_STAGE, darkness);
    scene.environmentIntensity = MathUtils.lerp(1, 0.3, darkness);
    showcase.classList.toggle("showcase--dark", Math.max(darkness, blue) > 0.5);

    lampGlow.setPower(lamps * (1 - during(progress, LIGHTS_BACK)));
    car.materials.headlight_glass.emissiveIntensity = lamps * 5;
    car.materials.taillight.emissiveIntensity = darkness * 1.5;

    const apart = during(progress, COME_APART) - during(progress, BACK_TOGETHER);
    const bonnetOpen = during(progress, BONNET_OPENS) - during(progress, BONNET_CLOSES);
    car.moveParts(apart, bonnetOpen);
    shadow.material.opacity = (1 - apart * 0.45) * (1 - drawing);

    car.sweep(progress, scene.background);
    car.showDrawing(progress > BECOMES_DRAWING.from && progress < firstPaint.to);
    dimensions.setOpacity(MathUtils.smoothstep(drawing, 0.8, 1));

    // Pulls away slowly, then keeps gaining speed.
    const { from, to, distance: driveDistance } = DRIVE_OFF;
    const drive = MathUtils.clamp((progress - from) / (to - from), 0, 1) ** 2;
    vehicle.position.z = drive * driveDistance;
    vehicle.visible = drive < 1;
    car.turnWheels(
      progress * WHEEL_TURNS_PER_STOP * Math.PI * 2 + vehicle.position.z / WHEEL_RADIUS,
    );

    fadeCopies();
    renderer.render(scene, camera);
  };

  const tick = (time) => {
    const elapsed = MathUtils.clamp((time - previousTime) / 1000, 0, 0.05);
    const target = readProgress();
    previousTime = time;
    progress = MathUtils.damp(progress, target, 7, elapsed);
    const settled = Math.abs(target - progress) < 0.0005;
    if (settled) progress = target;

    render();
    frame = settled || !onScreen ? 0 : requestAnimationFrame(tick);
  };

  const requestRender = () => {
    if (!car || frame || !onScreen) return;
    previousTime = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const resize = () => {
    const { clientWidth: width, clientHeight: height } = stage;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, WIDE_LAYOUT.matches ? 2 : 1.75));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    // Resizing clears the canvas, so it is redrawn before the browser paints.
    if (car) render();
  };

  const resizeObserver = new ResizeObserver(resize);
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    requestRender();
  });
  resizeObserver.observe(stage);
  visibilityObserver.observe(stage);
  window.addEventListener("scroll", requestRender, { passive: true });

  showcase.classList.add("showcase--live");

  let live = true;
  const leaveLiveMode = () => {
    live = false;
    car = null;
    cancelAnimationFrame(frame);
    resizeObserver.disconnect();
    visibilityObserver.disconnect();
    renderer.domElement.remove();
    renderer.dispose();
    copies.forEach((copy) => copy.style.removeProperty("opacity"));
    window.removeEventListener("scroll", requestRender);
    showcase.classList.remove("showcase--live", "showcase--ready", "showcase--dark");
  };

  // The dimension labels are drawn once, so their font has to be there first.
  const labelFont = document.fonts.load(LABEL_FONT).catch(() => {});
  Promise.all([new GLTFLoader().loadAsync(MODEL_URL), labelFont])
    .then(([{ scene: model }]) => {
      if (!live) return;
      car = prepareCar(model);
      dimensions = createDimensions();
      vehicle.add(model, dimensions.group);
      progress = readProgress();
      resize();
      stage.append(renderer.domElement);
      showcase.classList.add("showcase--ready");
    })
    .catch((error) => {
      console.error("3D car could not be loaded:", error);
      leaveLiveMode();
    });

  return leaveLiveMode;
};

const showcase = document.querySelector("[data-showcase]");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");

if (showcase && !motionPreference.matches) {
  try {
    const leaveLiveMode = startShowcase(showcase);
    motionPreference.addEventListener("change", (event) => {
      if (event.matches) leaveLiveMode();
    });
  } catch (error) {
    // Without WebGL the still image and the text stay in place.
    console.warn("3D is not available, showing the still image:", error);
  }
}
