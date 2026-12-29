import { useEffect, useRef, useState, type CSSProperties } from "react";
import { RotateCcw, Shuffle, Sparkles } from "lucide-react";
import "./cube-game.css";

type Sticker = "red" | "orange" | "white" | "yellow" | "green" | "blue";
type Side = "xp" | "xn" | "yp" | "yn" | "zp" | "zn";
type Cubie = { id: string; x: number; y: number; z: number; stickers: Partial<Record<Side, Sticker>> };
type Axis = "x" | "y" | "z";
type PointerInput = { clientX: number; clientY: number; pointerId: number; currentTarget: HTMLDivElement; stopPropagation: () => void };

const PALETTE: Sticker[] = ["white", "yellow", "red", "orange", "blue", "green"];

function solvedCube(): Cubie[] {
  const result: Cubie[] = [];
  for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) {
    const stickers: Partial<Record<Side, Sticker>> = {};
    if (x === 1) stickers.xp = "green";
    if (x === -1) stickers.xn = "blue";
    if (y === 1) stickers.yp = "white";
    if (y === -1) stickers.yn = "yellow";
    if (z === 1) stickers.zp = "red";
    if (z === -1) stickers.zn = "orange";
    result.push({ id: `${x}${y}${z}`, x, y, z, stickers });
  }
  return result;
}

function rotateVector(v: [number, number, number], axis: Axis, direction: number): [number, number, number] {
  const [x, y, z] = v;
  if (axis === "x") return direction > 0 ? [x, -z, y] : [x, z, -y];
  if (axis === "y") return direction > 0 ? [z, y, -x] : [-z, y, x];
  return direction > 0 ? [-y, x, z] : [y, -x, z];
}

function turnLayer(cube: Cubie[], axis: Axis, layer: number, direction: number): Cubie[] {
  return cube.map((cubie) => {
    if (cubie[axis] !== layer) return cubie;
    const position = rotateVector([cubie.x, cubie.y, cubie.z], axis, direction);
    const stickers: Partial<Record<Side, Sticker>> = {};
    for (const [side, color] of Object.entries(cubie.stickers) as [Side, Sticker][]) {
      const vector: [number, number, number] = [side[0] === "x" ? (side[1] === "p" ? 1 : -1) : 0, side[0] === "y" ? (side[1] === "p" ? 1 : -1) : 0, side[0] === "z" ? (side[1] === "p" ? 1 : -1) : 0];
      const rotated = rotateVector(vector, axis, direction);
      const nextSide = `${rotated[0] ? `x${rotated[0] > 0 ? "p" : "n"}` : rotated[1] ? `y${rotated[1] > 0 ? "p" : "n"}` : `z${rotated[2] > 0 ? "p" : "n"}`}` as Side;
      stickers[nextSide] = color;
    }
    return { ...cubie, x: position[0], y: position[1], z: position[2], stickers };
  });
}

function isSolved(cube: Cubie[]): boolean {
  const solved = solvedCube();
  return solved.every((piece) => {
    const current = cube.find((item) => item.id === piece.id);
    return Boolean(current && current.x === piece.x && current.y === piece.y && current.z === piece.z && (Object.keys(piece.stickers) as Side[]).every((side) => current.stickers[side] === piece.stickers[side]));
  });
}

export default function CubeGamePage() {
  const [cubies, setCubies] = useState<Cubie[]>(solvedCube);
  const [rotation, setRotation] = useState({ x: -23, y: -34 });
  const [activeTurn, setActiveTurn] = useState<{ axis: Axis; layer: number; direction: number } | null>(null);
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(true);
  const drag = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });
  const stickerDrag = useRef<{ side: Side; active: boolean }>({ side: "zp", active: false });
  const turnBusy = useRef(false);
  const turnTimer = useRef<number | null>(null);

  const shuffle = () => {
    if (turnTimer.current !== null) window.clearTimeout(turnTimer.current);
    turnBusy.current = false;
    setActiveTurn(null);
    let next = solvedCube();
    const axes: Axis[] = ["x", "y", "z"];
    for (let i = 0; i < 24; i++) next = turnLayer(next, axes[Math.floor(Math.random() * 3)], Math.floor(Math.random() * 3) - 1, Math.random() > 0.5 ? 1 : -1);
    setCubies(next);
    setMoves(0);
    setSolved(isSolved(next));
  };
  const reset = () => { if (turnTimer.current !== null) window.clearTimeout(turnTimer.current); turnBusy.current = false; setActiveTurn(null); setCubies(solvedCube()); setRotation({ x: -23, y: -34 }); setMoves(0); setSolved(true); };
  const turn = (dx: number, dy: number) => setRotation((r) => ({ x: r.x + dx, y: r.y + dy }));
  const turnFace = (axis: Axis, layer: number, direction: number) => {
    if (activeTurn || turnBusy.current) return;
    turnBusy.current = true;
    setActiveTurn({ axis, layer, direction });
    turnTimer.current = window.setTimeout(() => {
      const next = turnLayer(cubies, axis, layer, direction);
      setCubies(next);
      setSolved(isSolved(next));
      setMoves((count) => count + 1);
      setActiveTurn(null);
      turnBusy.current = false;
      turnTimer.current = null;
    }, 340);
  };
  const turnStickerFace = (side: Side) => {
    const axis = side[0] as Axis;
    const layer = side[1] === "p" ? 1 : -1;
    turnFace(axis, layer, layer > 0 ? -1 : 1);
  };
  const startStickerDrag = (event: PointerInput, side: Side) => {
    event.stopPropagation();
    stickerDrag.current = { side, active: true };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const endStickerDrag = (event: PointerInput) => {
    if (!stickerDrag.current.active) return;
    event.stopPropagation();
    stickerDrag.current.active = false;
    turnStickerFace(stickerDrag.current.side);
  };
  const startDrag = (event: PointerInput) => {
    drag.current = { x: event.clientX, y: event.clientY, active: true };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveDrag = (event: PointerInput) => {
    if (!drag.current.active) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    drag.current = { x: event.clientX, y: event.clientY, active: true };
    setRotation((r) => ({ x: Math.max(-80, Math.min(80, r.x - dy * 0.55)), y: r.y + dx * 0.55 }));
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.isContentEditable || target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") return;
      const key = event.key.toLowerCase();
      const faceMoves: Record<string, [Axis, number]> = { u: ["y", 1], d: ["y", -1], l: ["x", -1], r: ["x", 1], f: ["z", 1], b: ["z", -1] };
      if (faceMoves[key]) {
        event.preventDefault();
        const [axis, layer] = faceMoves[key];
        const clockwise = layer > 0 ? -1 : 1;
        turnFace(axis, layer, event.shiftKey ? -clockwise : clockwise);
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "ArrowDown") {
        event.preventDefault();
        const dx = event.key === "ArrowUp" ? -18 : event.key === "ArrowDown" ? 18 : 0;
        const dy = event.key === "ArrowLeft" ? -18 : event.key === "ArrowRight" ? 18 : 0;
        turn(dx, dy);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [turnFace, turn]);

  return <section className="cube-game-page">
    <header className="cube-game-heading"><div><span className="cube-game-kicker"><Sparkles size={14} /> 3D CUBE PUZZLE</span><h1>Color <em>Cube</em></h1><p>A six-sided cube, three rows by three columns. Drag to turn it.</p></div><div className="cube-color-key" aria-label="Cube colors">{PALETTE.map((color) => <span key={color}><i className={`swatch-${color}`} />{color}</span>)}</div></header>
    <div className="cube-game-frame">
      <div className="cube-puzzle-toolbar"><span>3 × 3 × 3 · SIX COLORS · {solved ? "SOLVED" : "IN PLAY"} · {moves} MOVES</span><div><button type="button" onClick={shuffle}><Shuffle size={15} /> Shuffle</button><button type="button" onClick={reset}><RotateCcw size={15} /> Reset</button></div></div>
      <div className="cube-stage" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={() => { drag.current.active = false; }} onPointerCancel={() => { drag.current.active = false; }}>
        <div className="cube-shadow" />
        <div className="rubiks-cube" style={{ transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)` }}>
          {(["x", "y", "z"] as Axis[]).map((axis) => {
            const groupedAxis = activeTurn?.axis ?? "z";
            if (axis !== groupedAxis) return null;
            return [-1, 0, 1].map((layer) => {
              const isTurning = activeTurn?.axis === axis && activeTurn.layer === layer;
              const offset = axis === "x" ? `translateX(${layer * 80}px)` : axis === "y" ? `translateY(${-layer * 80}px)` : `translateZ(${layer * 80}px)`;
              const rotate = isTurning ? ` rotate${axis.toUpperCase()}(${activeTurn.direction * 90}deg)` : "";
              return <div key={`${axis}${layer}`} className={`cube-layer${isTurning ? ` turning turn-${axis}` : ""}`} style={{ "--layer-offset": `${layer * 80}px`, "--layer-offset-y": `${-layer * 80}px`, "--turn-angle": `${activeTurn?.direction ? activeTurn.direction * 90 : 90}deg`, transform: `${offset}${rotate}` } as CSSProperties}>
                {cubies.filter((cubie) => cubie[axis] === layer).map((cubie) => {
                  const x = cubie.x - (axis === "x" ? layer : 0);
                  const y = cubie.y - (axis === "y" ? layer : 0);
                  const z = cubie.z - (axis === "z" ? layer : 0);
                  return <div key={cubie.id} className="cubelet" style={{ transform: `translate3d(${x * 80}px, ${-y * 80}px, ${z * 80}px)` }}>
                    {(["zp", "zn", "xp", "xn", "yp", "yn"] as Side[]).map((side) => <div key={side} className={`cubelet-side side-${side}${cubie.stickers[side] ? ` ${cubie.stickers[side]} cubelet-sticker-button` : ""}`} onPointerDown={cubie.stickers[side] ? (event: PointerInput) => startStickerDrag(event, side) : undefined} onPointerUp={cubie.stickers[side] ? endStickerDrag : undefined} onPointerCancel={cubie.stickers[side] ? endStickerDrag : undefined} onClick={cubie.stickers[side] ? () => turnStickerFace(side) : undefined} role={cubie.stickers[side] ? "button" : undefined} aria-label={cubie.stickers[side] ? `Turn ${side[0].toUpperCase()} face` : undefined} />)}
                  </div>;
                })}
              </div>;
            });
          })}
        </div>
        <div className="cube-drag-label">DRAG TO ROTATE</div>
      </div>
      <div className="cube-controls-row"><div className="cube-rotate-controls"><span>ROTATE VIEW</span><div><button type="button" onClick={() => turn(0, -90)} aria-label="Turn cube left">←</button><button type="button" onClick={() => turn(-90, 0)} aria-label="Tilt cube up">↑</button><button type="button" onClick={() => turn(90, 0)} aria-label="Tilt cube down">↓</button><button type="button" onClick={() => turn(0, 90)} aria-label="Turn cube right">→</button></div></div><div className="cube-face-turns"><span>TURN A FACE</span>{([["U", "y", 1], ["D", "y", -1], ["L", "x", -1], ["R", "x", 1], ["F", "z", 1], ["B", "z", -1]] as [string, Axis, number][]).map(([label, axis, layer]) => { const clockwise = layer > 0 ? -1 : 1; return <div key={label} className="cube-turn-pair"><button type="button" disabled={Boolean(activeTurn)} onClick={() => turnFace(axis, layer, clockwise)} aria-label={`Turn ${label} face clockwise`}>{label}</button><button type="button" disabled={Boolean(activeTurn)} onClick={() => turnFace(axis, layer, -clockwise)} aria-label={`Turn ${label} face counterclockwise`}>{label}′</button></div>; })}</div></div>
    </div>
    <p className="cube-game-footnote">Drag the background to rotate the cube; drag or tap a colored tile to turn that face. U/D/L/R/F/B turn layers; hold Shift for reverse turns.</p>
  </section>;
}
