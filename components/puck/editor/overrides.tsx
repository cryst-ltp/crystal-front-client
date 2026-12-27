/**
 * Puck UI overrides — the premium editor chrome.
 *
 *  - header        : unified top bar (undo/redo, device preview, edit/preview, save)
 *  - components    : searchable component library
 *  - drawerItem    : component cards with icon + description
 *  - fields        : selected-block header + Content / Design tabs
 *  - fieldLabel    : consistent labels
 *  - fieldTypes    : upgraded number (stepper + slider), radio (segmented / toggle),
 *                    text (auto color picker for "color" fields) and select
 *                    (icon segmented control for alignment)
 */

"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { createUsePuck, Drawer, type Overrides } from "@measured/puck";
import {
  ArrowLeft,
  Check,
  Eye,
  GripVertical,
  Loader2,
  MousePointer2,
  PanelLeft,
  PanelRight,
  Pencil,
  Redo2,
  Save,
  Search,
  Settings,
  Undo2,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import {
  ColorControl,
  NumberControl,
  SegmentedControl,
  ToggleControl,
} from "./controls";
import { TEXT_ALIGN_JUSTIFY_OPTIONS } from "./fields";
import { getComponentMeta } from "./componentMeta";

const usePuck = createUsePuck();

// ─── Builder chrome context (page-level state the header needs) ───────────────

export type BuilderChrome = {
  title: string;
  status: "draft" | "published";
  saving: boolean;
  isNew: boolean;
  message: { type: "success" | "error"; text: string } | null;
  settingsOpen: boolean;
  /** 0–100 live SEO score shown on the Page settings button */
  seoScore?: number;
  onToggleSettings: () => void;
  onSave: () => void;
  onClose: () => void;
};

export const BuilderChromeContext = createContext<BuilderChrome | null>(null);

// ─── Viewports ────────────────────────────────────────────────────────────────

export const BUILDER_VIEWPORTS = [
  { width: 390, height: "auto" as const, label: "Mobile", icon: "Smartphone" as const },
  { width: 820, height: "auto" as const, label: "Tablet", icon: "Tablet" as const },
  { width: 1280, height: "auto" as const, label: "Laptop", icon: "Monitor" as const },
  { width: 1600, height: "auto" as const, label: "Desktop", icon: "Monitor" as const },
];

// ─── Header ───────────────────────────────────────────────────────────────────

function BuilderHeader() {
  const chrome = useContext(BuilderChromeContext);
  const dispatch = usePuck((s) => s.dispatch);
  const hasPast = usePuck((s) => s.history.hasPast);
  const hasFuture = usePuck((s) => s.history.hasFuture);
  const back = usePuck((s) => s.history.back);
  const forward = usePuck((s) => s.history.forward);
  const ui = usePuck((s) => s.appState.ui);

  const isPreview = ui.previewMode === "interactive";

  // Keyboard shortcuts: Ctrl/Cmd+S save, Ctrl/Cmd+Z undo, Ctrl/Cmd+Shift+Z redo
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const target = e.target as HTMLElement | null;
      const inField = target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
      if (e.key.toLowerCase() === "s") {
        e.preventDefault();
        chrome?.onSave();
      } else if (!inField && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) forward();
        else back();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chrome, back, forward]);

  return (
    <header className="cv-header">
      <div className="cv-header-left">
        <button
          type="button"
          className={cn("cv-hbtn", ui.leftSideBarVisible && "cv-hbtn--on")}
          onClick={() => dispatch({ type: "setUi", ui: { leftSideBarVisible: !ui.leftSideBarVisible } })}
          title="Toggle components & layers"
        >
          <PanelLeft size={17} />
        </button>
        <div className="cv-brand">
          <div className="cv-brand-mark">CV</div>
          <div className="cv-brand-text">
            <span className="cv-brand-title">{chrome?.title || "Untitled page"}</span>
            <span className="cv-brand-sub">
              <span className={cn("cv-status-dot", chrome?.status === "published" && "cv-status-dot--live")} />
              {chrome?.status === "published" ? "Published" : "Draft"}
            </span>
          </div>
        </div>
      </div>

      <div className="cv-header-center">
        <div className="cv-hgroup">
          <button type="button" className="cv-hbtn" disabled={!hasPast} onClick={back} title="Undo (Ctrl+Z)">
            <Undo2 size={16} />
          </button>
          <button type="button" className="cv-hbtn" disabled={!hasFuture} onClick={forward} title="Redo (Ctrl+Shift+Z)">
            <Redo2 size={16} />
          </button>
        </div>

        <div className="cv-hgroup cv-mode">
          <button
            type="button"
            className={cn("cv-mode-btn", !isPreview && "cv-mode-btn--active")}
            onClick={() => dispatch({ type: "setUi", ui: { previewMode: "edit" } })}
          >
            <Pencil size={13} /> Edit
          </button>
          <button
            type="button"
            className={cn("cv-mode-btn", isPreview && "cv-mode-btn--active")}
            onClick={() => dispatch({ type: "setUi", ui: { previewMode: "interactive" } })}
          >
            <Eye size={13} /> Preview
          </button>
        </div>
      </div>

      <div className="cv-header-right">
        {chrome?.message && (
          <span className={cn("cv-toast", chrome.message.type === "error" && "cv-toast--error")}>
            {chrome.message.type === "success" ? <Check size={13} /> : <X size={13} />}
            {chrome.message.text}
          </span>
        )}
        <button
          type="button"
          className={cn("cv-hbtn cv-hbtn--labelled", chrome?.settingsOpen && "cv-hbtn--on")}
          onClick={chrome?.onToggleSettings}
          title="Page settings & SEO"
        >
          <Settings size={16} /> <span>Page settings</span>
          {typeof chrome?.seoScore === "number" && (
            <span
              className="cv-score-pill"
              style={{
                background: chrome.seoScore >= 80 ? "#16a34a" : chrome.seoScore >= 50 ? "#f59e0b" : "#dc2626",
              }}
              title={`SEO score ${chrome.seoScore}/100`}
            >
              SEO {chrome.seoScore}
            </span>
          )}
        </button>
        <button
          type="button"
          className={cn("cv-hbtn", ui.rightSideBarVisible && "cv-hbtn--on")}
          onClick={() => dispatch({ type: "setUi", ui: { rightSideBarVisible: !ui.rightSideBarVisible } })}
          title="Toggle block settings"
        >
          <PanelRight size={17} />
        </button>
        <span className="cv-divider" />
        <button type="button" className="cv-btn-ghost" onClick={chrome?.onClose} title="Close builder">
          <ArrowLeft size={14} /> Exit
        </button>
        <button
          type="button"
          className="cv-btn-primary"
          onClick={chrome?.onSave}
          disabled={chrome?.saving}
          title="Save (Ctrl+S)"
        >
          {chrome?.saving ? <Loader2 size={15} className="cv-spin" /> : <Save size={15} />}
          {chrome?.saving ? "Saving…" : chrome?.isNew ? "Create page" : "Save"}
        </button>
      </div>
    </header>
  );
}

// ─── Component library ────────────────────────────────────────────────────────

function DrawerCard({ name }: { name: string; children?: ReactNode }) {
  const config = usePuck((s) => s.config);
  const meta = getComponentMeta(name);
  const Icon = meta.icon;
  const label = meta.label ?? config.components[name]?.label ?? name.replace(/([a-z])([A-Z])/g, "$1 $2");
  return (
    <div className="cv-drawer-card">
      <span className="cv-drawer-icon">
        <Icon size={16} />
      </span>
      <span className="cv-drawer-text">
        <span className="cv-drawer-name">{label}</span>
        {meta.description && <span className="cv-drawer-desc">{meta.description}</span>}
      </span>
      <GripVertical size={14} className="cv-drawer-grip" />
    </div>
  );
}

function ComponentLibrary({ children }: { children: ReactNode }) {
  const [q, setQ] = useState("");
  const config = usePuck((s) => s.config);

  const matches = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    // Rank: label starts with term > label contains term > name contains > description contains
    const score = (name: string) => {
      const meta = getComponentMeta(name);
      const label = (meta.label ?? config.components[name]?.label ?? name).toLowerCase();
      if (label === term) return 0;
      if (label.startsWith(term)) return 1;
      if (label.includes(term)) return 2;
      if (name.toLowerCase().includes(term)) return 3;
      if (meta.description.toLowerCase().includes(term)) return 4;
      return -1;
    };
    return Object.keys(config.components)
      .map((name) => ({ name, s: score(name) }))
      .filter((x) => x.s >= 0)
      .sort((a, b) => a.s - b.s)
      .map((x) => x.name);
  }, [q, config.components]);

  return (
    <div className="cv-library">
      <div className="cv-search">
        <Search size={14} className="cv-search-icon" />
        <input
          className="cv-search-input"
          placeholder="Search blocks…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        {q && (
          <button type="button" className="cv-search-clear" onClick={() => setQ("")} aria-label="Clear search">
            <X size={12} />
          </button>
        )}
      </div>
      <p className="cv-library-hint">
        <MousePointer2 size={12} /> Drag a block onto the page
      </p>
      {q ? (
        matches.length ? (
          <Drawer>
            {matches.map((name) => (
              <Drawer.Item key={name} name={name}>
                {DrawerCard}
              </Drawer.Item>
            ))}
          </Drawer>
        ) : (
          <p className="cv-empty">No blocks match “{q}”.</p>
        )
      ) : (
        children
      )}
    </div>
  );
}

// ─── Fields panel ─────────────────────────────────────────────────────────────

function FieldsPanel({ children, isLoading }: { children: ReactNode; isLoading: boolean }) {
  const selected = usePuck((s) => s.selectedItem);
  const config = usePuck((s) => s.config);
  const dispatch = usePuck((s) => s.dispatch);
  const [tab, setTab] = useState<"content" | "design">("content");

  const type = selected?.type as string | undefined;
  const compConfig = type ? config.components[type] : undefined;
  const hasDesign = !!compConfig?.fields && "blockStyle" in compConfig.fields;

  // Reset to the Content tab when switching blocks
  const selectedId = selected?.props?.id as string | undefined;
  const [tabOwner, setTabOwner] = useState(selectedId);
  if (selectedId !== tabOwner) {
    setTabOwner(selectedId);
    setTab("content");
  }

  const meta = getComponentMeta(type);
  const Icon = meta.icon;

  return (
    <div className={cn("cv-fields", hasDesign && `cv-fields--tab-${tab}`)}>
      <div className="cv-fields-head">
        {selected ? (
          <>
            <span className="cv-fields-icon">
              <Icon size={16} />
            </span>
            <div className="cv-fields-meta">
              <span className="cv-fields-title">{meta.label ?? compConfig?.label ?? type}</span>
              <span className="cv-fields-sub">{meta.description || "Block settings"}</span>
            </div>
            <button
              type="button"
              className="cv-hbtn"
              title="Deselect"
              onClick={() => dispatch({ type: "setUi", ui: { itemSelector: null } })}
            >
              <X size={14} />
            </button>
          </>
        ) : (
          <>
            <span className="cv-fields-icon cv-fields-icon--page">
              <Settings size={16} />
            </span>
            <div className="cv-fields-meta">
              <span className="cv-fields-title">Page</span>
              <span className="cv-fields-sub">Select a block on the canvas to edit it</span>
            </div>
          </>
        )}
      </div>

      {hasDesign && (
        <div className="cv-tabs">
          <button
            type="button"
            className={cn("cv-tab", tab === "content" && "cv-tab--active")}
            onClick={() => setTab("content")}
          >
            Content
          </button>
          <button
            type="button"
            className={cn("cv-tab", tab === "design" && "cv-tab--active")}
            onClick={() => setTab("design")}
          >
            Design
          </button>
        </div>
      )}

      <div className={cn("cv-fields-body", isLoading && "cv-fields-body--loading")}>{children}</div>
    </div>
  );
}

// ─── Field type overrides ─────────────────────────────────────────────────────

const COLOR_RE = /colou?r|^bg$|background$/i;
const ALIGN_VALUES = new Set(["left", "center", "right", "justify"]);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyFieldProps = any;

function NumberFieldOverride(props: AnyFieldProps) {
  const { field, value, onChange, readOnly, Label, label, labelIcon, name } = props;
  return (
    <Label label={label || name} icon={labelIcon} readOnly={readOnly} el="div">
      <NumberControl
        value={typeof value === "number" ? value : value === "" || value == null ? undefined : Number(value)}
        onChange={(n) => onChange(n ?? field.min ?? 0)}
        min={field.min}
        max={field.max}
        step={field.step ?? 1}
        placeholder={field.placeholder ?? "0"}
        readOnly={readOnly}
      />
    </Label>
  );
}

function TextFieldOverride(props: AnyFieldProps) {
  const { value, onChange, readOnly, Label, label, labelIcon, name, children } = props;
  const key =`${label ?? ""} ${name ?? ""}`;
  if (!COLOR_RE.test(key) || /image|url|class|gradient/i.test(key)) return children;
  return (
    <Label label={label || name} icon={labelIcon} readOnly={readOnly} el="div">
      <ColorControl value={value} onChange={onChange} readOnly={readOnly} />
    </Label>
  );
}

function RadioFieldOverride(props: AnyFieldProps) {
  const { field, value, onChange, readOnly, Label, label, labelIcon, name } = props;
  const options = (field.options ?? []) as { label: string; value: unknown }[];

  const isBool =
    options.length === 2 && options.every((o) => typeof o.value === "boolean");

  if (isBool) {
    return (
      <div className="cv-field-toggle">
        <ToggleControl
          label={label || name}
          value={!!value}
          onChange={onChange}
          readOnly={readOnly}
        />
      </div>
    );
  }

  return (
    <Label label={label || name} icon={labelIcon} readOnly={readOnly} el="div">
      <SegmentedControl
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        value={value as any}
        onChange={onChange}
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        options={options.map((o) => ({ label: o.label, value: o.value as any }))}
        readOnly={readOnly}
      />
    </Label>
  );
}

function SelectFieldOverride(props: AnyFieldProps) {
  const { field, value, onChange, readOnly, Label, label, labelIcon, name, children } = props;
  const options = (field.options ?? []) as { label: string; value: unknown }[];
  const isAlign =
    options.length >= 2 &&
    options.length <= 4 &&
    options.every((o) => typeof o.value === "string" && ALIGN_VALUES.has(o.value));

  if (!isAlign) return children;

  const opts = TEXT_ALIGN_JUSTIFY_OPTIONS.filter((o) => options.some((x) => x.value === o.value));
  return (
    <Label label={label || name} icon={labelIcon} readOnly={readOnly} el="div">
      <SegmentedControl value={value} onChange={onChange} options={opts} readOnly={readOnly} />
    </Label>
  );
}

function FieldLabelOverride({
  children,
  icon,
  label,
  el = "label",
  readOnly,
  className,
}: {
  children?: ReactNode;
  icon?: ReactNode;
  label: string;
  el?: "label" | "div";
  readOnly?: boolean;
  className?: string;
}) {
  const El = el;
  return (
    <El className={cn("cv-flabel", className)}>
      <div className="cv-flabel-text">
        {icon && <span className="cv-flabel-icon">{icon}</span>}
        <span>{label}</span>
        {readOnly && <span className="cv-flabel-ro">read-only</span>}
      </div>
      {children}
    </El>
  );
}

// ─── Export ───────────────────────────────────────────────────────────────────

export const builderOverrides: Partial<Overrides> = {
  header: () => <BuilderHeader />,
  components: ({ children }) => <ComponentLibrary>{children}</ComponentLibrary>,
  drawerItem: ({ name }) => <DrawerCard name={name} />,
  fields: ({ children, isLoading }) => <FieldsPanel isLoading={isLoading}>{children}</FieldsPanel>,
  fieldLabel: FieldLabelOverride,
  fieldTypes: {
    number: NumberFieldOverride,
    text: TextFieldOverride,
    radio: RadioFieldOverride,
    select: SelectFieldOverride,
  },
};
