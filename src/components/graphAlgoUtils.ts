import { AlgoOverlay, EdgeHighlight } from "../types";
import { isInteger, stripNode } from "./utils";

export interface Arc {
  to: string;
  edge: string;
  w: number;
}

export interface ArcGraph {
  nodes: string[]; // visible nodes, sorted with `compareNodes`
  edges: string[]; // visible edges ("u v r")
  arcs: Map<string, Arc[]>;
  weighted: boolean; // every edge has an integer label
  hasNegative: boolean; // weighted and some weight is negative
}

// NOTE: groups nodes by their hidden testcase prefix, then compares the
// visible names numerically when possible so that "2" < "10".
export function compareNodes(a: string, b: string): number {
  const sa = stripNode(a);
  const sb = stripNode(b);
  const pa = a.substring(0, a.length - sa.length);
  const pb = b.substring(0, b.length - sb.length);
  if (pa !== pb) return pa < pb ? -1 : 1;
  if (isInteger(sa) && isInteger(sb)) return parseInt(sa) - parseInt(sb);
  return sa < sb ? -1 : sa > sb ? 1 : 0;
}

export function buildArcGraph(
  nodes: string[],
  edges: string[],
  edgeLabels: Map<string, string>,
  directed: boolean,
  hidden: Set<string>,
): ArcGraph {
  const visNodes = nodes.filter((u) => !hidden.has(u)).sort(compareNodes);
  const visSet = new Set(visNodes);

  const visEdges = edges.filter((e) => {
    const [u, v] = e.split(" ");
    return visSet.has(u) && visSet.has(v);
  });

  let weighted = visEdges.length > 0;
  for (const e of visEdges) {
    const label = edgeLabels.get(e);
    if (label === undefined || !isInteger(label)) {
      weighted = false;
      break;
    }
  }

  const arcs = new Map<string, Arc[]>();
  for (const u of visNodes) arcs.set(u, []);

  let hasNegative = false;

  for (const e of visEdges) {
    const [u, v] = e.split(" ");
    const w = weighted ? parseInt(edgeLabels.get(e)!) : 1;
    if (w < 0) hasNegative = true;
    arcs.get(u)!.push({ to: v, edge: e, w });
    if (!directed && u !== v) arcs.get(v)!.push({ to: u, edge: e, w });
  }

  for (const list of arcs.values()) {
    list.sort((x, y) => compareNodes(x.to, y.to));
  }

  return { nodes: visNodes, edges: visEdges, arcs, weighted, hasNegative };
}

export function newOverlay(): AlgoOverlay {
  return { badges: new Map(), edges: new Map() };
}

export function addBadge(ov: AlgoOverlay, u: string, text: string): void {
  if (!ov.badges.has(u)) ov.badges.set(u, []);
  ov.badges.get(u)!.push(text);
}

const HIGHLIGHT_PRIORITY: Record<EdgeHighlight, number> = {
  bold: 0,
  accent: 1,
  alert: 2,
};

export function highlightEdge(
  ov: AlgoOverlay,
  e: string,
  h: EdgeHighlight,
): void {
  const cur = ov.edges.get(e);
  if (cur === undefined || HIGHLIGHT_PRIORITY[h] > HIGHLIGHT_PRIORITY[cur]) {
    ov.edges.set(e, h);
  }
}

export function formatNumber(x: number): string {
  if (x === Infinity) return "∞";
  if (x === -Infinity) return "-∞";
  return x.toString();
}

// NOTE: name shown on the canvas for a node (respects the label offset)
export function displayName(u: string, labelOffset: number): string {
  const s = stripNode(u);
  return isInteger(s) ? (parseInt(s, 10) + labelOffset).toString() : s;
}

// NOTE: maps a typed node name to a visible node (first testcase wins)
export function resolveNode(
  g: ArcGraph,
  name: string,
  labelOffset: number,
): string | undefined {
  const target = name.trim();
  if (target === "") return undefined;
  return g.nodes.find((u) => displayName(u, labelOffset) === target);
}
