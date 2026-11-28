import { EdgesMode, InputFormat, TestCase, TestCases } from "../types";
import { getDefaultGraph } from "./utils";

/* NOTE: <<- Summary ->>
 * Share links: the raw text of every input tab (plus directed / format) is
 * stored as base64url-encoded JSON in the URL hash, `#g=...`. Opening such a
 * link rebuilds the tabs and fills their textareas; the parsers then run as
 * usual.
 */

interface SharedTab {
  format: InputFormat;
  edgesMode: EdgesMode;
  roots: string;
  edges: string;
  nodeLabels: string;
  parent: string;
  child: string;
  edgeLabels: string;
}

interface SharedState {
  v: 1;
  directed: boolean;
  tabs: SharedTab[];
}

const PREFIX = "#g=";

function toBase64Url(s: string): string {
  const bytes = new TextEncoder().encode(s);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): string {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function readHash(): SharedState | undefined {
  try {
    const hash = window.location.hash;
    if (!hash.startsWith(PREFIX)) return undefined;
    const state = JSON.parse(fromBase64Url(hash.substring(PREFIX.length)));
    if (state?.v !== 1 || !Array.isArray(state.tabs) || !state.tabs.length) {
      return undefined;
    }
    return state as SharedState;
  } catch {
    return undefined;
  }
}

// NOTE: read once at startup; tab i of the link becomes testcase id i
const shared: SharedState | undefined = readHash();

export function sharedDirected(): boolean | undefined {
  return shared?.directed;
}

export function sharedTestCases(): TestCases | undefined {
  if (shared === undefined) return undefined;
  const map = new Map<number, TestCase>();
  shared.tabs.forEach((t, i) =>
    map.set(i, {
      graphEdges: getDefaultGraph(),
      graphParChild: getDefaultGraph(),
      inputFormat: t.format === "parentChild" ? "parentChild" : "edges",
    }),
  );
  return map;
}

export function initialEdgesMode(id: number): EdgesMode {
  return shared?.tabs[id]?.edgesMode === "matrix" ? "matrix" : "list";
}

const FIELDS: [keyof SharedTab, string[]][] = [
  ["roots", ["graphInputRootsEdges", "graphInputRootsParChild"]],
  ["edges", ["graphInputEdges"]],
  ["nodeLabels", ["graphInputNodeLabelsEdges", "graphInputNodeLabelsParChild"]],
  ["parent", ["graphInputParent"]],
  ["child", ["graphInputChild"]],
  ["edgeLabels", ["graphInputEdgeLabels"]],
];

// NOTE: id of the textarea holding `field` for a tab of this format
function fieldId(field: keyof SharedTab, format: InputFormat): string {
  const ids = FIELDS.find(([f]) => f === field)![1];
  return ids.length === 1 || format === "edges" ? ids[0] : ids[1];
}

/* Fills the textareas of a shared link. GraphInput parses its textareas
 * 100ms after mounting, so this runs first (same trick as createTestCase).
 */
export function applySharedInputs(): void {
  if (shared === undefined) return;
  setTimeout(() => {
    shared.tabs.forEach((t, i) => {
      for (const [field] of FIELDS) {
        const el = document.getElementById(
          fieldId(field, t.format) + i,
        ) as HTMLTextAreaElement | null;
        if (el !== null) el.value = String(t[field] ?? "");
      }
    });
    history.replaceState(null, "", window.location.pathname);
  }, 50);
}

function value(id: string): string {
  const el = document.getElementById(id) as HTMLTextAreaElement | null;
  return el?.value ?? "";
}

export function buildShareUrl(
  directed: boolean,
  tabs: number[],
  testCases: TestCases,
): string {
  const state: SharedState = {
    v: 1,
    directed,
    tabs: tabs
      .filter((id) => testCases.has(id))
      .map((id) => {
        const format = testCases.get(id)!.inputFormat;
        const el = document.getElementById("graphInputEdges" + id);
        const tab = {
          format,
          edgesMode:
            el?.getAttribute("data-edges-mode") === "matrix" ? "matrix" : "list",
        } as SharedTab;
        for (const [field] of FIELDS) {
          (tab[field] as string) = value(fieldId(field, format) + id);
        }
        return tab;
      }),
  };
  const url = new URL(window.location.href);
  url.hash = PREFIX.substring(1) + toBase64Url(JSON.stringify(state));
  return url.toString();
}
