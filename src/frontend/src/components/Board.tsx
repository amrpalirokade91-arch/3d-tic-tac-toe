import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import Cell from "./Cell";

type Player = "X" | "O";
type CellValue = Player | null;

interface BoardProps {
  cells: CellValue[];
  winLine: number[];
  gameState: "playing" | "won" | "draw";
  onCellClick: (index: number) => void;
}

const CELL_KEYS = ["c0", "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8"];

export default function Board({
  cells,
  winLine,
  gameState,
  onCellClick,
}: BoardProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.position.y =
      Math.sin(state.clock.elapsedTime * 0.5) * 0.05;
  });

  const gap = 1.1;

  return (
    <group ref={groupRef}>
      {/* Board base */}
      <mesh receiveShadow position={[0, -0.08, 0]} castShadow>
        <boxGeometry args={[3.5, 0.12, 3.5]} />
        <meshStandardMaterial
          color="#1a1a2e"
          roughness={0.3}
          metalness={0.6}
          envMapIntensity={1.2}
        />
      </mesh>

      {/* Grid lines - horizontal */}
      <mesh position={[0, -0.01, -gap / 2]}>
        <boxGeometry args={[3.3, 0.04, 0.04]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[0, -0.01, gap / 2]}>
        <boxGeometry args={[3.3, 0.04, 0.04]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.3} />
      </mesh>
      {/* Grid lines - vertical */}
      <mesh position={[-gap / 2, -0.01, 0]}>
        <boxGeometry args={[0.04, 0.04, 3.3]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh position={[gap / 2, -0.01, 0]}>
        <boxGeometry args={[0.04, 0.04, 3.3]} />
        <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.3} />
      </mesh>

      {/* Cells */}
      {cells.map((value, index) => {
        const col = (index % 3) - 1;
        const row = Math.floor(index / 3) - 1;
        const isWinCell = winLine.includes(index);
        return (
          <Cell
            key={CELL_KEYS[index]}
            index={index}
            value={value}
            position={[col * gap, 0, row * gap]}
            isWinCell={isWinCell}
            gameState={gameState}
            onClick={() => onCellClick(index)}
          />
        );
      })}
    </group>
  );
}
