import { useRef, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface SparkleBurstProps {
  trigger: number;
  color?: string;
}

interface ParticleData {
  dir: THREE.Vector3;
  speed: number;
  rotSpeed: THREE.Vector3;
  scale: number;
  color: string;
}

const PARTICLE_COLORS = ['#ffe066', '#ff85c0', '#8ce99a', '#74c0fc', '#ffffff', '#da77f2'];

export function SparkleBurst({ trigger }: SparkleBurstProps) {
  const groupRef = useRef<THREE.Group>(null);
  const progressRef = useRef(1);

  const particles = useMemo<ParticleData[]>(() => {
    return Array.from({ length: 24 }, (_, i) => {
      const angle = (i / 24) * Math.PI * 2 + (Math.random() - 0.5) * 0.3;
      const elevation = (Math.random() - 0.2) * 1.4;
      const dir = new THREE.Vector3(
        Math.cos(angle),
        elevation,
        Math.sin(angle)
      ).normalize();
      return {
        dir,
        speed: 1.1 + Math.random() * 1.1,
        rotSpeed: new THREE.Vector3(
          Math.random() * 4,
          Math.random() * 4,
          Math.random() * 4
        ),
        scale: 0.06 + Math.random() * 0.06,
        color: PARTICLE_COLORS[i % PARTICLE_COLORS.length]
      };
    });
  }, []);

  useEffect(() => {
    if (trigger > 0) {
      progressRef.current = 0;
    }
  }, [trigger]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    if (progressRef.current >= 1) {
      groupRef.current.visible = false;
      return;
    }

    groupRef.current.visible = true;
    progressRef.current = Math.min(1, progressRef.current + delta * 1.25);
    const t = progressRef.current;
    const easeOut = 1 - Math.pow(1 - t, 3);
    const fade = 1 - Math.pow(t, 2);

    groupRef.current.children.forEach((child, i) => {
      const p = particles[i];
      if (!p) return;
      child.position.set(
        p.dir.x * p.speed * easeOut,
        1.1 + p.dir.y * p.speed * easeOut + t * 0.35,
        p.dir.z * p.speed * easeOut
      );
      child.rotation.x += p.rotSpeed.x * delta;
      child.rotation.y += p.rotSpeed.y * delta;
      const s = p.scale * fade * (0.6 + Math.sin(t * Math.PI) * 0.7);
      child.scale.setScalar(Math.max(0.001, s));
    });
  });

  return (
    <group ref={groupRef} visible={false}>
      {particles.map((p, idx) => (
        <mesh key={idx}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={p.color}
            emissive={p.color}
            emissiveIntensity={0.65}
            roughness={0.2}
          />
        </mesh>
      ))}
    </group>
  );
}
