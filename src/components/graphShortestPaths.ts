import { AlgoOverlay, GraphInfo } from "../types";
import {
  Arc,
  ArcGraph,
  addBadge,
  formatNumber,
  highlightEdge,
} from "./graphAlgoUtils";

export type ShortestPathAlgo = GraphInfo["spAlgo"];

/* NOTE: <<- Summary ->>
 * The algorithm is picked from the edge weights:
 *
 * - no (integer) weights on every edge -> BFS
 * - every weight is 0 or 1             -> 0-1 BFS
 * - every weight is non-negative       -> Dijkstra
 * - some weight is negative            -> Bellman-Ford
 */
export function detectShortestPathAlgo(g: ArcGraph): ShortestPathAlgo {
  if (!g.weighted) return "BFS";
  if (g.hasNegative) return "Bellman-Ford";
  for (const list of g.arcs.values()) {
    for (const a of list) {
      if (a.w !== 0 && a.w !== 1) return "Dijkstra";
    }
  }
  return "0-1 BFS";
}

/* Single-source shortest paths from `source` (smallest node if undefined).
 *
 * The shortest-path tree is drawn bold; if `target` is given, the path
 * source -> target is drawn in the accent color. Nodes reachable from a
 * negative cycle get distance -∞.
 */
export function buildShortestPaths(
  g: ArcGraph,
  source: string | undefined,
  target: string | undefined,
  ov: AlgoOverlay,
): void {
  if (g.nodes.length === 0) return;
  if (source === undefined || !g.arcs.has(source)) source = g.nodes[0];
  if (target === source) target = undefined;

  const dist = new Map<string, number>();
  const par = new Map<string, Arc & { from: string }>();
  const negInf = new Set<string>();

  dist.set(source, 0);

  const relax = (u: string, a: Arc): boolean => {
    const nd = dist.get(u)! + a.w;
    if (dist.has(a.to) && nd >= dist.get(a.to)!) return false;
    dist.set(a.to, nd);
    par.set(a.to, { ...a, from: u });
    return true;
  };

  const algo = detectShortestPathAlgo(g);

  if (algo === "BFS") {
    const queue = [source];
    for (let qi = 0; qi < queue.length; qi++) {
      const u = queue[qi];
      for (const a of g.arcs.get(u)!) {
        if (dist.has(a.to)) continue;
        dist.set(a.to, dist.get(u)! + 1);
        par.set(a.to, { ...a, from: u });
        queue.push(a.to);
      }
    }
  } else if (algo === "0-1 BFS") {
    // NOTE: deque = `front` (stack, popped first) + `back` (queue)
    const front: string[] = [source];
    const back: string[] = [];
    let bi = 0;
    const done = new Set<string>();
    while (front.length || bi < back.length) {
      const u = front.length ? front.pop()! : back[bi++];
      if (done.has(u)) continue;
      done.add(u);
      for (const a of g.arcs.get(u)!) {
        if (relax(u, a)) (a.w === 0 ? front : back).push(a.to);
      }
    }
  } else if (algo === "Dijkstra") {
    // NOTE: O(n^2 + m) is plenty for graphs that fit on a canvas
    const done = new Set<string>();
    for (let it = 0; it < g.nodes.length; it++) {
      let u: string | undefined = undefined;
      for (const [x, d] of dist) {
        if (done.has(x)) continue;
        if (u === undefined || d < dist.get(u)!) u = x;
      }
      if (u === undefined) break;
      done.add(u);
      for (const a of g.arcs.get(u)!) relax(u, a);
    }
  } else {
    for (let it = 0; it < g.nodes.length - 1; it++) {
      let changed = false;
      for (const u of g.nodes) {
        if (!dist.has(u)) continue;
        for (const a of g.arcs.get(u)!) {
          if (relax(u, a)) changed = true;
        }
      }
      if (!changed) break;
    }

    const queue: string[] = [];
    for (const u of g.nodes) {
      if (!dist.has(u)) continue;
      for (const a of g.arcs.get(u)!) {
        if (dist.get(u)! + a.w < dist.get(a.to)! && !negInf.has(a.to)) {
          negInf.add(a.to);
          queue.push(a.to);
        }
      }
    }
    for (let qi = 0; qi < queue.length; qi++) {
      for (const a of g.arcs.get(queue[qi])!) {
        if (!negInf.has(a.to)) {
          negInf.add(a.to);
          queue.push(a.to);
        }
      }
    }
  }

  addBadge(ov, source, "src");
  if (target !== undefined) addBadge(ov, target, "dst");

  for (const u of g.nodes) {
    if (negInf.has(u)) {
      addBadge(ov, u, "d=" + formatNumber(-Infinity));
    } else if (dist.has(u)) {
      addBadge(ov, u, "d=" + formatNumber(dist.get(u)!));
      const p = par.get(u);
      if (p !== undefined && !negInf.has(p.from)) {
        highlightEdge(ov, p.edge, "bold");
      }
    }
  }

  if (target !== undefined && dist.has(target) && !negInf.has(target)) {
    let cur = target;
    for (let steps = 0; cur !== source && steps <= g.nodes.length; steps++) {
      const p = par.get(cur);
      if (p === undefined) break;
      highlightEdge(ov, p.edge, "accent");
      cur = p.from;
    }
  }
}
