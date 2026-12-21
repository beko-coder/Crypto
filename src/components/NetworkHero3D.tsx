import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export const NetworkHero3D: React.FC<{ className?: string }> = ({ className = '' }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = container.clientHeight || 260;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0.8, 12);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const group = new THREE.Group();
    scene.add(group);

    // Nœuds du réseau chiffré (Alice à gauche, relais au centre, Bob à droite)
    const nodePositions: THREE.Vector3[] = [
      new THREE.Vector3(-4.8, 0, 0), // Alice
      new THREE.Vector3(4.8, 0, 0),  // Bob
    ];
    for (let i = 0; i < 20; i++) {
      const x = (Math.random() - 0.5) * 7.6;
      const y = (Math.random() - 0.5) * 3.8;
      const z = (Math.random() - 0.5) * 3.4;
      nodePositions.push(new THREE.Vector3(x, y, z));
    }

    const nodeGeo = new THREE.SphereGeometry(0.11, 16, 16);
    const endpointGeo = new THREE.IcosahedronGeometry(0.32, 1);

    const blueMat = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
    const violetMat = new THREE.MeshBasicMaterial({ color: 0x8b5cf6 });
    const subtleNodeMat = new THREE.MeshBasicMaterial({ color: 0x60a5fa, transparent: true, opacity: 0.75 });

    nodePositions.forEach((pos, idx) => {
      const mesh = new THREE.Mesh(
        idx < 2 ? endpointGeo : nodeGeo,
        idx === 0 ? blueMat : idx === 1 ? violetMat : subtleNodeMat
      );
      mesh.position.copy(pos);
      if (idx < 2) {
        const wire = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.46, 1),
          new THREE.MeshBasicMaterial({ color: idx === 0 ? 0x60a5fa : 0xa78bfa, wireframe: true, transparent: true, opacity: 0.4 })
        );
        wire.position.copy(pos);
        group.add(wire);
      }
      group.add(mesh);
    });

    // Arêtes du réseau et routes chiffrées
    const linePoints: number[] = [];
    const routes: Array<[THREE.Vector3, THREE.Vector3]> = [];
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        const dist = nodePositions[i].distanceTo(nodePositions[j]);
        if (dist < 3.4) {
          linePoints.push(
            nodePositions[i].x, nodePositions[i].y, nodePositions[i].z,
            nodePositions[j].x, nodePositions[j].y, nodePositions[j].z
          );
          if (routes.length < 24) routes.push([nodePositions[i], nodePositions[j]]);
        }
      }
    }

    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePoints, 3));
    const edgeMat = new THREE.LineBasicMaterial({ color: 0x3b82f6, transparent: true, opacity: 0.2 });
    group.add(new THREE.LineSegments(edgeGeo, edgeMat));

    // Paquets chiffrés transitant le long des liens
    const packetGeo = new THREE.BoxGeometry(0.11, 0.11, 0.11);
    const packets = routes.map(([from, to], idx) => {
      const mat = new THREE.MeshBasicMaterial({ color: idx % 2 === 0 ? 0x60a5fa : 0xa78bfa });
      const mesh = new THREE.Mesh(packetGeo, mat);
      group.add(mesh);
      return {
        mesh,
        from,
        to,
        t: Math.random(),
        speed: 0.004 + Math.random() * 0.005,
      };
    });

    let targetRotX = 0;
    let targetRotY = 0;
    const onMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 0.22;
      targetRotX = ny * 0.12;
    };
    container.addEventListener('mousemove', onMouseMove);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w > 0 && h > 0) {
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    };
    window.addEventListener('resize', onResize);

    let rafId = 0;
    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const time = performance.now() * 0.0003;
      group.rotation.y += (targetRotY + Math.sin(time) * 0.14 - group.rotation.y) * 0.04;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.04;

      packets.forEach((p) => {
        p.t += p.speed;
        if (p.t > 1) p.t = 0;
        p.mesh.position.lerpVectors(p.from, p.to, p.t);
        p.mesh.rotation.x += 0.03;
        p.mesh.rotation.y += 0.04;
      });
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={mountRef} className={`w-full h-full ${className}`} aria-label="Visualisation 3D du réseau chiffré" />;
};
