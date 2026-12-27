/**
 * Table Block
 * Spreadsheet-style editor: add/remove/move rows & columns, per-column
 * alignment, paste from Excel / Google Sheets / CSV, and full styling.
 *
 * Backwards compatible with the old fixed 4-column shape
 * (header1..header4 + rows[{cell1..cell4}]).
 */

"use client";

import { useState, type CSSProperties } from "react";
import { createUsePuck, type ComponentConfig, type CustomField } from "@measured/puck";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ClipboardPaste,
  Copy,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import {
  colorField,
  numberField,
  segmentedField,
  toggleField,
} from "@/components/puck/editor/fields";

// ─── Types ────────────────────────────────────────────────────────────────────

type Align = "left" | "center" | "right";

export type TableData = {
  headers: string[];
  rows: string[][];
  align?: Align[];
};

type LegacyRow = { cell1?: string; cell2?: string; cell3?: string; cell4?: string };

export type TableProps = {
  table?: TableData;
  caption?: string;
  showHeader: boolean;
  striped?: boolean;
  hover?: boolean;
  borders?: "all" | "rows" | "outer" | "none";
  firstColumnBold?: boolean;
  headerBackground?: string;
  headerTextColor?: string;
  bodyTextColor?: string;
  stripeColor?: string;
  borderColor?: string;
  cellPadding?: number;
  fontSize?: number;
  borderRadius?: number;
  width?: "full" | "wide" | "normal" | "narrow";
  // legacy
  columns?: "2" | "3" | "4";
  header1?: string;
  header2?: string;
  header3?: string;
  header4?: string;
  rows?: LegacyRow[];
};

const DEFAULT_TABLE: TableData = {
  headers: ["Service", "Standard", "Premium"],
  rows: [
    ["Exterior wash", "✓", "✓"],
    ["Interior vacuum", "✓", "✓"],
    ["Hand wax", "—", "✓"],
  ],
  align: ["left", "center", "center"],
};

/** Normalise any saved shape (new or legacy) into TableData. */
export function getTableData(p: Partial<TableProps>): TableData {
  if (p.table && Array.isArray(p.table.headers)) {
    const n = Math.max(1, p.table.headers.length);
    return {
      headers: p.table.headers,
      rows: (p.table.rows ?? []).map((r) => Array.from({ length: n }, (_, i) => r?.[i] ?? "")),
      align: Array.from({ length: n }, (_, i) => p.table?.align?.[i] ?? "left"),
    };
  }
  if (p.header1 !== undefined || Array.isArray(p.rows)) {
    const n = Number(p.columns ?? 3) || 3;
    const keys = ["cell1", "cell2", "cell3", "cell4"] as const;
    return {
      headers: [p.header1, p.header2, p.header3, p.header4].slice(0, n).map((h) => h ?? ""),
      rows: (p.rows ?? []).map((r) => keys.slice(0, n).map((k) => r?.[k] ?? "")),
      align: Array.from({ length: n }, () => "left" as Align),
    };
  }
  return DEFAULT_TABLE;
}

// ─── Paste parser (TSV from Excel/Sheets, or CSV) ─────────────────────────────

function parseDelimited(text: string): string[][] {
  const lines = text.replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
  if (!lines.length) return [];
  const delim = lines[0].includes("\t") ? "\t" : lines[0].includes(";") && !lines[0].includes(",") ? ";" : ",";
  if (delim === "\t") return lines.map((l) => l.split("\t").map((c) => c.trim()));

  // CSV with quoted cells
  return lines.map((line) => {
    const out: string[] = [];
    let cur = "";
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (q) {
        if (ch === '"' && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else if (ch === '"') q = false;
        else cur += ch;
      } else if (ch === '"') q = true;
      else if (ch === delim) {
        out.push(cur.trim());
        cur = "";
      } else cur += ch;
    }
    out.push(cur.trim());
    return out;
  });
}

// ─── Editor field ─────────────────────────────────────────────────────────────

const ALIGN_CYCLE: Align[] = ["left", "center", "right"];
const ALIGN_ICON = { left: AlignLeft, center: AlignCenter, right: AlignRight };

function TableEditor({
  value,
  onChange,
  readOnly,
  showHeader,
}: {
  value: TableData;
  onChange: (v: TableData) => void;
  readOnly?: boolean;
  showHeader: boolean;
}) {
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState("");
  const [firstRowHeader, setFirstRowHeader] = useState(true);

  const t = value;
  const n = t.headers.length;
  const align = t.align ?? t.headers.map(() => "left" as Align);

  const commit = (next: Partial<TableData>) => onChange({ ...t, align, ...next });

  const setHeader = (c: number, v: string) => commit({ headers: t.headers.map((h, i) => (i === c ? v : h)) });
  const setCell = (r: number, c: number, v: string) =>
    commit({ rows: t.rows.map((row, ri) => (ri === r ? row.map((x, ci) => (ci === c ? v : x)) : row)) });

  const addRow = (at = t.rows.length) => {
    const rows = [...t.rows];
    rows.splice(at, 0, Array.from({ length: n }, () => ""));
    commit({ rows });
  };
  const dupRow = (r: number) => {
    const rows = [...t.rows];
    rows.splice(r + 1, 0, [...t.rows[r]]);
    commit({ rows });
  };
  const delRow = (r: number) => commit({ rows: t.rows.filter((_, i) => i !== r) });
  const moveRow = (r: number, d: -1 | 1) => {
    const to = r + d;
    if (to < 0 || to >= t.rows.length) return;
    const rows = [...t.rows];
    [rows[r], rows[to]] = [rows[to], rows[r]];
    commit({ rows });
  };

  const addCol = () =>
    commit({
      headers: [...t.headers, `Column ${n + 1}`],
      rows: t.rows.map((r) => [...r, ""]),
      align: [...align, "left"],
    });
  const delCol = (c: number) => {
    if (n <= 1) return;
    commit({
      headers: t.headers.filter((_, i) => i !== c),
      rows: t.rows.map((r) => r.filter((_, i) => i !== c)),
      align: align.filter((_, i) => i !== c),
    });
  };
  const moveCol = (c: number, d: -1 | 1) => {
    const to = c + d;
    if (to < 0 || to >= n) return;
    const swap = <T,>(arr: T[]) => {
      const a = [...arr];
      [a[c], a[to]] = [a[to], a[c]];
      return a;
    };
    commit({ headers: swap(t.headers), rows: t.rows.map(swap), align: swap(align) });
  };
  const cycleAlign = (c: number) =>
    commit({ align: align.map((a, i) => (i === c ? ALIGN_CYCLE[(ALIGN_CYCLE.indexOf(a) + 1) % 3] : a)) });

  const importPaste = () => {
    const grid = parseDelimited(pasteText);
    if (!grid.length) return;
    const width = Math.max(...grid.map((r) => r.length));
    const norm = grid.map((r) => Array.from({ length: width }, (_, i) => r[i] ?? ""));
    const headers = firstRowHeader ? norm[0] : Array.from({ length: width }, (_, i) => `Column ${i + 1}`);
    const rows = firstRowHeader ? norm.slice(1) : norm;
    onChange({ headers, rows, align: Array.from({ length: width }, () => "left") });
    setPasteText("");
    setPasteOpen(false);
  };

  return (
    <div className="cv-table-editor">
      <div className="cv-te-toolbar">
        <button type="button" className="cv-te-btn" onClick={() => addRow()} disabled={readOnly}>
          <Plus size={13} /> Row
        </button>
        <button type="button" className="cv-te-btn" onClick={addCol} disabled={readOnly || n >= 12}>
          <Plus size={13} /> Column
        </button>
        <button
          type="button"
          className={cn("cv-te-btn", pasteOpen && "cv-te-btn--on")}
          onClick={() => setPasteOpen((o) => !o)}
          disabled={readOnly}
          title="Paste from Excel, Google Sheets or CSV"
        >
          <ClipboardPaste size={13} /> Paste
        </button>
        <span className="cv-te-size">
          {t.rows.length} × {n}
        </span>
      </div>

      {pasteOpen && (
        <div className="cv-te-paste">
          <textarea
            className="cv-text-input"
            rows={5}
            placeholder={"Copy cells from Excel / Google Sheets and paste here.\nCSV also works:  Name, Price"}
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
          />
          <label className="cv-te-check">
            <input type="checkbox" checked={firstRowHeader} onChange={(e) => setFirstRowHeader(e.target.checked)} />
            First row is the header
          </label>
          <div className="cv-te-paste-actions">
            <button type="button" className="cv-te-btn" onClick={() => setPasteOpen(false)}>
              Cancel
            </button>
            <button type="button" className="cv-te-btn cv-te-btn--primary" onClick={importPaste} disabled={!pasteText.trim()}>
              Replace table
            </button>
          </div>
        </div>
      )}

      <div className="cv-te-scroll">
        <table className="cv-te-grid">
          <thead>
            <tr>
              <th className="cv-te-corner" />
              {t.headers.map((h, c) => {
                const AlignIcon = ALIGN_ICON[align[c] ?? "left"];
                return (
                  <th key={c}>
                    <div className="cv-te-colbar">
                      <button type="button" title="Move left" onClick={() => moveCol(c, -1)} disabled={readOnly || c === 0}>
                        <ArrowLeft size={11} />
                      </button>
                      <button type="button" title={`Align: ${align[c]}`} onClick={() => cycleAlign(c)} disabled={readOnly}>
                        <AlignIcon size={11} />
                      </button>
                      <button type="button" title="Move right" onClick={() => moveCol(c, 1)} disabled={readOnly || c === n - 1}>
                        <ArrowRight size={11} />
                      </button>
                      <button
                        type="button"
                        title="Delete column"
                        className="cv-te-danger"
                        onClick={() => delCol(c)}
                        disabled={readOnly || n <= 1}
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                    <input
                      className={cn("cv-te-cell cv-te-head", !showHeader && "cv-te-head--off")}
                      value={h}
                      placeholder={`Header ${c + 1}`}
                      readOnly={readOnly}
                      onChange={(e) => setHeader(c, e.target.value)}
                      title={showHeader ? undefined : "Header row is hidden on the page"}
                    />
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {t.rows.map((row, r) => (
              <tr key={r}>
                <td className="cv-te-rowbar">
                  <span className="cv-te-rownum">{r + 1}</span>
                  <div className="cv-te-rowactions">
                    <button type="button" title="Move up" onClick={() => moveRow(r, -1)} disabled={readOnly || r === 0}>
                      <ArrowUp size={11} />
                    </button>
                    <button
                      type="button"
                      title="Move down"
                      onClick={() => moveRow(r, 1)}
                      disabled={readOnly || r === t.rows.length - 1}
                    >
                      <ArrowDown size={11} />
                    </button>
                    <button type="button" title="Duplicate row" onClick={() => dupRow(r)} disabled={readOnly}>
                      <Copy size={11} />
                    </button>
                    <button type="button" title="Delete row" className="cv-te-danger" onClick={() => delRow(r)} disabled={readOnly}>
                      <Trash2 size={11} />
                    </button>
                  </div>
                </td>
                {row.map((cell, c) => (
                  <td key={c}>
                    <input
                      className="cv-te-cell"
                      value={cell}
                      readOnly={readOnly}
                      style={{ textAlign: align[c] }}
                      onChange={(e) => setCell(r, c, e.target.value)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {t.rows.length === 0 && <p className="cv-note" style={{ marginTop: 8 }}>No rows yet — click “+ Row”.</p>}
    </div>
  );
}

const usePuck = createUsePuck();

function TableField({
  value,
  onChange,
  readOnly,
}: {
  value: TableData | undefined;
  onChange: (v: TableData) => void;
  readOnly?: boolean;
}) {
  const showHeader = usePuck((s) => s.selectedItem?.props?.showHeader !== false);
  return (
    <TableEditor
      value={getTableData({ table: value })}
      onChange={onChange}
      readOnly={readOnly}
      showHeader={showHeader}
    />
  );
}

// Stable field (defined once) so inputs keep focus while typing
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const tableField: CustomField<any> = {
  type: "custom",
  label: "Table content",
  render: TableField,
};

// ─── Render ───────────────────────────────────────────────────────────────────

const widthClasses: Record<NonNullable<TableProps["width"]>, string> = {
  full: "max-w-none",
  wide: "max-w-7xl",
  normal: "max-w-5xl",
  narrow: "max-w-3xl",
};

function TableRender(p: TableProps) {
  const {
    caption,
    showHeader = true,
    striped = true,
    hover = true,
    borders = "all",
    firstColumnBold = false,
    headerBackground = "#0D32A3",
    headerTextColor = "#FFFFFF",
    bodyTextColor = "#1F2937",
    stripeColor = "#F8FAFC",
    borderColor = "#E2E8F0",
    cellPadding = 12,
    fontSize = 15,
    borderRadius = 10,
    width = "wide",
  } = p;
  const t = getTableData(p);
  const align = t.align ?? [];

  const cellBorder: CSSProperties =
    borders === "all"
      ? { border: `1px solid ${borderColor}` }
      : borders === "rows"
        ? { borderBottom: `1px solid ${borderColor}` }
        : {};

  const cell = (c: number): CSSProperties => ({
    ...cellBorder,
    padding: `${cellPadding}px ${Math.round(cellPadding * 1.3)}px`,
    textAlign: align[c] ?? "left",
    verticalAlign: "top",
  });

  return (
    <div className={cn("mx-auto w-full px-4 py-6", widthClasses[width])}>
      <div
        className="w-full overflow-x-auto"
        style={{
          borderRadius,
          border: borders === "outer" || borders === "all" || borders === "rows" ? `1px solid ${borderColor}` : undefined,
        }}
      >
        <table
          className="w-full text-left"
          style={{ fontSize, color: bodyTextColor, borderCollapse: "collapse", minWidth: t.headers.length * 110 }}
        >
          {caption && (
            <caption className="px-1 pb-3 text-left text-sm text-gray-500" style={{ captionSide: "top" }}>
              {caption}
            </caption>
          )}
          {showHeader && (
            <thead>
              <tr style={{ background: headerBackground, color: headerTextColor }}>
                {t.headers.map((h, c) => (
                  <th key={c} scope="col" className="font-semibold" style={cell(c)}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {t.rows.map((row, r) => (
              <tr
                key={r}
                className={cn(hover && "transition-colors hover:brightness-[0.97]")}
                style={{ background: striped && r % 2 === 1 ? stripeColor : "#FFFFFF" }}
              >
                {row.map((v, c) => {
                  const Tag = firstColumnBold && c === 0 ? "th" : "td";
                  return (
                    <Tag
                      key={c}
                      scope={Tag === "th" ? "row" : undefined}
                      className={Tag === "th" ? "font-semibold" : undefined}
                      style={cell(c)}
                    >
                      {v}
                    </Tag>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Config ───────────────────────────────────────────────────────────────────

export const TableBlockConfig: ComponentConfig<TableProps> = {
  label: "Table",
  fields: {
    table: tableField,
    caption: { type: "text", label: "Caption (optional)" },
    showHeader: toggleField("Show header row"),
    firstColumnBold: toggleField("Bold first column"),
    striped: toggleField("Striped rows"),
    hover: toggleField("Highlight row on hover"),
    borders: segmentedField("Borders", [
      { label: "All", value: "all" },
      { label: "Rows", value: "rows" },
      { label: "Outer", value: "outer" },
      { label: "None", value: "none" },
    ]),
    width: segmentedField("Table width", [
      { label: "Full", value: "full" },
      { label: "Wide", value: "wide" },
      { label: "Normal", value: "normal" },
      { label: "Narrow", value: "narrow" },
    ]),
    headerBackground: colorField("Header background"),
    headerTextColor: colorField("Header text color"),
    bodyTextColor: colorField("Body text color"),
    stripeColor: colorField("Stripe color"),
    borderColor: colorField("Border color"),
    cellPadding: numberField("Cell padding", { min: 4, max: 32, unit: "px", presets: [8, 12, 16, 20] }),
    fontSize: numberField("Font size", { min: 11, max: 22, unit: "px", presets: [13, 14, 15, 16, 18] }),
    borderRadius: numberField("Corner radius", { min: 0, max: 24, unit: "px", presets: [0, 6, 10, 16] }),
  },
  defaultProps: {
    table: DEFAULT_TABLE,
    caption: "",
    showHeader: true,
    firstColumnBold: false,
    striped: true,
    hover: true,
    borders: "all",
    width: "wide",
    headerBackground: "#0D32A3",
    headerTextColor: "#FFFFFF",
    bodyTextColor: "#1F2937",
    stripeColor: "#F8FAFC",
    borderColor: "#E2E8F0",
    cellPadding: 12,
    fontSize: 15,
    borderRadius: 10,
  },
  // Migrate the old fixed 4-column format into the new table shape
  resolveData: ({ props }) => {
    if (props.table && Array.isArray(props.table.headers)) return { props };
    const table = getTableData(props);
    return {
      props: {
        ...props,
        table,
        header1: undefined,
        header2: undefined,
        header3: undefined,
        header4: undefined,
        rows: undefined,
        columns: undefined,
      },
    };
  },
  render: (props) => <TableRender {...props} />,
};
