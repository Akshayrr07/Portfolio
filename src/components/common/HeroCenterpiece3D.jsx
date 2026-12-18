import { useEffect, useRef } from 'react';
import {
  AmbientLight,
  BoxGeometry,
  Color,
  DirectionalLight,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  TorusGeometry,
  WebGLRenderer,
} from 'three';
import { useScrollProgress } from '../../hooks/useScrollProgress';

// 3D hero centerpiece: three layered matte plates, an accent plate and one orbital
// ring (metal/roughness contrast), lit by key + ambient + rim. No bloom, glow or shadows.
// Loaded lazily (see HeroCenterpiece.jsx); keep imports named so the chunk stays small.
const readColor = (name, fallback) => {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new Color(value || fallback);
};

const HeroCenterpiece3D = () => {
  const containerRef = useRef(null);
  const scrollProgress = useScrollProgress();

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute('aria-hidden', 'true');
    renderer.domElement.className = 'block w-full h-full';
    container.appendChild(renderer.domElement);

    const scene = new Scene();
    const camera = new PerspectiveCamera(30, 1, 1, 1000);
    camera.position.set(0, 0, 230);

    scene.add(new AmbientLight(0xffffff, 1.2));
    const key = new DirectionalLight(0xffffff, 1.8);
    key.position.set(60, 90, 140);
    scene.add(key);
    const rim = new DirectionalLight(0xffffff, 1.1);
    rim.position.set(-120, -40, -60);
    scene.add(rim);

    const plateMat = new MeshStandardMaterial({ roughness: 0.85, metalness: 0 });
    const plateEdgeMat = new MeshStandardMaterial({ roughness: 0.6, metalness: 0.25 });
    const accentMat = new MeshStandardMaterial({ roughness: 0.55, metalness: 0.1 });
    const ringMat = new MeshStandardMaterial({ roughness: 0.3, metalness: 0.6 });
    const materials = [plateMat, plateEdgeMat, accentMat, ringMat];

    const applyTheme = () => {
      const text = readColor('--color-text', '#142534');
      const strong = readColor('--color-border-strong', '#8a8a8a');
      const surface = readColor('--color-surface', '#ffffff');
      const accent = readColor('--color-accent-text', '#1d4ed8');
      const accentBright = readColor('--color-accent', '#1d4ed8');
      plateMat.color.copy(surface).lerp(strong, 0.25);
      plateEdgeMat.color.copy(strong);
      accentMat.color.copy(accent);
      accentMat.emissive.copy(accentBright).multiplyScalar(0.12);
      ringMat.color.copy(text).lerp(strong, 0.4);
    };
    applyTheme();

    const geometries = [];
    const track = (g) => {
      geometries.push(g);
      return g;
    };

    const sculpture = new Group();
    const plateGeo = track(new BoxGeometry(46, 46, 3));
    const plates = [-14, 0, 14].map((deg, i) => {
      const plate = new Mesh(plateGeo, i === 1 ? plateMat : plateEdgeMat);
      plate.rotation.z = (deg * Math.PI) / 180;
      plate.position.z = (i - 1) * 9;
      sculpture.add(plate);
      return plate;
    });
    const accent = new Mesh(track(new BoxGeometry(22, 22, 2)), accentMat);
    accent.position.z = 14;
    sculpture.add(accent);

    const ring = new Group();
    ring.add(new Mesh(track(new TorusGeometry(52, 0.8, 12, 160)), ringMat));
    ring.rotation.x = 1.15;
    ring.rotation.y = -0.4;
    sculpture.add(ring);
    scene.add(sculpture);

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

    // Pointer target, eased every frame for inertial parallax.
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
    let drift = 0;

    const render = () => {
      frame = 0;
      if (!(visible && tabVisible)) {
        running = false;
        return;
      }
      const now = performance.now();
      drift += Math.min((now - last) / 1000, 0.1);
      last = now;
      const scroll = scrollProgress.current;
      ring.rotation.z = drift * 0.15 + scroll * Math.PI;
      plates.forEach((plate, i) => {
        plate.position.z = (i - 1) * (9 + scroll * 14);
      });
      sculpture.rotation.z = scroll * 0.4;
      sculpture.rotation.y += (pointer.x * 0.3 + 0.15 - sculpture.rotation.y) * 0.05;
      sculpture.rotation.x += (pointer.y * 0.22 - sculpture.rotation.x) * 0.05;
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

export default HeroCenterpiece3D;
