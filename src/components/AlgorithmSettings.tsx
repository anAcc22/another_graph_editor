import { useEffect, useState } from "react";
import { GraphInfo, Settings } from "../types";
import { SettingsToggleSection } from "./SettingsToggleSection";
import { SettingsToggleSectionDimmed } from "./SettingsToggleSectionDimmed";
import {
  ALGOS,
  AlgoEntry,
  GROUPS,
  GroupId,
  NodeField,
  algoInfo,
  appliesTo,
  entryTitle,
  matchesQuery,
} from "./algoRegistry";
import { getGraphInfo } from "./animateGraph";
import { GraphStats } from "./GraphStatsPanel";

interface Props {
  directed: boolean;
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
}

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

const OPEN_KEY = "algoGroupsOpen";

function loadOpenGroups(): Record<GroupId, boolean> {
  const fallback: Record<GroupId, boolean> = {
    connectivity: true,
    paths: false,
    flow: false,
    trees: false,
  };
  try {
    const raw = localStorage.getItem(OPEN_KEY);
    if (raw !== null) return { ...fallback, ...JSON.parse(raw) };
  } catch {
    // NOTE: ignore broken storage, fall back to defaults
  }
  return fallback;
}

export function AlgorithmSettings({ directed, settings, setSettings }: Props) {
  const [graphInfo, setGraphInfo] = useState<GraphInfo | undefined>(
    getGraphInfo(),
  );
  const [open, setOpen] = useState<Record<GroupId, boolean>>(loadOpenGroups);
  const [query, setQuery] = useState<string>("");

  useEffect(() => {
    const onInfo = (e: Event) => {
      setGraphInfo((e as CustomEvent<GraphInfo>).detail);
    };
    window.addEventListener("graphinfo", onInfo);
    return () => window.removeEventListener("graphinfo", onInfo);
  }, []);

  const lang = settings.language;
  const en = lang == "en";
  const searching = query.trim() !== "";

  const toggleGroup = (id: GroupId) => {
    setOpen((o) => {
      const next = { ...o, [id]: !o[id] };
      try {
        localStorage.setItem(OPEN_KEY, JSON.stringify(next));
      } catch {
        // NOTE: storage may be unavailable (private mode)
      }
      return next;
    });
  };

  const renderEntry = (a: AlgoEntry) => {
    const title = entryTitle(a, directed, graphInfo, lang);

    if (!appliesTo(a, directed)) {
      // NOTE: only reachable while searching, so the user knows it exists
      return (
        <div key={a.toggleId} className="flex flex-col opacity-50">
          <span className="font-semibold text-base">{title}</span>
          <span className="text-xs font-light">
            {a.applies === "directed"
              ? en
                ? "(directed only)"
                : "（仅有向图）"
              : en
                ? "(undirected only)"
                : "（仅无向图）"}
          </span>
        </div>
      );
    }

    const Section = a.dimmed?.()
      ? SettingsToggleSectionDimmed
      : SettingsToggleSection;

    return (
      <div key={a.toggleId} className="flex flex-col space-y-1">
        <Section
          title={title}
          info={algoInfo(a.info(directed), lang)}
          leftLabel={en ? "Hide" : "隐藏"}
          rightLabel={en ? "Show" : "展示"}
          toggleId={a.toggleId}
          settingsName={a.settingsName}
          settings={settings}
          setSettings={setSettings}
        />
        {a.inputs !== undefined && settings[a.settingsName] ? (
          <div className="flex flex-col space-y-1">
            {a.inputs.map((inp) => (
              <NodeInput
                key={inp.field}
                label={inp.label[lang]}
                field={inp.field}
                graphInfo={graphInfo}
                settings={settings}
                setSettings={setSettings}
              />
            ))}
          </div>
        ) : (
          <></>
        )}
      </div>
    );
  };

  const groups = GROUPS.map((grp) => {
    const entries = ALGOS.filter(
      (a) =>
        a.group === grp.id &&
        (searching ? matchesQuery(a, query) : appliesTo(a, directed)),
    );
    const activeCount = entries.filter(
      (a) => appliesTo(a, directed) && settings[a.settingsName],
    ).length;
    return { grp, entries, activeCount };
  }).filter((x) => x.entries.length > 0);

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
        <GraphStats info={graphInfo} directed={directed} lang={lang} />

        <div className="relative flex items-center">
          <input
            type="text"
            value={query}
            spellCheck={false}
            placeholder={en ? "Search algorithms…" : "搜索算法…"}
            className="w-full bg-ovr border-2 border-border rounded-md px-2 py-0.5
              pr-7 text-sm outline-none focus:border-border-hover"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape") setQuery("");
            }}
          />
          {searching ? (
            <button
              className="absolute right-2 text-sm text-border-hover
                hover:text-text"
              title={en ? "Clear" : "清除"}
              onClick={() => setQuery("")}
            >
              ✕
            </button>
          ) : (
            <></>
          )}
        </div>

        {groups.length === 0 ? (
          <div className="text-sm font-light text-border-hover">
            {en ? "No match" : "无匹配"}
          </div>
        ) : (
          <></>
        )}

        {groups.map(({ grp, entries, activeCount }) => {
          const isOpen = searching || open[grp.id];
          return (
            <div key={grp.id} className="flex flex-col space-y-3">
              <button
                className="flex items-center justify-between text-left
                  border-b-2 border-border hover:border-border-hover pb-1"
                onClick={() => toggleGroup(grp.id)}
                disabled={searching}
              >
                <span className="font-semibold">
                  <span className="inline-block w-4">{isOpen ? "▾" : "▸"}</span>
                  {grp.name[lang]}
                </span>
                {activeCount > 0 ? (
                  <span
                    className="text-xs px-1.5 rounded-md bg-clear-hover
                      border border-clear-normal"
                  >
                    {activeCount} {en ? "on" : "开"}
                  </span>
                ) : (
                  <></>
                )}
              </button>
              {isOpen ? entries.map(renderEntry) : <></>}
            </div>
          );
        })}
      </div>
    </>
  );
}
