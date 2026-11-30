import { useEffect, useRef } from 'react';
import {
  AmbientLight,
  BoxGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  EdgesGeometry,
  Group,
  LineBasicMaterial,
  LineSegments,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  TorusGeometry,
  WebGLRenderer,
} from 'three';
import { useScrollProgress } from '../../hooks/useScrollProgress';

// 3D arc reactor: matte standard materials plus thin edge lines, no bloom or glow.
// Loaded lazily (see ArcReactor.jsx); keep imports named so the chunk stays small.
const SEGMENTS = 12;
const COILS = 12;
const SPOKES = 6;

const readColor = (name, fallback) => {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new Color(value || fallback);
};

const ArcReactor3D = () => {
  const containerRef = useRef(null);
  const scrollProgress = useScrollProgress();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(30, 1, 1, 1000);
    camera.position.set(0, 0, 230);

    scene.add(new AmbientLight(0xffffff, 1.6));
    const key = new DirectionalLight(0xffffff, 1.6);
    key.position.set(50, 80, 140);
    scene.add(key);

    // Materials (theme-driven). Neutral rings use the strong border token so they
    // stay readable on light without turning into black masses.
    const neutralMat = new MeshStandardMaterial({ roughness: 0.8, metalness: 0 });
    const blockMat = new MeshStandardMaterial({ roughness: 0.8, metalness: 0 });
    const accentMat = new MeshStandardMaterial({ roughness: 0.7, metalness: 0 });
    const coreMat = new MeshStandardMaterial({ roughness: 0.7, metalness: 0 });
    const rimMat = new MeshStandardMaterial({ roughness: 0.8, metalness: 0 });
    const lineMat = new LineBasicMaterial();
    const materials = [neutralMat, blockMat, accentMat, coreMat, rimMat, lineMat];

    const applyTheme = () => {
      const text = readColor('--color-text', '#111111');
      const strong = readColor('--color-border-strong', '#8a8a8a');
      const surface = readColor('--color-surface', '#ffffff');
      const accent = readColor('--color-accent-text', '#25D366');
      const accentBright = readColor('--color-accent', '#25D366');
      neutralMat.color.copy(strong);
      blockMat.color.copy(strong).lerp(surface, 0.35);
      rimMat.color.copy(text).lerp(strong, 0.35);
      accentMat.color.copy(accent);
      accentMat.emissive.copy(accentBright).multiplyScalar(0.18);
      coreMat.color.copy(accent);
      coreMat.emissive.copy(accentBright).multiplyScalar(0.3);
      lineMat.color.copy(text);
    };
    applyTheme();

    const geometries = [];
    const track = (g) => {
      geometries.push(g);
      return g;
    };

    const reactor = new Group();
    const outer = new Group(); // rim + segmented ring
    const middle = new Group(); // coil blocks + spokes
    const inner = new Group(); // accent ring + core
    reactor.add(outer, middle, inner);

    // Outer thin rim.
    outer.add(new Mesh(track(new TorusGeometry(47, 0.9, 8, 120)), rimMat));

    // Segmented ring: 12 arcs with gaps.
    const step = (Math.PI * 2) / SEGMENTS;
    const segGeo = track(new TorusGeometry(38, 2.6, 8, 14, step * 0.82));
    for (let i = 0; i < SEGMENTS; i += 1) {
      const seg = new Mesh(segGeo, neutralMat);
      seg.rotation.z = i * step + step * 0.09;
      outer.add(seg);
    }

    // Coil blocks (with edge lines) on a ring, plus radial spokes.
    const blockGeo = track(new BoxGeometry(8, 5, 4));
    const blockEdges = track(new EdgesGeometry(blockGeo));
    for (let i = 0; i < COILS; i += 1) {
      const a = (i / COILS) * Math.PI * 2;
      const block = new Mesh(blockGeo, blockMat);
      block.position.set(Math.cos(a) * 28, Math.sin(a) * 28, 0);
      block.rotation.z = a;
      block.add(new LineSegments(blockEdges, lineMat));
      middle.add(block);
    }
    const spokeGeo = track(new BoxGeometry(14, 1.2, 1.2));
    for (let i = 0; i < SPOKES; i += 1) {
      const a = (i / SPOKES) * Math.PI * 2;
      const spoke = new Mesh(spokeGeo, neutralMat);
      spoke.position.set(Math.cos(a) * 15, Math.sin(a) * 15, 0);
      spoke.rotation.z = a;
      middle.add(spoke);
    }

    // Accent ring and triangular core.
    inner.add(new Mesh(track(new TorusGeometry(20, 1.6, 8, 72)), accentMat));
    const coreGeo = track(new CylinderGeometry(9, 9, 3, 3));
    const core = new Mesh(coreGeo, coreMat);
    core.rotation.x = Math.PI / 2; // axis toward the camera
    core.add(new LineSegments(track(new EdgesGeometry(coreGeo)), lineMat));
    inner.add(core);

    scene.add(reactor);

    const themeObserver = new MutationObserver(applyTheme);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = container;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    // Gentle pointer parallax tilt; targets are eased every frame.
    const pointer = { x: 0, y: 0 };
    const onPointer = (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    let frame = 0;
    let visible = true;
    let tabVisible = !document.hidden;
    let running = false;
    let last = performance.now();
    let spin = 0; // accumulated base rotation (rad)

    const render = () => {
      frame = 0;
      if (!(visible && tabVisible)) {
        running = false;
        return;
      }
      const now = performance.now();
      spin += Math.min((now - last) / 1000, 0.1);
      last = now;
      const scroll = scrollProgress.current * Math.PI * 1.5;
      // Counter-rotating layers at different speeds.
      outer.rotation.z = -(spin * 0.12 + scroll * 0.6);
      middle.rotation.z = spin * 0.22 + scroll;
      inner.rotation.z = -(spin * 0.45 + scroll * 1.4);
      const tiltY = pointer.x * 0.32 + 0.1;
      const tiltX = pointer.y * 0.24;
      reactor.rotation.y += (tiltY - reactor.rotation.y) * 0.06;
      reactor.rotation.x += (tiltX - reactor.rotation.x) * 0.06;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    const start = () => {
      if (running || !(visible && tabVisible)) return;
      running = true;
      last = performance.now();
      frame = requestAnimationFrame(render);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        start();
      },
      { threshold: 0 },
    );
    io.observe(container);
    const onVisibility = () => {
      tabVisible = !document.hidden;
      start();
    };
    document.addEventListener('visibilitychange', onVisibility);
    start();

    return () => {
      if (frame) cancelAnimationFrame(frame);
      running = false;
      io.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('pointermove', onPointer);
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [scrollProgress]);

  return <div ref={containerRef} aria-hidden="true" className="absolute inset-0 pointer-events-none" />;
};

export default ArcReactor3D;
