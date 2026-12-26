import * as THREE from 'three';
import {
  createShadowTexture,
  createStudioEnvironment,
  isCoarsePointer,
  prefersReducedMotion,
  webglAvailable,
  type SceneHandle,
} from './env';

/**
 * SHOWCASE — a real-time, colour-configurable model of the Lumen Arc.
 * The swatch row in the panel calls `setColor`, so the WebGL object and the
 * interface are genuinely wired together (not a video loop).
 */
export function initProductScene(container: HTMLElement): SceneHandle | null {
  if (!webglAvailable()) return null;

  const reduce = prefersReducedMotion();
  const coarse = isCoarsePointer();

  const renderer = new THREE.WebGLRenderer({
    antialias: !coarse,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 1.85));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.environment = createStudioEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.set(0, 0.95, 6.4);
  camera.lookAt(0, 0.78, 0);

  const group = new THREE.Group();
  group.position.y = -0.55;
  scene.add(group);

  /* travertine base */
  const stone = new THREE.MeshPhysicalMaterial({
    color: 0xe2d5c0,
    roughness: 0.92,
    metalness: 0,
    sheen: 0.25,
    sheenColor: new THREE.Color(0xffffff),
    envMapIntensity: 0.85,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.34, 72, 1), stone);
  base.position.y = 0.17;
  group.add(base);

  /* brass stem */
  const brass = new THREE.MeshPhysicalMaterial({
    color: 0xc7a468,
    metalness: 1,
    roughness: 0.24,
    clearcoat: 0.7,
    envMapIntensity: 1.5,
  });
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 1.42, 32), brass);
  stem.position.y = 1.04;
  group.add(stem);

  /* the dome — colour is configurable from the UI */
  const shadeMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#d9c7ae'),
    roughness: 0.55,
    metalness: 0.05,
    clearcoat: 0.8,
    clearcoatRoughness: 0.35,
    side: THREE.DoubleSide,
    envMapIntensity: 1.05,
  });
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.66, 72, 48, 0, Math.PI * 2, 0, Math.PI * 0.5),
    shadeMat,
  );
  dome.position.y = 1.52;
  group.add(dome);

  /* warm bulb glow inside the dome */
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 32, 24),
    new THREE.MeshBasicMaterial({ color: 0xffd9a0 }),
  );
  bulb.position.y = 1.4;
  group.add(bulb);

  const glow = new THREE.PointLight(0xffc07a, 9, 6, 2);
  glow.position.set(0, 1.3, 0);
  group.add(glow);

  const lightDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 48),
    new THREE.MeshBasicMaterial({
      color: 0xffd9a0,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  lightDisc.rotation.x = Math.PI / 2;
  lightDisc.position.y = 0.35;
  group.add(lightDisc);

  /* contact shadow */
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 3.4),
    new THREE.MeshBasicMaterial({
      map: createShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.85,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.002;
  scene.add(shadow);

  const key = new THREE.DirectionalLight(0xfff4e6, 2.2);
  key.position.set(3.4, 5, 3.2);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xb8a6f4, 1.1);
  fill.position.set(-4, 2, -2);
  scene.add(fill);

  /* ---------- interaction ---------- */
  const pointer = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };
  const targetColor = new THREE.Color('#d9c7ae');

  const onPointerMove = (e: PointerEvent): void => {
    const rect = container.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
  };
  if (!coarse) window.addEventListener('pointermove', onPointerMove, { passive: true });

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

  let visible = true;
  const io = new IntersectionObserver(
    (entries) => entries.forEach((entry) => (visible = entry.isIntersecting)),
    { threshold: 0 },
  );
  io.observe(container);

  const clock = new THREE.Clock();
  let raf = 0;

  const render = (): void => {
    const t = clock.getElapsedTime();
    smooth.x += (pointer.x - smooth.x) * 0.05;
    smooth.y += (pointer.y - smooth.y) * 0.05;

    group.rotation.y = reduce ? 0.4 : t * 0.22 + smooth.x * 0.5;
    group.rotation.x = smooth.y * 0.06;
    group.position.y = -0.55 + (reduce ? 0 : Math.sin(t * 0.7) * 0.02);

    shadeMat.color.lerp(targetColor, 0.08);
    glow.intensity = 8 + Math.sin(t * 1.4) * 0.6;
    bulb.scale.setScalar(1 + Math.sin(t * 2.1) * 0.04);

    camera.position.x = smooth.x * 0.28;
    camera.position.y = 0.95 + smooth.y * -0.16;
    camera.lookAt(0, 0.78, 0);

    renderer.render(scene, camera);
    if (!reduce && visible && !document.hidden) raf = window.requestAnimationFrame(render);
  };

  if (reduce) renderer.render(scene, camera);
  else raf = window.requestAnimationFrame(render);

  const onVisibility = (): void => {
    if (reduce) return;
    if (document.hidden) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    } else if (!raf) raf = window.requestAnimationFrame(render);
  };
  document.addEventListener('visibilitychange', onVisibility);

  return {
    setColor: (hex: string) => {
      targetColor.set(hex);
      if (reduce) {
        shadeMat.color.set(hex);
        renderer.render(scene, camera);
      }
    },
    dispose: () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      ro.disconnect();
      io.disconnect();
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        const mat = mesh.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose());
        else mat?.dispose();
      });
      scene.environment?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
