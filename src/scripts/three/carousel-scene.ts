import * as THREE from 'three';
import {
  createStudioEnvironment,
  isCoarsePointer,
  prefersReducedMotion,
  webglAvailable,
  type SceneHandle,
} from './env';

export interface CarouselItem {
  image: string;
  name: string;
  href: string;
  price: number;
}

export interface CarouselHandle extends SceneHandle {
  goTo: (index: number) => void;
}

/**
 * GALLERY — «همه‌شان در یک گردش»
 * ده شیء روی یک حلقه‌ی سه‌بعدی. اسکرول، درگ و نشانگر همگی چرخش را هدایت می‌کنند
 * و هر شیء تا وقتی رو به دوربین است بزرگ‌تر و روشن‌تر می‌شود. تصویر هر کدام
 * روی یک صفحه نشسته و بازتاب محوِ آن زیرش، حسِ شیشه‌ی زیرِ اشیا را می‌دهد.
 */
export function initCarouselScene(
  container: HTMLElement,
  items: CarouselItem[],
  onActive?: (index: number) => void,
): CarouselHandle | null {
  if (!webglAvailable() || items.length === 0) return null;

  const reduce = prefersReducedMotion();
  const coarse = isCoarsePointer();

  const renderer = new THREE.WebGLRenderer({ antialias: !coarse, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, coarse ? 1.4 : 1.8));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.display = 'block';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const env = createStudioEnvironment(renderer);
  scene.environment = env;

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0.3, 12.4);

  const ring = new THREE.Group();
  ring.position.y = 0.18;
  scene.add(ring);

  // a vertical gradient used as an alpha map so the reflections fade out
  const fadeCanvas = document.createElement('canvas');
  fadeCanvas.width = 4;
  fadeCanvas.height = 64;
  const fadeCtx = fadeCanvas.getContext('2d')!;
  const fadeGrad = fadeCtx.createLinearGradient(0, 0, 0, 64);
  fadeGrad.addColorStop(0, '#ffffff');
  fadeGrad.addColorStop(1, 'rgba(255,255,255,0)');
  fadeCtx.fillStyle = fadeGrad;
  fadeCtx.fillRect(0, 0, 4, 64);
  const fadeTexture = new THREE.CanvasTexture(fadeCanvas);

  const loader = new THREE.TextureLoader();
  loader.setCrossOrigin('anonymous');

  const radius = 6.9;
  const count = items.length;
  const cards: THREE.Group[] = [];
  const reflectMats: THREE.MeshBasicMaterial[] = [];
  const baseCardW = 2.28;
  const baseCardH = 2.85;

  // matte backing behind each photo — the «card»
  const backingGeo = new THREE.PlaneGeometry(baseCardW + 0.22, baseCardH + 0.22);
  const photoGeo = new THREE.PlaneGeometry(baseCardW, baseCardH);

  items.forEach((item, i) => {
    const group = new THREE.Group();
    const angle = (i / count) * Math.PI * 2;

    const backing = new THREE.Mesh(
      backingGeo,
      new THREE.MeshPhysicalMaterial({
        color: 0xf4efe6,
        roughness: 0.75,
        metalness: 0,
        envMapIntensity: 0.6,
      }),
    );
    backing.position.z = -0.012;
    group.add(backing);

    const photoMat = new THREE.MeshBasicMaterial({ color: 0x2a2622 });
    const photo = new THREE.Mesh(photoGeo, photoMat);
    group.add(photo);

    // reflection
    const reflectMat = new THREE.MeshBasicMaterial({
      transparent: true,
      opacity: 0.34,
      alphaMap: fadeTexture,
      side: THREE.DoubleSide,
      depthWrite: false,
      color: 0xffffff,
    });
    const reflection = new THREE.Mesh(photoGeo, reflectMat);
    reflection.scale.y = -0.46;
    reflection.position.y = -baseCardH - 0.06;
    group.add(reflection);
    reflectMats.push(reflectMat);

    loader.load(item.image, (tex) => {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
      photoMat.map = tex;
      photoMat.color.set(0xffffff);
      photoMat.needsUpdate = true;
      reflectMat.map = tex;
      reflectMat.needsUpdate = true;
    });

    group.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
    group.rotation.y = angle;
    ring.add(group);
    cards.push(group);
  });

  /* ---------------- interaction state ---------------- */
  const state = {
    rot: 0,
    targetRot: 0,
    dragRot: 0,
    dragging: false,
    lastX: 0,
    pointer: { x: 0, y: 0 },
    smoothPointer: { x: 0, y: 0 },
    scroll: 0,
    active: 0,
  };

  const setActive = (index: number): void => {
    const normalized = ((index % count) + count) % count;
    if (normalized === state.active) return;
    state.active = normalized;
    onActive?.(normalized);
  };

  const onPointerDown = (e: PointerEvent): void => {
    state.dragging = true;
    state.lastX = e.clientX;
  };
  const onPointerMove = (e: PointerEvent): void => {
    const rect = container.getBoundingClientRect();
    state.pointer.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    state.pointer.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    if (state.dragging) {
      const dx = e.clientX - state.lastX;
      state.lastX = e.clientX;
      state.dragRot -= dx * 0.0055;
      state.targetRot = state.dragRot;
    }
  };
  const onPointerUp = (): void => {
    state.dragging = false;
  };
  container.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp);

  // scroll within the section nudges the ring
  const onScroll = (): void => {
    const rect = container.getBoundingClientRect();
    const progress = THREE.MathUtils.clamp(
      1 - (rect.top + rect.height / 2) / window.innerHeight,
      -0.5,
      1.5,
    );
    state.scroll = progress;
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------------- raycast click ---------------- */
  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  let downX = 0;
  let downY = 0;
  container.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
  });
  container.addEventListener('click', (e) => {
    // ignore drags, and anything that lands on the overlay UI (caption / arrows)
    if (Math.abs(e.clientX - downX) > 8 || Math.abs(e.clientY - downY) > 8) return;
    if ((e.target as HTMLElement).closest('.gallery3d__caption, .gallery3d__nav, .gallery3d__hint')) return;
    const rect = container.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);
    const hits = raycaster.intersectObjects(cards, true);
    if (hits.length > 0) {
      const found = cards.findIndex((c) => {
        let node: THREE.Object3D | null = hits[0]!.object;
        while (node) {
          if (node === c) return true;
          node = node.parent;
        }
        return false;
      });
      if (found >= 0) {
        // turn the picked card towards the camera, then navigate
        const angle = (found / count) * Math.PI * 2;
        state.dragRot = -angle;
        state.targetRot = -angle;
        setActive(found);
        window.setTimeout(() => {
          window.location.href = items[found]!.href;
        }, 320);
      }
    }
  });

  /* ---------------- resize + visibility ---------------- */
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

  /* ---------------- loop ---------------- */
  const clock = new THREE.Clock();
  let raf = 0;
  let activeIndex = -1;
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
    state.smoothPointer.x += (state.pointer.x - state.smoothPointer.x) * 0.06;
    state.smoothPointer.y += (state.pointer.y - state.smoothPointer.y) * 0.06;

    if (!state.dragging) {
      state.targetRot -= reduce ? 0 : 0.0016;
      state.dragRot = state.targetRot;
    }

    // the ring's angle stays purely index-based so goTo() maths holds;
    // scroll and pointer only move the camera around it
    const desired = state.targetRot + state.smoothPointer.x * 0.1;
    state.rot += (desired - state.rot) * (reduce ? 1 : 0.075);
    ring.rotation.y = state.rot;

    cards.forEach((card, i) => {
      const worldAngle = (i / count) * Math.PI * 2 + ring.rotation.y;
      const facing = Math.cos(worldAngle); // 1 = facing camera
      const scale = 0.84 + Math.max(0, facing) * 0.16;
      card.scale.setScalar(scale);
      const mat = (card.children[1] as THREE.Mesh).material as THREE.MeshBasicMaterial;
      if (mat) mat.color.setScalar(0.45 + Math.max(0, facing) * 0.55);
      const rMat = reflectMats[i];
      if (rMat) rMat.opacity = 0.42 * Math.max(0, facing);
      card.position.y = Math.sin(t * 0.6 + i) * 0.05 - state.smoothPointer.y * 0.12;
    });

    activeIndex = Math.round((-ring.rotation.y / (Math.PI * 2)) * count);
    setActive(activeIndex);

    camera.position.x = state.smoothPointer.x * 0.55;
    camera.position.y = 0.3 + state.scroll * 0.55 - state.smoothPointer.y * 0.3;
    camera.position.z = 12.4 - THREE.MathUtils.clamp(state.scroll, -0.5, 1.5) * 1.7;
    camera.lookAt(0, 0.1, 0);

    renderer.render(scene, camera);
    raf = window.requestAnimationFrame(render);
  };

  // the ring only ticks while it is on screen — battery first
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
  onActive?.(0);

  return {
    goTo: (index: number) => {
      const angle = (index / count) * Math.PI * 2;
      state.targetRot = -angle;
      state.dragRot = -angle;
    },
    dispose: () => {
      stop();
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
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
      env.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
