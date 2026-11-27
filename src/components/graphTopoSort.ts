import { AlgoOverlay } from "../types";
import {
  Arc,
  ArcGraph,
  addBadge,
  compareNodes,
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

  // NOTE: iterative DFS (0 = unseen, 1 = on stack, 2 = done)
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
          for (const b of stackArcs.slice(k))
            highlightEdge(ov, b.edge, "alert");
          highlightEdge(ov, a.edge, "alert");
          addBadge(ov, a.to, "cycle");
          return;
        }
      } else {
        color.set(top.u, 2);
        stack.pop();
        stackArcs.pop();
      }
    }
  }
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
