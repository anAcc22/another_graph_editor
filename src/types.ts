export interface Graph {
  nodes: string[];
  adj: Map<string, string[]>;
  rev: Map<string, string[]>;
  edges: string[];
  edgeLabels: Map<string, string>;
  nodeLabels: Map<string, string>;
}

export interface TestCase {
  /* NOTE: <<- Summary ->>
   * Each testcase encompasses two graphs internally, the first being
   * the graph parsed from the "edges" input format, and the second being
   * the graph parsed from the "parentChild" input format.
   *
   * Consider implementing an adjacency matrix input format in the future.
   */
  graphEdges: Graph;
  graphParChild: Graph;
  inputFormat: InputFormat;
}

export type EdgesMode = "list" | "matrix";

export type TestCases = Map<number, TestCase>;

export interface Settings {
  language: "en" | "cn";
  drawMode: "node" | "pen" | "erase";
  expandedCanvas: boolean;
  markBorder: MarkBorder;
  markColor: number;
  settingsFormat: SettingsFormat;
  labelOffset: number;
  darkMode: boolean;
  nodeRadius: number;
  fontSize: number;
  nodeBorderWidthHalf: number;
  edgeBorderWidthHalf: number;
  edgeLength: number;
  edgeLabelSeparation: number;
  penThickness: number;
  penTransparency: number;
  eraserRadius: number;
  tension: number;
  nodeRepulsion: number;
  testCaseBoundingBoxes: boolean;
  showComponents: boolean;
  showEBCC: boolean;
  showVBCC: boolean;
  showBridges: boolean;
  showMSTs: boolean;
  showShortestPaths: boolean;
  showTopoSort: boolean;
  showTreeDiameter: boolean;
  showTreeInfo: boolean;
  showEuler: boolean;
  showFlow: boolean;
  showMatching: boolean;
  showDfsOrder: boolean;
  showCycle: boolean;
  showCondensation: boolean;
  showCentroid: boolean;
  spSource: string;
  spTarget: string;
  treeRoot: string;
  lcaU: string;
  lcaV: string;
  flowSource: string;
  flowSink: string;
  dfsRoot: string;
  treeMode: boolean;
  bipartiteMode: boolean;
  gridMode: boolean;
  lockMode: boolean;
  markedNodes: boolean;
  fixedMode: boolean;
  multiedgeMode: boolean;
  edgePhysics: boolean;
}

export interface ParsedGraph {
  status: "OK" | "BAD";
  graph?: Graph;
}

export type InputFormat = "edges" | "parentChild";
export type SettingsFormat = "algos" | "modes" | "appearance";

export const SettingsFormatList = ["algos", "modes", "appearance"];

export type ColorMap = Map<string, number>;

export type VBCCColorMap = Map<
  string,
  { edge: string | null; group: number }[]
>;
export type VBCCEdgeMap = Map<string, number>;
export type EBCCEdgeMap = Map<string, number[]>;

export type CutMap = Map<string, boolean>;

export type Layer = [number, number];

export type LayerMap = Map<string, Layer>;

export type BackedgeMap = Map<string, boolean>;
export type BridgeMap = Map<string, boolean>;

export type MSTMap = Map<string, boolean>;

export type EdgeHighlight = "bold" | "dashed" | "accent" | "alert";

export interface TestCaseStats {
  id: number; // testcase number (tab order)
  n: number;
  m: number;
  minDeg: number; // undirected: degree; directed: in + out
  maxDeg: number;
  minIn: number;
  maxIn: number;
  minOut: number;
  maxOut: number;
  components: number; // weakly connected components
  selfLoops: number;
  multiEdges: number; // edges beyond the first between the same pair
  weightMin?: number;
  weightMax?: number;
  connected: boolean;
  tree: boolean;
  forest: boolean;
  dag: boolean;
  bipartite: boolean;
}

export interface GraphInfo {
  spAlgo: "BFS" | "0-1 BFS" | "Dijkstra" | "Bellman-Ford";
  isDAG: boolean;
  names: string[]; // visible node names, as displayed on the canvas
  stats: TestCaseStats[];
  euler?: "circuit" | "path" | "none";
  maxFlow?: number;
  matching?: number;
  bipartite?: boolean;
  girth?: number | null; // null: acyclic
  sccCount?: number;
}

export interface AlgoOverlay {
  badges: Map<string, string[]>;
  edges: Map<string, EdgeHighlight>;
  edgeTexts: Map<string, string>; // replaces the edge label when present
  info: Partial<GraphInfo>; // results shown in the settings panel
}

export type Position = [number, number];
export interface PositionMap {
  positions: Map<string, Position>;
  gridWidth: number;
  gridHeight: number;
}

export type MarkBorder = "single" | "double";

export interface Randomizer {
  indexing: number;
  nodeCount: string;
  edgeCount: string;
  connected: boolean;
  tree: boolean;
  hasNodeLabel: boolean;
  nodeLabelMin: string;
  nodeLabelMax: string;
  hasEdgeLabel: boolean;
  edgeLabelMin: string;
  edgeLabelMax: string;
}
