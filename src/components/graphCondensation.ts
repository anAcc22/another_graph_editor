import { AlgoOverlay } from "../types";
import { ArcGraph, addBadge, highlightEdge } from "./graphAlgoUtils";

/* NOTE: <<- Summary ->>
 * Directed only. Strongly connected components with Tarjan's algorithm
 * (iterative). Tarjan finds SCCs in reverse topological order of the
 * condensation DAG, so they are numbered backwards: scc=1 is a source of
 * the DAG. Edges between different SCCs (the DAG's edges) are bold.
 */
export function buildCondensation(g: ArcGraph, ov: AlgoOverlay): void {
  const idx = new Map<string, number>();
  const low = new Map<string, number>();
  const onStack = new Set<string>();
  const st: string[] = [];
  const comps: string[][] = [];
  let timer = 0;

  for (const s of g.nodes) {
    if (idx.has(s)) continue;
    const call: { u: string; i: number }[] = [{ u: s, i: 0 }];
    idx.set(s, timer);
    low.set(s, timer++);
    st.push(s);
    onStack.add(s);

    while (call.length) {
      const top = call[call.length - 1];
      const list = g.arcs.get(top.u)!;
      if (top.i < list.length) {
        const v = list[top.i++].to;
        if (!idx.has(v)) {
          idx.set(v, timer);
          low.set(v, timer++);
          st.push(v);
          onStack.add(v);
          call.push({ u: v, i: 0 });
        } else if (onStack.has(v)) {
          low.set(top.u, Math.min(low.get(top.u)!, idx.get(v)!));
        }
      } else {
        call.pop();
        const u = top.u;
        if (call.length) {
          const p = call[call.length - 1].u;
          low.set(p, Math.min(low.get(p)!, low.get(u)!));
        }
        if (low.get(u) === idx.get(u)) {
          const comp: string[] = [];
          let w: string;
          do {
            w = st.pop()!;
            onStack.delete(w);
            comp.push(w);
          } while (w !== u);
          comps.push(comp);
        }
      }
    }
  }

  const compOf = new Map<string, number>();
  comps.forEach((c, i) => {
    const k = comps.length - i;
    for (const u of c) {
      compOf.set(u, k);
      addBadge(ov, u, "scc=" + k);
    }
  });

  for (const e of g.edges) {
    const [u, v] = e.split(" ");
    if (compOf.get(u) !== compOf.get(v)) highlightEdge(ov, e, "bold");
  }

  ov.info.sccCount = comps.length;
}
