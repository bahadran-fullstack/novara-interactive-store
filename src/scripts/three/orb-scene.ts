import * as THREE from 'three';
import {
  createStudioEnvironment,
  isCoarsePointer,
  prefersReducedMotion,
  webglAvailable,
  type SceneHandle,
} from './env';

/**
 * NEWSLETTER ORB — «سنگِ نامه‌ها»
 * یک ریگِ صیقلیِ بنفش‌ی با پراکندگیِ رنگین‌کمانی، شبیه سنگی که از آب بیرون
 * کشیده شده باشد. پشتِ فرمِ نامه‌ی خبری می‌نشیند، نه روی آن.
 */
export function initOrbScene(container: HTMLElement): SceneHandle | null {
  if (!webglAvailable()) return null;

  const reduce = prefersReducedMotion();
  const coarse = isCoarsePointer();

  const renderer = new THREE.WebGLRenderer({ antialias: !coarse, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.3 : 1.7));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const env = createStudioEnvironment(renderer);
  scene.environment = env;

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.set(0, 0, 6);

  const group = new THREE.Group();
  scene.add(group);

  // hand-wobbled icosahedron -> feels geological, not manufactured
  const geo = new THREE.IcosahedronGeometry(1.42, 12);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 1) {
    v.fromBufferAttribute(pos, i);
    const n =
      Math.sin(v.x * 2.1 + 1.3) * 0.5 +
      Math.sin(v.y * 1.7 - 0.6) * 0.32 +
      Math.sin(v.z * 2.6 + v.x * 1.1) * 0.28;
    v.multiplyScalar(1 + n * 0.055);
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  geo.computeVertexNormals();

  const pebble = new THREE.Mesh(
    geo,
    new THREE.MeshPhysicalMaterial({
      color: 0x9d8be0,
      metalness: 0.86,
      roughness: 0.26,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      iridescence: 0.55,
      iridescenceIOR: 1.45,
      iridescenceThicknessRange: [120, 520],
      envMapIntensity: 1.25,
    }),
  );
  pebble.scale.set(1, 0.94, 1);
  group.add(pebble);


  const state = { px: 0, py: 0, sx: 0, sy: 0 };
  const onMove = (e: PointerEvent): void => {
    state.px = (e.clientX / window.innerWidth - 0.5) * 2;
    state.py = (e.clientY / window.innerHeight - 0.5) * 2;
  };
  window.addEventListener('pointermove', onMove, { passive: true });

  const resize = (): void => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const clock = new THREE.Clock();
  let raf = 0;
  let visible = false;

  const start = (): void => {
    if (reduce || raf) return;
    raf = window.requestAnimationFrame(render);
  };
  const stop = (): void => {
    window.cancelAnimationFrame(raf);
    raf = 0;
  };

  const render = (): void => {
    const t = clock.getElapsedTime();
    state.sx += (state.px - state.sx) * 0.05;
    state.sy += (state.py - state.sy) * 0.05;
    pebble.rotation.y = t * 0.16 + state.sx * 0.4;
    pebble.rotation.x = Math.sin(t * 0.22) * 0.14 + state.sy * 0.22;
    group.position.y = Math.sin(t * 0.5) * 0.07;

    renderer.render(scene, camera);
    raf = window.requestAnimationFrame(render);
  };

  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        visible = entry.isIntersecting;
        if (visible && !reduce && !document.hidden) start();
        else if (!visible) stop();
      }),
    { threshold: 0 },
  );
  io.observe(container);

  const onVisibility = (): void => {
    if (reduce) return;
    if (document.hidden) stop();
    else if (visible) start();
  };
  document.addEventListener('visibilitychange', onVisibility);

  if (reduce) {
    renderer.render(scene, camera);
  } else if (container.getBoundingClientRect().top < window.innerHeight) {
    start();
  }

  return {
    dispose: () => {
      stop();
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVisibility);
      ro.disconnect();
      io.disconnect();
      geo.dispose();
      (pebble.material as THREE.Material).dispose();
      env.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
