import { AlgoOverlay } from "../types";
import { Arc, ArcGraph, addBadge, highlightEdge } from "./graphAlgoUtils";

/* NOTE: <<- Summary ->>
 * Girth: length of the shortest cycle (edges are unweighted here).
 * A BFS is run from every node, O(n * m), which is fine for graphs drawn by
 * hand. Self-loops give girth 1 and (undirected) parallel edges girth 2.
 *
 * The shortest cycle is drawn in the alert color; acyclic graphs get
 * `girth = null`.
 */

const LIMIT = 5_000_000; // NOTE: skip on huge graphs (n * m)

export function buildGirth(
  g: ArcGraph,
  directed: boolean,
  ov: AlgoOverlay,
): void {
  if (g.nodes.length * Math.max(g.edges.length, 1) > LIMIT) return;

  let best = Infinity;
  let bestEdges: string[] = [];
  let bestStart: string | undefined = undefined;

  for (const s of g.nodes) {
    const dist = new Map<string, number>([[s, 0]]);
    const par = new Map<string, Arc & { from: string }>();
    const queue = [s];

    const chain = (x: string): string[] => {
      const out: string[] = [];
      while (x !== s) {
        const p = par.get(x)!;
        out.push(p.edge);
        x = p.from;
      }
      return out;
    };

    for (let qi = 0; qi < queue.length; qi++) {
      const u = queue[qi];
      const du = dist.get(u)!;
      if (2 * du >= best && !directed) break;
      if (du + 1 >= best && directed) break;

      for (const a of g.arcs.get(u)!) {
        if (directed) {
          if (a.to === s) {
            best = du + 1;
            bestEdges = [a.edge, ...chain(u)];
            bestStart = s;
            break;
          }
          if (!dist.has(a.to)) {
            dist.set(a.to, du + 1);
            par.set(a.to, { ...a, from: u });
            queue.push(a.to);
          }
        } else {
          if (par.get(u)?.edge === a.edge) continue;
          if (a.to === u) {
            if (1 < best) {
              best = 1;
              bestEdges = [a.edge];
              bestStart = u;
            }
          } else if (!dist.has(a.to)) {
            dist.set(a.to, du + 1);
            par.set(a.to, { ...a, from: u });
            queue.push(a.to);
          } else {
            const len = du + dist.get(a.to)! + 1;
            if (len < best) {
              best = len;
              bestEdges = [a.edge, ...chain(u), ...chain(a.to)];
              bestStart = s;
            }
          }
        }
      }
    }
  }

  if (best === Infinity) {
    ov.info.girth = null;
    return;
  }

  ov.info.girth = best;
  for (const e of bestEdges) highlightEdge(ov, e, "alert");
  addBadge(ov, bestStart!, "girth=" + best);
}
