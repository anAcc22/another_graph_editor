import { GraphInfo, Settings } from "../types";
import {
  InfoKey,
  Lang,
  algoInfo,
  shortestPathTitle,
  topoSortTitle,
} from "./algoInfo";

/* NOTE: <<- Summary ->>
 * Every algorithm of the "Algos" tab, described as data so the panel can
 * group, collapse and search them.
 */

export type NodeField =
  | "spSource"
  | "spTarget"
  | "treeRoot"
  | "lcaU"
  | "lcaV"
  | "flowSource"
  | "flowSink"
  | "dfsRoot";

export type GroupId = "connectivity" | "paths" | "flow" | "trees";

export const GROUPS: { id: GroupId; name: Record<Lang, string> }[] = [
  { id: "connectivity", name: { en: "Connectivity", cn: "连通性" } },
  { id: "paths", name: { en: "Paths & Cycles", cn: "路径与环" } },
  { id: "flow", name: { en: "Flow & Matching", cn: "网络流与匹配" } },
  { id: "trees", name: { en: "Trees", cn: "树" } },
];

export interface AlgoEntry {
  group: GroupId;
  settingsName: keyof Settings;
  toggleId: string;
  applies: "directed" | "undirected" | "both";
  name: (directed: boolean, lang: Lang) => string;
  // NOTE: name plus the live result, e.g. "Max Flow · flow=3"
  title?: (info: GraphInfo | undefined, lang: Lang) => string | undefined;
  info: (directed: boolean) => InfoKey;
  keywords: string[];
  dimmed?: () => boolean;
  inputs?: { field: NodeField; label: Record<Lang, string> }[];
}

const tr = (en: string, cn: string) => (_: boolean, lang: Lang) =>
  lang === "en" ? en : cn;

const suffix = (base: string, extra: string | undefined) =>
  extra === undefined ? base : `${base} · ${extra}`;

export const ALGOS: AlgoEntry[] = [
  // --- connectivity ---
  {
    group: "connectivity",
    settingsName: "showComponents",
    toggleId: "settingsComponents",
    applies: "both",
    name: (d, lang) =>
      d
        ? lang === "en"
          ? "Strongly Connected Components"
          : "强连通分量"
        : lang === "en"
          ? "Components"
          : "连通分量",
    info: (d) => (d ? "scc" : "components"),
    keywords: ["components", "scc", "connected", "kosaraju", "连通", "强连通"],
  },
  {
    group: "connectivity",
    settingsName: "showCondensation",
    toggleId: "settingsShowCondensation",
    applies: "directed",
    name: tr("SCC Condensation", "缩点"),
    title: (info, lang) =>
      info?.sccCount === undefined
        ? undefined
        : suffix(
            lang === "en" ? "SCC Condensation" : "缩点",
            `${info.sccCount} SCC`,
          ),
    info: () => "condensation",
    keywords: ["condensation", "scc", "tarjan", "dag", "缩点", "强连通"],
  },
  {
    group: "connectivity",
    settingsName: "showEBCC",
    toggleId: "settingsEBCC",
    applies: "undirected",
    name: tr("Edge-Biconnected Components", "边双联通分量"),
    info: () => "ebcc",
    keywords: ["ebcc", "2-edge", "biconnected", "边双"],
  },
  {
    group: "connectivity",
    settingsName: "showVBCC",
    toggleId: "settingsVBCC",
    applies: "undirected",
    name: tr("Vertex-Biconnected Components", "点双联通分量"),
    info: () => "vbcc",
    keywords: ["vbcc", "bcc", "biconnected", "block", "点双"],
  },
  {
    group: "connectivity",
    settingsName: "showBridges",
    toggleId: "settingsBridges",
    applies: "undirected",
    name: tr("Bridges and Cut Vertices", "割点和桥"),
    info: () => "bridges",
    keywords: ["bridge", "cut vertex", "articulation", "tarjan", "割点", "桥"],
  },

  // --- paths & cycles ---
  {
    group: "paths",
    settingsName: "showShortestPaths",
    toggleId: "settingsShowShortestPaths",
    applies: "both",
    name: tr("Shortest Paths", "最短路"),
    title: (info, lang) => shortestPathTitle(info, lang),
    info: () => "shortestPaths",
    keywords: [
      "shortest",
      "path",
      "dijkstra",
      "bfs",
      "0-1",
      "bellman",
      "ford",
      "sssp",
      "最短路",
    ],
    inputs: [
      { field: "spSource", label: { en: "Source", cn: "起点" } },
      { field: "spTarget", label: { en: "Target", cn: "终点" } },
    ],
  },
  {
    group: "paths",
    settingsName: "showTopoSort",
    toggleId: "settingsShowTopoSort",
    applies: "directed",
    name: tr("Topological Sort", "拓扑排序"),
    title: (info, lang) => topoSortTitle(info, lang),
    info: () => "topoSort",
    keywords: ["topological", "topo", "kahn", "dag", "order", "拓扑"],
  },
  {
    group: "paths",
    settingsName: "showEuler",
    toggleId: "settingsShowEuler",
    applies: "both",
    name: tr("Euler Path / Circuit", "欧拉路径 / 回路"),
    title: (info, lang) => {
      if (info?.euler === undefined) return undefined;
      const words = {
        circuit: { en: "circuit", cn: "回路" },
        path: { en: "path", cn: "路径" },
        none: { en: "none", cn: "不存在" },
      };
      return suffix(
        lang === "en" ? "Euler Path / Circuit" : "欧拉路径 / 回路",
        words[info.euler][lang],
      );
    },
    info: () => "euler",
    keywords: ["euler", "eulerian", "hierholzer", "circuit", "tour", "欧拉"],
  },
  {
    group: "paths",
    settingsName: "showDfsOrder",
    toggleId: "settingsShowDfsOrder",
    applies: "both",
    name: tr("DFS Order & Edge Types", "DFS 序与边分类"),
    info: () => "dfsOrder",
    keywords: [
      "dfs",
      "tin",
      "tout",
      "euler tour",
      "back edge",
      "forward",
      "cross",
      "dfs序",
      "返祖",
    ],
    inputs: [{ field: "dfsRoot", label: { en: "Root", cn: "根" } }],
  },
  {
    group: "paths",
    settingsName: "showCycle",
    toggleId: "settingsShowCycle",
    applies: "both",
    name: tr("Shortest Cycle (Girth)", "最小环（围长）"),
    title: (info, lang) => {
      if (info?.girth === undefined) return undefined;
      const base = lang === "en" ? "Shortest Cycle" : "最小环";
      return info.girth === null
        ? suffix(base, lang === "en" ? "acyclic" : "无环")
        : suffix(base, `girth=${info.girth}`);
    },
    info: () => "girth",
    keywords: ["cycle", "girth", "loop", "最小环", "围长", "环"],
  },

  // --- flow & matching ---
  {
    group: "flow",
    settingsName: "showFlow",
    toggleId: "settingsShowFlow",
    applies: "both",
    name: tr("Max Flow / Min Cut", "最大流 / 最小割"),
    title: (info, lang) =>
      info?.maxFlow === undefined
        ? undefined
        : suffix(
            lang === "en" ? "Max Flow / Min Cut" : "最大流 / 最小割",
            `flow=${info.maxFlow}`,
          ),
    info: () => "maxFlow",
    keywords: ["flow", "max flow", "min cut", "dinic", "network", "网络流", "最大流", "最小割"],
    inputs: [
      { field: "flowSource", label: { en: "Source", cn: "源点" } },
      { field: "flowSink", label: { en: "Sink", cn: "汇点" } },
    ],
  },
  {
    group: "flow",
    settingsName: "showMatching",
    toggleId: "settingsShowMatching",
    applies: "undirected",
    name: tr("Bipartite Matching", "二分图匹配"),
    title: (info, lang) => {
      const base = lang === "en" ? "Bipartite Matching" : "二分图匹配";
      if (info?.bipartite === false)
        return suffix(base, lang === "en" ? "not bipartite" : "非二分图");
      if (info?.matching === undefined) return undefined;
      return suffix(base, `|M|=${info.matching}`);
    },
    info: () => "matching",
    keywords: ["matching", "bipartite", "hopcroft", "karp", "kuhn", "匹配", "二分图"],
  },

  // --- trees ---
  {
    group: "trees",
    settingsName: "showMSTs",
    toggleId: "settingsShowMSTs",
    applies: "undirected",
    name: tr("Minimum Spanning Tree(s)", "最小生成树（森林）"),
    info: () => "mst",
    keywords: ["mst", "spanning", "kruskal", "prim", "最小生成树"],
    dimmed: () => localStorage.getItem("isEdgeNumeric") !== "true",
  },
  {
    group: "trees",
    settingsName: "showTreeDiameter",
    toggleId: "settingsShowTreeDiameter",
    applies: "undirected",
    name: tr("Tree Diameter", "树的直径"),
    info: () => "treeDiameter",
    keywords: ["diameter", "center", "longest path", "直径", "中心"],
  },
  {
    group: "trees",
    settingsName: "showTreeInfo",
    toggleId: "settingsShowTreeInfo",
    applies: "undirected",
    name: tr("Rooted Tree", "有根树"),
    info: () => "rootedTree",
    keywords: ["rooted", "depth", "subtree", "size", "lca", "ancestor", "深度", "子树", "祖先"],
    inputs: [
      { field: "treeRoot", label: { en: "Root", cn: "根" } },
      { field: "lcaU", label: { en: "LCA: u", cn: "LCA: u" } },
      { field: "lcaV", label: { en: "LCA: v", cn: "LCA: v" } },
    ],
  },
  {
    group: "trees",
    settingsName: "showCentroid",
    toggleId: "settingsShowCentroid",
    applies: "undirected",
    name: tr("Tree Centroid", "树的重心"),
    info: () => "centroid",
    keywords: ["centroid", "decomposition", "重心"],
  },
];

export function appliesTo(a: AlgoEntry, directed: boolean): boolean {
  return a.applies === "both" || (a.applies === "directed") === directed;
}

export function entryTitle(
  a: AlgoEntry,
  directed: boolean,
  info: GraphInfo | undefined,
  lang: Lang,
): string {
  return a.title?.(info, lang) ?? a.name(directed, lang);
}

export function matchesQuery(a: AlgoEntry, query: string): boolean {
  const q = query.trim().toLowerCase();
  if (q === "") return true;
  const hay = [
    a.name(false, "en"),
    a.name(true, "en"),
    a.name(false, "cn"),
    a.name(true, "cn"),
    ...a.keywords,
  ]
    .join(" ")
    .toLowerCase();
  return q.split(/\s+/).every((w) => hay.includes(w));
}

export { algoInfo };
