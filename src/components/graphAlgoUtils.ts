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
  return { badges: new Map(), edges: new Map(), edgeTexts: new Map(), info: {} };
}

export function setEdgeText(ov: AlgoOverlay, e: string, text: string): void {
  ov.edgeTexts.set(e, text);
}

export function addBadge(ov: AlgoOverlay, u: string, text: string): void {
  if (!ov.badges.has(u)) ov.badges.set(u, []);
  ov.badges.get(u)!.push(text);
}

const HIGHLIGHT_PRIORITY: Record<EdgeHighlight, number> = {
  bold: 0,
  dashed: 1,
  accent: 2,
  alert: 3,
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

// NOTE: connected components (ignoring directions), each sorted like g.nodes
export function weakComponents(g: ArcGraph, directed: boolean): string[][] {
  const und = new Map<string, string[]>();
  for (const u of g.nodes) und.set(u, []);
  for (const u of g.nodes) {
    for (const a of g.arcs.get(u)!) {
      und.get(u)!.push(a.to);
      if (directed) und.get(a.to)!.push(u);
    }
  }
  const seen = new Set<string>();
  const comps: string[][] = [];
  for (const s of g.nodes) {
    if (seen.has(s)) continue;
    seen.add(s);
    const members = [s];
    for (let qi = 0; qi < members.length; qi++) {
      for (const v of und.get(members[qi])!) {
        if (!seen.has(v)) {
          seen.add(v);
          members.push(v);
        }
      }
    }
    comps.push(members.sort(compareNodes));
  }
  return comps;
}

/* Iterative DFS (0 = unseen, 1 = on stack, 2 = done). Returns the arcs of
 * one directed cycle, or undefined if the graph is a DAG.
 */
export function findDirectedCycle(g: ArcGraph): Arc[] | undefined {
  const color = new Map<string, number>();
  for (const s of g.nodes) {
    if (color.get(s)) continue;
    const stack: { u: string; i: number }[] = [{ u: s, i: 0 }];
    const stackArcs: Arc[] = []; // stackArcs[j] enters stack[j + 1]
    color.set(s, 1);
    while (stack.length) {
      const top = stack[stack.length - 1];
      const list = g.arcs.get(top.u)!;
      if (top.i < list.length) {
        const a = list[top.i++];
        const c = color.get(a.to) ?? 0;
        if (c === 0) {
          color.set(a.to, 1);
          stackArcs.push(a);
          stack.push({ u: a.to, i: 0 });
        } else if (c === 1) {
          const k = stack.findIndex((x) => x.u === a.to);
          return [...stackArcs.slice(k), a];
        }
      } else {
        color.set(top.u, 2);
        stack.pop();
        stackArcs.pop();
      }
    }
  }
  return undefined;
}

/* Undirected only: 2-colors every component with BFS. If some component is
 * not bipartite, also returns the edges of one odd cycle.
 */
export function twoColor(g: ArcGraph): {
  side: Map<string, number>;
  oddCycle?: string[];
} {
  const side = new Map<string, number>();
  const par = new Map<string, Arc & { from: string }>();
  const depth = new Map<string, number>();

  for (const s of g.nodes) {
    if (side.has(s)) continue;
    side.set(s, 0);
    depth.set(s, 0);
    const queue = [s];
    for (let qi = 0; qi < queue.length; qi++) {
      const u = queue[qi];
      for (const a of g.arcs.get(u)!) {
        if (!side.has(a.to)) {
          side.set(a.to, 1 - side.get(u)!);
          depth.set(a.to, depth.get(u)! + 1);
          par.set(a.to, { ...a, from: u });
          queue.push(a.to);
        } else if (side.get(a.to) === side.get(u)) {
          // NOTE: climb both endpoints to their common ancestor
          const cyc = [a.edge];
          let x = u;
          let y = a.to;
          while (x !== y) {
            if (depth.get(x)! < depth.get(y)!) [x, y] = [y, x];
            const p = par.get(x)!;
            cyc.push(p.edge);
            x = p.from;
          }
          return { side, oddCycle: cyc };
        }
      }
    }
  }
  return { side };
}
