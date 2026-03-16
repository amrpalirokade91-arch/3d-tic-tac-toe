import { Button } from "@/components/ui/button";
import { Environment, OrbitControls } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { RotateCcw } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Suspense, useRef, useState } from "react";
import Board from "./components/Board";

type Player = "X" | "O";
type Cell = Player | null;
type GameState = "playing" | "won" | "draw";

const WIN_PATTERNS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8], // rows
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8], // columns
  [0, 4, 8],
  [2, 4, 6], // diagonals
];

function checkWinner(cells: Cell[]): { winner: Player; line: number[] } | null {
  for (const pattern of WIN_PATTERNS) {
    const [a, b, c] = pattern;
    if (cells[a] && cells[a] === cells[b] && cells[a] === cells[c]) {
      return { winner: cells[a] as Player, line: pattern };
    }
  }
  return null;
}

export default function App() {
  const [cells, setCells] = useState<Cell[]>(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState<Player>("X");
  const [scores, setScores] = useState({ X: 0, O: 0, draw: 0 });
  const [gameState, setGameState] = useState<GameState>("playing");
  const [winLine, setWinLine] = useState<number[]>([]);
  const [winner, setWinner] = useState<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const moveCount = useRef(0);

  const handleCellClick = (index: number) => {
    if (cells[index] || gameState !== "playing") return;

    const newCells = [...cells];
    newCells[index] = currentPlayer;
    moveCount.current += 1;

    const result = checkWinner(newCells);
    if (result) {
      setCells(newCells);
      setWinLine(result.line);
      setWinner(result.winner);
      setGameState("won");
      setScores((prev) => ({
        ...prev,
        [result.winner]: prev[result.winner as "X" | "O"] + 1,
      }));
    } else if (moveCount.current === 9) {
      setCells(newCells);
      setGameState("draw");
      setScores((prev) => ({ ...prev, draw: prev.draw + 1 }));
    } else {
      setCells(newCells);
      setCurrentPlayer(currentPlayer === "X" ? "O" : "X");
    }
  };

  const resetGame = () => {
    setCells(Array(9).fill(null));
    setCurrentPlayer("X");
    setGameState("playing");
    setWinLine([]);
    setWinner(null);
    moveCount.current = 0;
  };

  return (
    <div className="w-screen h-screen bg-background relative overflow-hidden">
      {/* Atmospheric background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% -10%, oklch(0.25 0.08 210 / 0.5) 0%, transparent 60%), " +
            "radial-gradient(ellipse 60% 40% at 80% 100%, oklch(0.22 0.07 50 / 0.3) 0%, transparent 50%)",
        }}
      />

      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 flex flex-col items-center pt-6 pb-2 pointer-events-none">
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-foreground"
        >
          Tic Tac <span style={{ color: "oklch(0.72 0.18 210)" }}>Toe</span>
          <span
            className="ml-2 text-sm font-body font-normal uppercase tracking-widest"
            style={{ color: "oklch(0.55 0.05 265)" }}
          >
            3D
          </span>
        </motion.h1>

        {/* Scores */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mt-3 flex items-center gap-4 sm:gap-8"
        >
          <ScoreBadge label="X" value={scores.X} color="oklch(0.72 0.18 210)" />
          <div className="text-center">
            <div
              className="text-xs uppercase tracking-widest"
              style={{ color: "oklch(0.45 0.04 265)" }}
            >
              Draws
            </div>
            <div
              className="text-2xl font-display font-bold"
              style={{ color: "oklch(0.55 0.05 265)" }}
            >
              {scores.draw}
            </div>
          </div>
          <ScoreBadge label="O" value={scores.O} color="oklch(0.75 0.2 50)" />
        </motion.div>
      </header>

      {/* 3D Canvas */}
      <div className="w-full h-full" data-ocid="game.canvas_target">
        {isLoading && (
          <div
            className="absolute inset-0 z-20 flex items-center justify-center"
            data-ocid="game.loading_state"
          >
            <div className="flex flex-col items-center gap-3">
              <div
                className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
                style={{
                  borderColor: "oklch(0.72 0.18 210)",
                  borderTopColor: "transparent",
                }}
              />
              <span
                className="text-sm"
                style={{ color: "oklch(0.55 0.05 265)" }}
              >
                Loading scene…
              </span>
            </div>
          </div>
        )}
        <Canvas
          camera={{ position: [0, 5, 7], fov: 45 }}
          shadows
          onCreated={() => setIsLoading(false)}
          style={{ width: "100%", height: "100%" }}
        >
          <Suspense fallback={null}>
            <ambientLight intensity={0.4} />
            <directionalLight
              position={[5, 10, 5]}
              intensity={1.2}
              castShadow
              shadow-mapSize={[2048, 2048]}
            />
            <directionalLight
              position={[-5, 3, -3]}
              intensity={0.3}
              color="#88aaff"
            />
            <Environment preset="city" />
            <Board
              cells={cells}
              winLine={winLine}
              gameState={gameState}
              onCellClick={handleCellClick}
            />
            <OrbitControls
              enablePan={false}
              minPolarAngle={Math.PI / 6}
              maxPolarAngle={Math.PI / 2.2}
              minDistance={6}
              maxDistance={14}
              target={[0, 0, 0]}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Bottom UI */}
      <div className="absolute bottom-0 left-0 right-0 z-10 flex flex-col items-center pb-8 gap-3 pointer-events-none">
        {/* Turn / status indicator */}
        <AnimatePresence mode="wait">
          {gameState === "playing" && (
            <motion.div
              key="turn"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex items-center gap-2 px-4 py-2 rounded-full"
              style={{
                background: "oklch(0.17 0.022 265 / 0.8)",
                backdropFilter: "blur(12px)",
                border: "1px solid oklch(0.28 0.04 265)",
              }}
            >
              <span
                className="text-sm"
                style={{ color: "oklch(0.55 0.05 265)" }}
              >
                Current turn:
              </span>
              <span
                className="font-display font-bold text-lg"
                style={{
                  color:
                    currentPlayer === "X"
                      ? "oklch(0.72 0.18 210)"
                      : "oklch(0.75 0.2 50)",
                }}
              >
                {currentPlayer}
              </span>
            </motion.div>
          )}
          {gameState === "won" && winner && (
            <motion.div
              key="winner"
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex items-center gap-2 px-5 py-2 rounded-full"
              style={{
                background: "oklch(0.17 0.022 265 / 0.9)",
                backdropFilter: "blur(12px)",
                border: `1px solid ${
                  winner === "X"
                    ? "oklch(0.72 0.18 210 / 0.6)"
                    : "oklch(0.75 0.2 50 / 0.6)"
                }`,
                boxShadow:
                  winner === "X"
                    ? "0 0 20px oklch(0.72 0.18 210 / 0.3)"
                    : "0 0 20px oklch(0.75 0.2 50 / 0.3)",
              }}
            >
              <span
                className="font-display font-bold text-xl"
                style={{
                  color:
                    winner === "X"
                      ? "oklch(0.72 0.18 210)"
                      : "oklch(0.75 0.2 50)",
                }}
              >
                {winner}
              </span>
              <span className="font-display font-semibold text-base text-foreground">
                wins!
              </span>
              <span className="text-xl">🎉</span>
            </motion.div>
          )}
          {gameState === "draw" && (
            <motion.div
              key="draw"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="px-5 py-2 rounded-full font-display font-semibold text-base"
              style={{
                background: "oklch(0.17 0.022 265 / 0.9)",
                backdropFilter: "blur(12px)",
                border: "1px solid oklch(0.35 0.05 265)",
                color: "oklch(0.65 0.06 265)",
              }}
            >
              It&apos;s a draw! 🤝
            </motion.div>
          )}
        </AnimatePresence>

        {/* New Game button */}
        <div className="pointer-events-auto">
          <Button
            onClick={resetGame}
            data-ocid="game.new_game_button"
            size="lg"
            className="font-display font-semibold gap-2 rounded-full px-6"
            style={{
              background: "oklch(0.72 0.18 210)",
              color: "oklch(0.1 0.01 265)",
              boxShadow: "0 0 20px oklch(0.72 0.18 210 / 0.4)",
            }}
          >
            <RotateCcw className="w-4 h-4" />
            New Game
          </Button>
        </div>

        {/* Hint */}
        <p className="text-xs" style={{ color: "oklch(0.35 0.04 265)" }}>
          Drag to rotate • Click a cell to place
        </p>
      </div>

      {/* Footer */}
      <div
        className="absolute bottom-2 left-0 right-0 text-center text-xs pointer-events-none"
        style={{ color: "oklch(0.3 0.03 265)" }}
      >
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
          className="underline pointer-events-auto hover:opacity-80 transition-opacity"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "oklch(0.45 0.08 210)" }}
        >
          caffeine.ai
        </a>
      </div>
    </div>
  );
}

function ScoreBadge({
  label,
  value,
  color,
}: { label: string; value: number; color: string }) {
  return (
    <div className="text-center">
      <div
        className="text-xs uppercase tracking-widest"
        style={{ color: "oklch(0.45 0.04 265)" }}
      >
        Player
      </div>
      <div className="font-display font-bold text-2xl" style={{ color }}>
        {label}
      </div>
      <div className="font-display font-bold text-xl text-foreground">
        {value}
      </div>
    </div>
  );
}
