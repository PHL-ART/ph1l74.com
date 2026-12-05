import { Camera, MathUtils, Mesh, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderer } from 'three';
import { AURORA_PRESETS, type AuroraState } from './presets';
import { FRAGMENT_SHADER, VERTEX_SHADER } from './shader';

const PIXEL_BUDGETS = [1_200_000, 800_000, 500_000] as const;
const PERFORMANCE_WINDOW_MS = 1_000;
const BEATS_PER_SECOND = 2;

export function createAuroraRenderer(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
  });
  if (!context) return;

  const renderer = new WebGLRenderer({ canvas, context });
  const scene = new Scene();
  const camera = new Camera();
  const geometry = new PlaneGeometry(2, 2);
  const uniforms = {
    uResolution: { value: new Vector2() },
    uViewport: { value: new Vector2() },
    uPhase: { value: 0 },
    uGrainTime: { value: 0 },
    uBeatLift: { value: 0 },
    uShape: { value: AURORA_PRESETS.idle.shape.clone() },
    uFlow: { value: AURORA_PRESETS.idle.flow.clone() },
    uColors: { value: AURORA_PRESETS.idle.colors.map((color) => color.clone()) },
  };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    depthTest: false,
    depthWrite: false,
  });
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let state: AuroraState = 'idle';
  let frame: number | undefined;
  let lastFrame: number | undefined;
  let nextFrame = 0;
  let budgetIndex = 0;
  let targetFps = 60;
  let sampleTime = 0;
  let sampleCount = 0;
  let shaderFailed = false;
  let beatAmplitude = 0;

  renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
    shaderFailed = true;
    console.error('Aurora shader failed', gl.getProgramInfoLog(program), gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment));
  };

  function resizeBuffer() {
    const width = Math.max(canvas.clientWidth, 1);
    const height = Math.max(canvas.clientHeight, 1);
    const budget = PIXEL_BUDGETS[budgetIndex];
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(budget / (width * height))));
    renderer.setSize(width, height, false);
    renderer.getDrawingBufferSize(uniforms.uResolution.value);
    uniforms.uViewport.value.set(width, height);
  }

  function observePerformance(elapsed: number) {
    sampleTime += elapsed;
    sampleCount++;
    if (sampleTime < PERFORMANCE_WINDOW_MS) return;

    if (sampleTime / sampleCount > 21) {
      if (budgetIndex < PIXEL_BUDGETS.length - 1) {
        budgetIndex++;
        resizeBuffer();
      } else {
        targetFps = 30;
      }
    }
    sampleTime = 0;
    sampleCount = 0;
  }

  function schedule() {
    if (frame === undefined && !document.hidden && !renderer.getContext().isContextLost() && !shaderFailed) {
      frame = requestAnimationFrame(draw);
    }
  }

  function draw(now: number) {
    frame = undefined;
    if (document.hidden || renderer.getContext().isContextLost()) return;

    if (!motion.matches && now + 1 < nextFrame) {
      schedule();
      return;
    }

    const elapsed = lastFrame === undefined ? 0 : now - lastFrame;
    const seconds = Math.min(elapsed, 100) / 1000;
    if (!motion.matches && elapsed > 0 && targetFps === 60) observePerformance(elapsed);
    const interval = 1000 / targetFps;
    nextFrame = nextFrame === 0 || now - nextFrame >= interval
      ? now + interval
      : nextFrame + interval;
    lastFrame = now;

    const preset = AURORA_PRESETS[state];
    const blend = motion.matches ? 1 : 1 - Math.exp(-seconds * 7);
    uniforms.uShape.value.lerp(preset.shape, blend);
    uniforms.uFlow.value.lerp(preset.flow, blend);
    uniforms.uColors.value.forEach((color, index) => color.lerp(preset.colors[index], blend));
    beatAmplitude += (preset.beatAmplitude - beatAmplitude) * blend;
    if (!motion.matches) {
      uniforms.uPhase.value += seconds * uniforms.uShape.value.w;
      uniforms.uGrainTime.value = (uniforms.uGrainTime.value + seconds) % 8;
    }

    const beat = uniforms.uGrainTime.value * BEATS_PER_SECOND;
    const beatPhase = beat % 1;
    const attack = MathUtils.smoothstep(beatPhase, 0, 0.19);
    const release = 1 - MathUtils.smoothstep(beatPhase, 0.19, 0.91);
    const accent = Math.floor(beat) % 4 === 0 ? 1 : 0.72;
    uniforms.uBeatLift.value = motion.matches ? 0 : beatAmplitude * attack * release * accent;

    renderer.render(scene, camera);
    canvas.toggleAttribute('data-rendered', !shaderFailed);
    if (!motion.matches) schedule();
  }

  function pause() {
    if (frame !== undefined) cancelAnimationFrame(frame);
    frame = undefined;
    lastFrame = undefined;
    nextFrame = 0;
    sampleTime = 0;
    sampleCount = 0;
  }

  function restart() {
    pause();
    schedule();
  }

  function resize() {
    budgetIndex = 0;
    targetFps = 60;
    resizeBuffer();
    restart();
  }

  function onContextLost(event: Event) {
    event.preventDefault();
    pause();
    canvas.removeAttribute('data-rendered');
  }

  function onContextRestored() {
    shaderFailed = false;
    resize();
  }

  canvas.addEventListener('webglcontextlost', onContextLost);
  canvas.addEventListener('webglcontextrestored', onContextRestored);
  document.addEventListener('visibilitychange', restart);
  window.addEventListener('resize', resize);
  motion.addEventListener('change', restart);
  resize();

  return {
    setState(next: AuroraState) {
      state = next;
      schedule();
    },
    dispose() {
      pause();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      document.removeEventListener('visibilitychange', restart);
      window.removeEventListener('resize', resize);
      motion.removeEventListener('change', restart);
      canvas.removeAttribute('data-rendered');
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
}
