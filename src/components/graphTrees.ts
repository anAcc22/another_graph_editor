import { AlgoOverlay } from "../types";
import {
  Arc,
  ArcGraph,
  addBadge,
  formatNumber,
  highlightEdge,
} from "./graphAlgoUtils";

/* NOTE: <<- Summary ->>
 * Undirected graphs only. Every connected component that is a tree
 * (|E| = |V| - 1, so no multiedges or self-loops) with at least 2 nodes is
 * analysed on its own; other components are left alone.
 */

export function treeComponents(g: ArcGraph): string[][] {
  const comp = new Map<string, number>();
  const comps: string[][] = [];

  for (const s of g.nodes) {
    if (comp.has(s)) continue;
    const id = comps.length;
    const members = [s];
    comp.set(s, id);
    for (let qi = 0; qi < members.length; qi++) {
      for (const a of g.arcs.get(members[qi])!) {
        if (!comp.has(a.to)) {
          comp.set(a.to, id);
          members.push(a.to);
        }
      }
    }
    comps.push(members);
  }

  const edgeCnt = new Array<number>(comps.length).fill(0);
  for (const e of g.edges) edgeCnt[comp.get(e.split(" ")[0])!]++;

  return comps.filter((c, i) => c.length >= 2 && edgeCnt[i] === c.length - 1);
}

export interface TreeWalk {
  dist: Map<string, number>;
  depth: Map<string, number>;
  parArc: Map<string, Arc & { from: string }>;
  order: string[]; // preorder: parents come before children
}

export function walkTree(g: ArcGraph, root: string, useWeights: boolean): TreeWalk {
  const dist = new Map<string, number>([[root, 0]]);
  const depth = new Map<string, number>([[root, 0]]);
  const parArc = new Map<string, Arc & { from: string }>();
  const order: string[] = [];
  const stack = [root];

  while (stack.length) {
    const u = stack.pop()!;
    order.push(u);
    for (const a of g.arcs.get(u)!) {
      if (dist.has(a.to)) continue;
      dist.set(a.to, dist.get(u)! + (useWeights ? a.w : 1));
      depth.set(a.to, depth.get(u)! + 1);
      parArc.set(a.to, { ...a, from: u });
      stack.push(a.to);
    }
  }

  return { dist, depth, parArc, order };
}

function farthest(walk: TreeWalk): string {
  let best = walk.order[0];
  for (const u of walk.order) {
    if (walk.dist.get(u)! > walk.dist.get(best)!) best = u;
  }
  return best;
}

/* Diameter (two DFS passes) and center(s) of every tree component.
 * Uses edge weights when they are all non-negative integers.
 */
export function buildTreeDiameters(g: ArcGraph, ov: AlgoOverlay): void {
  const useWeights = g.weighted && !g.hasNegative;

  for (const comp of treeComponents(g)) {
    const a = farthest(walkTree(g, comp[0], useWeights));
    const walk = walkTree(g, a, useWeights);
    const b = farthest(walk);
    const diam = walk.dist.get(b)!;

    const path = [b];
    for (let cur = b; cur !== a; ) {
      const p = walk.parArc.get(cur)!;
      highlightEdge(ov, p.edge, "accent");
      cur = p.from;
      path.push(cur);
    }

    let bestEcc = Infinity;
    for (const u of path) {
      const d = walk.dist.get(u)!;
      bestEcc = Math.min(bestEcc, Math.max(d, diam - d));
    }

    addBadge(ov, a, "diam=" + formatNumber(diam));
    if (b !== a) addBadge(ov, b, "diam=" + formatNumber(diam));

    for (const u of path) {
      const d = walk.dist.get(u)!;
      if (Math.max(d, diam - d) === bestEcc) addBadge(ov, u, "center");
    }
  }
}

/* Depth and subtree size for every node of every tree component.
 *
 * Root: `root` for the tree that contains it, the smallest node otherwise.
 * If both nodes of `lca` lie in the same tree, the path between them is
 * highlighted and their LCA is labelled.
 */
export function buildTreeInfo(
  g: ArcGraph,
  root: string | undefined,
  lca: [string, string] | undefined,
  ov: AlgoOverlay,
): void {
  for (const comp of treeComponents(g)) {
    const inComp = new Set(comp);

    const r = root !== undefined && inComp.has(root) ? root : comp[0];
    const walk = walkTree(g, r, false);

    const size = new Map<string, number>();
    for (const u of comp) size.set(u, 1);
    for (let i = walk.order.length - 1; i > 0; i--) {
      const u = walk.order[i];
      const p = walk.parArc.get(u)!.from;
      size.set(p, size.get(p)! + size.get(u)!);
    }

    addBadge(ov, r, "root");
    for (const u of comp) {
      addBadge(ov, u, "dep=" + walk.depth.get(u)!);
      addBadge(ov, u, "sz=" + size.get(u)!);
    }

    if (lca !== undefined && inComp.has(lca[0]) && inComp.has(lca[1])) {
      let [u, v] = lca;
      while (u !== v) {
        if (walk.depth.get(u)! < walk.depth.get(v)!) [u, v] = [v, u];
        const p = walk.parArc.get(u)!;
        highlightEdge(ov, p.edge, "accent");
        u = p.from;
      }
      addBadge(ov, u, "LCA");
    }
  }
}

/* Centroid(s) of every tree component: the node(s) whose removal leaves
 * parts of at most n/2 nodes. Badge max= is the size of the largest part.
 */
export function buildCentroids(g: ArcGraph, ov: AlgoOverlay): void {
  for (const comp of treeComponents(g)) {
    const walk = walkTree(g, comp[0], false);
    const n = comp.length;

    const size = new Map<string, number>();
    const heavy = new Map<string, number>(); // largest child subtree
    for (const u of comp) {
      size.set(u, 1);
      heavy.set(u, 0);
    }
    for (let i = walk.order.length - 1; i > 0; i--) {
      const u = walk.order[i];
      const p = walk.parArc.get(u)!.from;
      size.set(p, size.get(p)! + size.get(u)!);
      heavy.set(p, Math.max(heavy.get(p)!, size.get(u)!));
    }

    let best = Infinity;
    const part = new Map<string, number>();
    for (const u of comp) {
      const m = Math.max(heavy.get(u)!, n - size.get(u)!);
      part.set(u, m);
      best = Math.min(best, m);
    }

    for (const u of comp) {
      if (part.get(u) === best) {
        addBadge(ov, u, "centroid");
        addBadge(ov, u, "max=" + best);
      }
    }
  }
}
