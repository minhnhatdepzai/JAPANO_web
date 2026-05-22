import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { featureHotspots } from '../data/products.js';

function roundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + width, y, x + width, y + height, r);
  ctx.arcTo(x + width, y + height, x, y + height, r);
  ctx.arcTo(x, y + height, x, y, r);
  ctx.arcTo(x, y, x + width, y, r);
  ctx.closePath();
}

function makeHotspotTexture(item) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 640;
  const ctx = canvas.getContext('2d');
  const glow = ctx.createRadialGradient(512, 320, 60, 512, 320, 520);
  glow.addColorStop(0, `${item.color}ee`);
  glow.addColorStop(0.48, `${item.color}55`);
  glow.addColorStop(1, '#05061300');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  roundedRect(ctx, 88, 104, 848, 432, 58);
  ctx.fillStyle = 'rgba(7, 8, 18, 0.84)';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = item.color;
  ctx.stroke();

  ctx.save();
  ctx.shadowColor = item.color;
  ctx.shadowBlur = 32;
  ctx.fillStyle = item.color;
  ctx.font = '900 74px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(item.label, 512, 278);
  ctx.restore();

  ctx.fillStyle = 'rgba(255,255,255,0.74)';
  ctx.font = '700 30px Arial';
  ctx.fillText(item.eyebrow, 512, 340);

  ctx.fillStyle = 'rgba(255,255,255,0.48)';
  ctx.font = '600 24px Arial';
  ctx.fillText('click để chọn • kéo chuột để xoay cảnh', 512, 398);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

function makeLabelTexture(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  roundedRect(ctx, 18, 22, 476, 84, 32);
  ctx.fillStyle = 'rgba(7,8,18,0.72)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.86)';
  ctx.font = '900 34px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(text, 256, 76);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createMannequin() {
  const group = new THREE.Group();
  group.name = 'AI Fashion Avatar';

  const bodyMaterial = new THREE.MeshPhysicalMaterial({
    color: '#f2e6ff',
    metalness: 0.16,
    roughness: 0.38,
    clearcoat: 0.45,
    emissive: '#281d56',
    emissiveIntensity: 0.18,
  });
  const accentMaterial = new THREE.MeshPhysicalMaterial({
    color: '#ff7ac8',
    metalness: 0.22,
    roughness: 0.34,
    clearcoat: 0.6,
    emissive: '#4f1139',
    emissiveIntensity: 0.22,
  });
  const darkMaterial = new THREE.MeshStandardMaterial({ color: '#11142a', roughness: 0.6, metalness: 0.15 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.46, 1.2, 16, 28), bodyMaterial);
  torso.position.y = 1.22;
  torso.scale.set(1, 1.1, 0.72);
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 32), bodyMaterial);
  head.position.y = 2.25;
  group.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.28, 24), bodyMaterial);
  neck.position.y = 1.9;
  group.add(neck);

  const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.76, 0.86, 44, 1, true), accentMaterial);
  skirt.position.y = 0.64;
  skirt.rotation.y = Math.PI / 4;
  group.add(skirt);

  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.035, 16, 64), darkMaterial);
  belt.position.y = 1.02;
  belt.rotation.x = Math.PI / 2;
  group.add(belt);

  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.8, 8, 18), bodyMaterial);
  leftArm.position.set(-0.58, 1.36, 0);
  leftArm.rotation.z = 0.34;
  group.add(leftArm);

  const rightArm = leftArm.clone();
  rightArm.position.x = 0.58;
  rightArm.rotation.z = -0.34;
  group.add(rightArm);

  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.72, 8, 18), darkMaterial);
  leftLeg.position.set(-0.2, 0.05, 0);
  group.add(leftLeg);

  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.2;
  group.add(rightLeg);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.78, 0.012, 12, 96),
    new THREE.MeshBasicMaterial({ color: '#8be9ff', transparent: true, opacity: 0.82 })
  );
  halo.position.y = 2.26;
  halo.rotation.x = Math.PI / 2;
  group.add(halo);

  return group;
}

export default function CinematicScene({ activeId, onSelect, autoPilot }) {
  const containerRef = useRef(null);
  const activeIdRef = useRef(activeId);
  const onSelectRef = useRef(onSelect);
  const autoPilotRef = useRef(autoPilot);

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    autoPilotRef.current = autoPilot;
  }, [autoPilot]);

  useEffect(() => {
    const host = containerRef.current;
    if (!host) return undefined;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2('#070812', 0.045);

    const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.set(0, 2.65, 7.15);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.domElement.className = 'three-canvas';
    host.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.075;
    controls.enablePan = true;
    controls.minDistance = 4;
    controls.maxDistance = 10;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.target.set(0, 1.05, 0);
    controls.autoRotateSpeed = 0.62;

    const world = new THREE.Group();
    scene.add(world);

    const ambient = new THREE.AmbientLight('#cfd7ff', 0.58);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#ffffff', 2.2);
    keyLight.position.set(3.2, 6.3, 4.8);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#ff7ac8', 5.6, 10);
    rimLight.position.set(-3.4, 2.8, 2.6);
    scene.add(rimLight);

    const blueLight = new THREE.PointLight('#44d7ff', 4.8, 10);
    blueLight.position.set(3.5, 2.3, 1.9);
    scene.add(blueLight);

    const runwayMaterial = new THREE.MeshPhysicalMaterial({
      color: '#11152f',
      metalness: 0.36,
      roughness: 0.28,
      clearcoat: 0.72,
      emissive: '#17104d',
      emissiveIntensity: 0.35,
    });

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(20, 20),
      new THREE.MeshStandardMaterial({ color: '#070812', roughness: 0.7, metalness: 0.12 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.43;
    world.add(floor);

    const grid = new THREE.GridHelper(20, 44, '#7c5cff', '#1d244c');
    grid.position.y = -0.41;
    grid.material.transparent = true;
    grid.material.opacity = 0.35;
    world.add(grid);

    const runway = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.12, 5.2), runwayMaterial);
    runway.position.y = -0.31;
    world.add(runway);

    const backWall = new THREE.Mesh(
      new THREE.PlaneGeometry(9.6, 5.4),
      new THREE.MeshBasicMaterial({ color: '#0a0d21', transparent: true, opacity: 0.74 })
    );
    backWall.position.set(0, 1.8, -3.1);
    world.add(backWall);

    const label = new THREE.Mesh(
      new THREE.PlaneGeometry(3.5, 0.86),
      new THREE.MeshBasicMaterial({ map: makeLabelTexture('JAPANO WEB 3D'), transparent: true, side: THREE.DoubleSide })
    );
    label.position.set(0, 3.65, -3.0);
    world.add(label);

    const rings = [];
    const ringColors = ['#7c5cff', '#ff7ac8', '#44d7ff'];
    for (let i = 0; i < 3; i += 1) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.74 + i * 0.48, 0.012 + i * 0.004, 14, 160),
        new THREE.MeshBasicMaterial({ color: ringColors[i], transparent: true, opacity: 0.42 - i * 0.06 })
      );
      ring.position.set(0, 1.32, -0.35);
      ring.rotation.x = Math.PI / 2 + i * 0.22;
      ring.rotation.y = i * 0.42;
      rings.push(ring);
      world.add(ring);
    }

    const avatar = createMannequin();
    avatar.position.set(0, -0.18, -0.18);
    world.add(avatar);

    const cardMeshes = [];
    featureHotspots.forEach((item) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1.72, 1.06),
        new THREE.MeshBasicMaterial({
          map: makeHotspotTexture(item),
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
        })
      );
      mesh.position.set(...item.position);
      mesh.userData.hotspot = item;
      mesh.userData.basePosition = new THREE.Vector3(...item.position);
      mesh.userData.baseScale = 1;
      cardMeshes.push(mesh);
      world.add(mesh);

      const light = new THREE.PointLight(item.color, 1.2, 4.3);
      light.position.set(item.position[0], item.position[1] + 0.25, item.position[2] + 0.35);
      world.add(light);
    });

    const particleCount = 760;
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i += 1) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 14;
      particlePositions[i * 3 + 1] = Math.random() * 5.5 - 0.15;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    const particlesGeometry = new THREE.BufferGeometry();
    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particles = new THREE.Points(
      particlesGeometry,
      new THREE.PointsMaterial({ color: '#dbe7ff', size: 0.024, transparent: true, opacity: 0.58 })
    );
    world.add(particles);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const pressedKeys = new Set();
    const clock = new THREE.Clock();
    let frameId = 0;

    function resize() {
      const width = Math.max(1, host.clientWidth);
      const height = Math.max(1, host.clientHeight);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }

    function pick(event, hoverOnly = false) {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(cardMeshes, false);
      renderer.domElement.style.cursor = hits.length ? 'pointer' : 'grab';
      if (!hoverOnly && hits[0]?.object?.userData?.hotspot) {
        onSelectRef.current?.(hits[0].object.userData.hotspot);
      }
    }

    function handlePointerMove(event) {
      pick(event, true);
    }

    function handlePointerDown() {
      renderer.domElement.style.cursor = 'grabbing';
    }

    function handlePointerUp(event) {
      pick(event, false);
    }

    function handleKeyDown(event) {
      pressedKeys.add(event.key.toLowerCase());
    }

    function handleKeyUp(event) {
      pressedKeys.delete(event.key.toLowerCase());
    }

    function animate() {
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;

      controls.autoRotate = Boolean(autoPilotRef.current);
      controls.update();

      if (pressedKeys.has('a') || pressedKeys.has('arrowleft')) world.rotation.y += delta * 0.95;
      if (pressedKeys.has('d') || pressedKeys.has('arrowright')) world.rotation.y -= delta * 0.95;
      if (pressedKeys.has('w') || pressedKeys.has('arrowup')) world.rotation.x = THREE.MathUtils.clamp(world.rotation.x + delta * 0.38, -0.18, 0.2);
      if (pressedKeys.has('s') || pressedKeys.has('arrowdown')) world.rotation.x = THREE.MathUtils.clamp(world.rotation.x - delta * 0.38, -0.18, 0.2);

      world.rotation.y += Math.sin(elapsed * 0.28) * 0.0009;
      avatar.rotation.y = Math.sin(elapsed * 0.62) * 0.28;
      avatar.position.y = -0.18 + Math.sin(elapsed * 1.35) * 0.025;
      particles.rotation.y += delta * 0.018;
      label.lookAt(camera.position);

      rings.forEach((ring, index) => {
        ring.rotation.z += delta * (0.28 + index * 0.12);
        ring.rotation.y += delta * (0.08 + index * 0.05);
      });

      cardMeshes.forEach((mesh, index) => {
        const base = mesh.userData.basePosition;
        mesh.position.y = base.y + Math.sin(elapsed * 1.24 + index * 1.2) * 0.13;
        mesh.lookAt(camera.position);
        const selected = mesh.userData.hotspot.id === activeIdRef.current;
        const targetScale = selected ? 1.18 : 1;
        mesh.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.08);
        mesh.material.opacity = selected ? 1 : 0.72;
      });

      rimLight.intensity = 5.1 + Math.sin(elapsed * 1.8) * 1.2;
      blueLight.intensity = 4.7 + Math.cos(elapsed * 1.55) * 1.0;
      renderer.render(scene, camera);
      frameId = window.requestAnimationFrame(animate);
    }

    resize();
    animate();
    window.addEventListener('resize', resize);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    renderer.domElement.addEventListener('pointermove', handlePointerMove);
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);
    renderer.domElement.addEventListener('pointerup', handlePointerUp);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      renderer.domElement.removeEventListener('pointermove', handlePointerMove);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('pointerup', handlePointerUp);
      controls.dispose();
      renderer.dispose();
      scene.traverse((object) => {
        if (object.geometry) object.geometry.dispose?.();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            if (material.map) material.map.dispose?.();
            material.dispose?.();
          });
        }
      });
      host.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={containerRef} className="scene-shell" aria-label="Three.js cinematic interactive scene" />;
}
