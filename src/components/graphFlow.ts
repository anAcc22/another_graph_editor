import { AlgoOverlay } from "../types";
import {
  ArcGraph,
  addBadge,
  highlightEdge,
  setEdgeText,
} from "./graphAlgoUtils";

/* NOTE: <<- Summary ->>
 * Maximum flow from `source` to `sink` with Dinic's algorithm.
 *
 * Capacities are the edge weights when every edge has a non-negative integer
 * label, otherwise 1 (so the flow counts edge-disjoint paths). Undirected
 * edges can carry flow either way. Edges show "f/c"; the edges of a minimum
 * cut (source side -> sink side in the final residual graph) are drawn in
 * the alert color.
 *
 * Defaults: source = smallest node, sink = largest node.
 */

interface FlowArc {
  to: number;
  cap: number;
  rev: number; // index of the paired arc in `adj[to]`
  edge: string;
}

export function buildMaxFlow(
  g: ArcGraph,
  directed: boolean,
  source: string | undefined,
  sink: string | undefined,
  ov: AlgoOverlay,
): void {
  if (g.nodes.length < 2) return;
  if (source === undefined || !g.arcs.has(source)) source = g.nodes[0];
  if (sink === undefined || !g.arcs.has(sink) || sink === source) {
    sink = g.nodes[g.nodes.length - 1];
    if (sink === source) sink = g.nodes[g.nodes.length - 2];
  }

  const id = new Map<string, number>();
  g.nodes.forEach((u, i) => id.set(u, i));

  const useWeights = g.weighted && !g.hasNegative;
  const adj: FlowArc[][] = g.nodes.map(() => []);
  // NOTE: [node, index] of the arc that starts at the edge's first endpoint
  const fwd = new Map<string, [number, number]>();
  const capOf = new Map<string, number>();

  for (const e of g.edges) {
    const [su, sv] = e.split(" ");
    if (su === sv) continue;
    const u = id.get(su)!;
    const v = id.get(sv)!;
    const c = useWeights ? g.arcs.get(su)!.find((a) => a.edge === e)!.w : 1;
    capOf.set(e, c);
    fwd.set(e, [u, adj[u].length]);
    adj[u].push({ to: v, cap: c, rev: adj[v].length, edge: e });
    adj[v].push({ to: u, cap: directed ? 0 : c, rev: adj[u].length - 1, edge: e });
  }

  const s = id.get(source)!;
  const t = id.get(sink)!;
  const n = g.nodes.length;
  const level = new Array<number>(n);
  const it = new Array<number>(n);

  const bfs = (): boolean => {
    level.fill(-1);
    level[s] = 0;
    const q = [s];
    for (let qi = 0; qi < q.length; qi++) {
      const u = q[qi];
      for (const a of adj[u]) {
        if (a.cap > 0 && level[a.to] < 0) {
          level[a.to] = level[u] + 1;
          q.push(a.to);
        }
      }
    }
    return level[t] >= 0;
  };

  // NOTE: iterative blocking-flow search (one augmenting path per call)
  const augment = (): number => {
    const path: [number, number][] = [];
    let u = s;
    for (;;) {
      if (u === t) {
        let f = Infinity;
        for (const [x, i] of path) f = Math.min(f, adj[x][i].cap);
        for (const [x, i] of path) {
          const a = adj[x][i];
          a.cap -= f;
          adj[a.to][a.rev].cap += f;
        }
        return f;
      }
      let advanced = false;
      for (; it[u] < adj[u].length; it[u]++) {
        const a = adj[u][it[u]];
        if (a.cap > 0 && level[a.to] === level[u] + 1) {
          path.push([u, it[u]]);
          u = a.to;
          advanced = true;
          break;
        }
      }
      if (!advanced) {
        if (path.length === 0) return 0;
        level[u] = -1; // dead end
        const [x] = path.pop()!;
        it[x]++;
        u = x;
      }
    }
  };

  let flow = 0;
  while (bfs()) {
    it.fill(0);
    for (let f = augment(); f > 0; f = augment()) flow += f;
  }

  ov.info.maxFlow = flow;

  // NOTE: source side of the min cut = reachable in the residual graph
  const reach = new Array<boolean>(n).fill(false);
  reach[s] = true;
  const q = [s];
  for (let qi = 0; qi < q.length; qi++) {
    for (const a of adj[q[qi]]) {
      if (a.cap > 0 && !reach[a.to]) {
        reach[a.to] = true;
        q.push(a.to);
      }
    }
  }

  for (const [e, [u, i]] of fwd) {
    const a = adj[u][i];
    const c = capOf.get(e)!;
    const f = c - a.cap; // directed: >= 0; undirected: sign = direction
    setEdgeText(ov, e, Math.abs(f) + "/" + c);
    if (f !== 0) highlightEdge(ov, e, "bold");
    const v = a.to;
    if (reach[u] !== reach[v] && (!directed || reach[u])) {
      highlightEdge(ov, e, "alert");
    }
  }

  addBadge(ov, source, "S");
  addBadge(ov, sink, "T");
}
