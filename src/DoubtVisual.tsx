import { useEffect, useId, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from "lucide-react";

type Pointer = { index: number; label: string };
type ArrayDiagram = { type: "array"; title: string; values: string[]; pointers: Pointer[] };
type FlowNode = { id: string; label: string; x: number; y: number };
type FlowEdge = { from: string; to: string; label?: string };
type FlowDiagram = { type: "flowchart"; title: string; nodes: FlowNode[]; edges: FlowEdge[] };
export type DoubtDiagram = ArrayDiagram | FlowDiagram;

export function parseDoubtReply(reply: string): { text: string; diagram?: DoubtDiagram } {
  const fence = /```dsa-diagram\b/i.exec(reply);
  const raw = /\{\s*"(?:(?:type"\s*:\s*"(?:array|flowchart))|(?:nodes|edges|values|pointers)"\s*:)/i.exec(reply);
  const start = fence?.index ?? raw?.index;
  if (start === undefined) return { text: reply };
  const jsonStart = reply.indexOf("{", start);
  if (jsonStart < 0) return { text: reply.slice(0, start).trim() };
  const closeFence = fence ? reply.indexOf("```", jsonStart) : -1;
  const text = reply.slice(0, start).trim();
  const payload = reply.slice(jsonStart, closeFence < 0 ? undefined : closeFence).trim();
  try {
    const data = JSON.parse(payload) as Record<string, unknown>;
    if (typeof data.title !== "string" || data.title.length > 100) return { text };
    if (data.type === "array" && Array.isArray(data.values) && Array.isArray(data.pointers)) {
      const values = data.values;
      if (values.length > 0 && values.length <= 16
      && values.every((value) => typeof value === "string" && value.length <= 80)
      && data.pointers.length <= 8 && data.pointers.every((pointer) => {
        if (!pointer || typeof pointer !== "object") return false;
        const item = pointer as Record<string, unknown>;
        return Number.isInteger(item.index) && Number(item.index) >= 0 && Number(item.index) < values.length
          && typeof item.label === "string" && item.label.length <= 32;
      })) return { text, diagram: data as unknown as ArrayDiagram };
    }
    if (data.type === "flowchart" && Array.isArray(data.nodes) && Array.isArray(data.edges)
      && data.nodes.length > 0 && data.nodes.length <= 12 && data.edges.length <= 20) {
      const nodes = data.nodes as FlowNode[];
      const ids = new Set(nodes.map((node) => node?.id));
      const validNodes = nodes.every((node) => node && typeof node.id === "string" && /^[\w-]{1,32}$/.test(node.id)
        && typeof node.label === "string" && node.label.length <= 100
        && Number.isFinite(node.x) && node.x >= 8 && node.x <= 92
        && Number.isFinite(node.y) && node.y >= 8 && node.y <= 92) && ids.size === nodes.length;
      const validEdges = (data.edges as FlowEdge[]).every((edge) => edge && ids.has(edge.from) && ids.has(edge.to)
        && (edge.label === undefined || typeof edge.label === "string" && edge.label.length <= 80));
      if (validNodes && validEdges) return { text, diagram: data as unknown as FlowDiagram };
    }
  } catch { /* Hide malformed model output instead of showing raw JSON. */ }
  return { text };
}

export function hideDiagramWhileStreaming(reply: string) {
  const fence = /```dsa-diagram\b[\s\S]*$/i.exec(reply);
  const raw = /\{\s*"(?:(?:type"\s*:\s*"(?:array|flowchart))|(?:nodes|edges|values|pointers)"\s*:)[\s\S]*$/i.exec(reply);
  const start = Math.min(fence?.index ?? Infinity, raw?.index ?? Infinity);
  return Number.isFinite(start) ? reply.slice(0, start).trimEnd() : reply;
}

export function DoubtVisual({ diagram }: { diagram: DoubtDiagram }) {
  const markerId = `doubt-arrow-${useId().replace(/:/g, "")}`;
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const stepCount = diagram.type === "array" ? Math.max(1, diagram.pointers.length) : diagram.nodes.length;
  useEffect(() => {
    if (!playing || stepCount < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setStep((current) => (current + 1) % stepCount), 1500);
    return () => window.clearInterval(timer);
  }, [playing, stepCount]);

  const move = (delta: number) => { setPlaying(false); setStep((current) => (current + delta + stepCount) % stepCount); };
  const currentPointer = diagram.type === "array" ? diagram.pointers[step] : undefined;
  const activeNode = diagram.type === "flowchart" ? diagram.nodes[step]?.id : undefined;
  const nodeMap = diagram.type === "flowchart" ? new Map(diagram.nodes.map((node) => [node.id, node])) : null;
  const point = (value: number) => 15 + value * .7;

  return <section className="doubt-visual" aria-label={`Animated diagram: ${diagram.title}`}>
    <header><span>AI VISUAL WALKTHROUGH</span><small>{String(step + 1).padStart(2, "0")} / {String(stepCount).padStart(2, "0")}</small></header>
    <h3>{diagram.title}</h3>
    <div className="doubt-visual-stage" key={`${diagram.title}-${step}`}>
      {diagram.type === "array" ? <svg viewBox="0 0 560 150" role="img" aria-label={`${diagram.title} array, step ${step + 1}`}>
        {diagram.values.map((value, index) => {
          const width = Math.min(62, 500 / diagram.values.length);
          const start = (560 - width * diagram.values.length) / 2;
          return <g key={`${index}-${value}`} className={currentPointer?.index === index ? "active" : ""}><rect x={start + index * width} y="47" width={width - 5} height="39" rx="7"/><text x={start + index * width + (width - 5) / 2} y="71">{value}</text><text className="doubt-visual-index" x={start + index * width + (width - 5) / 2} y="103">{index}</text></g>;
        })}
        {currentPointer && (() => { const width = Math.min(62, 500 / diagram.values.length); const x = (560 - width * diagram.values.length) / 2 + currentPointer.index * width + (width - 5) / 2; return <g className="doubt-visual-pointer"><path d={`M${x} 37v8`} /><text x={x} y="24">{currentPointer.label}</text></g>; })()}
      </svg> : <svg viewBox="0 0 100 100" role="img" aria-label={`${diagram.title} flowchart, step ${step + 1}`}>
        <defs><marker id={markerId} markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0,0 L5,2.5 L0,5 Z" /></marker></defs>
        {diagram.edges.map((edge, index) => { const from = nodeMap!.get(edge.from)!; const to = nodeMap!.get(edge.to)!; const x1 = point(from.x); const y1 = point(from.y); const x2 = point(to.x); const y2 = point(to.y); const highlighted = diagram.nodes.findIndex((node) => node.id === edge.to) === step; return <g key={`${edge.from}-${edge.to}-${index}`} className={highlighted ? "active" : ""}><line x1={x1} y1={y1} x2={x2} y2={y2} markerEnd={`url(#${markerId})`}/>{edge.label && <text className="doubt-visual-edge-label" x={(x1+x2)/2} y={(y1+y2)/2-2}>{edge.label}</text>}</g>; })}
        {diagram.nodes.map((node) => <g key={node.id} className={activeNode === node.id ? "active" : ""}><rect x={point(node.x)-12} y={point(node.y)-5} width="24" height="10" rx="2"/><text textLength="20" lengthAdjust="spacingAndGlyphs" x={point(node.x)} y={point(node.y)+1}>{node.label}</text></g>)}
      </svg>}
    </div>
    <footer><span>{diagram.type === "array" ? currentPointer?.label ?? "Concept" : diagram.nodes[step]?.label ?? "Step"}</span><div><button type="button" onClick={() => move(-1)} aria-label="Previous slide"><ArrowLeft size={14}/></button><button type="button" onClick={() => setPlaying((value) => !value)} aria-label={playing ? "Pause animation" : "Play animation"}>{playing ? <Pause size={13}/> : <Play size={13}/>}</button><button type="button" onClick={() => move(1)} aria-label="Next slide"><ArrowRight size={14}/></button><button type="button" onClick={() => { setStep(0); setPlaying(true); }} aria-label="Restart animation"><RotateCcw size={13}/></button></div></footer>
  </section>;
}
