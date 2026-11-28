import { GraphInfo, TestCaseStats } from "../types";
import { Lang } from "./algoInfo";

interface Props {
  info: GraphInfo | undefined;
  directed: boolean;
  lang: Lang;
}

function Chip({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`px-1 rounded border text-xs ${
        ok
          ? "border-format-ok bg-format-ok"
          : "border-border text-border-hover line-through"
      }`}
    >
      {label}
    </span>
  );
}

function Row({
  s,
  directed,
  lang,
  showId,
}: {
  s: TestCaseStats;
  directed: boolean;
  lang: Lang;
  showId: boolean;
}) {
  const en = lang === "en";
  const range = (a: number, b: number) => (a === b ? `${a}` : `${a}..${b}`);

  return (
    <div className="flex flex-col space-y-1 text-sm font-light">
      <div className="flex flex-wrap gap-x-3">
        {showId ? <span className="font-semibold">#{s.id}</span> : <></>}
        <span>n={s.n}</span>
        <span>m={s.m}</span>
        {directed ? (
          <>
            <span>in={range(s.minIn, s.maxIn)}</span>
            <span>out={range(s.minOut, s.maxOut)}</span>
          </>
        ) : (
          <span>deg={range(s.minDeg, s.maxDeg)}</span>
        )}
        <span>
          {en ? "comp" : "分量"}={s.components}
        </span>
        {s.weightMin !== undefined ? (
          <span>w={range(s.weightMin, s.weightMax!)}</span>
        ) : (
          <></>
        )}
        {s.selfLoops ? (
          <span className="text-format-bad-border">
            {en ? "self-loops" : "自环"}={s.selfLoops}
          </span>
        ) : (
          <></>
        )}
        {s.multiEdges ? (
          <span className="text-format-bad-border">
            {en ? "multi-edges" : "重边"}={s.multiEdges}
          </span>
        ) : (
          <></>
        )}
      </div>
      <div className="flex flex-wrap gap-1">
        <Chip ok={s.connected} label={en ? "connected" : "连通"} />
        {directed ? (
          <Chip ok={s.dag} label="DAG" />
        ) : (
          <>
            <Chip ok={s.tree} label={en ? "tree" : "树"} />
            <Chip ok={s.forest} label={en ? "forest" : "森林"} />
            <Chip ok={s.bipartite} label={en ? "bipartite" : "二分图"} />
          </>
        )}
      </div>
    </div>
  );
}

// NOTE: quick facts about every testcase, always shown on top of the Algos tab
export function GraphStats({ info, directed, lang }: Props) {
  const stats = info?.stats ?? [];
  if (stats.length === 0) return <></>;

  return (
    <div className="flex flex-col space-y-2 pb-2 border-b-2 border-border">
      <h4 className="font-semibold text-base">
        {lang === "en" ? "Graph Stats" : "图信息"}
      </h4>
      {stats.map((s) => (
        <Row
          key={s.id}
          s={s}
          directed={directed}
          lang={lang}
          showId={stats.length > 1}
        />
      ))}
    </div>
  );
}
