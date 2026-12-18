import { forwardRef, useImperativeHandle, useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, ContactShadows, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { OutfitState, THEME_CONFIGS } from '../types/wardrobe';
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
  trimColor
}: {
  mainColor: string;
  trimColor: string;
}) {
  return (
    <group position={[0, -0.13, 0]}>
      {/* Main Podium Cylinder */}
      <mesh receiveShadow castShadow>
        <cylinderGeometry args={[0.92, 1.02, 0.26, 40]} />
        <meshStandardMaterial color={mainColor} roughness={0.4} />
      </mesh>
      {/* Top Cushion Pad */}
      <mesh position={[0, 0.132, 0]} receiveShadow>
        <cylinderGeometry args={[0.84, 0.86, 0.03, 36]} />
        <meshStandardMaterial color={trimColor} roughness={0.5} />
      </mesh>
      {/* Cute Decorative Pearl Rim */}
      {Array.from({ length: 16 }).map((_, i) => {
        const angle = (i / 16) * Math.PI * 2;
        return (
          <mesh
            key={i}
            position={[Math.cos(angle) * 0.92, 0.1, Math.sin(angle) * 0.92]}
          >
            <sphereGeometry args={[0.048, 12, 12]} />
            <meshStandardMaterial color={trimColor} roughness={0.3} />
          </mesh>
        );
      })}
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
          // The canvas is transparent because the gradient lives in CSS.
          // Composite the current stage backdrop into the saved photo too.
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
          glow.addColorStop(0, 'rgba(255,255,255,0.5)');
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
          background: `radial-gradient(circle at 50% 38%, rgba(255,255,255,0.38) 0%, rgba(255,255,255,0) 56%), linear-gradient(180deg, ${theme.bgTop} 0%, ${theme.bgBottom} 100%)`
        }}
      >
        <Canvas
          shadows="soft"
          dpr={[1, 1.75]}
          camera={{ position: [0, 1.55, 5.85], fov: 34, near: 0.1, far: 30 }}
          gl={{ preserveDrawingBuffer: true, antialias: true, alpha: true }}
          onCreated={({ gl }) => {
            canvasRef.current = gl.domElement;
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1;
          }}
        >
          {/* Soft, flattering toy-box lighting */}
          <ambientLight intensity={0.6} color={theme.lightColor} />
          <hemisphereLight args={[theme.lightColor, theme.floorColor, 0.2]} />
          <directionalLight
            position={[3.5, 5.5, 4.5]}
            intensity={1.15}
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
            position={[-3.5, 3, -2.5]}
            intensity={0.45}
            color="#ffe6f5"
          />
          <pointLight position={[0, 2.5, 2]} intensity={0.28} color="#ffffff" />

          {/* Floating Dreamy Sparkles */}
          <Sparkles
            count={28}
            scale={[4.2, 3.2, 4.0]}
            position={[0, 1.3, 0]}
            size={2.2}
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
            />
            <ContactShadows
              position={[0, 0.01, 0]}
              opacity={0.22}
              scale={2.05}
              blur={2.5}
              far={2.5}
              color="#7a4c6e"
              resolution={256}
              frames={1}
            />
          </group>

          {/* Kid-friendly 360° Touch Rotation */}
          <OrbitControls
            enablePan={false}
            enableZoom={true}
            minDistance={2.5}
            maxDistance={5.2}
            minPolarAngle={Math.PI * 0.25}
            maxPolarAngle={Math.PI * 0.56}
            target={[0, 0.065, 0]}
            rotateSpeed={0.85}
          />
        </Canvas>
      </div>
    );
  }
);
