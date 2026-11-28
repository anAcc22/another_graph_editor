import { GraphInfo } from "../types";

export type Lang = "en" | "cn";

export type InfoKey =
  | "components"
  | "scc"
  | "ebcc"
  | "vbcc"
  | "bridges"
  | "mst"
  | "shortestPaths"
  | "topoSort"
  | "treeDiameter"
  | "rootedTree"
  | "euler"
  | "maxFlow"
  | "matching"
  | "dfsOrder"
  | "girth"
  | "condensation"
  | "centroid";

// NOTE: tooltip texts shown by the (i) icon next to each algorithm
const INFO: Record<InfoKey, Record<Lang, string>> = {
  components: {
    en:
      "Connected components: groups of nodes that can reach each other. " +
      "Each component gets its own color.",
    cn: "连通分量：互相可达的节点组成一组，每个分量使用不同颜色。",
  },
  scc: {
    en:
      "Strongly connected components (directed): maximal groups where every " +
      "node can reach every other node along edge directions. " +
      "Each SCC gets its own color.",
    cn:
      "强连通分量（有向图）：沿边的方向任意两点都互相可达的最大点集，" +
      "每个强连通分量使用不同颜色。",
  },
  ebcc: {
    en:
      "Edge-biconnected components: parts that stay connected after removing " +
      "any single edge. They are separated by bridges.",
    cn: "边双连通分量：删除任意一条边后仍然连通的部分，分量之间由桥隔开。",
  },
  vbcc: {
    en:
      "Vertex-biconnected components: parts that stay connected after " +
      "removing any single node. Cut vertices belong to several of them, " +
      "so they are drawn with several colors.",
    cn:
      "点双连通分量：删除任意一个点后仍然连通的部分。" +
      "割点同时属于多个分量，因此会显示多种颜色。",
  },
  bridges: {
    en:
      "Bridge: an edge whose removal disconnects the graph (drawn as a " +
      "double line).\nCut vertex: a node whose removal disconnects the graph " +
      "(drawn as a hexagon).",
    cn:
      "桥：删除后会使图不连通的边（双线显示）。\n" +
      "割点：删除后会使图不连通的点（六边形显示）。",
  },
  mst: {
    en:
      "Minimum spanning tree (Kruskal): connects every node of each " +
      "component with the smallest total edge weight. MST edges are bold.\n" +
      "Needs an integer weight on every edge.",
    cn:
      "最小生成树（Kruskal）：用总权值最小的边连通每个分量的所有节点，" +
      "树边加粗显示。\n需要每条边都有整数权值。",
  },
  shortestPaths: {
    en:
      "Distances d= from the source; the shortest-path tree is bold and the " +
      "path to the target is highlighted.\n" +
      "The algorithm is chosen automatically:\n" +
      "• no weights → BFS\n" +
      "• weights 0/1 → 0-1 BFS\n" +
      "• weights ≥ 0 → Dijkstra\n" +
      "• negative weights → Bellman-Ford (d=-∞ means a negative cycle " +
      "is reachable)\n" +
      "Source/target: type a node below, or mark nodes on click " +
      "(1st = source, 2nd = target).",
    cn:
      "显示从起点出发的距离 d=，最短路树加粗，到终点的路径高亮。\n" +
      "算法自动选择：\n" +
      "• 无权 → BFS\n" +
      "• 权值为 0/1 → 0-1 BFS\n" +
      "• 权值 ≥ 0 → Dijkstra\n" +
      "• 有负权 → Bellman-Ford（d=-∞ 表示可到达负环）\n" +
      "起点/终点：在下方输入节点，或点击标记节点（第 1 个为起点，第 2 个为终点）。",
  },
  topoSort: {
    en:
      "Topological order (Kahn): every edge u→v goes from an earlier to a " +
      "later node. #k is the node's position (smallest node first on ties).\n" +
      "If the graph is not a DAG, one directed cycle is drawn in red.",
    cn:
      "拓扑序（Kahn）：每条边 u→v 中 u 都排在 v 之前，#k 表示节点的位置" +
      "（相同时编号小的优先）。\n如果不是 DAG，会用红色标出一个有向环。",
  },
  treeDiameter: {
    en:
      "Diameter: the longest path in a tree (found with two DFS passes; " +
      "uses edge weights if all are non-negative integers). Its endpoints " +
      "show diam=.\nCenter: the node(s) on the diameter with the smallest " +
      "eccentricity.\nOnly components that are trees are analysed.",
    cn:
      "直径：树上最长的路径（两次 DFS 求得；若所有边权为非负整数则按权值计算），" +
      "端点显示 diam=。\n中心：直径上离心率最小的节点。\n只处理是树的连通分量。",
  },
  rootedTree: {
    en:
      "dep: number of edges from the root.\n" +
      "sz: number of nodes in the subtree.\n" +
      "LCA(u, v): the deepest node that is an ancestor of both u and v; " +
      "the u–v path is highlighted.\n" +
      "Root defaults to the smallest node of each tree. Type nodes below, or " +
      "mark 1 node (root) / 2 nodes (LCA query) on click.",
    cn:
      "dep：到根的边数。\nsz：子树中的节点数。\n" +
      "LCA(u, v)：u 和 v 最深的公共祖先，并高亮 u–v 路径。\n" +
      "默认以每棵树中编号最小的节点为根。可在下方输入节点，" +
      "或点击标记 1 个节点（根）/ 2 个节点（LCA 查询）。",
  },
  euler: {
    en:
      "Eulerian path / circuit (Hierholzer): a walk using every edge exactly " +
      "once. #k is the edge's position on the walk.\n" +
      "Undirected: 0 odd-degree nodes → circuit, 2 → path.\n" +
      "Directed: in = out everywhere → circuit; one node out−in = 1 and one " +
      "in−out = 1 → path.\nAll edges must be in one component (otherwise " +
      "each part is marked split).",
    cn:
      "欧拉路径 / 回路（Hierholzer）：恰好经过每条边一次。#k 表示该边在路径中的序号。\n" +
      "无向图：奇度点 0 个 → 回路，2 个 → 路径。\n" +
      "有向图：所有点入度 = 出度 → 回路；恰有一点出−入 = 1、一点入−出 = 1 → 路径。\n" +
      "所有边必须在同一连通分量中（否则各部分标记 split）。",
  },
  maxFlow: {
    en:
      "Maximum flow (Dinic) from S to T. Capacity = edge weight if every " +
      "edge has a non-negative integer weight, otherwise 1 (= number of " +
      "edge-disjoint paths). Edges show flow/capacity; edges of a minimum " +
      "cut are red. Undirected edges carry flow in either direction.\n" +
      "Defaults: S = smallest node, T = largest node. Type nodes below, or " +
      "mark nodes on click (1st = S, 2nd = T).",
    cn:
      "最大流（Dinic），从 S 到 T。若所有边权为非负整数则容量为边权，否则为 1" +
      "（即边不相交路径数）。边上显示 流量/容量，最小割的边为红色。无向边可双向流。\n" +
      "默认：S 为最小节点，T 为最大节点。可在下方输入，或点击标记节点（第 1 个为 S，第 2 个为 T）。",
  },
  matching: {
    en:
      "Maximum bipartite matching (Hopcroft–Karp). Sides come from a " +
      "2-coloring (L / R); matched edges are highlighted.\n" +
      "If the graph is not bipartite, an odd cycle is drawn in red.",
    cn:
      "二分图最大匹配（Hopcroft–Karp）。左右部由二染色得到（L / R），匹配边高亮。\n" +
      "若不是二分图，用红色标出一个奇环。",
  },
  dfsOrder: {
    en:
      "DFS from the root (smallest node by default), neighbours in increasing " +
      "order. [tin,tout]: tin = visit order, tout = largest tin in the " +
      "subtree, so v is in u's subtree iff tin[u] ≤ tin[v] ≤ tout[u].\n" +
      "Tree edges bold, back edges red (B); directed graphs also show " +
      "forward (F) and cross (C) edges dashed.",
    cn:
      "从根开始 DFS（默认最小节点），按编号从小到大访问邻居。[tin,tout]：tin 为访问序，" +
      "tout 为子树中最大的 tin，v 在 u 的子树中当且仅当 tin[u] ≤ tin[v] ≤ tout[u]。\n" +
      "树边加粗，返祖边红色（B）；有向图还会用虚线显示前向边（F）和横叉边（C）。",
  },
  girth: {
    en:
      "Girth: length of the shortest cycle (unweighted), found by a BFS " +
      "from every node. The cycle is drawn in red. Self-loops count as 1 " +
      "and parallel undirected edges as 2.",
    cn:
      "围长：最短环的长度（不计边权），从每个点 BFS 求得，环用红色显示。" +
      "自环长度为 1，无向重边长度为 2。",
  },
  condensation: {
    en:
      "Condensation (Tarjan): scc=k numbers the strongly connected components " +
      "in topological order of the condensed DAG (scc=1 has no incoming " +
      "edges from other SCCs). Edges between SCCs are bold.",
    cn:
      "缩点（Tarjan）：scc=k 按缩点后 DAG 的拓扑序给强连通分量编号" +
      "（scc=1 没有来自其他分量的入边）。分量之间的边加粗。",
  },
  centroid: {
    en:
      "Centroid: the node whose removal leaves parts of at most n/2 nodes " +
      "(a tree has 1 or 2). max= is the size of the largest remaining part.\n" +
      "Only components that are trees are analysed.",
    cn:
      "重心：删除后剩余各部分大小都不超过 n/2 的节点（树有 1 或 2 个）。" +
      "max= 为最大剩余部分的大小。\n只处理是树的连通分量。",
  },
};

export function algoInfo(key: InfoKey, lang: Lang): string {
  return INFO[key][lang];
}

export function shortestPathTitle(
  info: GraphInfo | undefined,
  lang: Lang,
): string {
  const base = lang === "en" ? "Shortest Paths" : "最短路";
  return info === undefined ? base : `${base} · ${info.spAlgo}`;
}

export function topoSortTitle(info: GraphInfo | undefined, lang: Lang): string {
  const base = lang === "en" ? "Topological Sort" : "拓扑排序";
  if (info === undefined || info.isDAG) return base;
  return `${base} · ${lang === "en" ? "cycle" : "有环"}`;
}
