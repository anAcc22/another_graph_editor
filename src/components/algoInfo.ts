import { GraphInfo } from "../types";

type Lang = "en" | "cn";

type InfoKey =
  | "components"
  | "scc"
  | "ebcc"
  | "vbcc"
  | "bridges"
  | "mst"
  | "shortestPaths"
  | "topoSort"
  | "treeDiameter"
  | "rootedTree";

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
