import { AlgoOverlay } from "../types";
import {
  ArcGraph,
  addBadge,
  compareNodes,
  findDirectedCycle,
  highlightEdge,
} from "./graphAlgoUtils";

/* NOTE: <<- Summary ->>
 * Directed graphs only. If the graph is a DAG, every node gets its position
 * in the (lexicographically smallest) topological order via Kahn's algorithm.
 * Otherwise one directed cycle is highlighted in the alert color.
 */
export function buildTopoSort(g: ArcGraph, ov: AlgoOverlay): void {
  const indeg = new Map<string, number>();
  for (const u of g.nodes) indeg.set(u, 0);
  for (const u of g.nodes) {
    for (const a of g.arcs.get(u)!) indeg.set(a.to, indeg.get(a.to)! + 1);
  }

  const ready = g.nodes.filter((u) => indeg.get(u) === 0);
  const order: string[] = [];

  while (ready.length) {
    let best = 0;
    for (let i = 1; i < ready.length; i++) {
      if (compareNodes(ready[i], ready[best]) < 0) best = i;
    }
    const u = ready[best];
    ready.splice(best, 1);
    order.push(u);
    for (const a of g.arcs.get(u)!) {
      indeg.set(a.to, indeg.get(a.to)! - 1);
      if (indeg.get(a.to) === 0) ready.push(a.to);
    }
  }

  if (order.length === g.nodes.length) {
    order.forEach((u, i) => addBadge(ov, u, "#" + (i + 1)));
    return;
  }

  const cycle = findDirectedCycle(g);
  if (cycle === undefined) return;
  for (const b of cycle) highlightEdge(ov, b.edge, "alert");
  addBadge(ov, cycle[cycle.length - 1].to, "cycle");
}

export function isDAG(g: ArcGraph): boolean {
  const indeg = new Map<string, number>();
  for (const u of g.nodes) indeg.set(u, 0);
  for (const u of g.nodes) {
    for (const a of g.arcs.get(u)!) indeg.set(a.to, indeg.get(a.to)! + 1);
  }
  const queue = g.nodes.filter((u) => indeg.get(u) === 0);
  for (let qi = 0; qi < queue.length; qi++) {
    for (const a of g.arcs.get(queue[qi])!) {
      indeg.set(a.to, indeg.get(a.to)! - 1);
      if (indeg.get(a.to) === 0) queue.push(a.to);
    }
  }
  return queue.length === g.nodes.length;
}
