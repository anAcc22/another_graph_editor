import { TestCaseStats } from "../types";
import {
  ArcGraph,
  buildArcGraph,
  twoColor,
  weakComponents,
} from "./graphAlgoUtils";
import { isDAG } from "./graphTopoSort";
import { getTestCase } from "./utils";

/* NOTE: <<- Summary ->>
 * Quick facts about every testcase (visible nodes only): sizes, degrees,
 * self-loops / multi-edges and whether it is a tree, forest, DAG, ...
 */
export function buildStats(
  g: ArcGraph,
  directed: boolean,
  edgeLabels: Map<string, string>,
): TestCaseStats[] {
  const groups = new Map<number, string[]>();
  for (const u of g.nodes) {
    const t = getTestCase(u);
    if (!groups.has(t)) groups.set(t, []);
    groups.get(t)!.push(u);
  }

  const out: TestCaseStats[] = [];

  for (const [t, nodes] of [...groups.entries()].sort((a, b) => a[0] - b[0])) {
    const set = new Set(nodes);
    const edges = g.edges.filter((e) => set.has(e.split(" ")[0]));
    const sub = buildArcGraph(nodes, edges, edgeLabels, directed, new Set());

    const indeg = new Map<string, number>();
    const outdeg = new Map<string, number>();
    for (const u of nodes) {
      indeg.set(u, 0);
      outdeg.set(u, 0);
    }

    let selfLoops = 0;
    let multiEdges = 0;
    const seenPairs = new Set<string>();

    for (const e of edges) {
      const [u, v] = e.split(" ");
      outdeg.set(u, outdeg.get(u)! + 1);
      indeg.set(v, indeg.get(v)! + 1);
      if (u === v) selfLoops++;
      const key = directed || u <= v ? u + " " + v : v + " " + u;
      if (seenPairs.has(key)) multiEdges++;
      else seenPairs.add(key);
    }

    const deg = (u: string) => indeg.get(u)! + outdeg.get(u)!;
    const n = nodes.length;
    const m = edges.length;
    const comps = weakComponents(sub, directed).length;
    const simple = selfLoops === 0 && multiEdges === 0;
    const forest = !directed && simple && m === n - comps;

    let weightMin: number | undefined = undefined;
    let weightMax: number | undefined = undefined;
    if (sub.weighted) {
      for (const e of edges) {
        const w = parseInt(edgeLabels.get(e)!);
        weightMin = weightMin === undefined ? w : Math.min(weightMin, w);
        weightMax = weightMax === undefined ? w : Math.max(weightMax, w);
      }
    }

    const min = (f: (u: string) => number) =>
      n ? Math.min(...nodes.map(f)) : 0;
    const max = (f: (u: string) => number) =>
      n ? Math.max(...nodes.map(f)) : 0;

    out.push({
      id: t + 1,
      n,
      m,
      minDeg: min(deg),
      maxDeg: max(deg),
      minIn: min((u) => indeg.get(u)!),
      maxIn: max((u) => indeg.get(u)!),
      minOut: min((u) => outdeg.get(u)!),
      maxOut: max((u) => outdeg.get(u)!),
      components: comps,
      selfLoops,
      multiEdges,
      weightMin,
      weightMax,
      connected: comps <= 1,
      tree: forest && comps === 1,
      forest,
      dag: directed && isDAG(sub),
      bipartite: !directed && twoColor(sub).oddCycle === undefined,
    });
  }

  return out;
}
