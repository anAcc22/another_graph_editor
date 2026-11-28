import { InputTabs } from "./components/InputTabs";

import { GraphCanvas } from "./components/GraphCanvas";
import { GraphSettings } from "./components/GraphSettings";

import { CornerBar } from "./components/CornerBar";
import { InitScreen } from "./components/InitScreen";
import { RandomizerScreen } from "./components/RandomizerScreen";
import { ExportScreen } from "./components/ExportScreen";

import { Settings } from "./types";
import { SettingsFormat } from "./types";
import { TestCase, TestCases } from "./types";
import { Randomizer } from "./types";
import { SettingsFormatList } from "./types";

import { getDefaultGraph } from "./components/utils";

import { useEffect, useState } from "react";
import {
  applySharedInputs,
  buildShareUrl,
  sharedDirected,
  sharedTestCases,
} from "./components/shareState";

const SHARED = sharedTestCases();
const SHARED_IDS = SHARED === undefined ? [0] : [...SHARED.keys()];

function App() {
  const [testCaseNumber, setTestCaseNumber] = useState<number>(
    SHARED_IDS.length - 1,
  );
  const [currentId, setCurrentId] = useState<number>(0);
  const [testCases, setTestCases] = useState<TestCases>(() => {
    if (SHARED !== undefined) return SHARED;
    const init = new Map<number, TestCase>();
    init.set(0, {
      graphEdges: getDefaultGraph(),
      graphParChild: getDefaultGraph(),
      inputFormat: "edges",
    });
    return init;
  });

  const [directed, setDirected] = useState<boolean>(sharedDirected() ?? false);

  const [tabs, setTabs] = useState<number[]>(SHARED_IDS);
  const [inputs, setInputs] = useState<number[]>(SHARED_IDS);

  const [shareCopied, setShareCopied] = useState<boolean>(false);
  const [exportOpen, setExportOpen] = useState<boolean>(false);

  useEffect(() => applySharedInputs(), []);

  const [settings, setSettings] = useState<Settings>({
    language:
      localStorage.getItem("language") !== null
        ? (localStorage.getItem("language")! as "en" | "cn")
        : "en",
    drawMode: "node",
    expandedCanvas: false,
    markBorder: "double",
    markColor: 1,
    labelOffset: 0,
    darkMode:
      localStorage.getItem("darkMode") !== null
        ? localStorage.getItem("darkMode") === "true"
        : false,
    nodeRadius:
      localStorage.getItem("nodeRadius") !== null
        ? Number.parseInt(localStorage.getItem("nodeRadius")!)
        : 21,
    fontSize:
      localStorage.getItem("fontSize") !== null
        ? Number.parseInt(localStorage.getItem("fontSize")!)
        : 15,
    nodeBorderWidthHalf:
      localStorage.getItem("nodeBorderWidthHalf") !== null
        ? Number.parseFloat(localStorage.getItem("nodeBorderWidthHalf")!)
        : 1,
    edgeBorderWidthHalf:
      localStorage.getItem("edgeBorderWidthHalf") !== null
        ? Number.parseFloat(localStorage.getItem("edgeBorderWidthHalf")!)
        : 1,
    edgeLength:
      localStorage.getItem("edgeLength") !== null
        ? Number.parseFloat(localStorage.getItem("edgeLength")!)
        : 80,
    edgeLabelSeparation:
      localStorage.getItem("edgeLabelSeparation") !== null
        ? Number.parseFloat(localStorage.getItem("edgeLabelSeparation")!)
        : 14,
    penThickness:
      localStorage.getItem("penThickness") !== null
        ? Number.parseFloat(localStorage.getItem("penThickness")!)
        : 1,
    penTransparency:
      localStorage.getItem("penTransparency") !== null
        ? Number.parseFloat(localStorage.getItem("penTransparency")!)
        : 0,
    eraserRadius:
      localStorage.getItem("eraserRadius") !== null
        ? Number.parseFloat(localStorage.getItem("eraserRadius")!)
        : 10,
    tension:
      localStorage.getItem("tension") !== null
        ? Number.parseFloat(localStorage.getItem("tension")!)
        : 1.6,
    nodeRepulsion:
      localStorage.getItem("nodeRepulsion") !== null
        ? Number.parseFloat(localStorage.getItem("nodeRepulsion")!)
        : 0.24,
    testCaseBoundingBoxes: true,
    showComponents: false,
    showEBCC: false,
    showVBCC: false,
    showBridges: false,
    showMSTs: false,
    showShortestPaths: false,
    showTopoSort: false,
    showTreeDiameter: false,
    showTreeInfo: false,
    showEuler: false,
    showFlow: false,
    showMatching: false,
    showDfsOrder: false,
    showCycle: false,
    showCondensation: false,
    showCentroid: false,
    spSource: "",
    spTarget: "",
    treeRoot: "",
    lcaU: "",
    lcaV: "",
    flowSource: "",
    flowSink: "",
    dfsRoot: "",
    treeMode: false,
    bipartiteMode: false,
    lockMode: false,
    markedNodes:
      localStorage.getItem("markedNodes") !== null
        ? localStorage.getItem("markedNodes") == "true"
        : false,
    fixedMode: false,
    multiedgeMode: true,
    edgePhysics:
      localStorage.getItem("edgePhysics") !== null
        ? localStorage.getItem("edgePhysics") == "true"
        : true,
    settingsFormat:
      localStorage.getItem("settingsFormat") !== null &&
      SettingsFormatList.includes(
        localStorage.getItem("settingsFormat") as string,
      )
        ? (localStorage.getItem("settingsFormat") as SettingsFormat)
        : "modes",
    gridMode: false,
  });

  const [init, setInit] = useState<boolean>(false);
  const [randomizer, setRandomizer] = useState<boolean>(false);

  const [randomizerConfig, setRandomizerConfig] = useState<Randomizer>({
    indexing:
      localStorage.getItem("randomizerIndexing") !== null
        ? parseInt(localStorage.getItem("randomizerIndexing")!)
        : 0,
    nodeCount:
      localStorage.getItem("randomizerNodeCount") !== null
        ? localStorage.getItem("randomizerNodeCount")!
        : "",
    edgeCount:
      localStorage.getItem("randomizerEdgeCount") !== null
        ? localStorage.getItem("randomizerEdgeCount")!
        : "",
    connected:
      localStorage.getItem("randomizerConnected") !== null
        ? localStorage.getItem("randomizerConnected")! == "true"
        : false,
    tree:
      localStorage.getItem("randomizerTree") !== null
        ? localStorage.getItem("randomizerTree")! == "true"
        : false,
    hasNodeLabel:
      localStorage.getItem("randomizerHasNodeLabel") !== null
        ? localStorage.getItem("randomizerHasNodeLabel")! == "true"
        : false,
    nodeLabelMin:
      localStorage.getItem("randomizerNodeLabelMin") !== null
        ? localStorage.getItem("randomizerNodeLabelMin")!
        : "",
    nodeLabelMax:
      localStorage.getItem("randomizerNodeLabelMax") !== null
        ? localStorage.getItem("randomizerNodeLabelMax")!
        : "",
    hasEdgeLabel:
      localStorage.getItem("randomizerHasEdgeLabel") !== null
        ? localStorage.getItem("randomizerHasEdgeLabel")! == "true"
        : false,
    edgeLabelMin:
      localStorage.getItem("randomizerEdgeLabelMin") !== null
        ? localStorage.getItem("randomizerEdgeLabelMin")!
        : "",
    edgeLabelMax:
      localStorage.getItem("randomizerEdgeLabelMax") !== null
        ? localStorage.getItem("randomizerEdgeLabelMax")!
        : "",
  });

  return (
    <>
      <div
        className={
          settings.darkMode
            ? `dark bg-ovr text-text absolute w-full overflow-scroll
              no-scrollbar`
            : `light bg-ovr text-text absolute w-full overflow-scroll
              no-scrollbar`
        }
      >
        {init ? (
          <InitScreen
            settings={settings}
            setInit={setInit}
            testCaseNumber={testCaseNumber}
            setTestCaseNumber={setTestCaseNumber}
            setTestCases={setTestCases}
            setTabs={setTabs}
            setCurrentId={setCurrentId}
          />
        ) : (
          <></>
        )}

        {randomizer ? (
          <RandomizerScreen
            settings={settings}
            setRandomizer={setRandomizer}
            randomizerConfig={randomizerConfig}
            setRandomizerConfig={setRandomizerConfig}
          />
        ) : (
          <></>
        )}

        {exportOpen ? (
          <ExportScreen
            settings={settings}
            setExport={setExportOpen}
            testCases={testCases}
            directed={directed}
            tabs={tabs}
            currentId={currentId}
          />
        ) : (
          <></>
        )}

        <InputTabs
          settings={settings}
          tabs={tabs}
          setTabs={setTabs}
          inputs={inputs}
          setInputs={setInputs}
          testCases={testCases}
          setTestCases={setTestCases}
          testCaseNumber={testCaseNumber}
          setTestCaseNumber={setTestCaseNumber}
          currentId={currentId}
          setCurrentId={setCurrentId}
          directed={directed}
          setDirected={setDirected}
          setInit={setInit}
          setRandomizer={setRandomizer}
          randomizerConfig={randomizerConfig}
        />

        <div className="relative z-0">
          <GraphCanvas
            testCases={testCases}
            directed={directed}
            settings={settings}
            setSettings={setSettings}
            setExport={setExportOpen}
          />
        </div>

        {settings.expandedCanvas ? (
          <></>
        ) : (
          <GraphSettings
            directed={directed}
            settings={settings}
            setSettings={setSettings}
          />
        )}

        <CornerBar
          settings={settings}
          setSettings={setSettings}
          extra={
            <button
              className="flex items-center h-7 px-2 border-2 border-border
                rounded-md bg-block hover:border-border-hover"
              title={
                settings.language === "en"
                  ? "Copy a link that reopens these inputs"
                  : "复制可恢复当前输入的链接"
              }
              onClick={() => {
                const url = buildShareUrl(directed, tabs, testCases);
                navigator.clipboard
                  ?.writeText(url)
                  .then(() => {
                    setShareCopied(true);
                    setTimeout(() => setShareCopied(false), 1500);
                  })
                  .catch(() => window.prompt("URL", url));
              }}
            >
              {shareCopied
                ? settings.language === "en"
                  ? "Copied!"
                  : "已复制!"
                : settings.language === "en"
                  ? "Share"
                  : "分享"}
            </button>
          }
        />
      </div>
    </>
  );
}

export default App;
