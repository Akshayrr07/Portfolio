import { useEffect, useRef } from 'react';
import {
  AmbientLight,
  Color,
  CubicBezierCurve,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  Shape,
  Vector2,
  WebGLRenderer,
} from 'three';
import { useScrollProgress } from '../../hooks/useScrollProgress';

// Extruded RR mark. Loaded lazily (see RRMark.jsx); keep imports tree-shaken.
// Geometry comes from the same path data as BrandMark.jsx (viewBox 0 0 140 120).
const FIRST_R = 'M 28 90 V 30 H 48 C 58 30 66 36 66 45 C 66 54 58 60 48 60 H 28 M 46 60 L 66 90';
const SECOND_R = 'M 68 90 V 30 H 88 C 98 30 106 36 106 45 C 106 54 98 60 88 60 H 68 M 86 60 L 106 90';
const STROKE = 8;
const DEPTH = 8;
const CENTER = { x: 67, y: 60 };

// Minimal parser for the absolute M/L/H/V/C commands used by the mark. Returns
// polylines (arrays of Vector2) with curves sampled.
const parsePath = (d) => {
  const tokens = d.match(/[MLHVC]|-?\d+(\.\d+)?/g);
  const lines = [];
  let line = null;
  let cur = new Vector2();
  let i = 0;
  const num = () => parseFloat(tokens[i++]);
  let cmd = '';
  while (i < tokens.length) {
    if (/[MLHVC]/.test(tokens[i])) cmd = tokens[i++];
    if (cmd === 'M') {
      cur = new Vector2(num(), num());
      line = [cur.clone()];
      lines.push(line);
    } else if (cmd === 'L') {
      cur = new Vector2(num(), num());
      line.push(cur.clone());
    } else if (cmd === 'H') {
      cur = new Vector2(num(), cur.y);
      line.push(cur.clone());
    } else if (cmd === 'V') {
      cur = new Vector2(cur.x, num());
      line.push(cur.clone());
    } else if (cmd === 'C') {
      const c1 = new Vector2(num(), num());
      const c2 = new Vector2(num(), num());
      const end = new Vector2(num(), num());
      const pts = new CubicBezierCurve(cur, c1, c2, end).getPoints(10);
      line.push(...pts.slice(1));
      cur = end;
    }
  }
  return lines;
};

// Thick segment as a rounded-rect-free quad plus round joints. Same material and
// depth, so overlaps are invisible; avoids polygon offsetting/boolean unions.
const buildStroke = (polylines, material, group, geometries, offsetX = 0) => {
  const half = STROKE / 2;
  const cap = new Shape().absarc(0, 0, half * 0.985, 0, Math.PI * 2, false);
  const capGeo = new ExtrudeGeometry(cap, { depth: DEPTH, bevelEnabled: false, curveSegments: 12 });
  geometries.push(capGeo);

  polylines.forEach((pts) => {
    pts.forEach((p) => {
      const m = new Mesh(capGeo, material);
      m.position.set(p.x - CENTER.x + offsetX, -(p.y - CENTER.y), 0);
      group.add(m);
    });
    for (let k = 0; k < pts.length - 1; k += 1) {
      const a = pts[k];
      const b = pts[k + 1];
      const dir = b.clone().sub(a);
      const len = dir.length();
      if (len < 0.001) continue;
      const nx = (-dir.y / len) * half;
      const ny = (dir.x / len) * half;
      const quad = new Shape();
      quad.moveTo(a.x + nx, a.y + ny);
      quad.lineTo(b.x + nx, b.y + ny);
      quad.lineTo(b.x - nx, b.y - ny);
      quad.lineTo(a.x - nx, a.y - ny);
      quad.closePath();
      const geo = new ExtrudeGeometry(quad, { depth: DEPTH, bevelEnabled: false });
      geometries.push(geo);
      const m = new Mesh(geo, material);
      m.position.set(-CENTER.x + offsetX, CENTER.y, 0);
      m.scale.y = -1; // SVG y is down; flip into three's y-up (winding flips with it)
      group.add(m);
    }
  });
};

const readColor = (name, fallback) => {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return new Color(value || fallback);
};

const RRMark3D = () => {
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

    scene.add(new AmbientLight(0xffffff, 1.1));
    const key = new DirectionalLight(0xffffff, 2.2);
    key.position.set(60, 80, 120);
    scene.add(key);

    const firstMat = new MeshStandardMaterial({ roughness: 0.85, metalness: 0 });
    const secondMat = new MeshStandardMaterial({ roughness: 0.85, metalness: 0 });
    const applyTheme = () => {
      firstMat.color.copy(readColor('--color-text', '#111111'));
      secondMat.color.copy(readColor('--color-accent-text', '#25D366'));
    };
    applyTheme();

    const geometries = [];
    const mark = new Group();
    const inner = new Group();
    inner.position.z = -DEPTH / 2;
    // The flat mark overlaps the two Rs by a few units; in 3D they are nudged apart so the
    // differently colored solids never intersect (no z-fighting at the seam).
    buildStroke(parsePath(FIRST_R), firstMat, inner, geometries, -4);
    buildStroke(parsePath(SECOND_R), secondMat, inner, geometries, 4);
    mark.add(inner);
    scene.add(mark);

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

    // Gentle pointer parallax; targets are eased every frame.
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
    const clockStart = performance.now();

    const render = () => {
      frame = 0;
      if (!(visible && tabVisible)) {
        running = false;
        return;
      }
      const t = (performance.now() - clockStart) / 1000;
      const targetY = Math.sin(t * 0.4) * 0.35 + pointer.x * 0.25 + scrollProgress.current * Math.PI * 0.6;
      const targetX = pointer.y * 0.15 - 0.05;
      mark.rotation.y += (targetY - mark.rotation.y) * 0.05;
      mark.rotation.x += (targetX - mark.rotation.x) * 0.05;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(render);
    };
    const start = () => {
      if (running || !(visible && tabVisible)) return;
      running = true;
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
      firstMat.dispose();
      secondMat.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [scrollProgress]);

  return <div ref={containerRef} aria-hidden="true" className="absolute inset-0 pointer-events-none" />;
};

export default RRMark3D;
