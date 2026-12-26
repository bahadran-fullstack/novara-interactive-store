import * as THREE from 'three';

/**
 * A procedurally painted studio environment (equirectangular) used as the
 * reflection source for every metal in the scene. No HDR files to download —
 * the whole look is generated at runtime, which keeps the payload tiny.
 */
export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer,
): THREE.Texture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // base gradient: deep espresso floor -> warm bone sky
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#fdf8f0');
  grad.addColorStop(0.42, '#e9dfd0');
  grad.addColorStop(0.58, '#b9a894');
  grad.addColorStop(1, '#231d18');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // soft-box highlights (these become the long specular streaks on chrome)
  const softbox = (x: number, y: number, rx: number, ry: number, color: string, alpha: number) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(rx, ry));
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, ry / rx);
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  };

  softbox(240, 130, 210, 110, '#ffffff', 0.95);
  softbox(760, 90, 160, 90, '#ffe9d2', 0.55);
  softbox(620, 330, 190, 140, '#b8a6f4', 0.5); // lavender bounce
  softbox(120, 380, 150, 110, '#e9542e', 0.32); // persimmon bounce
  softbox(930, 250, 120, 200, '#fff6e8', 0.35);

  const texture = new THREE.CanvasTexture(canvas);
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.colorSpace = THREE.SRGBColorSpace;

  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envMap = pmrem.fromEquirectangular(texture).texture;
  texture.dispose();
  pmrem.dispose();
  return envMap;
}

/** Radial floor shadow texture — a cheap, believable contact shadow. */
export function createShadowTexture(): THREE.Texture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(18,16,14,0.55)');
  g.addColorStop(0.45, 'rgba(18,16,14,0.22)');
  g.addColorStop(1, 'rgba(18,16,14,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface SceneHandle {
  dispose: () => void;
  setColor?: (hex: string) => void;
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isCoarsePointer(): boolean {
  return window.matchMedia('(pointer: coarse)').matches;
}

/** Guard so we never boot WebGL on a device that cannot render it. */
export function webglAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}
