import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function GlobalEco3D() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const isSmall = window.matchMedia('(max-width: 760px)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 0, 9);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'low-power',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmall ? 0.9 : 1.15));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    const green = new THREE.Color('#37d67a');
    const mint = new THREE.Color('#b9d87a');
    const dark = new THREE.Color('#0d1b14');

    const glassMat = new THREE.MeshStandardMaterial({
      color: dark,
      metalness: 0.25,
      roughness: 0.38,
      transparent: true,
      opacity: 0.42,
      emissive: green,
      emissiveIntensity: 0.08,
    });
    const lineMat = new THREE.LineBasicMaterial({ color: green, transparent: true, opacity: 0.28 });
    const mintMat = new THREE.MeshStandardMaterial({
      color: mint,
      metalness: 0.18,
      roughness: 0.45,
      transparent: true,
      opacity: 0.7,
      emissive: mint,
      emissiveIntensity: 0.12,
    });

    const createLeaf = (x, y, z, scale, rotation) => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0.9);
      shape.bezierCurveTo(0.75, 0.45, 0.7, -0.45, 0, -0.9);
      shape.bezierCurveTo(-0.7, -0.45, -0.75, 0.45, 0, 0.9);
      const leaf = new THREE.Mesh(new THREE.ShapeGeometry(shape, 18), mintMat);
      leaf.position.set(x, y, z);
      leaf.scale.set(scale, scale, scale);
      leaf.rotation.set(rotation.x, rotation.y, rotation.z);
      group.add(leaf);

      const vein = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, -0.7, 0.01), new THREE.Vector3(0, 0.72, 0.01)]),
        lineMat,
      );
      vein.position.copy(leaf.position);
      vein.scale.copy(leaf.scale);
      vein.rotation.copy(leaf.rotation);
      group.add(vein);
      return leaf;
    };

    const leaves = [
      createLeaf(-5.2, 2.2, -2.8, 0.55, { x: 0.25, y: -0.45, z: -0.42 }),
      createLeaf(5.1, 1.4, -3.2, 0.42, { x: -0.15, y: 0.55, z: 0.6 }),
      createLeaf(-4.5, -2.3, -3.5, 0.36, { x: 0.15, y: 0.42, z: 0.3 }),
      createLeaf(4.2, -2.0, -2.9, 0.52, { x: -0.2, y: -0.5, z: -0.2 }),
    ];

    const batteryGroup = new THREE.Group();
    for (let i = 0; i < 4; i += 1) {
      const cell = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.35, 0.24), glassMat);
      cell.position.x = (i - 1.5) * 0.46;
      batteryGroup.add(cell);
    }
    batteryGroup.position.set(-4.1, 0.1, -3.4);
    batteryGroup.rotation.set(0.4, -0.45, -0.16);
    group.add(batteryGroup);

    const ringGroup = new THREE.Group();
    for (let i = 0; i < 3; i += 1) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.2 + i * 0.42, 0.012, 8, 96),
        new THREE.MeshBasicMaterial({ color: i === 1 ? mint : green, transparent: true, opacity: 0.32 - i * 0.06 }),
      );
      ring.rotation.x = 1.15;
      ringGroup.add(ring);
    }
    ringGroup.position.set(4.0, 0.2, -3.6);
    group.add(ringGroup);

    for (let i = 0; i < 11; i += 1) {
      const y = -3.2 + i * 0.62;
      const line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-7, y, -4.6),
          new THREE.Vector3(7, y + Math.sin(i) * 0.14, -4.6),
        ]),
        lineMat,
      );
      group.add(line);
    }

    scene.add(new THREE.AmbientLight('#ffffff', 0.18));
    const light = new THREE.PointLight('#37d67a', 1.8, 12);
    light.position.set(1, 2, 5);
    scene.add(light);

    let frame;
    let last = 0;
    const clock = new THREE.Clock();
    const animate = (now = 0) => {
      if (!reduceMotion && now - last > 45) {
        last = now;
        const t = clock.getElapsedTime();
        group.rotation.y = Math.sin(t * 0.08) * 0.06;
        ringGroup.rotation.z = t * 0.06;
        batteryGroup.position.y = 0.1 + Math.sin(t * 0.7) * 0.08;
        leaves.forEach((leaf, index) => {
          leaf.rotation.z += 0.0015 * (index % 2 ? -1 : 1);
          leaf.position.y += Math.sin(t + index) * 0.0008;
        });
        renderer.render(scene, camera);
      }
      frame = requestAnimationFrame(animate);
    };
    animate();

    const resize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="global-eco-3d" ref={mountRef} aria-hidden="true" />;
}
