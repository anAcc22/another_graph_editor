import { AlgoOverlay } from "../types";
import {
  ArcGraph,
  addBadge,
  highlightEdge,
  twoColor,
} from "./graphAlgoUtils";

/* NOTE: <<- Summary ->>
 * Undirected only. Maximum matching of a bipartite graph with Hopcroft-Karp.
 * The two sides come from a BFS 2-coloring (smallest node of each component
 * goes left). Matched edges are drawn in the accent color.
 *
 * If the graph is not bipartite, one odd cycle is drawn in the alert color.
 */
export function buildMatching(g: ArcGraph, ov: AlgoOverlay): void {
  const { side, oddCycle } = twoColor(g);

  if (oddCycle !== undefined) {
    ov.info.bipartite = false;
    for (const e of oddCycle) highlightEdge(ov, e, "alert");
    return;
  }
  ov.info.bipartite = true;

  const left = g.nodes.filter((u) => side.get(u) === 0);
  const matchL = new Map<string, { to: string; edge: string }>();
  const matchR = new Map<string, string>();
  const dist = new Map<string, number>();

  const bfs = (): boolean => {
    const q: string[] = [];
    for (const u of left) {
      if (!matchL.has(u)) {
        dist.set(u, 0);
        q.push(u);
      } else dist.set(u, Infinity);
    }
    let found = false;
    for (let qi = 0; qi < q.length; qi++) {
      const u = q[qi];
      for (const a of g.arcs.get(u)!) {
        const w = matchR.get(a.to);
        if (w === undefined) found = true;
        else if (dist.get(w) === Infinity) {
          dist.set(w, dist.get(u)! + 1);
          q.push(w);
        }
      }
    }
    return found;
  };

  const dfs = (u: string): boolean => {
    for (const a of g.arcs.get(u)!) {
      const w = matchR.get(a.to);
      if (w === undefined || (dist.get(w) === dist.get(u)! + 1 && dfs(w))) {
        matchL.set(u, { to: a.to, edge: a.edge });
        matchR.set(a.to, u);
        return true;
      }
    }
    dist.set(u, Infinity);
    return false;
  };

  while (bfs()) {
    for (const u of left) if (!matchL.has(u)) dfs(u);
  }

  ov.info.matching = matchL.size;

  for (const { edge } of matchL.values()) highlightEdge(ov, edge, "accent");
  for (const u of g.nodes) {
    addBadge(ov, u, side.get(u) === 0 ? "L" : "R");
  }
}
