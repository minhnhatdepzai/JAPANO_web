import { useEffect, useRef } from 'react';
import * as THREE from 'three';

function makeStars(count, radius) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const palette = [new THREE.Color('#ffffff'), new THREE.Color('#8be9ff'), new THREE.Color('#ff7ac8'), new THREE.Color('#bdb2ff')];
  for (let i = 0; i < count; i += 1) {
    const r = radius * (0.35 + Math.random() * 0.65);
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
    positions[i * 3 + 2] = r * Math.cos(phi);
    const color = palette[Math.floor(Math.random() * palette.length)];
    colors[i * 3] = color.r;
    colors[i * 3 + 1] = color.g;
    colors[i * 3 + 2] = color.b;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const material = new THREE.PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0.72 });
  return new THREE.Points(geometry, material);
}

export default function CosmicCanvas({ variant = 'default', intensity = 1, onPulse }) {
  const hostRef = useRef(null);
  const pulseRef = useRef(onPulse);

  useEffect(() => { pulseRef.current = onPulse; }, [onPulse]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 80);
    camera.position.set(0, 0.8, 8);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
    renderer.domElement.className = 'cosmic-canvas';
    host.appendChild(renderer.domElement);

    const root = new THREE.Group();
    scene.add(root);

    const stars = makeStars(variant === 'products' ? 1100 : 680, 18);
    root.add(stars);

    const ambient = new THREE.AmbientLight('#dbe7ff', 0.8);
    scene.add(ambient);
    const point = new THREE.PointLight(variant === 'games' ? '#ffd166' : '#7c5cff', 8, 20);
    point.position.set(2.8, 2.5, 3.2);
    scene.add(point);

    const planetMaterial = new THREE.MeshPhysicalMaterial({
      color: variant === 'products' ? '#1b2a68' : variant === 'games' ? '#351b68' : '#1a1642',
      roughness: 0.32,
      metalness: 0.22,
      clearcoat: 0.68,
      emissive: variant === 'api' ? '#302107' : '#110f3d',
      emissiveIntensity: 0.22,
    });
    const planet = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 5), planetMaterial);
    planet.position.set(-2.8, 0.2, -1.5);
    root.add(planet);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.65, 0.018, 12, 140),
      new THREE.MeshBasicMaterial({ color: variant === 'api' ? '#ffd166' : '#44d7ff', transparent: true, opacity: 0.75 })
    );
    ring.position.copy(planet.position);
    ring.rotation.set(1.18, 0.28, 0.18);
    root.add(ring);

    const nebula = new THREE.Mesh(
      new THREE.TorusKnotGeometry(1.4, 0.018, 160, 8, 2, 3),
      new THREE.MeshBasicMaterial({ color: variant === 'games' ? '#ff7ac8' : '#7c5cff', transparent: true, opacity: 0.36 })
    );
    nebula.position.set(2.5, 1.35, -2.8);
    root.add(nebula);

    const pointer = { x: 0, y: 0, down: false, lastX: 0, lastY: 0 };
    const onPointerMove = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
      if (pointer.down) {
        root.rotation.y += (event.clientX - pointer.lastX) * 0.003;
        root.rotation.x += (event.clientY - pointer.lastY) * 0.002;
      }
      pointer.lastX = event.clientX;
      pointer.lastY = event.clientY;
    };
    const onPointerDown = (event) => {
      pointer.down = true;
      pointer.lastX = event.clientX;
      pointer.lastY = event.clientY;
      pulseRef.current?.();
    };
    const onPointerUp = () => { pointer.down = false; };
    const onWheel = (event) => {
      camera.position.z = THREE.MathUtils.clamp(camera.position.z + event.deltaY * 0.003, 5.5, 10.5);
    };
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    renderer.domElement.addEventListener('wheel', onWheel, { passive: true });

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.max(1, rect.width);
      const height = Math.max(1, rect.height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height, false);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const t = performance.now() * 0.001;
      stars.rotation.y = t * 0.018 * intensity;
      planet.rotation.y = t * 0.18;
      planet.rotation.x = Math.sin(t * 0.7) * 0.12;
      ring.rotation.z = t * 0.18;
      nebula.rotation.x = t * 0.16;
      nebula.rotation.y = t * 0.11;
      camera.position.x += (pointer.x * 0.55 - camera.position.x) * 0.025;
      camera.position.y += (0.8 + pointer.y * 0.38 - camera.position.y) * 0.025;
      camera.lookAt(0, 0.25, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerup', onPointerUp);
      host.removeChild(renderer.domElement);
      renderer.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material.dispose();
        }
      });
    };
  }, [variant, intensity]);

  return <div className="cosmic-host" ref={hostRef} aria-hidden="true" />;
}
