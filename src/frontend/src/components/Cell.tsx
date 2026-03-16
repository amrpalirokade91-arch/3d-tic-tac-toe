import { useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import * as THREE from "three";

type Player = "X" | "O";
type CellValue = Player | null;

interface CellProps {
  index: number;
  value: CellValue;
  position: [number, number, number];
  isWinCell: boolean;
  gameState: "playing" | "won" | "draw";
  onClick: () => void;
}

// X piece: two crossed cylinders
function XPiece({ isWin }: { isWin: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const scaleRef = useRef(0);
  const color = "#4db8ff";
  const emissive = isWin ? "#4db8ff" : "#1a5c80";

  useFrame(() => {
    if (!groupRef.current) return;
    scaleRef.current = Math.min(1, scaleRef.current + 0.08);
    const s = scaleRef.current;
    groupRef.current.scale.set(s, s, s);
  });

  return (
    <group ref={groupRef} scale={[0, 0, 0]}>
      <mesh rotation={[0, Math.PI / 4, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.7, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={isWin ? 1.5 : 0.4}
          roughness={0.2}
          metalness={0.7}
        />
      </mesh>
      <mesh rotation={[0, -Math.PI / 4, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 0.7, 12]} />
        <meshStandardMaterial
          color={color}
          emissive={emissive}
          emissiveIntensity={isWin ? 1.5 : 0.4}
          roughness={0.2}
          metalness={0.7}
        />
      </mesh>
    </group>
  );
}

// O piece: torus
function OPiece({ isWin }: { isWin: boolean }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const scaleRef = useRef(0);
  const color = "#ffb84d";
  const emissive = isWin ? "#ffb84d" : "#7a4a00";

  useFrame(() => {
    if (!meshRef.current) return;
    scaleRef.current = Math.min(1, scaleRef.current + 0.08);
    const s = scaleRef.current;
    meshRef.current.scale.set(s, s, s);
  });

  return (
    <mesh
      ref={meshRef}
      scale={[0, 0, 0]}
      rotation={[Math.PI / 2, 0, 0]}
      castShadow
    >
      <torusGeometry args={[0.28, 0.07, 16, 48]} />
      <meshStandardMaterial
        color={color}
        emissive={emissive}
        emissiveIntensity={isWin ? 1.5 : 0.4}
        roughness={0.2}
        metalness={0.7}
      />
    </mesh>
  );
}

// Transparent clickable overlay mesh
function ClickOverlay({ onClick }: { onClick: () => void }) {
  const [hovered, setHovered] = useState(false);
  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: R3F mesh cannot receive keyboard events
    <mesh
      position={[0, 0.08, 0]}
      onClick={onClick}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      <boxGeometry args={[0.95, 0.1, 0.95]} />
      <meshBasicMaterial
        transparent
        opacity={hovered ? 0.1 : 0}
        color="#4db8ff"
      />
    </mesh>
  );
}

export default function Cell({
  value,
  position,
  isWinCell,
  gameState,
  onClick,
}: CellProps) {
  const [hovered, setHovered] = useState(false);
  const meshRef = useRef<THREE.Mesh>(null);
  const isClickable = !value && gameState === "playing";

  const baseColor = "#0f1729";
  const hoverColor = "#1e2d4a";
  const winColor = "#1a2a1a";

  useFrame(() => {
    if (!meshRef.current) return;
    const mat = meshRef.current.material as THREE.MeshStandardMaterial;
    let targetColor: string;
    if (isWinCell) targetColor = winColor;
    else if (hovered && isClickable) targetColor = hoverColor;
    else targetColor = baseColor;
    mat.color.lerp(new THREE.Color(targetColor), 0.1);
    if (isWinCell) {
      mat.emissiveIntensity = 0.3 + 0.2 * Math.sin(Date.now() * 0.003);
    }
  });

  return (
    <group
      position={position}
      onPointerEnter={() => isClickable && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
    >
      {/* Cell platform */}
      <mesh ref={meshRef} position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[0.95, 0.06, 0.95]} />
        <meshStandardMaterial
          color={baseColor}
          emissive={isWinCell ? "#00ff44" : "#000000"}
          emissiveIntensity={isWinCell ? 0.3 : 0}
          roughness={0.4}
          metalness={0.5}
        />
      </mesh>

      {/* Hover glow ring */}
      {hovered && isClickable && (
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.35, 0.45, 32]} />
          <meshBasicMaterial
            color="#4db8ff"
            transparent
            opacity={0.3}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {/* Clickable overlay (invisible) */}
      {isClickable && <ClickOverlay onClick={onClick} />}

      {/* Piece */}
      <group position={[0, 0.1, 0]}>
        {value === "X" && <XPiece isWin={isWinCell} />}
        {value === "O" && <OPiece isWin={isWinCell} />}
      </group>
    </group>
  );
}
