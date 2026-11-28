import { Graph, TestCases } from "../types";
import { compareNodes } from "./graphAlgoUtils";
import { isInteger, stripNode } from "./utils";

/* NOTE: <<- Summary ->>
 * Turns the current testcases back into text in formats used by competitive
 * programming problems (and Graphviz DOT).
 *
 * Indexing: "keep" prints the node names as they are; 0 / 1 renumbers the
 * nodes of each testcase to 0..n-1 / 1..n in sorted order.
 */

export type ExportFormat = "edges" | "adjList" | "matrix" | "parent" | "dot";
export type ExportIndexing = "keep" | 0 | 1;

export interface ExportOptions {
  format: ExportFormat;
  indexing: ExportIndexing;
  weights: boolean;
  multiTest: boolean; // prepend t and print every testcase
}

interface Simple {
  names: string[]; // printed name of node i
  edges: [number, number, string | undefined][];
}

function simplify(g: Graph, indexing: ExportIndexing): Simple {
  const nodes = [...g.nodes].sort(compareNodes);
  const idx = new Map<string, number>();
  nodes.forEach((u, i) => idx.set(u, i));

  const names = nodes.map((u, i) =>
    indexing === "keep" ? stripNode(u) : (i + indexing).toString(),
  );

  const edges: Simple["edges"] = g.edges.map((e) => {
    const [u, v] = e.split(" ");
    return [idx.get(u)!, idx.get(v)!, g.edgeLabels.get(e)];
  });

  return { names, edges };
}

function exportOne(
  s: Simple,
  directed: boolean,
  opt: ExportOptions,
): string | { error: string } {
  const n = s.names.length;
  const w = (label: string | undefined) =>
    opt.weights && label !== undefined ? " " + label : "";
  const lines: string[] = [];

  switch (opt.format) {
    case "edges": {
      lines.push(`${n} ${s.edges.length}`);
      for (const [u, v, l] of s.edges) {
        lines.push(`${s.names[u]} ${s.names[v]}${w(l)}`);
      }
      break;
    }
    case "adjList": {
      const adj: string[][] = s.names.map(() => []);
      for (const [u, v, l] of s.edges) {
        adj[u].push(s.names[v] + (opt.weights && l !== undefined ? ":" + l : ""));
        if (!directed && u !== v) {
          adj[v].push(s.names[u] + (opt.weights && l !== undefined ? ":" + l : ""));
        }
      }
      lines.push(`${n}`);
      for (const list of adj) lines.push([list.length, ...list].join(" "));
      break;
    }
    case "matrix": {
      const a: string[][] = s.names.map(() => s.names.map(() => "0"));
      const add = (u: number, v: number, l: string | undefined) => {
        if (opt.weights && l !== undefined && isInteger(l)) a[u][v] = l;
        else a[u][v] = (parseInt(a[u][v]) + 1).toString();
      };
      for (const [u, v, l] of s.edges) {
        add(u, v, l);
        if (!directed && u !== v) add(v, u, l);
      }
      lines.push(`${n}`);
      for (const r of a) lines.push(r.join(" "));
      break;
    }
    case "parent": {
      if (directed) return { error: "parent array needs an undirected tree" };
      if (s.edges.length !== n - 1) return { error: "not a tree" };
      const adj: number[][] = s.names.map(() => []);
      for (const [u, v] of s.edges) {
        if (u === v) return { error: "not a tree" };
        adj[u].push(v);
        adj[v].push(u);
      }
      const par = new Array<number>(n).fill(-2);
      if (n > 0) par[0] = -1;
      const q = n > 0 ? [0] : [];
      for (let qi = 0; qi < q.length; qi++) {
        for (const v of adj[q[qi]]) {
          if (par[v] === -2) {
            par[v] = q[qi];
            q.push(v);
          }
        }
      }
      if (q.length !== n) return { error: "not a tree" };
      const none = opt.indexing === 1 ? "0" : "-1";
      lines.push(`${n}`);
      lines.push(par.map((p) => (p < 0 ? none : s.names[p])).join(" "));
      break;
    }
    case "dot": {
      const q = (x: string) => JSON.stringify(x);
      lines.push(directed ? "digraph G {" : "graph G {");
      for (const name of s.names) lines.push(`  ${q(name)};`);
      for (const [u, v, l] of s.edges) {
        const attr =
          opt.weights && l !== undefined ? ` [label=${q(l)}]` : "";
        lines.push(
          `  ${q(s.names[u])} ${directed ? "->" : "--"} ${q(s.names[v])}${attr};`,
        );
      }
      lines.push("}");
      break;
    }
  }

  return lines.join("\n");
}

export function exportGraphs(
  testCases: TestCases,
  directed: boolean,
  opt: ExportOptions,
  tabs: number[], // tab order; the first id is used without multiTest
): { text: string; error?: string } {
  const ids = tabs.filter((id) => testCases.has(id));
  const graphs = ids.map((id) => {
    const tc = testCases.get(id)!;
    return tc.inputFormat === "edges" ? tc.graphEdges : tc.graphParChild;
  });

  const chosen = opt.multiTest ? graphs : graphs.slice(0, 1);
  const parts: string[] = [];

  for (let i = 0; i < chosen.length; i++) {
    const out = exportOne(simplify(chosen[i], opt.indexing), directed, opt);
    if (typeof out !== "string") {
      return { text: "", error: `#${i + 1}: ${out.error}` };
    }
    parts.push(out);
  }

  const body = parts.join(opt.format === "dot" ? "\n\n" : "\n");
  return {
    text: opt.multiTest && opt.format !== "dot" ? `${parts.length}\n${body}` : body,
  };
}
