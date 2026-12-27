/**
 * Data migrations for saved Puck pages.
 *
 * Legacy RowBlock (v1) stored its content in fixed slots `column1..column6`
 * plus `columnCount` / `layout`. Rows are now a container of separate
 * ColumnBlock items (v2). This converts old rows so they render and edit
 * correctly. Pure + idempotent — safe to run on every load and render.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

type Item = { type: string; props: Record<string, any> };

const LEGACY_GAPS: Record<string, number> = { small: 12, medium: 24, large: 40 };

const layoutWeights = (n: number, layout = "equal") => {
  const w = Array.from({ length: n }, () => 1);
  if (n > 1) {
    if (layout === "wide-left") w[0] = 2;
    else if (layout === "wide-right") w[n - 1] = 2;
    else if (layout === "wide-center" && n > 2) w[Math.floor(n / 2)] = 2;
    else if (layout === "sidebar-left") for (let i = 1; i < n; i++) w[i] = 3;
    else if (layout === "sidebar-right") for (let i = 0; i < n - 1; i++) w[i] = 3;
  }
  return w;
};

export function migrateRowProps(props: Record<string, any>): Record<string, any> {
  if (props.version === 2) return props;

  const n = Math.min(6, Math.max(1, Number(props.columnCount) || 2));
  const weights = layoutWeights(n, props.layout);
  const total = weights.reduce((a, b) => a + b, 0);
  const equal = weights.every((w) => w === weights[0]);
  const gap = typeof props.gap === "string" ? LEGACY_GAPS[props.gap] ?? 24 : typeof props.gap === "number" ? props.gap : 24;

  const columns: Item[] = Array.from({ length: n }, (_, i) => ({
    type: "ColumnBlock",
    props: {
      id: `ColumnBlock-${props.id ?? "row"}-${i + 1}`,
      width: equal ? "equal" : "custom",
      customWidth: Math.round((weights[i] / total) * 100),
      verticalAlign: "start",
      horizontalAlign: "left",
      blockStyle: {},
      content: Array.isArray(props[`column${i + 1}`]) ? props[`column${i + 1}`] : [],
    },
  }));

  const rest = { ...props };
  ["columnCount", "layout", "column1", "column2", "column3", "column4", "column5", "column6"].forEach((k) => delete rest[k]);

  return {
    ...rest,
    version: 2,
    columns,
    gap,
    rowGap: gap,
    verticalAlign: props.verticalAlign ?? "stretch",
    justify: "start",
    stackOn: props.stackOn ?? "mobile",
    maxWidth: props.maxWidth ?? "wide",
    sidePadding: true,
  };
}

/**
 * Tracks ids across one document. Puck needs every block to have a unique
 * `props.id` — without one a block can't be selected/edited (its fields, e.g.
 * the Content Editor's CKEditor, never open). Imported posts often lack ids,
 * so missing or duplicate ids get a deterministic replacement.
 */
type IdContext = { seen: Set<string>; counter: number };

function ensureId(type: string, props: Record<string, any>, ctx: IdContext): Record<string, any> {
  const id = typeof props.id === "string" ? props.id.trim() : "";
  if (id && !ctx.seen.has(id)) {
    ctx.seen.add(id);
    return props;
  }
  let next: string;
  do next = `${type}-auto-${++ctx.counter}`;
  while (ctx.seen.has(next));
  ctx.seen.add(next);
  return { ...props, id: next };
}

function migrateItem(item: Item, ctx: IdContext): Item {
  if (!item || typeof item !== "object" || !item.props) return item;
  let props = item.props;
  if (item.type === "RowBlock") props = migrateRowProps(props);
  props = ensureId(item.type, props, ctx);

  // Recurse into any nested arrays of components (slots)
  const next: Record<string, any> = {};
  for (const [k, v] of Object.entries(props)) {
    next[k] =
      Array.isArray(v) && v.length && v.every((x) => x && typeof x === "object" && "type" in x && "props" in x)
        ? v.map((child) => migrateItem(child, ctx))
        : v;
  }
  return { ...item, props: next };
}

export function migratePuckData<T extends { content?: any[]; zones?: Record<string, any[]> } | null | undefined>(data: T): T {
  if (!data || typeof data !== "object") return data;
  const ctx: IdContext = { seen: new Set(), counter: 0 };
  const out: any = { ...data };
  if (Array.isArray(out.content)) out.content = out.content.map((item: Item) => migrateItem(item, ctx));
  if (out.zones && typeof out.zones === "object") {
    out.zones = Object.fromEntries(
      Object.entries(out.zones).map(([k, v]) => [k, Array.isArray(v) ? v.map((item) => migrateItem(item, ctx)) : v])
    );
  }
  return out;
}
