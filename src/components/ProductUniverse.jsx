import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { products } from '../data/shopData.js';

function makeTextTexture(title, sub, color) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 260;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 640, 260);
  grad.addColorStop(0, 'rgba(5,6,18,0.88)');
  grad.addColorStop(1, `${color}55`);
  ctx.fillStyle = grad;
  roundRect(ctx, 26, 26, 588, 208, 34);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = color;
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = '900 42px Arial';
  ctx.textAlign = 'center';
  wrapText(ctx, title, 320, 110, 520, 46);
  ctx.fillStyle = 'rgba(255,255,255,.72)';
  ctx.font = '700 26px Arial';
  ctx.fillText(sub, 320, 190);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = String(text).split(' ');
  let line = '';
  let dy = 0;
  for (const word of words) {
    const test = `${line}${word} `;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line.trim(), x, y + dy);
      line = `${word} `;
      dy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line.trim(), x, y + dy);
}

function makeStarfield(count = 900) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    const radius = 8 + Math.random() * 28;
    const angle = Math.random() * Math.PI * 2;
    const y = (Math.random() - 0.5) * 14;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = Math.sin(angle) * radius;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  return new THREE.Points(geometry, new THREE.PointsMaterial({ color: '#ffffff', size: 0.035, transparent: true, opacity: 0.78 }));
}

export default function ProductUniverse({ selectedId, onSelect }) {
  const ref = useRef(null);
  const selectedRef = useRef(selectedId);
  const onSelectRef = useRef(onSelect);

  useEffect(() => { selectedRef.current = selectedId; }, [selectedId]);
  useEffect(() => { onSelectRef.current = onSelect; }, [onSelect]);

  useEffect(() => {
    const host = ref.current;
    if (!host) return undefined;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#04050f', 0.033);
    const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 120);
    camera.position.set(0, 3.2, 9.6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.domElement.className = 'product-universe-canvas';
    host.appendChild(renderer.domElement);

    const root = new THREE.Group();
    scene.add(root);
    root.add(makeStarfield());

    scene.add(new THREE.AmbientLight('#dbe7ff', 0.68));
    const sun = new THREE.PointLight('#ffffff', 8.5, 40);
    sun.position.set(0, 2.4, 0);
    scene.add(sun);
    const magenta = new THREE.PointLight('#ff7ac8', 8, 24);
    magenta.position.set(-4, 4, 4);
    scene.add(magenta);
    const cyan = new THREE.PointLight('#44d7ff', 7, 24);
    cyan.position.set(4, 3, 2);
    scene.add(cyan);

    const center = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.1, 5),
      new THREE.MeshPhysicalMaterial({ color: '#28195f', roughness: 0.22, metalness: 0.35, clearcoat: 0.6, emissive: '#180d4e', emissiveIntensity: 0.5 })
    );
    root.add(center);

    const objects = [];
    products.slice(0, 12).forEach((product, i) => {
      const angle = (i / 12) * Math.PI * 2;
      const orbit = product.orbit + (i % 3) * 0.34;
      const group = new THREE.Group();
      group.userData.product = product;
      group.userData.angle = angle;
      group.userData.orbit = orbit;
      group.userData.speed = 0.05 + (i % 5) * 0.009;
      group.userData.yBase = ((i % 4) - 1.5) * 0.34;

      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(0.24 + (i % 3) * 0.035, 32, 32),
        new THREE.MeshPhysicalMaterial({
          color: product.color,
          roughness: 0.28,
          metalness: 0.18,
          clearcoat: 0.62,
          emissive: product.color,
          emissiveIntensity: 0.18,
        })
      );
      group.add(planet);

      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.01, 8, 58),
        new THREE.MeshBasicMaterial({ color: product.color, transparent: true, opacity: 0.68 })
      );
      ring.rotation.x = Math.PI / 2.5;
      group.add(ring);

      const label = new THREE.Mesh(
        new THREE.PlaneGeometry(1.75, 0.7),
        new THREE.MeshBasicMaterial({ map: makeTextTexture(product.name, product.tag, product.color), transparent: true, side: THREE.DoubleSide })
      );
      label.position.y = 0.58;
      label.userData.clickable = true;
      group.add(label);

      root.add(group);
      objects.push(group);
    });

    const orbitLines = [2, 2.6, 3.2, 3.8, 4.5].map((radius) => {
      const line = new THREE.Mesh(
        new THREE.TorusGeometry(radius, 0.006, 8, 180),
        new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.13 })
      );
      line.rotation.x = Math.PI / 2;
      root.add(line);
      return line;
    });

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    const drag = { down: false, x: 0, y: 0 };

    const pointerToNdc = (event) => {
      const rect = renderer.domElement.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -(((event.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const onPointerDown = (event) => { drag.down = true; drag.x = event.clientX; drag.y = event.clientY; };
    const onPointerUp = (event) => {
      if (!drag.down) return;
      const moved = Math.hypot(event.clientX - drag.x, event.clientY - drag.y);
      drag.down = false;
      if (moved > 7) return;
      pointerToNdc(event);
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(root.children, true);
      const hit = hits.find((item) => item.object.parent?.userData?.product || item.object.parent?.parent?.userData?.product);
      const product = hit?.object?.parent?.userData?.product || hit?.object?.parent?.parent?.userData?.product;
      if (product) onSelectRef.current?.(product);
    };
    const onPointerMove = (event) => {
      if (!drag.down) return;
      root.rotation.y += (event.clientX - drag.x) * 0.004;
      root.rotation.x += (event.clientY - drag.y) * 0.0016;
      drag.x = event.clientX;
      drag.y = event.clientY;
    };
    const onWheel = (event) => { camera.position.z = THREE.MathUtils.clamp(camera.position.z + event.deltaY * 0.004, 6.2, 13); };
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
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
      root.rotation.y += 0.0012;
      center.rotation.y = t * 0.34;
      center.rotation.x = Math.sin(t * 0.45) * 0.14;
      orbitLines.forEach((line, i) => { line.rotation.z = t * (0.025 + i * 0.01); });
      objects.forEach((group, i) => {
        const p = group.userData.product;
        const isSelected = selectedRef.current === p.id;
        const angle = group.userData.angle + t * group.userData.speed;
        group.position.set(Math.cos(angle) * group.userData.orbit, group.userData.yBase + Math.sin(t * 1.5 + i) * 0.16, Math.sin(angle) * group.userData.orbit);
        group.scale.lerp(new THREE.Vector3(isSelected ? 1.42 : 1, isSelected ? 1.42 : 1, isSelected ? 1.42 : 1), 0.08);
        group.children.forEach((child) => {
          if (child.type === 'Mesh' && child.geometry?.type === 'PlaneGeometry') child.lookAt(camera.position);
        });
      });
      camera.lookAt(0, 0.25, 0);
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('wheel', onWheel);
      window.removeEventListener('pointerup', onPointerUp);
      host.removeChild(renderer.domElement);
      renderer.dispose();
      scene.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else {
            obj.material.map?.dispose?.();
            obj.material.dispose();
          }
        }
      });
    };
  }, []);

  return <div className="product-universe" ref={ref} />;
}
