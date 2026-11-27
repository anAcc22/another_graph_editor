import { useEffect, useState } from "react";
import { GraphInfo, Settings } from "../types";
import { SettingsToggleSection } from "./SettingsToggleSection";
import { SettingsToggleSectionDimmed } from "./SettingsToggleSectionDimmed";
import { algoInfo, shortestPathTitle, topoSortTitle } from "./algoInfo";
import { getGraphInfo } from "./animateGraph";

interface Props {
  directed: boolean;
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
}

type NodeField = "spSource" | "spTarget" | "treeRoot" | "lcaU" | "lcaV";

interface NodeInputProps {
  label: string;
  field: NodeField;
  graphInfo: GraphInfo | undefined;
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
}

// NOTE: small text box for picking a node by its displayed name
function NodeInput({
  label,
  field,
  graphInfo,
  settings,
  setSettings,
}: NodeInputProps) {
  const value = settings[field];
  const valid =
    value.trim() === "" ||
    graphInfo === undefined ||
    graphInfo.names.includes(value.trim());

  return (
    <label className="flex items-center justify-between text-sm font-light">
      <span>{label}</span>
      <input
        type="text"
        value={value}
        placeholder="auto"
        spellCheck={false}
        className={`w-20 bg-ovr border-2 rounded-md px-1 text-center
          outline-none ${
          valid
              ? "border-border focus:border-border-hover"
              : "border-format-bad-border"
          }`}
        onChange={(e) => {
          const v = e.target.value;
          setSettings((s) => ({ ...s, [field]: v }));
        }}
      />
    </label>
  );
}

export function AlgorithmSettings({ directed, settings, setSettings }: Props) {
  const [graphInfo, setGraphInfo] = useState<GraphInfo | undefined>(
    getGraphInfo(),
  );

  useEffect(() => {
    const onInfo = (e: Event) => {
      setGraphInfo((e as CustomEvent<GraphInfo>).detail);
    };
    window.addEventListener("graphinfo", onInfo);
    return () => window.removeEventListener("graphinfo", onInfo);
  }, []);

  const lang = settings.language;
  const en = lang == "en";

  const toggle = (
    title: string,
    info: string,
    toggleId: string,
    settingsName: keyof Settings,
    dimmed = false,
  ) => {
    const Section = dimmed
      ? SettingsToggleSectionDimmed
      : SettingsToggleSection;
    return (
      <Section
        title={title}
        info={info}
        leftLabel={en ? "Hide" : "隐藏"}
        rightLabel={en ? "Show" : "展示"}
        toggleId={toggleId}
        settingsName={settingsName}
        settings={settings}
        setSettings={setSettings}
      />
    );
  };

  const nodeInput = (label: string, field: NodeField) => (
    <NodeInput
      label={label}
      field={field}
      graphInfo={graphInfo}
      settings={settings}
      setSettings={setSettings}
    />
  );

  const isEdgeNumeric = localStorage.getItem("isEdgeNumeric") === "true";

  return (
    <>
      <div
        className={
          settings.settingsFormat === "algos"
            ? `font-jetbrains flex flex-col border-2 rounded-lg bg-block
              shadow-shadow shadow border-border hover:border-border-hover p-3
              space-y-3`
            : "hidden"
        }
      >
        {toggle(
          en ? "Components" : "连通分量",
          algoInfo(directed ? "scc" : "components", lang),
          "settingsComponents",
          "showComponents",
        )}

        {!directed ? (
          toggle(
            en ? "Edge-Biconnected Components" : "边双联通分量",
            algoInfo("ebcc", lang),
            "settingsEBCC",
            "showEBCC",
          )
        ) : (
          <></>
        )}

        {!directed ? (
          toggle(
            en ? "Vertex-Biconnected Components" : "点双联通分量",
            algoInfo("vbcc", lang),
            "settingsVBCC",
            "showVBCC",
          )
        ) : (
          <></>
        )}

        {!directed ? (
          toggle(
            en ? "Bridges and Cut Vertices" : "割点和桥",
            algoInfo("bridges", lang),
            "settingsBridges",
            "showBridges",
          )
        ) : (
          <></>
        )}

        {!directed ? (
          toggle(
            en ? "Minimum Spanning Tree(s)" : "最小生成树（森林）",
            algoInfo("mst", lang),
            "settingsShowMSTs",
            "showMSTs",
            !isEdgeNumeric,
          )
        ) : (
          <></>
        )}

        {toggle(
          shortestPathTitle(graphInfo, lang),
          algoInfo("shortestPaths", lang),
          "settingsShowShortestPaths",
          "showShortestPaths",
        )}

        {settings.showShortestPaths ? (
          <div className="flex flex-col space-y-1">
            {nodeInput(en ? "Source" : "起点", "spSource")}
            {nodeInput(en ? "Target" : "终点", "spTarget")}
          </div>
        ) : (
          <></>
        )}

        {directed ? (
          toggle(
            topoSortTitle(graphInfo, lang),
            algoInfo("topoSort", lang),
            "settingsShowTopoSort",
            "showTopoSort",
          )
        ) : (
          <></>
        )}

        {!directed ? (
          toggle(
            en ? "Tree Diameter" : "树的直径",
            algoInfo("treeDiameter", lang),
            "settingsShowTreeDiameter",
            "showTreeDiameter",
          )
        ) : (
          <></>
        )}

        {!directed ? (
          toggle(
            en ? "Rooted Tree" : "有根树",
            algoInfo("rootedTree", lang),
            "settingsShowTreeInfo",
            "showTreeInfo",
          )
        ) : (
          <></>
        )}

        {!directed && settings.showTreeInfo ? (
          <div className="flex flex-col space-y-1">
            {nodeInput(en ? "Root" : "根", "treeRoot")}
            {nodeInput("LCA: u", "lcaU")}
            {nodeInput("LCA: v", "lcaV")}
          </div>
        ) : (
          <></>
        )}
      </div>
    </>
  );
}
