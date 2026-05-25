import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ThreeBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 0.25, 7);

    const isSmallScreen = window.matchMedia('(max-width: 760px)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: !isSmallScreen,
      powerPreference: 'low-power',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, isSmallScreen ? 1 : 1.25));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    mount.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    const orange = new THREE.Color('#37d67a');
    const graphite = new THREE.Color('#202020');
    const green = new THREE.Color('#b9d87a');

    const ringMaterial = new THREE.MeshStandardMaterial({
      color: graphite,
      metalness: 0.88,
      roughness: 0.28,
      emissive: '#120703',
      emissiveIntensity: 0.3,
    });
    const accentMaterial = new THREE.MeshStandardMaterial({
      color: orange,
      metalness: 0.55,
      roughness: 0.22,
      emissive: orange,
      emissiveIntensity: 0.35,
    });
    const greenMaterial = new THREE.MeshStandardMaterial({
      color: green,
      metalness: 0.25,
      roughness: 0.35,
      emissive: green,
      emissiveIntensity: 0.18,
    });

    const torus = new THREE.Mesh(new THREE.TorusGeometry(1.85, 0.055, 12, 96), accentMaterial);
    torus.position.set(2.9, -0.1, -1.2);
    torus.rotation.set(1.2, 0.2, 0.3);
    group.add(torus);

    const wheel = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.18, 16, 96), ringMaterial);
    wheel.position.set(3.0, -0.25, -1);
    wheel.rotation.set(1.18, 0.12, 0.2);
    group.add(wheel);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.22, 28), accentMaterial);
    hub.position.set(3.0, -0.25, -1);
    hub.rotation.set(1.18, 0.12, 0.2);
    group.add(hub);

    const battery = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.5, 0.18), greenMaterial);
    battery.position.set(-3.1, -1.25, -1.4);
    battery.rotation.set(0.1, 0.15, -0.18);
    group.add(battery);

    const lineMaterial = new THREE.LineBasicMaterial({ color: orange, transparent: true, opacity: 0.42 });
    for (let i = 0; i < (isSmallScreen ? 7 : 12); i += 1) {
      const y = -2.3 + i * 0.27;
      const points = [new THREE.Vector3(-5.2, y, -2.6), new THREE.Vector3(5.2, y + Math.sin(i) * 0.08, -2.6)];
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(points), lineMaterial);
      group.add(line);
    }

    const keyLight = new THREE.PointLight('#37d67a', 4, 18);
    keyLight.position.set(3.8, 2, 3);
    scene.add(keyLight);
    const fillLight = new THREE.PointLight('#b9d87a', 1.4, 10);
    fillLight.position.set(-3.5, -1.5, 2);
    scene.add(fillLight);
    scene.add(new THREE.AmbientLight('#ffffff', 0.28));

    let frame;
    let lastFrame = 0;
    let visible = true;
    const clock = new THREE.Clock();
    const animate = (now = 0) => {
      if (!visible || reduceMotion) {
        frame = requestAnimationFrame(animate);
        return;
      }
      if (now - lastFrame < 33) {
        frame = requestAnimationFrame(animate);
        return;
      }
      lastFrame = now;
      const t = clock.getElapsedTime();
      group.rotation.y = Math.sin(t * 0.22) * 0.08;
      torus.rotation.z += 0.004;
      wheel.rotation.z -= 0.006;
      hub.rotation.z -= 0.006;
      battery.position.y = -1.25 + Math.sin(t * 1.4) * 0.04;
      renderer.render(scene, camera);
      frame = requestAnimationFrame(animate);
    };
    animate();

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    }, { threshold: 0.05 });
    observer.observe(mount);

    const resize = () => {
      camera.aspect = mount.clientWidth / mount.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mount.clientWidth, mount.clientHeight);
    };
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', resize);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div className="three-bg" ref={mountRef} aria-hidden="true" />;
}
