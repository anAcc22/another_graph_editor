import { AlgoOverlay } from "../types";
import {
  Arc,
  ArcGraph,
  addBadge,
  highlightEdge,
  setEdgeText,
} from "./graphAlgoUtils";

/* NOTE: <<- Summary ->>
 * DFS from `root` (smallest node if undefined), then from every node still
 * unvisited, always taking neighbours in increasing order.
 *
 * Badge [tin,tout]: tin is the visit order, tout the largest tin inside the
 * subtree, so v is in the subtree of u iff tin[u] <= tin[v] <= tout[u].
 *
 * Edges: tree = bold, back = alert + "B"; directed graphs also get
 * forward ("F") and cross ("C") edges, drawn dashed.
 */
export function buildDfsOrder(
  g: ArcGraph,
  directed: boolean,
  root: string | undefined,
  ov: AlgoOverlay,
): void {
  if (g.nodes.length === 0) return;
  if (root === undefined || !g.arcs.has(root)) root = g.nodes[0];

  const tin = new Map<string, number>();
  const tout = new Map<string, number>();
  const done = new Set<string>();
  const classified = new Set<string>();
  let timer = 0;

  const classify = (a: Arc, from: string) => {
    if (classified.has(a.edge)) return;
    classified.add(a.edge);
    if (!done.has(a.to)) {
      highlightEdge(ov, a.edge, "alert");
      setEdgeText(ov, a.edge, "B");
    } else if (directed) {
      const forward = tin.get(from)! < tin.get(a.to)!;
      highlightEdge(ov, a.edge, "dashed");
      setEdgeText(ov, a.edge, forward ? "F" : "C");
    }
  };

  const order = [root, ...g.nodes.filter((u) => u !== root)];

  for (const s of order) {
    if (tin.has(s)) continue;
    addBadge(ov, s, "root");
    tin.set(s, ++timer);
    const stack: { u: string; i: number; parEdge?: string }[] = [{ u: s, i: 0 }];

    while (stack.length) {
      const top = stack[stack.length - 1];
      const list = g.arcs.get(top.u)!;
      if (top.i < list.length) {
        const a = list[top.i++];
        if (!directed && a.edge === top.parEdge) continue;
        if (!tin.has(a.to)) {
          classified.add(a.edge);
          highlightEdge(ov, a.edge, "bold");
          tin.set(a.to, ++timer);
          stack.push({ u: a.to, i: 0, parEdge: a.edge });
        } else {
          classify(a, top.u);
        }
      } else {
        tout.set(top.u, timer);
        done.add(top.u);
        stack.pop();
      }
    }
  }

  for (const u of g.nodes) {
    addBadge(ov, u, `[${tin.get(u)},${tout.get(u)}]`);
  }
}
