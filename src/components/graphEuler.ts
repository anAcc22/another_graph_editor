import { AlgoOverlay } from "../types";
import {
  Arc,
  ArcGraph,
  addBadge,
  compareNodes,
  setEdgeText,
  weakComponents,
} from "./graphAlgoUtils";

/* NOTE: <<- Summary ->>
 * Eulerian path / circuit with Hierholzer's algorithm.
 *
 * - undirected: 0 odd-degree nodes -> circuit, 2 -> path
 * - directed:   in = out everywhere -> circuit,
 *               one node out - in = 1 and one node in - out = 1 -> path
 * - every edge must lie in a single (weakly) connected component
 *
 * Edges get "#k" (their position on the walk). If no walk exists, the nodes
 * breaking the degree condition get a badge explaining why.
 */
export function buildEuler(
  g: ArcGraph,
  directed: boolean,
  ov: AlgoOverlay,
): void {
  if (g.edges.length === 0) return;

  const deg = new Map<string, number>();
  const indeg = new Map<string, number>();
  for (const u of g.nodes) {
    deg.set(u, 0);
    indeg.set(u, 0);
  }
  for (const e of g.edges) {
    const [u, v] = e.split(" ");
    deg.set(u, deg.get(u)! + 1);
    if (directed) indeg.set(v, indeg.get(v)! + 1);
    else deg.set(v, deg.get(v)! + 1);
  }

  const withEdges = weakComponents(g, directed).filter((c) =>
    c.some((u) => deg.get(u)! > 0 || indeg.get(u)! > 0),
  );

  let start: string | undefined = undefined;
  let kind: "circuit" | "path" | "none" = "none";
  const bad: [string, string][] = [];

  if (!directed) {
    const odd = g.nodes.filter((u) => deg.get(u)! % 2 === 1);
    if (odd.length === 0) kind = "circuit";
    else if (odd.length === 2) {
      kind = "path";
      start = odd[0];
    } else for (const u of odd) bad.push([u, "odd"]);
  } else {
    const plus: string[] = [];
    const minus: string[] = [];
    for (const u of g.nodes) {
      const d = deg.get(u)! - indeg.get(u)!;
      if (d === 1) plus.push(u);
      else if (d === -1) minus.push(u);
      else if (d !== 0) bad.push([u, (d > 0 ? "out-in=" : "in-out=") + Math.abs(d)]);
    }
    if (bad.length === 0 && plus.length === 0 && minus.length === 0) {
      kind = "circuit";
    } else if (bad.length === 0 && plus.length === 1 && minus.length === 1) {
      kind = "path";
      start = plus[0];
    } else {
      for (const u of plus) bad.push([u, "out-in=1"]);
      for (const u of minus) bad.push([u, "in-out=1"]);
    }
  }

  if (kind !== "none" && withEdges.length > 1) {
    kind = "none";
    for (const c of withEdges) addBadge(ov, c[0], "split");
  }

  ov.info.euler = kind;

  if (kind === "none") {
    bad.sort((a, b) => compareNodes(a[0], b[0]));
    for (const [u, why] of bad) addBadge(ov, u, why);
    return;
  }

  if (start === undefined) {
    start = g.nodes.find((u) => deg.get(u)! > 0)!;
  }

  const used = new Set<string>();
  const ptr = new Map<string, number>();
  const stack: { u: string; via?: Arc }[] = [{ u: start }];
  const walk: Arc[] = [];

  while (stack.length) {
    const top = stack[stack.length - 1];
    const list = g.arcs.get(top.u)!;
    let i = ptr.get(top.u) ?? 0;
    while (i < list.length && used.has(list[i].edge)) i++;
    if (i < list.length) {
      const a = list[i];
      ptr.set(top.u, i + 1);
      used.add(a.edge);
      stack.push({ u: a.to, via: a });
    } else {
      ptr.set(top.u, i);
      stack.pop();
      if (top.via !== undefined) walk.push(top.via);
    }
  }

  walk.reverse();
  walk.forEach((a, i) => setEdgeText(ov, a.edge, "#" + (i + 1)));

  const end = walk.length ? walk[walk.length - 1].to : start;
  addBadge(ov, start, "start");
  if (end !== start) addBadge(ov, end, "end");
}
