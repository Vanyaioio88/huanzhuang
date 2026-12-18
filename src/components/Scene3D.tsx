import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  OrbitControls,
  Sparkles
} from '@react-three/drei';
import * as THREE from 'three';
import { OutfitState, THEME_CONFIGS, ThemeStyle } from '../types/wardrobe';
import { Doll } from './Doll';
import { SparkleBurst } from './SparkleBurst';

export interface Scene3DHandle {
  capturePhoto: () => string | null;
}

interface Scene3DProps {
  outfit: OutfitState;
  celebrateTrigger: number;
  inspectJewelry?: boolean;
}

function StagePodium({
  mainColor,
  trimColor,
  sparkleColor
}: {
  mainColor: string;
  trimColor: string;
  sparkleColor: string;
}) {
  return (
    <group position={[0, -0.13, 0]}>
      {/* Lower scalloped music-box base */}
      <mesh position={[0, -0.055, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[1.02, 1.12, 0.14, 48]} />
        <meshPhysicalMaterial
          color={mainColor}
          roughness={0.34}
          clearcoat={0.28}
          clearcoatRoughness={0.25}
          sheen={0.3}
          sheenColor="#ffffff"
        />
      </mesh>

      {/* Main Podium Cylinder */}
      <mesh position={[0, 0.03, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[0.91, 0.99, 0.2, 48]} />
        <meshPhysicalMaterial
          color={mainColor}
          roughness={0.32}
          clearcoat={0.32}
          clearcoatRoughness={0.24}
          sheen={0.35}
          sheenColor="#ffffff"
        />
      </mesh>

      {/* Gold filigree trim rings */}
      <mesh position={[0, 0.125, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.905, 0.014, 12, 64]} />
        <meshPhysicalMaterial
          color="#ffe082"
          metalness={0.78}
          roughness={0.2}
          clearcoat={0.4}
        />
      </mesh>
      <mesh position={[0, -0.06, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.055, 0.012, 12, 64]} />
        <meshPhysicalMaterial
          color="#ffe082"
          metalness={0.78}
          roughness={0.22}
          clearcoat={0.35}
        />
      </mesh>

      {/* Soft Velvet Top Cushion Pad */}
      <mesh position={[0, 0.134, 0]} receiveShadow>
        <cylinderGeometry args={[0.84, 0.87, 0.032, 44]} />
        <meshPhysicalMaterial
          color={trimColor}
          roughness={0.55}
          sheen={0.6}
          sheenColor="#ffffff"
          sheenRoughness={0.5}
        />
      </mesh>

      {/* Luminous Pearl Rim */}
      {Array.from({ length: 20 }).map((_, i) => {
        const angle = (i / 20) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.94, 0.095, Math.sin(angle) * 0.94]}
            castShadow
          >
            <sphereGeometry args={[0.042, 16, 14]} />
            <meshPhysicalMaterial
              color="#fffaf5"
              roughness={0.2}
              clearcoat={0.55}
              clearcoatRoughness={0.15}
              sheen={0.4}
              sheenColor="#ffffff"
            />
          </mesh>
        );
      })}

      {/* Subtle glowing fairy ring under the podium */}
      <mesh position={[0, -0.12, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.14, 1.32, 64]} />
        <meshBasicMaterial
          color={sparkleColor}
          transparent
          opacity={0.18}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function BackdropDecor({
  theme,
  sparkleColor
}: {
  theme: ThemeStyle;
  sparkleColor: string;
}) {
  const cloudColor = theme === 'starry' ? '#8c72c9' : '#ffffff';
  const cloudOpacity = theme === 'starry' ? 0.35 : 0.62;

  return (
    <group position={[0, 0.6, -2.6]}>
      {/* Soft floating pastel clouds */}
      <Float speed={1.2} rotationIntensity={0.05} floatIntensity={0.22}>
        <group position={[-1.9, 1.15, -0.2]} scale={0.9}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.36, 20, 16]} />
            <meshPhysicalMaterial
              color={cloudColor}
              transparent
              opacity={cloudOpacity}
              roughness={0.85}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[-0.28, -0.06, 0.04]}>
            <sphereGeometry args={[0.25, 18, 14]} />
            <meshPhysicalMaterial
              color={cloudColor}
              transparent
              opacity={cloudOpacity}
              roughness={0.85}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0.28, -0.05, 0.02]}>
            <sphereGeometry args={[0.27, 18, 14]} />
            <meshPhysicalMaterial
              color={cloudColor}
              transparent
              opacity={cloudOpacity}
              roughness={0.85}
              depthWrite={false}
            />
          </mesh>
        </group>
      </Float>

      <Float speed={1.0} rotationIntensity={0.06} floatIntensity={0.26}>
        <group position={[1.95, 0.85, -0.4]} scale={0.82}>
          <mesh position={[0, 0, 0]}>
            <sphereGeometry args={[0.34, 20, 16]} />
            <meshPhysicalMaterial
              color={cloudColor}
              transparent
              opacity={cloudOpacity}
              roughness={0.85}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[-0.25, -0.05, 0.03]}>
            <sphereGeometry args={[0.23, 18, 14]} />
            <meshPhysicalMaterial
              color={cloudColor}
              transparent
              opacity={cloudOpacity}
              roughness={0.85}
              depthWrite={false}
            />
          </mesh>
          <mesh position={[0.27, -0.06, 0.02]}>
            <sphereGeometry args={[0.24, 18, 14]} />
            <meshPhysicalMaterial
              color={cloudColor}
              transparent
              opacity={cloudOpacity}
              roughness={0.85}
              depthWrite={false}
            />
          </mesh>
        </group>
      </Float>

      {/* Delicate floating crystal stars */}
      {[
        [-1.35, 1.85, 0.1, 0.09],
        [1.45, 1.75, 0.0, 0.08],
        [-1.65, 0.15, 0.2, 0.065],
        [1.58, -0.05, 0.15, 0.07]
      ].map(([x, y, z, s], idx) => (
        <Float
          key={idx}
          speed={1.5 + idx * 0.25}
          rotationIntensity={0.4}
          floatIntensity={0.25}
        >
          <mesh position={[x, y, z]} scale={s}>
            <octahedronGeometry args={[1, 0]} />
            <meshPhysicalMaterial
              color={sparkleColor}
              emissive={sparkleColor}
              emissiveIntensity={0.45}
              roughness={0.18}
              clearcoat={0.6}
            />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

export const Scene3D = forwardRef<Scene3DHandle, Scene3DProps>(
  function Scene3D({ outfit, celebrateTrigger, inspectJewelry = false }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const theme = THEME_CONFIGS[outfit.theme];

    useImperativeHandle(ref, () => ({
      capturePhoto: () => {
        if (!canvasRef.current) return null;
        try {
          const source = canvasRef.current;
          const output = document.createElement('canvas');
          output.width = source.width;
          output.height = source.height;
          const ctx = output.getContext('2d');
          if (!ctx) return null;

          const gradient = ctx.createLinearGradient(0, 0, 0, output.height);
          gradient.addColorStop(0, theme.bgTop);
          gradient.addColorStop(1, theme.bgBottom);
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, output.width, output.height);

          const glow = ctx.createRadialGradient(
            output.width / 2,
            output.height * 0.36,
            0,
            output.width / 2,
            output.height * 0.42,
            output.width * 0.65
          );
          glow.addColorStop(0, 'rgba(255,255,255,0.55)');
          glow.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, output.width, output.height);

          ctx.drawImage(source, 0, 0);
          return output.toDataURL('image/png');
        } catch {
          return null;
        }
      }
    }));

    return (
      <div
        className="scene-wrapper"
        style={{
          background: `radial-gradient(circle at 50% 38%, rgba(255,255,255,0.46) 0%, rgba(255,255,255,0) 56%), linear-gradient(180deg, ${theme.bgTop} 0%, ${theme.bgBottom} 100%)`
        }}
      >
        <Canvas
          shadows="soft"
          dpr={[1, 2]}
          camera={{ position: [0, 1.55, 5.75], fov: 34, near: 0.1, far: 30 }}
          gl={{ preserveDrawingBuffer: true, antialias: true, alpha: true }}
          onCreated={({ gl }) => {
            canvasRef.current = gl.domElement;
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.04;
          }}
        >
          {/* Procedural Studio Softbox Environment for gleaming gold, pearls & glossy eyes */}
          <Environment resolution={256} frames={1}>
            <Lightformer
              form="ring"
              intensity={1.6}
              color="#fff9f2"
              scale={6}
              position={[0, 5, 2]}
              target={[0, 0.8, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.35}
              color="#ffe2f2"
              scale={[5, 4, 1]}
              position={[-4.5, 2.2, 2.5]}
              target={[0, 1, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.2}
              color="#e3f4ff"
              scale={[5, 4, 1]}
              position={[4.5, 2.2, 2.5]}
              target={[0, 1, 0]}
            />
            <Lightformer
              form="circle"
              intensity={2.1}
              color="#fff4db"
              scale={4}
              position={[0, 3.2, -4.5]}
              target={[0, 1.1, 0]}
            />
          </Environment>

          {/* Soft, flattering toy-studio 3-point lighting */}
          <ambientLight intensity={0.42} color={theme.lightColor} />
          <hemisphereLight args={[theme.lightColor, theme.floorColor, 0.35]} />
          <directionalLight
            position={[3.2, 5.2, 4.4]}
            intensity={1.08}
            color="#fffaf5"
            castShadow
            shadow-mapSize-width={2048}
            shadow-mapSize-height={2048}
            shadow-bias={-0.0003}
            shadow-normalBias={0.018}
            shadow-camera-near={1}
            shadow-camera-far={14}
            shadow-camera-left={-1.8}
            shadow-camera-right={1.8}
            shadow-camera-top={2.3}
            shadow-camera-bottom={-1.1}
          />
          <directionalLight
            position={[-3.4, 2.8, -2.6]}
            intensity={0.55}
            color="#ffe0f4"
          />
          <pointLight position={[0, 2.3, 2.2]} intensity={0.22} color="#ffffff" />

          {/* Dreamy floating clouds & twinkling stars */}
          <BackdropDecor theme={outfit.theme} sparkleColor={theme.sparkleColor} />

          {/* Floating Dreamy Sparkles */}
          <Sparkles
            count={34}
            scale={[4.2, 3.3, 4.0]}
            position={[0, 1.3, 0]}
            size={2.4}
            speed={0.32}
            color={theme.sparkleColor}
          />

          {/* The Doll + Stage */}
          <group position={[0, -0.82, 0]}>
            <Doll
              outfit={outfit}
              celebrateTrigger={celebrateTrigger}
              inspectJewelry={inspectJewelry}
            />
            <SparkleBurst trigger={celebrateTrigger} />
            <StagePodium
              mainColor={theme.podiumMain}
              trimColor={theme.podiumTrim}
              sparkleColor={theme.sparkleColor}
            />
            <ContactShadows
              position={[0, 0.01, 0]}
              opacity={0.24}
              scale={2.15}
              blur={2.4}
              far={2.5}
              color="#7a4c6e"
              resolution={256}
              frames={1}
            />
          </group>

          {/* Kid-friendly 360° Touch Rotation with silky damping */}
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            enableDamping={true}
            dampingFactor={0.07}
            minDistance={2.5}
            maxDistance={5.4}
            minPolarAngle={Math.PI * 0.24}
            maxPolarAngle={Math.PI * 0.56}
            target={[0, 0.07, 0]}
            rotateSpeed={0.85}
          />
        </Canvas>
      </div>
    );
  }
);
