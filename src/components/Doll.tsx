import {
  useEffect,
  useMemo,
  useRef,
  type DependencyList,
  type RefObject
} from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { MAKEUP_LOOKS, OutfitState } from '../types/wardrobe';
import { getFabricTexture } from '../utils/patterns';
import { getIrisTexture } from '../utils/eyeTexture';
import * as G from '../utils/dollGeometry';

interface DollProps {
  outfit: OutfitState;
  celebrateTrigger: number;
  inspectJewelry?: boolean;
}

const SKIN_COLOR = '#ffe0cc';
const TAU = Math.PI * 2;
const SAILOR_BOW = '#ff5c88';
const ARM_REST_ANGLE = 0.5;

const PEARL_MATERIAL = new THREE.MeshPhysicalMaterial({
  color: '#fff9f1',
  roughness: 0.26,
  clearcoat: 0.42,
  clearcoatRoughness: 0.2,
  sheen: 0.45,
  sheenColor: new THREE.Color('#ffffff'),
  sheenRoughness: 0.4
});

const MAGIC_GOLD_MATERIAL = new THREE.MeshPhysicalMaterial({
  color: '#ffd24c',
  metalness: 0.7,
  roughness: 0.21,
  clearcoat: 0.4,
  clearcoatRoughness: 0.22
});

const BRACELET_PEARLS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * TAU;
  return [Math.sin(angle) * 0.061, i % 2 === 0 ? 0.003 : -0.003, Math.cos(angle) * 0.061] as const;
});

const GLITTER_POINTS = [
  [0.238, 0.02, 0.354, 0.01],
  [0.267, 0.042, 0.331, 0.008],
  [0.216, 0.07, 0.36, 0.007],
  [0.275, -0.015, 0.323, 0.007],
  [0.248, -0.07, 0.338, 0.009]
] as const;

const SKIN_MATERIAL = new THREE.MeshPhysicalMaterial({
  color: SKIN_COLOR,
  roughness: 0.56,
  sheen: 0.22,
  sheenColor: new THREE.Color('#fff2e8'),
  sheenRoughness: 0.85,
  clearcoat: 0.05,
  clearcoatRoughness: 0.6
});

const WHITE_FABRIC_MATERIAL = new THREE.MeshPhysicalMaterial({
  color: '#fffdfb',
  roughness: 0.64,
  sheen: 0.42,
  sheenColor: new THREE.Color('#ffffff'),
  sheenRoughness: 0.72,
  clearcoat: 0.04,
  clearcoatRoughness: 0.62,
  side: THREE.DoubleSide
});

const TULLE_WHITE_MATERIAL = new THREE.MeshPhysicalMaterial({
  color: '#ffffff',
  roughness: 0.36,
  transparent: true,
  opacity: 0.24,
  depthWrite: false,
  side: THREE.DoubleSide,
  sheen: 0.7,
  sheenColor: new THREE.Color('#ffffff'),
  sheenRoughness: 0.35
});

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function smooth01(t: number) {
  const x = THREE.MathUtils.clamp(t, 0, 1);
  return x * x * (3 - 2 * x);
}

function createGlowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    gradient.addColorStop(0.42, 'rgba(255, 255, 255, 0.48)');
    gradient.addColorStop(0.76, 'rgba(255, 255, 255, 0.12)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 64, 64);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function useFreshMaterial(
  factory: () => THREE.MeshPhysicalMaterial,
  deps: DependencyList
) {
  // Geometries and materials are intentionally kept for the session: swapping
  // colours should not have to recompile shaders. The scene only creates a
  // handful of variants, so this is cheap compared with a visible hitch.
  return useMemo(factory, deps);
}

/* -------------------------------------------------------------------------- */
/*  Shoes                                                                     */
/* -------------------------------------------------------------------------- */

function Shoes({ outfit }: { outfit: OutfitState }) {
  const shoeMaterial = useFreshMaterial(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: outfit.shoeColor,
        roughness: 0.34,
        clearcoat: 0.36,
        clearcoatRoughness: 0.26,
        sheen: 0.15,
        sheenColor: new THREE.Color('#ffffff')
      }),
    [outfit.shoeColor]
  );
  const accentMaterial = useFreshMaterial(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: outfit.accentColor,
        roughness: 0.42,
        sheen: 0.4,
        sheenColor: new THREE.Color('#ffffff')
      }),
    [outfit.accentColor]
  );

  return (
    <group>
      {[-0.145, 0.145].map((x, idx) => (
        <group key={idx} position={[x, 0, 0]}>
          {/* Leg */}
          <mesh position={[0, 0.42, 0]} material={SKIN_MATERIAL} castShadow receiveShadow>
            <capsuleGeometry args={[0.076, 0.38, 12, 20]} />
          </mesh>

          {/* Soft cotton sock */}
          <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.081, 0.075, 0.17, 24]} />
            <meshPhysicalMaterial
              color="#fffafc"
              roughness={0.68}
              sheen={0.35}
              sheenColor="#ffffff"
              sheenRoughness={0.8}
            />
          </mesh>
          <mesh position={[0, 0.33, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.082, 0.013, 10, 28]} />
            <meshPhysicalMaterial
              color="#fffafc"
              roughness={0.64}
              sheen={0.35}
              sheenColor="#ffffff"
            />
          </mesh>

          {outfit.shoeStyle === 'maryjane' && (
            <group position={[0, 0.09, 0.045]}>
              <mesh material={shoeMaterial} scale={[1, 0.7, 1.48]} castShadow receiveShadow>
                <sphereGeometry args={[0.1, 24, 16]} />
              </mesh>
              <mesh material={shoeMaterial} position={[0, -0.034, 0.006]} scale={[1.04, 0.24, 1.5]} castShadow>
                <sphereGeometry args={[0.1, 24, 12]} />
              </mesh>
              <mesh position={[0, 0.039, -0.005]} rotation={[0.18, 0, 0]} castShadow>
                <torusGeometry args={[0.077, 0.014, 10, 28]} />
                <meshPhysicalMaterial
                  color={outfit.shoeColor}
                  roughness={0.34}
                  clearcoat={0.3}
                  clearcoatRoughness={0.26}
                />
              </mesh>
              <mesh material={accentMaterial} position={[0, 0.063, 0.12]} scale={[1.25, 0.8, 0.7]}>
                <sphereGeometry args={[0.027, 14, 12]} />
              </mesh>
            </group>
          )}

          {outfit.shoeStyle === 'ballet' && (
            <group position={[0, 0.082, 0.045]}>
              <mesh material={shoeMaterial} scale={[0.95, 0.62, 1.42]} castShadow receiveShadow>
                <sphereGeometry args={[0.1, 24, 16]} />
              </mesh>
              <mesh material={shoeMaterial} position={[0, -0.029, 0.005]} scale={[.98, 0.22, 1.44]} castShadow>
                <sphereGeometry args={[0.1, 24, 12]} />
              </mesh>
              <mesh position={[0, 0.082, 0.01]} rotation={[0.35, 0, 0.35]}>
                <torusGeometry args={[0.083, 0.01, 8, 24]} />
                <meshPhysicalMaterial color={outfit.shoeColor} roughness={0.38} sheen={0.4} sheenColor="#ffffff" />
              </mesh>
              <mesh position={[0, 0.124, 0.01]} rotation={[-0.35, 0, -0.35]}>
                <torusGeometry args={[0.08, 0.009, 8, 24]} />
                <meshPhysicalMaterial color={outfit.shoeColor} roughness={0.38} sheen={0.4} sheenColor="#ffffff" />
              </mesh>
            </group>
          )}

          {outfit.shoeStyle === 'boots' && (
            <group position={[0, 0.115, 0.015]}>
              <mesh material={shoeMaterial} position={[0, 0.085, -0.01]} castShadow receiveShadow>
                <cylinderGeometry args={[0.099, 0.094, 0.28, 24]} />
              </mesh>
              <mesh material={shoeMaterial} position={[0, -0.026, 0.03]} scale={[1.05, 0.72, 1.42]} castShadow receiveShadow>
                <sphereGeometry args={[0.104, 24, 16]} />
              </mesh>
              <mesh position={[0, 0.225, -0.01]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.099, 0.018, 10, 28]} />
                <meshPhysicalMaterial color={outfit.accentColor} roughness={0.48} sheen={0.4} sheenColor="#ffffff" />
              </mesh>
            </group>
          )}

          {outfit.shoeStyle === 'sneakers' && (
            <group position={[0, 0.09, 0.045]}>
              <mesh scale={[1.02, 0.68, 1.45]} castShadow receiveShadow>
                <sphereGeometry args={[0.104, 24, 16]} />
                <meshPhysicalMaterial color="#fffdfb" roughness={0.56} sheen={0.3} sheenColor="#ffffff" />
              </mesh>
              <mesh material={shoeMaterial} position={[0, -0.037, 0.005]} scale={[1.05, 0.26, 1.5]} castShadow>
                <sphereGeometry args={[0.102, 24, 12]} />
              </mesh>
              <mesh material={shoeMaterial} position={[0, 0.014, 0.073]} scale={[1, 0.35, 0.4]}>
                <sphereGeometry args={[0.085, 20, 12]} />
              </mesh>
              <mesh position={[0, 0.035, 0.04]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.064, 0.009, 8, 24]} />
                <meshPhysicalMaterial color={outfit.accentColor} roughness={0.5} />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Hair                                                                      */
/* -------------------------------------------------------------------------- */

const BANG_LOCKS = [
  { x: -0.25, y: 0.215, z: 0.295, rotY: -0.58, rotZ: -0.16, scale: 1.04, side: true },
  { x: -0.165, y: 0.232, z: 0.348, rotY: -0.34, rotZ: -0.09, scale: 1.0, side: false },
  { x: -0.082, y: 0.242, z: 0.378, rotY: -0.16, rotZ: -0.05, scale: 0.96, side: false },
  { x: 0.005, y: 0.244, z: 0.386, rotY: 0.02, rotZ: 0.04, scale: 0.98, side: false },
  { x: 0.088, y: 0.24, z: 0.376, rotY: 0.18, rotZ: 0.07, scale: 0.95, side: false },
  { x: 0.168, y: 0.23, z: 0.346, rotY: 0.35, rotZ: 0.11, scale: 1.0, side: false },
  { x: 0.25, y: 0.215, z: 0.295, rotY: 0.58, rotZ: 0.16, scale: 1.04, side: true }
] as const;

function Hair({
  outfit,
  material
}: {
  outfit: OutfitState;
  material: THREE.Material;
}) {
  return (
    <group>
      {/* Hair cap, tilted back so the forehead stays clear */}
      <mesh
        position={[0, 0.03, -0.02]}
        rotation={[-0.48, 0, 0]}
        scale={[1.055, 1.01, 1.03]}
        material={material}
        castShadow
      >
        <sphereGeometry args={[0.435, 40, 28, 0, TAU, 0, Math.PI * 0.52]} />
      </mesh>

      {/* Back shell */}
      <mesh
        position={[0, 0.01, -0.02]}
        scale={[1.05, 0.99, 1.03]}
        material={material}
        castShadow
      >
        <sphereGeometry
          args={[0.435, 36, 28, Math.PI * 1.06, Math.PI * 0.88, 0, Math.PI * 0.84]}
        />
      </mesh>

      {/* Silky sculpted, tapered fringe locks */}
      {BANG_LOCKS.map((lock, idx) => (
        <mesh
          key={idx}
          geometry={lock.side ? G.BANG_LOCK_SIDE : G.BANG_LOCK_CENTER}
          position={[lock.x, lock.y, lock.z]}
          rotation={[-0.22, lock.rotY, lock.rotZ]}
          scale={lock.scale}
          material={material}
          castShadow
        />
      ))}

      {/* Tapered temple strands framing the cheeks */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh
            geometry={G.TEMPLE_LOCK}
            position={[side * 0.382, 0.02, 0.135]}
            rotation={[0.08, side * 0.58, side * -0.06]}
            material={material}
            castShadow
          />
          <mesh
            geometry={G.BANG_LOCK_SIDE}
            position={[side * 0.398, -0.145, 0.095]}
            rotation={[0.12, side * 0.52, side * -0.12]}
            scale={[0.82, 0.92, 0.85]}
            material={material}
            castShadow
          />
        </group>
      ))}

      {/* 1 · Twin pigtails with cute mini ribbon bows */}
      {outfit.hairStyle === 'pigtails' && (
        <group>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.44, 0.14, -0.06]}>
              <mesh position={[side * 0.02, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
                <torusGeometry args={[0.072, 0.024, 12, 24]} />
                <meshPhysicalMaterial
                  color={outfit.dressColor}
                  roughness={0.34}
                  sheen={0.55}
                  sheenColor="#ffffff"
                  clearcoat={0.14}
                />
              </mesh>
              {/* Cute mini ribbon bow on each hair tie */}
              <group position={[side * 0.03, 0.068, 0.04]} rotation={[0, side * 0.4, side * -0.2]}>
                {[-1, 1].map((wing) => (
                  <mesh
                    key={wing}
                    position={[wing * 0.036, 0, 0]}
                    rotation={[0, 0, wing * -0.25]}
                    scale={[1.2, 0.78, 0.45]}
                    castShadow
                  >
                    <sphereGeometry args={[0.034, 14, 12]} />
                    <meshPhysicalMaterial
                      color={outfit.dressColor}
                      roughness={0.36}
                      sheen={0.55}
                      sheenColor="#ffffff"
                    />
                  </mesh>
                ))}
                <mesh position={[0, 0, 0.015]} material={PEARL_MATERIAL}>
                  <sphereGeometry args={[0.017, 12, 10]} />
                </mesh>
              </group>
              <mesh
                position={[side * 0.1, -0.06, -0.02]}
                rotation={[0, 0, side * 0.24]}
                material={material}
                castShadow
              >
                <capsuleGeometry args={[0.09, 0.16, 12, 24]} />
              </mesh>
              <mesh
                position={[side * 0.168, -0.215, -0.02]}
                rotation={[0, 0, side * 0.14]}
                material={material}
                castShadow
              >
                <capsuleGeometry args={[0.105, 0.16, 12, 24]} />
              </mesh>
              <mesh position={[side * 0.206, -0.355, -0.025]} material={material} castShadow>
                <sphereGeometry args={[0.118, 24, 20]} />
              </mesh>
              <mesh position={[side * 0.232, -0.478, -0.03]} material={material} castShadow>
                <sphereGeometry args={[0.079, 22, 18]} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 2 · Double space buns */}
      {outfit.hairStyle === 'buns' && (
        <group>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.34, 0.35, -0.05]}>
              <mesh material={material} castShadow>
                <sphereGeometry args={[0.165, 28, 24]} />
              </mesh>
              <mesh position={[side * -0.03, -0.085, 0]} rotation={[Math.PI / 2, 0, side * 0.5]}>
                <torusGeometry args={[0.13, 0.022, 10, 28]} />
                <meshPhysicalMaterial
                  color={outfit.dressColor}
                  roughness={0.36}
                  sheen={0.45}
                  sheenColor="#ffffff"
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 3 · Long wavy hair */}
      {outfit.hairStyle === 'long' && (
        <group>
          <mesh
            geometry={G.HAIR_LONG_SHELL}
            material={material}
            position={[0, -0.02, -0.07]}
            scale={[1, 1, 0.82]}
            castShadow
            receiveShadow
          />
          {[-0.34, -0.17, 0, 0.17, 0.34].map((x, i) => {
            const z = -Math.sqrt(Math.max(0.02, 0.402 * 0.402 - x * x)) - 0.07;
            return (
              <mesh
                key={x}
                position={[x, -0.885 - (i % 2 === 0 ? 0.012 : 0), z]}
                scale={[1, i % 2 === 0 ? 1 : 0.9, 0.95]}
                material={material}
                castShadow
              >
                <sphereGeometry args={[0.15, 24, 20]} />
              </mesh>
            );
          })}
          {[-1, 1].map((side) => (
            <group key={side}>
              <mesh
                position={[side * 0.392, -0.3, 0.105]}
                rotation={[0.06, 0, side * -0.07]}
                material={material}
                castShadow
              >
                <capsuleGeometry args={[0.08, 0.36, 12, 20]} />
              </mesh>
              <mesh
                position={[side * 0.45, -0.635, 0.045]}
                rotation={[0.05, 0, side * -0.04]}
                material={material}
                castShadow
              >
                <capsuleGeometry args={[0.068, 0.27, 12, 20]} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 4 · Cute bob */}
      {outfit.hairStyle === 'bob' && (
        <group>
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.39, -0.14, 0.04]}
              scale={[0.92, 1.14, 1.08]}
              material={material}
              castShadow
            >
              <sphereGeometry args={[0.16, 26, 22]} />
            </mesh>
          ))}
          <mesh
            position={[0, -0.24, -0.16]}
            scale={[1.1, 0.8, 0.72]}
            material={material}
            castShadow
          >
            <sphereGeometry args={[0.36, 30, 24]} />
          </mesh>
          <mesh
            position={[0, -0.39, 0.05]}
            scale={[1.02, 0.45, 0.9]}
            material={material}
            castShadow
          >
            <sphereGeometry args={[0.34, 28, 20]} />
          </mesh>
        </group>
      )}

      {/* 5 · Half-up princess hair */}
      {outfit.hairStyle === 'princess' && (
        <group>
          <mesh
            geometry={G.HAIR_PRINCESS_SHELL}
            material={material}
            position={[0, -0.02, -0.07]}
            scale={[1, 1, 0.82]}
            castShadow
            receiveShadow
          />
          {[-0.3, -0.15, 0, 0.15, 0.3].map((x, i) => (
            <mesh
              key={x}
              position={[x, -0.535 - (i % 2 === 0 ? 0.01 : 0), -0.3 + Math.abs(x) * 0.18]}
              scale={[1, 0.88, 0.95]}
              material={material}
              castShadow
            >
              <sphereGeometry args={[0.12, 24, 20]} />
            </mesh>
          ))}
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.386, -0.21, 0.12]}
              rotation={[0.04, 0, side * -0.06]}
              material={material}
              castShadow
            >
              <capsuleGeometry args={[0.072, 0.29, 12, 20]} />
            </mesh>
          ))}
          <mesh position={[0, 0.435, -0.08]} material={material} castShadow>
            <sphereGeometry args={[0.148, 26, 22]} />
          </mesh>
          <mesh position={[0, 0.365, -0.08]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.128, 0.023, 12, 28]} />
            <meshPhysicalMaterial
              color={outfit.accentColor}
              roughness={0.36}
              sheen={0.45}
              sheenColor="#ffffff"
            />
          </mesh>
        </group>
      )}

      {/* 6 · High, side-swept ponytail */}
      {outfit.hairStyle === 'ponytail' && (
        <group>
          <mesh position={[0, 0.43, -0.15]} material={material} castShadow>
            <sphereGeometry args={[0.132, 28, 22]} />
          </mesh>
          <mesh position={[0.065, 0.385, -0.23]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.1, 0.023, 12, 30]} />
            <meshPhysicalMaterial
              color={outfit.dressColor}
              roughness={0.36}
              sheen={0.45}
              sheenColor="#ffffff"
            />
          </mesh>
          {[
            [0.07, 0.375, -0.23, 0.1],
            [0.17, 0.325, -0.25, 0.11],
            [0.28, 0.255, -0.25, 0.116],
            [0.37, 0.16, -0.21, 0.11],
            [0.44, 0.04, -0.14, 0.1],
            [0.46, -0.1, -0.08, 0.09],
            [0.42, -0.24, -0.03, 0.08],
            [0.35, -0.36, 0.0, 0.068],
            [0.28, -0.46, 0.015, 0.055],
            [0.23, -0.52, 0.02, 0.042]
          ].map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]} scale={[1, 1.04, 0.92]} material={material} castShadow>
              <sphereGeometry args={[r, 24, 20]} />
            </mesh>
          ))}
          <mesh position={[0.28, -0.462, 0.015]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.05, 0.016, 10, 24]} />
            <meshPhysicalMaterial
              color={outfit.accentColor}
              roughness={0.38}
              sheen={0.45}
              sheenColor="#ffffff"
            />
          </mesh>
        </group>
      )}

      {/* 7 · Twin braids with tiny bows */}
      {outfit.hairStyle === 'braids' && (
        <group>
          {[-1, 1].map((side) => (
            <group key={side}>
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const radius = 0.085 - i * 0.006;
                const x =
                  side * (0.405 + i * 0.007 + (i % 2 === 0 ? 0.022 : -0.022));
                return (
                  <mesh
                    key={i}
                    position={[x, 0.055 - i * 0.105, 0.085 - i * 0.006]}
                    scale={[1, 0.96, 0.86]}
                    material={material}
                    castShadow
                  >
                    <sphereGeometry args={[radius, 22, 18]} />
                  </mesh>
                );
              })}
              <mesh position={[side * 0.43, -0.575, 0.048]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                <torusGeometry args={[0.045, 0.016, 10, 24]} />
                <meshPhysicalMaterial
                  color={outfit.dressColor}
                  roughness={0.36}
                  sheen={0.45}
                  sheenColor="#ffffff"
                />
              </mesh>
              <mesh
                position={[side * 0.43, -0.645, 0.04]}
                scale={[0.9, 1.35, 0.86]}
                material={material}
                castShadow
              >
                <sphereGeometry args={[0.05, 20, 16]} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* 8 · Fluffy short curls */}
      {outfit.hairStyle === 'curly' && (
        <group>
          {[-1, 1].map((side) => (
            <group key={side}>
              {[
                [0.38, 0.2, 0.11, 0.085],
                [0.43, 0.08, 0.1, 0.1],
                [0.335, 0.03, 0.205, 0.075],
                [0.41, -0.07, 0.17, 0.085],
                [0.35, -0.17, 0.205, 0.075],
                [0.43, -0.24, 0.1, 0.085],
                [0.32, -0.3, 0.18, 0.075],
                [0.25, -0.38, 0.1, 0.08]
              ].map(([x, y, z, r], i) => (
                <mesh
                  key={i}
                  position={[side * x, y, z]}
                  scale={[1.05, 0.96, 0.92]}
                  material={material}
                  castShadow
                >
                  <sphereGeometry args={[r, 22, 18]} />
                </mesh>
              ))}
            </group>
          ))}
          {[
            [-0.16, -0.4, -0.06, 0.115],
            [0, -0.43, -0.1, 0.13],
            [0.16, -0.4, -0.06, 0.115]
          ].map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]} material={material} castShadow>
              <sphereGeometry args={[r, 24, 20]} />
            </mesh>
          ))}
        </group>
      )}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Headwear                                                                  */
/* -------------------------------------------------------------------------- */

function Headwear({ outfit }: { outfit: OutfitState }) {
  const jewelMaterial = (
    <meshPhysicalMaterial
      color={outfit.headwearColor}
      metalness={0.62}
      roughness={0.22}
      clearcoat={0.35}
      clearcoatRoughness={0.25}
    />
  );

  return (
    <>
      {outfit.headwear === 'tiara' && (
        <group position={[0, 0.44, 0.075]} rotation={[-0.12, 0, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.184, 0.02, 14, 42]} />
            {jewelMaterial}
          </mesh>
          {/* 5 graceful royal peaks with luminous pearl tips */}
          {[
            { x: -0.155, h: 0.095, r: 0.028, z: 0.075 },
            { x: -0.092, h: 0.135, r: 0.035, z: 0.132 },
            { x: 0, h: 0.19, r: 0.048, z: 0.158 },
            { x: 0.092, h: 0.135, r: 0.035, z: 0.132 },
            { x: 0.155, h: 0.095, r: 0.028, z: 0.075 }
          ].map((peak, i) => (
            <group key={i} position={[peak.x, peak.h * 0.5 + 0.01, peak.z]}>
              <mesh castShadow>
                <coneGeometry args={[peak.r, peak.h, 20]} />
                {jewelMaterial}
              </mesh>
              <mesh position={[0, peak.h * 0.5 + 0.012, 0]} material={PEARL_MATERIAL}>
                <sphereGeometry args={[i === 2 ? 0.022 : 0.016, 14, 12]} />
              </mesh>
            </group>
          ))}
          {/* Center pink diamond gem & side accent gems */}
          <mesh position={[0, 0.105, 0.185]}>
            <octahedronGeometry args={[0.038, 1]} />
            <meshPhysicalMaterial
              color="#ff66b2"
              emissive="#ff4da6"
              emissiveIntensity={0.4}
              roughness={0.1}
              clearcoat={0.7}
            />
          </mesh>
          {[-0.092, 0.092].map((x) => (
            <mesh key={x} position={[x, 0.068, 0.156]}>
              <octahedronGeometry args={[0.022, 1]} />
              <meshPhysicalMaterial
                color="#9ce0ff"
                emissive="#66ccff"
                emissiveIntensity={0.35}
                roughness={0.12}
                clearcoat={0.7}
              />
            </mesh>
          ))}
        </group>
      )}

      {outfit.headwear === 'bow' && (
        <group position={[0, 0.45, 0.05]}>
          <mesh position={[0, -0.42, -0.05]} castShadow>
            <torusGeometry args={[0.45, 0.021, 12, 44, Math.PI]} />
            <meshPhysicalMaterial
              color={outfit.headwearColor}
              roughness={0.42}
              sheen={0.45}
              sheenColor="#ffffff"
            />
          </mesh>
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              position={[side * 0.13, 0.06, 0.05]}
              rotation={[0, 0, side * -0.22]}
              scale={[1.3, 0.85, 0.55]}
              castShadow
            >
              <sphereGeometry args={[0.108, 22, 16]} />
              <meshPhysicalMaterial
                color={outfit.headwearColor}
                roughness={0.4}
                sheen={0.5}
                sheenColor="#ffffff"
                clearcoat={0.06}
              />
            </mesh>
          ))}
          <mesh position={[0, 0.05, 0.075]} castShadow>
            <sphereGeometry args={[0.054, 18, 14]} />
            <meshPhysicalMaterial color="#ffffff" roughness={0.34} sheen={0.5} sheenColor="#ffffff" />
          </mesh>
        </group>
      )}

      {outfit.headwear === 'bunny' && (
        <group position={[0, 0.4, 0]}>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.17, 0.2, 0]} rotation={[0, 0, side * -0.18]}>
              <mesh castShadow scale={[0.68, 1.32, 0.45]}>
                <sphereGeometry args={[0.14, 26, 20]} />
                <meshPhysicalMaterial color="#fffdfc" roughness={0.64} sheen={0.35} sheenColor="#ffffff" />
              </mesh>
              <mesh position={[0, -0.01, 0.045]} scale={[0.45, 1.15, 0.25]} castShadow>
                <sphereGeometry args={[0.12, 22, 18]} />
                <meshPhysicalMaterial color={outfit.headwearColor} roughness={0.58} sheen={0.3} sheenColor="#ffffff" />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {outfit.headwear === 'cat' && (
        <group position={[0, 0.4, 0.04]}>
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.24, 0.08, 0]} rotation={[0, 0, side * -0.35]}>
              <mesh castShadow>
                <coneGeometry args={[0.12, 0.24, 16]} />
                <meshPhysicalMaterial color={outfit.headwearColor} roughness={0.5} sheen={0.35} sheenColor="#ffffff" />
              </mesh>
              <mesh position={[0, -0.02, 0.04]} scale={[0.8, 0.85, 0.8]}>
                <coneGeometry args={[0.07, 0.14, 12]} />
                <meshPhysicalMaterial color="#ffc2d9" roughness={0.55} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {outfit.headwear === 'witch' && (
        <group position={[0.04, 0.41, 0]} rotation={[0, 0, -0.16]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.33, 0.35, 0.032, 36]} />
            <meshPhysicalMaterial color={outfit.headwearColor} roughness={0.48} sheen={0.35} sheenColor="#ffffff" />
          </mesh>
          <mesh position={[0, 0.19, 0]} castShadow>
            <coneGeometry args={[0.19, 0.38, 28]} />
            <meshPhysicalMaterial color={outfit.headwearColor} roughness={0.46} sheen={0.35} sheenColor="#ffffff" />
          </mesh>
          <mesh position={[0, 0.045, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.18, 0.022, 12, 32]} />
            <meshPhysicalMaterial color="#ffd24c" metalness={0.5} roughness={0.24} />
          </mesh>
        </group>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Back accessories                                                          */
/* -------------------------------------------------------------------------- */

function BackAccessories({
  outfit,
  leftWingRef,
  rightWingRef
}: {
  outfit: OutfitState;
  leftWingRef: RefObject<THREE.Group>;
  rightWingRef: RefObject<THREE.Group>;
}) {
  if (outfit.backItem === 'butterfly') {
    const spots = [
      [0.29, 0.185, 0.06],
      [0.27, -0.14, 0.045]
    ];
    return (
      <group position={[0, 0.98, -0.21]}>
        {[-1, 1].map((side) => (
          <group
            key={side}
            ref={side < 0 ? leftWingRef : rightWingRef}
            position={[side * 0.04, 0, 0]}
          >
            <mesh geometry={side < 0 ? G.BUTTERFLY_WING_LEFT : G.BUTTERFLY_WING_RIGHT}>
              <meshPhysicalMaterial
                color={outfit.backColor}
                emissive={outfit.backColor}
                emissiveIntensity={0.16}
                transparent
                opacity={0.88}
                depthWrite={false}
                roughness={0.28}
                side={THREE.DoubleSide}
                clearcoat={0.45}
                clearcoatRoughness={0.3}
                sheen={0.45}
                sheenColor="#ffffff"
              />
            </mesh>
            {spots.map(([x, y, size], i) => (
              <mesh
                key={i}
                position={[side * x, y, 0.026]}
                scale={[1, 1, 0.18]}
              >
                <sphereGeometry args={[size, 18, 14]} />
                <meshPhysicalMaterial
                  color={outfit.accentColor}
                  roughness={0.36}
                  side={THREE.DoubleSide}
                  sheen={0.4}
                  sheenColor="#ffffff"
                />
              </mesh>
            ))}
          </group>
        ))}
      </group>
    );
  }

  if (outfit.backItem === 'angel') {
    return (
      <group position={[0, 0.99, -0.21]}>
        {[-1, 1].map((side) => (
          <group
            key={side}
            ref={side < 0 ? leftWingRef : rightWingRef}
            position={[side * 0.04, 0, 0]}
          >
            <mesh geometry={side < 0 ? G.ANGEL_WING_LEFT : G.ANGEL_WING_RIGHT}>
              <meshPhysicalMaterial
                color="#fffdfb"
                emissive="#fff2f6"
                emissiveIntensity={0.12}
                transparent
                opacity={0.94}
                roughness={0.4}
                side={THREE.DoubleSide}
                sheen={0.55}
                sheenColor="#ffffff"
                clearcoat={0.2}
                clearcoatRoughness={0.4}
              />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  if (outfit.backItem === 'backpack') {
    return (
      <group position={[0, 0.93, -0.25]}>
        <mesh castShadow scale={[1.05, 1.15, 0.75]}>
          <sphereGeometry args={[0.17, 26, 22]} />
          <meshPhysicalMaterial color="#c98a5b" roughness={0.66} sheen={0.3} sheenColor="#ffe4ce" />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.12, 0.17, 0]} castShadow>
            <sphereGeometry args={[0.06, 20, 16]} />
            <meshPhysicalMaterial color="#c98a5b" roughness={0.66} sheen={0.3} sheenColor="#ffe4ce" />
          </mesh>
        ))}
        <mesh position={[0, 0.01, -0.12]} scale={[1.1, 0.85, 0.6]}>
          <sphereGeometry args={[0.07, 18, 14]} />
          <meshPhysicalMaterial color="#f5dec9" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.032, -0.166]}>
          <sphereGeometry args={[0.022, 14, 12]} />
          <meshStandardMaterial color="#3d2817" roughness={0.35} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.06, 0.072, -0.133]}>
            <sphereGeometry args={[0.018, 14, 12]} />
            <meshStandardMaterial color="#2b1e16" roughness={0.3} />
          </mesh>
        ))}
      </group>
    );
  }

  if (outfit.backItem === 'cape') {
    return (
      <group>
        <mesh geometry={G.CAPE} castShadow receiveShadow>
          <meshPhysicalMaterial
            color={outfit.backColor}
            side={THREE.DoubleSide}
            roughness={0.52}
            sheen={0.55}
            sheenColor="#ffffff"
            sheenRoughness={0.6}
            clearcoat={0.04}
          />
        </mesh>
        <mesh position={[0, 1.118, 0.183]} castShadow>
          <sphereGeometry args={[0.036, 18, 14]} />
          <meshPhysicalMaterial color="#ffd24c" metalness={0.5} roughness={0.22} clearcoat={0.2} />
        </mesh>
        <mesh position={[0, 1.075, 0.196]} castShadow>
          <sphereGeometry args={[0.017, 14, 12]} />
          <meshPhysicalMaterial color="#ffd24c" metalness={0.5} roughness={0.22} />
        </mesh>
      </group>
    );
  }

  return null;
}

/* -------------------------------------------------------------------------- */
/*  Waist bow                                                                 */
/* -------------------------------------------------------------------------- */

function WaistBow({ color }: { color: string }) {
  return (
    <group position={[0, 0.812, 0.172]}>
      {[-1, 1].map((side) => (
        <mesh
          key={side}
          position={[side * 0.07, 0.006, 0.008]}
          rotation={[0, 0, side * -0.25]}
          scale={[1.2, 0.78, 0.45]}
          castShadow
        >
          <sphereGeometry args={[0.06, 20, 14]} />
          <meshPhysicalMaterial
            color={color}
            roughness={0.38}
            sheen={0.5}
            sheenColor="#ffffff"
            sheenRoughness={0.5}
            clearcoat={0.08}
          />
        </mesh>
      ))}
      <mesh position={[0, 0.006, 0.033]} castShadow>
        <sphereGeometry args={[0.034, 16, 12]} />
        <meshPhysicalMaterial color="#ffd24c" metalness={0.35} roughness={0.25} clearcoat={0.25} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh
          key={`tail-${side}`}
          position={[side * 0.055, -0.085, 0.0]}
          rotation={[0.08, 0, side * 0.25]}
          scale={[0.55, 0.95, 0.3]}
          castShadow
        >
          <capsuleGeometry args={[0.032, 0.11, 8, 12]} />
          <meshPhysicalMaterial
            color={color}
            roughness={0.4}
            sheen={0.4}
            sheenColor="#ffffff"
          />
        </mesh>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Jewelry                                                                   */
/* -------------------------------------------------------------------------- */

function Necklace({
  outfit,
  metalMaterial
}: {
  outfit: OutfitState;
  metalMaterial: THREE.Material;
}) {
  if (outfit.necklace === 'none') return null;

  return (
    <group>
      <mesh geometry={G.NECKLACE_CHAIN} material={metalMaterial} />

      {outfit.necklace === 'pearl' && (
        <group>
          {G.NECKLACE_PEARLS.map(([x, y, z], index) => {
            const isCenter = index === 7;
            return (
              <mesh
                key={index}
                position={[x, y + (isCenter ? -0.002 : 0), z + 0.004]}
                material={PEARL_MATERIAL}
                castShadow
              >
                <sphereGeometry args={[isCenter ? 0.022 : 0.0125, 16, 12]} />
              </mesh>
            );
          })}
          <mesh position={[0, 0.969, 0.226]} material={PEARL_MATERIAL} castShadow>
            <sphereGeometry args={[0.025, 18, 14]} />
          </mesh>
        </group>
      )}

      {outfit.necklace === 'heart' && (
        <group>
          <mesh
            geometry={G.PENDANT_HEART}
            position={[0, 0.958, 0.224]}
            material={metalMaterial}
            castShadow
          />
          <mesh geometry={G.PENDANT_HEART} position={[0, 0.962, 0.236]} scale={[0.62, 0.62, 0.3]}>
            <meshPhysicalMaterial
              color={outfit.dressColor}
              roughness={0.25}
              clearcoat={0.5}
              clearcoatRoughness={0.2}
            />
          </mesh>
        </group>
      )}

      {outfit.necklace === 'star' && (
        <group>
          <mesh
            geometry={G.PENDANT_STAR}
            position={[0, 0.957, 0.224]}
            material={metalMaterial}
            castShadow
          />
          <mesh position={[0, 0.962, 0.243]}>
            <sphereGeometry args={[0.014, 16, 12]} />
            <meshPhysicalMaterial
              color={outfit.dressColor}
              emissive={outfit.dressColor}
              emissiveIntensity={0.25}
              roughness={0.2}
              clearcoat={0.45}
            />
          </mesh>
        </group>
      )}

      {outfit.necklace === 'moon' && (
        <group>
          <mesh
            geometry={G.PENDANT_MOON}
            position={[0, 0.962, 0.224]}
            material={metalMaterial}
            castShadow
          />
          <mesh position={[0.006, 0.966, 0.247]} material={PEARL_MATERIAL}>
            <sphereGeometry args={[0.011, 14, 12]} />
          </mesh>
        </group>
      )}
    </group>
  );
}

function ArmJewelry({
  outfit,
  metalMaterial
}: {
  outfit: OutfitState;
  metalMaterial: THREE.Material;
}) {
  return (
    <>
      {outfit.bracelet === 'pearl' && (
        <group position={[0, -0.292, 0]}>
          {BRACELET_PEARLS.map(([x, y, z], index) => (
            <mesh
              key={index}
              position={[x, y, z]}
              material={PEARL_MATERIAL}
              castShadow
            >
              <sphereGeometry args={[0.0155, 14, 12]} />
            </mesh>
          ))}
        </group>
      )}

      {outfit.bracelet === 'ribbon' && (
        <group position={[0, -0.294, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.061, 0.011, 10, 28]} />
            <meshPhysicalMaterial
              color={outfit.dressColor}
              roughness={0.4}
              sheen={0.45}
              sheenColor="#ffffff"
            />
          </mesh>
          <mesh position={[0, -0.014, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <torusGeometry args={[0.062, 0.009, 10, 28]} />
            <meshPhysicalMaterial
              color={outfit.accentColor}
              roughness={0.42}
              sheen={0.45}
              sheenColor="#ffffff"
            />
          </mesh>
        </group>
      )}

      {outfit.bracelet === 'gold' && (
        <group position={[0, -0.292, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={metalMaterial} castShadow>
            <torusGeometry args={[0.062, 0.011, 10, 28]} />
          </mesh>
          <mesh
            geometry={G.PENDANT_HEART}
            position={[0, -0.034, 0.058]}
            scale={[0.46, 0.46, 0.46]}
            material={metalMaterial}
            castShadow
          />
        </group>
      )}

      {outfit.ring !== 'none' && (
        <group position={[0, -0.395, 0]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={metalMaterial} castShadow>
            <torusGeometry args={[0.057, 0.0065, 10, 28]} />
          </mesh>

          {outfit.ring === 'gem' && (
            <mesh position={[0, 0.009, 0.059]} scale={[1, 1, 0.72]} castShadow>
              <sphereGeometry args={[0.02, 18, 14]} />
              <meshPhysicalMaterial
                color={outfit.dressColor}
                emissive={outfit.dressColor}
                emissiveIntensity={0.18}
                roughness={0.16}
                clearcoat={0.55}
                clearcoatRoughness={0.16}
              />
            </mesh>
          )}

          {outfit.ring === 'flower' && (
            <group position={[0, 0.009, 0.059]}>
              {[0, 1, 2, 3, 4].map((i) => {
                const angle = (i / 5) * TAU;
                return (
                  <mesh
                    key={i}
                    position={[Math.cos(angle) * 0.018, Math.sin(angle) * 0.018, 0]}
                    scale={[1, 1, 0.7]}
                  >
                    <sphereGeometry args={[0.0125, 14, 12]} />
                    <meshPhysicalMaterial
                      color="#fff6fb"
                      roughness={0.32}
                      sheen={0.35}
                      sheenColor="#ffffff"
                      clearcoat={0.3}
                    />
                  </mesh>
                );
              })}
              <mesh position={[0, 0, 0.008]} material={PEARL_MATERIAL}>
                <sphereGeometry args={[0.012, 14, 12]} />
              </mesh>
            </group>
          )}

          {outfit.ring === 'star' && (
            <mesh
              geometry={G.PENDANT_STAR}
              position={[0, 0.012, 0.06]}
              scale={[0.56, 0.56, 0.56]}
              material={metalMaterial}
              castShadow
            />
          )}
        </group>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*  Glasses                                                                   */
/* -------------------------------------------------------------------------- */

function Glasses({
  outfit,
  frameMaterial
}: {
  outfit: OutfitState;
  frameMaterial: THREE.Material;
}) {
  if (outfit.glasses === 'none') return null;

  const style = outfit.glasses;
  const isShades = style === 'shades';
  const lensColor = isShades ? '#241d2c' : '#e6f2ff';
  const lensOpacity = isShades ? 0.74 : 0.2;
  const yPosition = style === 'heart' ? -0.018 : style === 'star' ? -0.02 : -0.035;

  const lensProps = {
    color: lensColor,
    transparent: true,
    opacity: lensOpacity,
    roughness: 0.12,
    clearcoat: 0.5,
    clearcoatRoughness: 0.1,
    depthWrite: false,
    side: THREE.DoubleSide
  };

  return (
    <group>
      <mesh geometry={G.GLASSES_BRIDGE} material={frameMaterial} />
      <mesh geometry={G.GLASSES_TEMPLE_LEFT} material={frameMaterial} />
      <mesh geometry={G.GLASSES_TEMPLE_RIGHT} material={frameMaterial} />

      {[-1, 1].map((side) => (
        <group
          key={side}
          position={[side * 0.153, yPosition, 0.427]}
        >
          {(style === 'round' || style === 'shades') && (
            <>
              <mesh
                rotation={[0, 0, 0]}
                scale={[1.02, 1.13, 1]}
                material={frameMaterial}
                castShadow
              >
                <torusGeometry args={[0.079, isShades ? 0.0115 : 0.0105, 14, 44]} />
              </mesh>
              <mesh scale={[1.02, 1.13, 1]}>
                <circleGeometry args={[0.071, 48]} />
                <meshPhysicalMaterial {...lensProps} />
              </mesh>
              {isShades && (
                <mesh position={[-0.025, 0.035, 0.006]} rotation={[0, 0, -0.5]} scale={[1, 0.32, 1]}>
                  <planeGeometry args={[0.045, 0.018]} />
                  <meshBasicMaterial color="#ffffff" transparent opacity={0.22} depthWrite={false} />
                </mesh>
              )}
            </>
          )}

          {style === 'heart' && (
            <>
              <mesh geometry={G.GLASSES_HEART_FRAME} material={frameMaterial} castShadow />
              <mesh geometry={G.PENDANT_HEART} position={[0, 0.001, -0.002]} scale={[1.6, 1.6, 0.8]}>
                <meshPhysicalMaterial {...lensProps} />
              </mesh>
            </>
          )}

          {style === 'star' && (
            <>
              <mesh geometry={G.GLASSES_STAR_FRAME} material={frameMaterial} castShadow />
              <mesh geometry={G.PENDANT_STAR} position={[0, 0, -0.002]} scale={[1.15, 1.15, 0.8]}>
                <meshPhysicalMaterial {...lensProps} />
              </mesh>
            </>
          )}
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  Magic wand / staff                                                        */
/* -------------------------------------------------------------------------- */

function MagicProp({ outfit }: { outfit: OutfitState }) {
  const sparkleRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (sparkleRef.current) {
      sparkleRef.current.rotation.y = state.clock.elapsedTime * 0.75;
    }
  });

  const style = outfit.magicItem;
  const gemColor = style === 'moonstaff' ? outfit.accentColor : outfit.dressColor;
  const gemMaterial = useFreshMaterial(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: gemColor,
        emissive: gemColor,
        emissiveIntensity: 0.28,
        roughness: 0.18,
        metalness: 0.22,
        clearcoat: 0.5,
        clearcoatRoughness: 0.2
      }),
    [gemColor]
  );

  if (style === 'none') return null;

  const shaftLength =
    style === 'moonstaff' ? 0.68 : style === 'starwand' ? 0.62 : style === 'heartwand' ? 0.58 : 0.56;
  const topperY =
    style === 'moonstaff' ? 0.71 : style === 'starwand' ? 0.62 : style === 'heartwand' ? 0.585 : 0.56;
  const ringRadius =
    style === 'moonstaff' ? 0.145 : style === 'starwand' ? 0.108 : style === 'heartwand' ? 0.099 : 0.087;

  return (
    <group>
      {/* Shaft, with a little metal grip */}
      <mesh position={[0, shaftLength / 2 - 0.05, 0]} material={MAGIC_GOLD_MATERIAL} castShadow>
        <cylinderGeometry args={[0.011, 0.014, shaftLength, 14]} />
      </mesh>
      {[-0.015, 0.035].map((y) => (
        <mesh
          key={y}
          position={[0, y, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={MAGIC_GOLD_MATERIAL}
        >
          <torusGeometry args={[0.018, 0.006, 8, 20]} />
        </mesh>
      ))}

      {/* A delicate halo behind every topper */}
      <mesh position={[0, topperY, -0.018]} material={MAGIC_GOLD_MATERIAL}>
        <torusGeometry args={[ringRadius, 0.007, 10, 48]} />
      </mesh>

      {style === 'starwand' && (
        <>
          <mesh
            geometry={G.WAND_STAR}
            position={[0, topperY, 0]}
            material={MAGIC_GOLD_MATERIAL}
            castShadow
          />
          <mesh
            geometry={G.WAND_STAR}
            position={[0, topperY, 0.016]}
            scale={[0.76, 0.76, 0.76]}
            material={gemMaterial}
          />
        </>
      )}

      {style === 'heartwand' && (
        <>
          <mesh
            geometry={G.WAND_HEART}
            position={[0, topperY, 0]}
            material={MAGIC_GOLD_MATERIAL}
            castShadow
          />
          <mesh
            geometry={G.WAND_HEART}
            position={[0, topperY + 0.004, 0.016]}
            scale={[0.75, 0.75, 0.75]}
            material={gemMaterial}
          />
        </>
      )}

      {style === 'butterflywand' && (
        <group position={[0, topperY, 0]}>
          {[-1, 1].map((side) => (
            <mesh
              key={side}
              geometry={side < 0 ? G.BUTTERFLY_WING_LEFT : G.BUTTERFLY_WING_RIGHT}
              scale={[0.36, 0.36, 0.36]}
              castShadow
            >
              <meshPhysicalMaterial
                color={outfit.dressColor}
                emissive={outfit.dressColor}
                emissiveIntensity={0.16}
                roughness={0.28}
                transparent
                opacity={0.9}
                depthWrite={false}
                side={THREE.DoubleSide}
                clearcoat={0.4}
                clearcoatRoughness={0.3}
              />
            </mesh>
          ))}
          <mesh position={[0, 0, 0.035]} material={gemMaterial}>
            <sphereGeometry args={[0.035, 20, 16]} />
          </mesh>
        </group>
      )}

      {style === 'moonstaff' && (
        <>
          <mesh
            geometry={G.STAFF_MOON}
            position={[0, topperY, 0]}
            material={MAGIC_GOLD_MATERIAL}
            castShadow
          />
          <mesh position={[0.018, topperY, 0.03]} material={gemMaterial}>
            <sphereGeometry args={[0.037, 22, 18]} />
          </mesh>
          <mesh position={[0.035, topperY + 0.06, 0.035]}>
            <octahedronGeometry args={[0.021, 0]} />
            <meshBasicMaterial color="#fff8d4" toneMapped={false} />
          </mesh>
        </>
      )}

      {/* Soft hanging ribbons below the topper */}
      {[-1, 1].map((side) => (
        <mesh
          key={`ribbon-${side}`}
          position={[side * 0.037, topperY - 0.19, -0.02]}
          rotation={[0.12, 0, side * 0.22]}
          scale={[0.58, 0.95, 0.3]}
          castShadow
        >
          <capsuleGeometry args={[0.03, 0.17, 8, 12]} />
          <meshPhysicalMaterial
            color={outfit.accentColor}
            roughness={0.4}
            sheen={0.5}
            sheenColor="#ffffff"
          />
        </mesh>
      ))}

      {/* A tiny orbit of hand-made sparkles */}
      <group ref={sparkleRef} position={[0, topperY + 0.02, 0]}>
        {G.MAGIC_SPARKLES.map(([x, y, z], index) => (
          <mesh key={index} position={[x, y, z]}>
            <octahedronGeometry args={[index % 2 === 0 ? 0.019 : 0.012, 0]} />
            <meshBasicMaterial
              color={index % 2 === 0 ? '#fff6c9' : outfit.accentColor}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/*  The doll                                                                  */
/* -------------------------------------------------------------------------- */

interface AnimationState {
  spinBase: number;
  spinStart: number;
  spinElapsed: number;
  spinActive: boolean;
  spinDuration: number;
  hopElapsed: number;
  hopDuration: number;
  armLift: number;
  inspectLift: number;
  nextBlink: number;
  blinkStart: number;
  secondBlinkStart: number;
}

export function Doll({ outfit, celebrateTrigger, inspectJewelry = false }: DollProps) {
  const rootRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const leftWingRef = useRef<THREE.Group>(null);
  const rightWingRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const magicRef = useRef<THREE.Group>(null);
  const skirtRef = useRef<THREE.Group>(null);

  const anim = useRef<AnimationState>({
    spinBase: 0,
    spinStart: 0,
    spinElapsed: 1,
    spinActive: false,
    spinDuration: 1.45,
    hopElapsed: 1,
    hopDuration: 0.72,
    armLift: 0,
    inspectLift: 0,
    nextBlink: 1.8,
    blinkStart: -10,
    secondBlinkStart: -10
  }).current;

  useEffect(() => {
    if (celebrateTrigger <= 0) return;
    const currentSpin = anim.spinActive
      ? anim.spinStart +
        easeInOutCubic(Math.min(1, anim.spinElapsed / anim.spinDuration)) * TAU
      : anim.spinBase;
    anim.spinStart = currentSpin;
    anim.spinElapsed = 0;
    anim.spinActive = true;
    // If a hop is already in the air, let it finish instead of snapping to
    // the ground on a rapid second tap.
    if (anim.hopElapsed >= anim.hopDuration) anim.hopElapsed = 0;
  }, [celebrateTrigger, anim]);

  const fabricTexture = useMemo(
    () => getFabricTexture(outfit.dressColor, outfit.accentColor, outfit.pattern),
    [outfit.dressColor, outfit.accentColor, outfit.pattern]
  );

  const clothMaterial = useFreshMaterial(
    () =>
      new THREE.MeshPhysicalMaterial({
        map: fabricTexture ?? undefined,
        color: fabricTexture ? '#ffffff' : outfit.dressColor,
        bumpMap: fabricTexture ?? undefined,
        bumpScale: 0.012,
        roughness: 0.67,
        sheen: 0.42,
        sheenColor: new THREE.Color('#fff3fa'),
        sheenRoughness: 0.72,
        clearcoat: 0.045,
        clearcoatRoughness: 0.62,
        side: THREE.DoubleSide
      }),
    [fabricTexture, outfit.dressColor]
  );

  const accentMaterial = useFreshMaterial(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: outfit.accentColor,
        roughness: 0.49,
        sheen: 0.48,
        sheenColor: new THREE.Color('#ffffff'),
        sheenRoughness: 0.62,
        clearcoat: 0.06,
        side: THREE.DoubleSide
      }),
    [outfit.accentColor]
  );

  const solidDressMaterial = useFreshMaterial(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: outfit.dressColor,
        roughness: 0.62,
        sheen: 0.42,
        sheenColor: new THREE.Color('#fff3fa'),
        sheenRoughness: 0.7,
        clearcoat: 0.04,
        side: THREE.DoubleSide
      }),
    [outfit.dressColor]
  );

  const hairMaterial = useFreshMaterial(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: outfit.hairColor,
        roughness: 0.42,
        clearcoat: 0.28,
        clearcoatRoughness: 0.36,
        sheen: 0.42,
        sheenColor: new THREE.Color('#fff4fa'),
        sheenRoughness: 0.55,
        side: THREE.DoubleSide
      }),
    [outfit.hairColor]
  );

  const irisTexture = useMemo(() => getIrisTexture(outfit.eyeColor), [outfit.eyeColor]);

  const jewelryMaterial = useFreshMaterial(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: outfit.jewelryColor,
        metalness: 0.68,
        roughness: 0.23,
        clearcoat: 0.32,
        clearcoatRoughness: 0.24
      }),
    [outfit.jewelryColor]
  );

  const glassesMaterial = useFreshMaterial(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: outfit.glassesColor,
        metalness: 0.55,
        roughness: 0.27,
        clearcoat: 0.35,
        clearcoatRoughness: 0.22
      }),
    [outfit.glassesColor]
  );

  const tulleAccentMaterial = useFreshMaterial(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: outfit.accentColor,
        roughness: 0.35,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
        side: THREE.DoubleSide,
        sheen: 0.7,
        sheenColor: new THREE.Color('#ffffff'),
        sheenRoughness: 0.35
      }),
    [outfit.accentColor]
  );

  const tulleColorMaterial = useFreshMaterial(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: outfit.dressColor,
        roughness: 0.36,
        transparent: true,
        opacity: 0.28,
        depthWrite: false,
        side: THREE.DoubleSide,
        sheen: 0.7,
        sheenColor: new THREE.Color('#ffffff'),
        sheenRoughness: 0.35
      }),
    [outfit.dressColor]
  );

  const glowTexture = useMemo(createGlowTexture, []);
  const makeupLook = MAKEUP_LOOKS[outfit.makeup];

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // ------------------------------------------------------------------
    // Root motion: continuous twirl that never snaps back to zero
    // ------------------------------------------------------------------
    let spinAngle = anim.spinBase;
    let celebrate = 0;

    if (anim.spinActive) {
      anim.spinElapsed = Math.min(anim.spinDuration, anim.spinElapsed + dt);
      const p = anim.spinElapsed / anim.spinDuration;
      spinAngle = anim.spinStart + easeInOutCubic(p) * TAU;
      celebrate = Math.sin(Math.PI * p);
      if (p >= 1) {
        anim.spinBase = anim.spinStart + TAU;
        anim.spinActive = false;
        spinAngle = anim.spinBase;
        celebrate = 0;
      }
    }

    let hop = 0;
    if (anim.hopElapsed < anim.hopDuration) {
      anim.hopElapsed = Math.min(anim.hopDuration, anim.hopElapsed + dt);
      hop = Math.sin(Math.PI * (anim.hopElapsed / anim.hopDuration)) * 0.17;
    }

    if (rootRef.current) {
      rootRef.current.position.y = Math.sin(t * 1.9) * 0.013 + hop;
      rootRef.current.rotation.y = spinAngle + Math.sin(t * 0.62) * 0.032;
    }

    // Arms follow the celebration smoothly instead of jumping between poses.
    anim.armLift = THREE.MathUtils.damp(anim.armLift, celebrate, 7.5, dt);
    anim.inspectLift = THREE.MathUtils.damp(anim.inspectLift, inspectJewelry ? 1 : 0, 6.5, dt);
    const armSwing = Math.sin(t * 1.9) * 0.042;
    if (leftArmRef.current) {
      leftArmRef.current.rotation.z =
        -ARM_REST_ANGLE - armSwing - anim.armLift * 0.58 - anim.inspectLift * 0.2;
      leftArmRef.current.rotation.x = -0.07 - anim.inspectLift * 0.42;
    }
    if (rightArmRef.current) {
      rightArmRef.current.rotation.z =
        ARM_REST_ANGLE + armSwing + anim.armLift * 0.58 + anim.inspectLift * 0.2;
      rightArmRef.current.rotation.x = -0.07 - anim.inspectLift * 0.42;
    }
    if (magicRef.current) {
      // Keep the wand angled outward while the arm lifts during a twirl.
      magicRef.current.rotation.z =
        -0.68 - anim.armLift * 0.48 - anim.inspectLift * 0.2;
    }

    // A soft, slightly delayed head tilt.
    if (headRef.current) {
      const targetZ = Math.sin(t * 1.18) * 0.04 + Math.sin(t * 0.42) * 0.012;
      const targetX = Math.sin(t * 0.93 + 0.4) * 0.02;
      headRef.current.rotation.z = THREE.MathUtils.damp(
        headRef.current.rotation.z,
        targetZ,
        3.5,
        dt
      );
      headRef.current.rotation.x = THREE.MathUtils.damp(
        headRef.current.rotation.x,
        targetX,
        3.2,
        dt
      );
      headRef.current.rotation.y = THREE.MathUtils.damp(
        headRef.current.rotation.y,
        Math.sin(t * 0.55) * 0.045,
        2.6,
        dt
      );
    }

    // Skirt sway pivots at the waist and flares gently during a twirl.
    if (skirtRef.current) {
      skirtRef.current.rotation.z = THREE.MathUtils.damp(
        skirtRef.current.rotation.z,
        Math.sin(t * 1.2 + 0.45) * 0.016,
        4.2,
        dt
      );
      skirtRef.current.rotation.x = THREE.MathUtils.damp(
        skirtRef.current.rotation.x,
        Math.sin(t * 0.94) * 0.011,
        4.2,
        dt
      );
      const flare = 1 + anim.armLift * 0.075 + Math.sin(t * 1.55) * 0.006;
      skirtRef.current.scale.set(flare, 1 - anim.armLift * 0.012, flare);
    }

    // Natural blinking: short close, quick hold, slower open, occasional double blink.
    if (t > anim.nextBlink) {
      anim.blinkStart = t;
      anim.secondBlinkStart = Math.random() < 0.22 ? t + 0.27 : -10;
      anim.nextBlink = t + 2.8 + Math.random() * 2.8;
    }
    const blinkAt = (start: number) => {
      const bt = t - start;
      if (bt < 0 || bt >= 0.24) return 0;
      const p = bt / 0.24;
      return p < 0.42 ? smooth01(p / 0.42) : 1 - smooth01((p - 0.42) / 0.58);
    };
    const closed = Math.max(blinkAt(anim.blinkStart), blinkAt(anim.secondBlinkStart));
    const eyeScaleY = 1 - closed * 0.9;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = eyeScaleY;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = eyeScaleY;

    // Airy wing flutter with a little extra lift during the twirl.
    const flutter = Math.sin(t * 5.4) * 0.13 + anim.armLift * 0.18;
    if (leftWingRef.current) leftWingRef.current.rotation.y = 0.22 + flutter;
    if (rightWingRef.current) rightWingRef.current.rotation.y = -0.22 - flutter;
  });

  const isBlouseBodice =
    outfit.dressStyle === 'pinafore' || outfit.dressStyle === 'sailor';

  const bodiceGeometry =
    outfit.dressStyle === 'pinafore'
      ? G.BODICE_PINAFORE_GEO
      : outfit.dressStyle === 'sailor'
        ? G.BODICE_SAILOR_GEO
        : G.BODICE_STANDARD_GEO;

  const sleeveMaterial = isBlouseBodice ? WHITE_FABRIC_MATERIAL : clothMaterial;

  return (
    <group ref={rootRef}>
      <Shoes outfit={outfit} />

      {/* ==================== NECK & SHOULDERS ==================== */}
      <mesh geometry={G.SHOULDER_YOKE} material={SKIN_MATERIAL} castShadow receiveShadow />
      <mesh
        position={[0, 1.17, 0]}
        material={SKIN_MATERIAL}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.073, 0.085, 0.14, 24]} />
      </mesh>

      {/* ==================== ARMS ==================== */}
      {[-1, 1].map((side) => {
        const ref = side < 0 ? leftArmRef : rightArmRef;
        return (
          <group
            key={side}
            ref={ref}
            position={[side * 0.25, 1.07, 0]}
            rotation={[-0.07, 0, side * ARM_REST_ANGLE]}
          >
            <mesh
              geometry={G.PUFF_SLEEVE}
              material={sleeveMaterial}
              position={[side * 0.01, -0.02, 0]}
              castShadow
              receiveShadow
            />
            <mesh
              position={[side * 0.01, -0.102, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              material={accentMaterial}
              castShadow
            >
              <torusGeometry args={[0.081, 0.014, 10, 28]} />
            </mesh>
            <mesh
              position={[0, -0.21, 0]}
              material={SKIN_MATERIAL}
              castShadow
              receiveShadow
            >
              <capsuleGeometry args={[0.053, 0.24, 10, 20]} />
            </mesh>
            {/* Sculpted mitten chibi hand with tiny thumb bud */}
            <group position={[0, -0.365, 0]}>
              <mesh material={SKIN_MATERIAL} scale={[0.96, 1.06, 0.92]} castShadow receiveShadow>
                <sphereGeometry args={[0.063, 22, 18]} />
              </mesh>
              <mesh
                position={[side * -0.044, 0.012, 0.032]}
                rotation={[0.2, 0, side * 0.55]}
                material={SKIN_MATERIAL}
                castShadow
              >
                <capsuleGeometry args={[0.02, 0.028, 8, 12]} />
              </mesh>
            </group>
            <ArmJewelry outfit={outfit} metalMaterial={jewelryMaterial} />
            {side === 1 && outfit.magicItem !== 'none' && (
              <group ref={magicRef} position={[0, -0.365, 0]} rotation={[0, 0, -0.68]}>
                <MagicProp outfit={outfit} />
              </group>
            )}
          </group>
        );
      })}

      <Necklace outfit={outfit} metalMaterial={jewelryMaterial} />

      {/* ==================== BODICE ==================== */}
      <mesh
        geometry={bodiceGeometry}
        material={isBlouseBodice ? WHITE_FABRIC_MATERIAL : clothMaterial}
        castShadow
        receiveShadow
      />

      {outfit.dressStyle !== 'sailor' && (
        <mesh
          position={[0, 1.127, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          material={accentMaterial}
          castShadow
        >
          <torusGeometry args={[0.17, 0.018, 12, 52]} />
        </mesh>
      )}

      {/* Ball gown: pearl buttons down the front */}
      {outfit.dressStyle === 'ballgown' && (
        <>
          {[
            [1.065, 0.208],
            [1.005, 0.212],
            [0.945, 0.203]
          ].map(([y, z]) => (
            <mesh key={y} position={[0, y, z]} castShadow>
              <sphereGeometry args={[0.018, 16, 12]} />
              <meshPhysicalMaterial
                color="#fff8e8"
                roughness={0.25}
                clearcoat={0.45}
                clearcoatRoughness={0.2}
              />
            </mesh>
          ))}
          <WaistBow color={outfit.accentColor} />
        </>
      )}

      {/* Cake dress: little sugar pearls on the bodice */}
      {outfit.dressStyle === 'cake' && (
        <>
          {[
            [1.07, 0.207],
            [1.02, 0.21]
          ].map(([y, z]) => (
            <mesh key={y} position={[0, y, z]} castShadow>
              <sphereGeometry args={[0.022, 16, 12]} />
              <meshPhysicalMaterial color={outfit.accentColor} roughness={0.3} sheen={0.4} sheenColor="#ffffff" />
            </mesh>
          ))}
        </>
      )}

      {/* Pinafore: fitted bib, straps and gold buttons */}
      {outfit.dressStyle === 'pinafore' && (
        <>
          <mesh geometry={G.PINAFORE_BIB} material={clothMaterial} castShadow receiveShadow />
          {G.PINAFORE_STRAPS.map((geometry, index) => (
            <mesh key={index} geometry={geometry} material={clothMaterial} castShadow />
          ))}
          {[
            [-0.084, 1.005, 0.199],
            [0.084, 1.005, 0.199],
            [-0.09, 0.928, 0.188],
            [0.09, 0.928, 0.188]
          ].map(([x, y, z]) => (
            <mesh key={`${x}-${y}`} position={[x, y, z]} castShadow>
              <sphereGeometry args={[0.021, 16, 12]} />
              <meshPhysicalMaterial color="#ffd24c" metalness={0.4} roughness={0.24} clearcoat={0.25} />
            </mesh>
          ))}
        </>
      )}

      {/* Tutu: a little crystal heart on the chest */}
      {outfit.dressStyle === 'tutu' && (
        <>
          <mesh position={[0, 1.005, 0.2]} rotation={[0, 0, Math.PI / 4]} castShadow>
            <boxGeometry args={[0.064, 0.064, 0.02]} />
            <meshPhysicalMaterial
              color="#ffe066"
              emissive="#ffd43b"
              emissiveIntensity={0.28}
              roughness={0.16}
              metalness={0.35}
              clearcoat={0.35}
            />
          </mesh>
          <WaistBow color={outfit.accentColor} />
        </>
      )}

      {/* Sailor: shawl collar with a crisp white stripe and ribbon bow */}
      {outfit.dressStyle === 'sailor' && (
        <>
          <mesh geometry={G.SAILOR_COLLAR_GEO} material={solidDressMaterial} castShadow receiveShadow />
          <mesh geometry={G.SAILOR_COLLAR_BAND_GEO} material={WHITE_FABRIC_MATERIAL} castShadow />
          <group position={[0, 0.99, 0.21]} rotation={[0.06, 0, 0]}>
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[side * 0.06, 0.012, 0.01]}
                rotation={[0, 0, side * -0.25]}
                scale={[1.18, 0.78, 0.5]}
                castShadow
              >
                <sphereGeometry args={[0.055, 20, 14]} />
                <meshPhysicalMaterial
                  color={SAILOR_BOW}
                  roughness={0.38}
                  sheen={0.45}
                  sheenColor="#ffffff"
                  clearcoat={0.08}
                />
              </mesh>
            ))}
            <mesh position={[0, 0.006, 0.03]} castShadow>
              <sphereGeometry args={[0.033, 16, 12]} />
              <meshPhysicalMaterial color="#fffaf2" roughness={0.3} sheen={0.3} sheenColor="#ffffff" />
            </mesh>
            {[-1, 1].map((side) => (
              <mesh
                key={side}
                position={[side * 0.048, -0.08, 0.004]}
                rotation={[0.08, 0, side * 0.22]}
                scale={[0.55, 0.95, 0.32]}
                castShadow
              >
                <capsuleGeometry args={[0.031, 0.105, 8, 12]} />
                <meshPhysicalMaterial color={SAILOR_BOW} roughness={0.4} sheen={0.4} sheenColor="#ffffff" />
              </mesh>
            ))}
          </group>
        </>
      )}

      {/* Waist seam covered by a soft band */}
      <mesh position={[0, 0.808, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[0.167, 0.023, 12, 56]} />
        <primitive
          object={outfit.dressStyle === 'pinafore' ? WHITE_FABRIC_MATERIAL : accentMaterial}
          attach="material"
        />
      </mesh>

      {/* ==================== SKIRTS ==================== */}
      <group ref={skirtRef} position={[0, 0.807, 0]}>
        <group position={[0, -0.807, 0]}>
          {outfit.dressStyle === 'ballgown' && (
            <>
              <mesh geometry={G.SKIRT_BALL_GEO} material={clothMaterial} castShadow receiveShadow />
              <mesh
                geometry={G.SKIRT_BALL_TULLE_GEO}
                material={tulleAccentMaterial}
                renderOrder={2}
              />
              <mesh
                geometry={G.SKIRT_BALL_HEM_GEO}
                material={accentMaterial}
                castShadow
                receiveShadow
              />
            </>
          )}

          {outfit.dressStyle === 'cake' && (
            <>
              <mesh geometry={G.CAKE_BOTTOM_GEO} material={clothMaterial} castShadow receiveShadow />
              <mesh geometry={G.CAKE_BOTTOM_HEM_GEO} material={accentMaterial} castShadow />
              <mesh geometry={G.CAKE_MID_GEO} material={accentMaterial} castShadow receiveShadow />
              <mesh geometry={G.CAKE_MID_HEM_GEO} material={clothMaterial} castShadow />
              <mesh geometry={G.CAKE_TOP_GEO} material={clothMaterial} castShadow receiveShadow />
              <mesh geometry={G.CAKE_TOP_HEM_GEO} material={accentMaterial} castShadow />
            </>
          )}

          {outfit.dressStyle === 'pinafore' && (
            <>
              <mesh geometry={G.SKIRT_PINAFORE_GEO} material={clothMaterial} castShadow receiveShadow />
              <mesh geometry={G.SKIRT_PINAFORE_HEM_GEO} material={accentMaterial} castShadow />
              <mesh
                geometry={G.PINAFORE_POCKET}
                material={accentMaterial}
                castShadow
                receiveShadow
              />
              {[-0.063, 0.063].map((x) => (
                <mesh key={x} position={[x, 0.571, 0.291]} castShadow>
                  <sphereGeometry args={[0.017, 14, 12]} />
                  <meshPhysicalMaterial color="#ffd24c" metalness={0.35} roughness={0.25} />
                </mesh>
              ))}
            </>
          )}

          {outfit.dressStyle === 'tutu' && (
            <>
              <mesh geometry={G.TUTU_BASE_GEO} material={clothMaterial} castShadow receiveShadow />
              <mesh geometry={G.TUTU_BASE_HEM_GEO} material={accentMaterial} castShadow />
              <mesh geometry={G.TUTU_LAYER_C_GEO} material={tulleColorMaterial} renderOrder={1} />
              <mesh geometry={G.TUTU_LAYER_A_GEO} material={tulleAccentMaterial} renderOrder={2} />
              <mesh geometry={G.TUTU_LAYER_B_GEO} material={TULLE_WHITE_MATERIAL} renderOrder={3} />
            </>
          )}

          {outfit.dressStyle === 'sailor' && (
            <>
              <mesh geometry={G.SKIRT_SAILOR_GEO} material={clothMaterial} castShadow receiveShadow />
              <mesh geometry={G.SKIRT_SAILOR_HEM_GEO} material={WHITE_FABRIC_MATERIAL} castShadow />
            </>
          )}
        </group>
      </group>

      <BackAccessories
        outfit={outfit}
        leftWingRef={leftWingRef}
        rightWingRef={rightWingRef}
      />

      {/* ==================== HEAD & FACE ==================== */}
      <group ref={headRef} position={[0, 1.56, 0]}>
        <mesh geometry={G.HEAD} material={SKIN_MATERIAL} castShadow receiveShadow />

        {/* Ears with inner shading & cute pearl stud earrings */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.409, -0.03, -0.02]}>
            <mesh material={SKIN_MATERIAL} castShadow>
              <sphereGeometry args={[0.065, 22, 18]} />
            </mesh>
            <mesh position={[side * 0.018, -0.004, 0.04]} scale={[0.6, 0.72, 0.35]}>
              <sphereGeometry args={[0.038, 14, 12]} />
              <meshStandardMaterial color="#f2bba2" roughness={0.75} />
            </mesh>
            {(outfit.necklace !== 'none' ||
              outfit.bracelet !== 'none' ||
              outfit.ring !== 'none') && (
              <mesh position={[side * 0.018, -0.056, 0.024]} material={PEARL_MATERIAL} castShadow>
                <sphereGeometry args={[0.02, 14, 12]} />
              </mesh>
            )}
          </group>
        ))}

        {/* Soft eyeshadow, tinted by the selected makeup look */}
        {[-1, 1].map((side) => (
          <mesh
            key={`eyeshadow-${side}`}
            position={[side * 0.153, 0.05, 0.387]}
            rotation={[-0.16, side * 0.3, 0]}
            renderOrder={1}
          >
            <planeGeometry args={[0.15, 0.064]} />
            <meshBasicMaterial
              map={glowTexture}
              color={makeupLook.eyeshadow}
              transparent
              opacity={makeupLook.eyeshadowOpacity}
              depthWrite={false}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Luminous BJD Eyes: glossy sclera, jewel-gradient iris, clearcoat cornea, catchlights & curled lashes */}
        {[-1, 1].map((side) => {
          const eyeRef = side < 0 ? leftEyeRef : rightEyeRef;
          return (
            <group
              key={side}
              ref={eyeRef}
              position={[side * 0.152, -0.035, 0.371]}
              rotation={[0, side * 0.3, 0]}
            >
              {/* Sclera */}
              <mesh scale={[0.079, 0.098, 0.024]}>
                <sphereGeometry args={[1, 36, 26, -Math.PI / 2]} />
                <meshPhysicalMaterial
                  color="#fffbfa"
                  roughness={0.22}
                  clearcoat={0.6}
                  clearcoatRoughness={0.14}
                />
              </mesh>
              {/* Detailed BJD Jewel-Gradient Iris */}
              <mesh position={[0, -0.005, 0.025]} scale={[0.062, 0.081, 1]}>
                <circleGeometry args={[1, 40]} />
                <meshStandardMaterial
                  map={irisTexture}
                  roughness={0.18}
                  metalness={0.05}
                />
              </mesh>
              {/* Glossy transparent cornea dome for studio catchlight reflections */}
              <mesh position={[0, -0.004, 0.015]} scale={[0.064, 0.083, 0.022]}>
                <sphereGeometry args={[1, 28, 22, -Math.PI / 2]} />
                <meshPhysicalMaterial
                  color="#ffffff"
                  transparent
                  opacity={0.16}
                  roughness={0.04}
                  clearcoat={1}
                  clearcoatRoughness={0.04}
                  depthWrite={false}
                />
              </mesh>
              {/* Primary & secondary crisp anime catchlights */}
              <mesh position={[-0.022, 0.028, 0.038]}>
                <sphereGeometry args={[0.02, 16, 12]} />
                <meshBasicMaterial color="#ffffff" toneMapped={false} />
              </mesh>
              <mesh position={[0.02, -0.022, 0.036]}>
                <sphereGeometry args={[0.01, 12, 10]} />
                <meshBasicMaterial color="#fff6fc" toneMapped={false} />
              </mesh>
              <mesh position={[0.024, 0.032, 0.037]}>
                <sphereGeometry args={[0.0065, 10, 8]} />
                <meshBasicMaterial color="#ffffff" toneMapped={false} />
              </mesh>
              {/* Upper lash line */}
              <mesh position={[0, 0.011, 0.033]} rotation={[0.08, 0, 0]}>
                <torusGeometry args={[0.086, 0.008, 8, 32, Math.PI]} />
                <meshStandardMaterial color="#2d1c33" roughness={0.35} />
              </mesh>
              {/* Delicate curled outer-corner eyelashes */}
              <mesh
                position={[side * 0.088, 0.026, 0.033]}
                rotation={[0, 0, side * -0.58]}
              >
                <capsuleGeometry args={[0.0048, 0.026, 6, 10]} />
                <meshStandardMaterial color="#2d1c33" roughness={0.35} />
              </mesh>
              <mesh
                position={[side * 0.082, 0.048, 0.032]}
                rotation={[0, 0, side * -0.34]}
              >
                <capsuleGeometry args={[0.004, 0.022, 6, 10]} />
                <meshStandardMaterial color="#2d1c33" roughness={0.35} />
              </mesh>
              {/* Subtle soft double-eyelid crease */}
              <mesh position={[0, 0.036, 0.028]} rotation={[0.14, 0, 0]}>
                <torusGeometry args={[0.082, 0.0032, 8, 28, Math.PI * 0.78]} />
                <meshStandardMaterial color="#e2a896" transparent opacity={0.55} roughness={0.7} />
              </mesh>
            </group>
          );
        })}

        {/* Eyebrows */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.15, 0.094, 0.371]}
            rotation={[0.1, side * 0.3, side * -0.12]}
          >
            <torusGeometry args={[0.041, 0.0075, 10, 24, Math.PI * 0.84]} />
            <meshStandardMaterial color={outfit.hairColor} roughness={0.58} />
          </mesh>
        ))}

        {/* Soft, gradient blush */}
        {[-1, 1].map((side) => (
          <mesh
            key={side}
            position={[side * 0.24, -0.116, 0.333]}
            rotation={[0, side * 0.56, 0]}
            renderOrder={1}
          >
            <planeGeometry args={[0.15, 0.092]} />
            <meshBasicMaterial
              map={glowTexture}
              color={makeupLook.blush}
              transparent
              depthWrite={false}
              opacity={makeupLook.blushOpacity}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Tiny sparkles around the eyes for the glittery looks */}
        {makeupLook.glitter &&
          [-1, 1].map((side) => (
            <group key={`glitter-${side}`}>
              {GLITTER_POINTS.map(([x, y, z, size], index) => (
                <mesh key={index} position={[side * x, y, z]}>
                  <octahedronGeometry args={[size, 0]} />
                  <meshBasicMaterial color={makeupLook.glitter} toneMapped={false} />
                </mesh>
              ))}
            </group>
          ))}

        {/* Sculpted little nose: a soft bridge and a slightly raised tip */}
        <mesh
          position={[0, -0.05, 0.405]}
          rotation={[-0.28, 0, 0]}
          material={SKIN_MATERIAL}
          castShadow
        >
          <capsuleGeometry args={[0.011, 0.045, 10, 18]} />
        </mesh>
        <mesh position={[0, -0.086, 0.421]} scale={[1.1, 0.86, 1.05]} castShadow>
          <sphereGeometry args={[0.02, 22, 16]} />
          <meshPhysicalMaterial
            color="#f8c1a9"
            roughness={0.58}
            clearcoat={0.07}
            clearcoatRoughness={0.55}
          />
        </mesh>

        {/* Sweet smile */}
        <mesh position={[0, -0.149, 0.398]} rotation={[0.12, 0, Math.PI]}>
          <torusGeometry args={[0.052, 0.011, 12, 36, Math.PI]} />
          <meshPhysicalMaterial
            color={outfit.lipColor}
            roughness={0.42}
            clearcoat={0.22}
            clearcoatRoughness={0.32}
          />
        </mesh>
        <mesh position={[0, -0.183, 0.395]} scale={[1, 0.36, 0.45]}>
          <sphereGeometry args={[0.04, 22, 16]} />
          <meshPhysicalMaterial
            color={outfit.lipColor}
            roughness={0.38}
            clearcoat={0.3}
            clearcoatRoughness={0.28}
          />
        </mesh>

        <Hair outfit={outfit} material={hairMaterial} />
        <Headwear outfit={outfit} />
        <Glasses outfit={outfit} frameMaterial={glassesMaterial} />
      </group>
    </group>
  );
}
