import * as THREE from 'three';
import {
  createStudioEnvironment,
  isCoarsePointer,
  prefersReducedMotion,
  webglAvailable,
  type SceneHandle,
} from './env';

/**
 * HERO — "Liquid Chrome"
 * A slow satellite of chrome, ceramic and lavender drifting in the dark.
 * Pointer position tilts the whole constellation; scroll pulls the camera in
 * and spins the assembly. Rendered only while visible, capped DPR, one loop.
 */
export function initHeroScene(container: HTMLElement): SceneHandle | null {
  if (!webglAvailable()) return null;

  const reduce = prefersReducedMotion();
  const coarse = isCoarsePointer();

  const renderer = new THREE.WebGLRenderer({
    antialias: !coarse,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.5 : 1.85));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.environment = createStudioEnvironment(renderer);

  const camera = new THREE.PerspectiveCamera(
    42,
    container.clientWidth / container.clientHeight,
    0.1,
    100,
  );
  camera.position.set(0, 0.2, 7.6);

  const world = new THREE.Group();
  scene.add(world);

  /* ---------- the chrome knot ---------- */
  const knotGeo = new THREE.TorusKnotGeometry(1.28, 0.36, coarse ? 160 : 260, coarse ? 24 : 40, 2, 3);
  const chrome = new THREE.MeshPhysicalMaterial({
    color: 0xf6f1e8,
    metalness: 1,
    roughness: 0.085,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    envMapIntensity: 1.25,
    iridescence: 0.38,
    iridescenceIOR: 1.6,
    iridescenceThicknessRange: [120, 420],
  });
  const knot = new THREE.Mesh(knotGeo, chrome);
  knot.rotation.set(0.4, 0.2, 0.1);
  world.add(knot);

  /* ---------- ceramic sphere (lavender) ---------- */
  const ceramic = new THREE.MeshPhysicalMaterial({
    color: 0xb8a6f4,
    metalness: 0,
    roughness: 0.62,
    clearcoat: 0.4,
    clearcoatRoughness: 0.5,
    envMapIntensity: 0.9,
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.46, 64, 48), ceramic);
  sphere.position.set(0.35, -1.95, -1.35);
  world.add(sphere);

  /* ---------- persimmon satellite ---------- */
  const coralMat = new THREE.MeshPhysicalMaterial({
    color: 0xe9542e,
    metalness: 0.25,
    roughness: 0.22,
    clearcoat: 1,
    envMapIntensity: 1.2,
  });
  const satellite = new THREE.Mesh(new THREE.SphereGeometry(0.26, 48, 32), coralMat);
  satellite.position.set(2.05, 1.35, -0.9);
  world.add(satellite);

  /* ---------- bone rings ---------- */
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xe7dfd2,
    metalness: 0.15,
    roughness: 0.55,
    transparent: true,
    opacity: 0.5,
  });
  const ringGeo = new THREE.TorusGeometry(2.55, 0.0075, 8, 200);
  const ringA = new THREE.Mesh(ringGeo, ringMat);
  ringA.rotation.set(Math.PI / 2.4, 0.2, 0);
  world.add(ringA);

  const ringB = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.0055, 8, 200), ringMat);
  ringB.rotation.set(Math.PI / 1.85, -0.5, 0.3);
  world.add(ringB);

  /* ---------- dust ---------- */
  const dustCount = coarse ? 220 : 520;
  const positions = new Float32Array(dustCount * 3);
  const seeds = new Float32Array(dustCount);
  for (let i = 0; i < dustCount; i += 1) {
    const r = 3.2 + Math.random() * 5.4;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.cos(phi) * 0.55;
    positions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) * 0.7;
    seeds[i] = Math.random() * Math.PI * 2;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const dustMat = new THREE.PointsMaterial({
    color: 0xf1ebe2,
    size: 0.022,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const dust = new THREE.Points(dustGeo, dustMat);
  world.add(dust);

  // lights: environment does most of the work, one rim key sells the chrome
  const key = new THREE.DirectionalLight(0xfff3e4, 2.4);
  key.position.set(4, 6, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xb8a6f4, 2.1);
  rim.position.set(-6, -2, -3);
  scene.add(rim);
  const warm = new THREE.PointLight(0xe9542e, 18, 14, 2);
  warm.position.set(2.6, -2.2, 2.4);
  scene.add(warm);

  /* ---------- responsive composition ----------
     wide screens: object floats up & right, type keeps the left third.
     narrow screens: object sits high, type stacks underneath. */
  const layout = { baseX: 0, baseY: 0, scale: 1, camZ: 7.6 };
  const measure = (): void => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    const ratio = w / Math.max(h, 1);
    if (ratio > 1.05) {
      layout.baseX = Math.min(2.55, 1.15 + ratio * 0.5);
      layout.baseY = 0.42;
      layout.scale = THREE.MathUtils.clamp(w / 3400 + 0.3, 0.42, 0.62);
      layout.camZ = 8.6;
    } else {
      layout.baseX = 0;
      layout.baseY = 1.78;
      layout.scale = THREE.MathUtils.clamp(ratio * 0.44, 0.32, 0.52);
      layout.camZ = 9.6;
    }
    world.position.x = layout.baseX;
    world.scale.setScalar(layout.scale);
  };
  measure();

  /* ---------- pointer + scroll ---------- */
  const pointer = { x: 0, y: 0 };
  const smooth = { x: 0, y: 0 };
  let scrollProgress = 0;

  const onPointerMove = (e: PointerEvent): void => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    container.style.setProperty('--mx', `${e.clientX}px`);
    container.style.setProperty('--my', `${e.clientY}px`);
    const hero = container.closest('.hero');
    if (hero instanceof HTMLElement) {
      hero.style.setProperty('--mx', `${e.clientX}px`);
      hero.style.setProperty('--my', `${e.clientY}px`);
    }
  };
  window.addEventListener('pointermove', onPointerMove, { passive: true });

  const onScroll = (): void => {
    const rect = container.getBoundingClientRect();
    scrollProgress = THREE.MathUtils.clamp(-rect.top / window.innerHeight, 0, 1);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- resize ---------- */
  const resize = (): void => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    measure();
  };
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  /* ---------- render loop ---------- */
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
    smooth.x += (pointer.x - smooth.x) * 0.045;
    smooth.y += (pointer.y - smooth.y) * 0.045;

    world.rotation.y = smooth.x * 0.42 + scrollProgress * 1.5 + t * 0.045;
    world.rotation.x = smooth.y * 0.22 + scrollProgress * 0.28;
    world.position.x = layout.baseX - smooth.x * 0.12;
    world.position.y = layout.baseY + Math.sin(t * 0.5) * 0.06 - scrollProgress * 0.5;

    knot.rotation.x = 0.4 + Math.sin(t * 0.22) * 0.16 + smooth.y * 0.16;
    knot.rotation.z = 0.1 + Math.cos(t * 0.18) * 0.12;

    sphere.position.y = -1.95 + Math.sin(t * 0.6) * 0.12;
    satellite.position.x = 2.05 + Math.cos(t * 0.35) * 0.16;
    satellite.position.y = 1.35 + Math.sin(t * 0.5) * 0.14;

    ringA.rotation.z = t * 0.05;
    ringB.rotation.z = -t * 0.035;
    dust.rotation.y = t * 0.014;
    const pos = dustGeo.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < dustCount; i += 1) {
      pos.setY(i, pos.getY(i) + Math.sin(t * 0.6 + seeds[i]) * 0.0012);
    }
    pos.needsUpdate = true;

    camera.position.z = layout.camZ - scrollProgress * 1.4;
    camera.position.y = 0.2 + smooth.y * -0.18 + scrollProgress * 0.5;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    if (!reduce && visible && !document.hidden) raf = window.requestAnimationFrame(render);
  };

  if (reduce) {
    renderer.render(scene, camera);
  } else {
    raf = window.requestAnimationFrame(render);
  }

  const onVisibility = (): void => {
    if (reduce) return;
    if (document.hidden) {
      window.cancelAnimationFrame(raf);
      raf = 0;
    } else if (!raf) {
      raf = window.requestAnimationFrame(render);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  return {
    dispose: () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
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
