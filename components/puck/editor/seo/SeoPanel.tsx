/**
 * SEO Panel — premium single-page SEO for the page builder.
 *
 * Tabs: General · SEO · Social · Schema
 *  - Live SEO score + checklist computed from the page's real blocks
 *  - Focus keyword, title/description meters (pixel-accurate Google limits)
 *  - Google preview (desktop / mobile) with keyword highlighting
 *  - Facebook & X share previews
 *  - One-click JSON-LD schema (Local business, Service, FAQ from blocks, …)
 */

"use client";

import { useMemo, useState, type ReactNode } from "react";
import type { Data } from "@measured/puck";
import {
  AlertTriangle,
  Braces,
  Check,
  CheckCircle2,
  Circle,
  Copy,
  ExternalLink,
  Globe,
  Info,
  Laptop,
  Link2,
  Plus,
  Share2,
  Smartphone,
  Sparkles,
  Target,
  Type,
  Wand2,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { MediaPickerField } from "@/components/puck/shared/MediapickerField";
import { ControlRow, PanelSection, SegmentedControl, ToggleControl } from "../controls";
import {
  analyzeSeo,
  extractContent,
  includesKeyword,
  isValidJson,
  slugify,
  type CheckStatus,
  type SeoFields,
} from "./analyze";
import { SCHEMA_TEMPLATES, listSchemaTypes, mergeSchema } from "./schemaTemplates";
import { absoluteUrl, canonicalHints, normalizeCanonical, resolveCanonical } from "@/lib/seo/canonical";

// ─── Pixel measuring (Google truncates by pixel width, not characters) ───────

let canvas: HTMLCanvasElement | null = null;
const measure = (text: string, font: string) => {
  if (typeof document === "undefined") return text.length * 9;
  canvas ??= document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return text.length * 9;
  ctx.font = font;
  return ctx.measureText(text).width;
};
const TITLE_FONT = "20px Arial";
const DESC_FONT = "14px Arial";
const TITLE_MAX_PX = 580;
const DESC_MAX_PX = 920; // ≈ two lines on desktop

const truncatePx = (text: string, font: string, max: number) => {
  if (measure(text, font) <= max) return text;
  let lo = 0;
  let hi = text.length;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (measure(text.slice(0, mid) + " …", font) <= max) lo = mid;
    else hi = mid - 1;
  }
  return text.slice(0, lo).replace(/\s+\S*$/, "") + " …";
};

// ─── Small UI pieces ──────────────────────────────────────────────────────────

const statusColor = (score: number) => (score >= 80 ? "#16a34a" : score >= 50 ? "#f59e0b" : "#dc2626");
const statusLabel = (score: number) => (score >= 80 ? "Good" : score >= 50 ? "Needs work" : "Poor");

export function ScoreRing({ score, size = 64 }: { score: number; size?: number }) {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  const color = statusColor(score);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="cv-score-ring" aria-label={`SEO score ${score}`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eef0f5" strokeWidth={6} />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={6}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - score / 100)}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: "stroke-dashoffset .5s ease, stroke .3s" }}
      />
      <text x="50%" y="52%" textAnchor="middle" dominantBaseline="middle" fontSize={size * 0.3} fontWeight={800} fill="#0f172a">
        {score}
      </text>
    </svg>
  );
}

function Meter({ value, min, max, unit }: { value: number; min: number; max: number; unit: string }) {
  const pct = Math.min(100, (value / (max * 1.15)) * 100);
  const state = value === 0 ? "empty" : value < min ? "short" : value > max ? "long" : "good";
  return (
    <div className="cv-meter">
      <div className="cv-meter-track">
        <div className={cn("cv-meter-fill", `cv-meter-fill--${state}`)} style={{ width: `${pct}%` }} />
        <div className="cv-meter-mark" style={{ left: `${(min / (max * 1.15)) * 100}%` }} />
        <div className="cv-meter-mark" style={{ left: `${(max / (max * 1.15)) * 100}%` }} />
      </div>
      <span className={cn("cv-meter-label", `cv-meter-label--${state}`)}>
        {Math.round(value)} {unit} · {state === "good" ? "great" : state === "short" ? "too short" : state === "long" ? "too long" : "empty"}
      </span>
    </div>
  );
}

const StatusIcon = ({ s }: { s: CheckStatus }) =>
  s === "good" ? (
    <CheckCircle2 size={15} className="cv-chk-good" />
  ) : s === "ok" ? (
    <AlertTriangle size={15} className="cv-chk-ok" />
  ) : s === "bad" ? (
    <XCircle size={15} className="cv-chk-bad" />
  ) : (
    <Info size={15} className="cv-chk-info" />
  );

function MiniBtn({ onClick, children, title }: { onClick: () => void; children: ReactNode; title?: string }) {
  return (
    <button type="button" className="cv-mini-btn" onClick={onClick} title={title}>
      {children}
    </button>
  );
}

const highlight = (text: string, kw: string) => {
  if (!kw.trim()) return text;
  const words = kw
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!words.length) return text;
  const re = new RegExp(`(${words.join("|")})`, "gi");
  return text.split(re).map((part, i) => (i % 2 ? <b key={i}>{part}</b> : part));
};

// ─── Panel ────────────────────────────────────────────────────────────────────

export type SeoPanelProps = {
  value: SeoFields & { status: "draft" | "published" };
  onChange: (patch: Partial<SeoFields & { status: "draft" | "published" }>) => void;
  data: Data;
  siteUrl: string;
  siteName: string;
  isNew: boolean;
  /** Where this page is served on the live site, e.g. "/", "/car-valeting-galway/oranmore-tesco" */
  publicPath: string;
};

type Tab = "general" | "seo" | "social" | "schema";

export function useSeoScore(value: SeoFields, data: Data, publicPath = "/") {
  const content = useMemo(() => extractContent(data), [data]);
  return useMemo(() => ({ content, ...analyzeSeo(value, content, publicPath) }), [value, content, publicPath]);
}

export function SeoPanel({ value: v, onChange, data, siteUrl, siteName, isNew, publicPath }: SeoPanelProps) {
  const [tab, setTab] = useState<Tab>("general");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const [copied, setCopied] = useState(false);

  const { content, score, checks } = useSeoScore(v, data, publicPath);

  const pageUrl = absoluteUrl(publicPath);
  const effectiveCanonical = absoluteUrl(resolveCanonical(v.canonicalUrl, publicPath));
  const canonHints = canonicalHints(v.canonicalUrl, publicPath, { noindex: v.isNoIndex });
  const domain = siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, "");
  const effTitle = v.seoTitle || v.title || "Page title";
  const effDesc =
    v.seoDescription || content.text.slice(0, 160) || "Add a meta description to control how this page appears in Google.";

  const titlePx = measure(v.seoTitle || v.title, TITLE_FONT);
  const descLen = v.seoDescription.length;

  const suggestDescription = () => {
    const t = content.text;
    if (!t) return;
    let out = "";
    for (const s of t.split(/(?<=[.!?])\s+/)) {
      if ((out + " " + s).trim().length > 158) break;
      out = (out + " " + s).trim();
    }
    if (!out) out = t.slice(0, 155).replace(/\s+\S*$/, "") + "…";
    onChange({ seoDescription: out });
  };

  const schemaCheck = isValidJson(v.schemaMarkup);
  const schemaTypes = listSchemaTypes(v.schemaMarkup);
  const groups = ["Basics", "Content", "Social & technical"] as const;
  const problems = checks.filter((c) => c.status === "bad").length;
  const improvements = checks.filter((c) => c.status === "ok").length;

  const ogTitle = v.ogTitle || effTitle;
  const ogDesc = v.ogDescription || v.seoDescription || effDesc;
  const twTitle = v.twitterTitle || ogTitle;
  const twImage = v.twitterImage || v.ogImage;

  return (
    <div className="cv-seo">
      {/* Score header */}
      <button type="button" className="cv-seo-score" onClick={() => setTab("seo")} title="Open SEO checklist">
        <ScoreRing score={score} />
        <div className="cv-seo-score-text">
          <span className="cv-seo-score-title">
            SEO score · <span style={{ color: statusColor(score) }}>{statusLabel(score)}</span>
          </span>
          <span className="cv-seo-score-sub">
            {problems > 0 && <span className="cv-chk-bad">{problems} problem{problems > 1 ? "s" : ""}</span>}
            {problems > 0 && improvements > 0 && " · "}
            {improvements > 0 && <span className="cv-chk-ok">{improvements} to improve</span>}
            {problems === 0 && improvements === 0 && <span className="cv-chk-good">All checks passed</span>}
          </span>
        </div>
      </button>

      <div className="cv-tabs cv-tabs--4">
        {(
          [
            ["general", "General"],
            ["seo", "SEO"],
            ["social", "Social"],
            ["schema", "Schema"],
          ] as [Tab, string][]
        ).map(([id, label]) => (
          <button key={id} type="button" className={cn("cv-tab", tab === id && "cv-tab--active")} onClick={() => setTab(id)}>
            {label}
          </button>
        ))}
      </div>

      {/* ── General ───────────────────────────────────────── */}
      {tab === "general" && (
        <div className="cv-seo-body">
          <ControlRow label="Page title">
            <input
              className="cv-text-input"
              value={v.title}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder="e.g. Car Valeting in Dublin"
              autoFocus={isNew}
            />
          </ControlRow>
          <ControlRow label="URL">
            <div className="cv-slug">
              <span className="cv-slug-prefix">/</span>
              <input
                className="cv-text-input"
                value={v.slug}
                onChange={(e) => onChange({ slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })}
                placeholder={slugify(v.title) || "page-url"}
              />
            </div>
            <div className="cv-row-actions">
              <MiniBtn onClick={() => onChange({ slug: slugify(v.title) })} title="Create a clean URL from the page title">
                <Wand2 size={12} /> From title
              </MiniBtn>
              {v.focusKeyword && (
                <MiniBtn onClick={() => onChange({ slug: slugify(v.focusKeyword) })} title="Use the focus keyword as the URL">
                  <Target size={12} /> From keyword
                </MiniBtn>
              )}
              <MiniBtn
                onClick={() => {
                  navigator.clipboard?.writeText(pageUrl);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? "Copied" : "Copy link"}
              </MiniBtn>
            </div>
          </ControlRow>
          <ControlRow label="Live URL">
            <div className="cv-live-url">
              <Globe size={13} />
              <span title={pageUrl}>{pageUrl.replace(/^https?:\/\//, "")}</span>
              {v.status === "published" && !isNew && (
                <a href={publicPath} target="_blank" rel="noopener noreferrer" title="Open live page">
                  <ExternalLink size={12} />
                </a>
              )}
            </div>
            {publicPath.split("/").length > 2 && (
              <p className="cv-field-help">This is a site page, so it lives under its location.</p>
            )}
          </ControlRow>
          <ControlRow label="Status">
            <SegmentedControl
              value={v.status}
              onChange={(s) => onChange({ status: s })}
              options={[
                { label: "Draft", value: "draft" },
                { label: "Published", value: "published" },
              ]}
            />
          </ControlRow>
          <div className="cv-note">
            Tip: open the <b>SEO</b> tab and set a focus keyword — the checklist will guide you step by step.
          </div>
        </div>
      )}

      {/* ── SEO ───────────────────────────────────────────── */}
      {tab === "seo" && (
        <div className="cv-seo-body">
          <ControlRow label="Focus keyword" hint="what people search">
            <div className="cv-input-icon">
              <Target size={14} />
              <input
                className="cv-text-input"
                value={v.focusKeyword}
                onChange={(e) => onChange({ focusKeyword: e.target.value })}
                placeholder="e.g. car valeting dublin"
              />
            </div>
          </ControlRow>

          <ControlRow label="SEO title">
            <input
              className="cv-text-input"
              value={v.seoTitle}
              onChange={(e) => onChange({ seoTitle: e.target.value })}
              placeholder={v.title || "Title shown in Google"}
            />
            <Meter value={titlePx} min={300} max={TITLE_MAX_PX} unit="px" />
            <div className="cv-row-actions">
              <MiniBtn onClick={() => onChange({ seoTitle: `${v.title} | ${siteName}` })}>
                <Plus size={12} /> Title | {siteName}
              </MiniBtn>
              {v.focusKeyword && !includesKeyword(v.seoTitle || v.title, v.focusKeyword) && (
                <MiniBtn
                  onClick={() =>
                    onChange({
                      seoTitle: `${v.focusKeyword.replace(/\b\w/g, (c) => c.toUpperCase())} | ${siteName}`,
                    })
                  }
                >
                  <Target size={12} /> Use keyword
                </MiniBtn>
              )}
            </div>
          </ControlRow>

          <ControlRow label="Meta description">
            <textarea
              className="cv-text-input"
              rows={4}
              value={v.seoDescription}
              onChange={(e) => onChange({ seoDescription: e.target.value })}
              placeholder="A short, persuasive summary (120–160 characters)."
            />
            <Meter value={descLen} min={120} max={160} unit="chars" />
            <div className="cv-row-actions">
              <MiniBtn onClick={suggestDescription} title="Write a description from the page text">
                <Sparkles size={12} /> Generate from content
              </MiniBtn>
            </div>
          </ControlRow>

          {/* Google preview */}
          <div className="cv-serp-wrap">
            <div className="cv-serp-top">
              <span className="cv-serp-label">Google preview</span>
              <div className="cv-serp-devices">
                <button type="button" className={cn(device === "desktop" && "on")} onClick={() => setDevice("desktop")} title="Desktop">
                  <Laptop size={13} />
                </button>
                <button type="button" className={cn(device === "mobile" && "on")} onClick={() => setDevice("mobile")} title="Mobile">
                  <Smartphone size={13} />
                </button>
              </div>
            </div>
            <div className={cn("cv-serp", device === "mobile" && "cv-serp--mobile")}>
              <div className="cv-serp-site">
                <span className="cv-serp-favicon">CV</span>
                <span>
                  <span className="cv-serp-sitename">{siteName}</span>
                  <span className="cv-serp-url">
                    {domain}
                    {publicPath !== "/" && ` › ${publicPath.slice(1).split("/").join(" › ")}`}
                  </span>
                </span>
              </div>
              <div className="cv-serp-title">
                {device === "desktop" ? truncatePx(effTitle, TITLE_FONT, TITLE_MAX_PX) : effTitle}
              </div>
              <div className="cv-serp-desc">
                {highlight(device === "desktop" ? truncatePx(effDesc, DESC_FONT, DESC_MAX_PX) : effDesc.slice(0, 120) + (effDesc.length > 120 ? " …" : ""), v.focusKeyword)}
              </div>
            </div>
          </div>

          {/* Checklist */}
          <div className="cv-checks">
            {groups.map((g) => {
              const list = checks.filter((c) => c.group === g);
              if (!list.length) return null;
              return (
                <div key={g} className="cv-check-group">
                  <div className="cv-check-group-title">{g}</div>
                  {list
                    .slice()
                    .sort((a, b) => ["bad", "ok", "info", "good"].indexOf(a.status) - ["bad", "ok", "info", "good"].indexOf(b.status))
                    .map((c) => (
                      <div key={c.id} className="cv-check">
                        <StatusIcon s={c.status} />
                        <div>
                          <div className="cv-check-label">{c.label}</div>
                          {c.tip && <div className="cv-check-tip">{c.tip}</div>}
                        </div>
                      </div>
                    ))}
                </div>
              );
            })}
          </div>

          <PanelSection title="Canonical URL" icon={<Link2 size={14} />} defaultOpen>
            <p className="cv-field-help" style={{ marginTop: 0 }}>
              Tells Google which URL is the main version of this page. Leave empty to use this page&apos;s own URL.
            </p>
            <input
              className="cv-text-input"
              value={v.canonicalUrl}
              onChange={(e) => onChange({ canonicalUrl: e.target.value })}
              onBlur={() => v.canonicalUrl && onChange({ canonicalUrl: normalizeCanonical(v.canonicalUrl) })}
              placeholder={pageUrl}
              spellCheck={false}
            />
            <div className="cv-canon-out">
              <span className="cv-canon-label">Live page will output</span>
              <code>&lt;link rel=&quot;canonical&quot; href=&quot;{effectiveCanonical}&quot;&gt;</code>
            </div>
            <ul className="cv-canon-hints">
              {canonHints.map((h, i) => (
                <li key={i} className={`cv-canon-hint cv-canon-hint--${h.level}`}>
                  {h.level === "ok" ? (
                    <CheckCircle2 size={13} />
                  ) : h.level === "error" ? (
                    <XCircle size={13} />
                  ) : h.level === "warn" ? (
                    <AlertTriangle size={13} />
                  ) : (
                    <Info size={13} />
                  )}
                  {h.text}
                </li>
              ))}
            </ul>
            <div className="cv-row-actions">
              {v.canonicalUrl && (
                <MiniBtn onClick={() => onChange({ canonicalUrl: "" })} title="Clear — use this page's own URL">
                  <Check size={12} /> Use this page&apos;s URL
                </MiniBtn>
              )}
              <MiniBtn
                onClick={() => {
                  navigator.clipboard?.writeText(effectiveCanonical);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1500);
                }}
              >
                {copied ? <Check size={12} /> : <Copy size={12} />} Copy
              </MiniBtn>
            </div>
          </PanelSection>

          <PanelSection title="Advanced" icon={<Globe size={14} />}>
            <ControlRow label="Keywords" hint="optional, comma separated">
              <input
                className="cv-text-input"
                value={v.seoKeywords}
                onChange={(e) => onChange({ seoKeywords: e.target.value })}
                placeholder="car wash, valeting, …"
              />
            </ControlRow>
            <ToggleControl
              label="Hide from Google (noindex)"
              value={v.isNoIndex}
              onChange={(b) => onChange({ isNoIndex: b })}
            />
            <ToggleControl
              label="Don't follow links (nofollow)"
              value={v.isNoFollow}
              onChange={(b) => onChange({ isNoFollow: b })}
            />
            {v.isNoIndex && (
              <div className="cv-alert">
                <AlertTriangle size={14} /> This page will not appear in search results.
              </div>
            )}
          </PanelSection>
        </div>
      )}

      {/* ── Social ────────────────────────────────────────── */}
      {tab === "social" && (
        <div className="cv-seo-body">
          <div className="cv-row-actions" style={{ marginTop: 0, marginBottom: 12 }}>
            <MiniBtn
              onClick={() =>
                onChange({
                  ogTitle: v.seoTitle || v.title,
                  ogDescription: v.seoDescription,
                })
              }
            >
              <Copy size={12} /> Copy from SEO
            </MiniBtn>
          </div>

          <PanelSection title="Facebook · WhatsApp · LinkedIn" icon={<Share2 size={14} />} defaultOpen>
            <div className="cv-fb">
              <div className="cv-fb-img" style={v.ogImage ? { backgroundImage: `url("${v.ogImage}")` } : undefined}>
                {!v.ogImage && <span>No image · 1200 × 630 recommended</span>}
              </div>
              <div className="cv-fb-body">
                <div className="cv-fb-domain">{domain.toUpperCase()}</div>
                <div className="cv-fb-title">{ogTitle}</div>
                <div className="cv-fb-desc">{ogDesc}</div>
              </div>
            </div>
            <ControlRow label="Share image">
              <MediaPickerField label="" value={v.ogImage} onChange={(x) => onChange({ ogImage: x })} />
            </ControlRow>
            <ControlRow label="Share title">
              <input
                className="cv-text-input"
                value={v.ogTitle}
                onChange={(e) => onChange({ ogTitle: e.target.value })}
                placeholder={effTitle}
              />
            </ControlRow>
            <ControlRow label="Share description">
              <textarea
                className="cv-text-input"
                rows={3}
                value={v.ogDescription}
                onChange={(e) => onChange({ ogDescription: e.target.value })}
                placeholder={v.seoDescription || "Uses the meta description"}
              />
            </ControlRow>
          </PanelSection>

          <PanelSection title="X (Twitter)" icon={<Share2 size={14} />}>
            <div className="cv-x">
              <div className="cv-x-img" style={twImage ? { backgroundImage: `url("${twImage}")` } : undefined}>
                <span className="cv-x-domain">{domain}</span>
              </div>
              <div className="cv-x-title">{twTitle}</div>
            </div>
            <ControlRow label="Card image" hint="uses share image if empty">
              <MediaPickerField label="" value={v.twitterImage} onChange={(x) => onChange({ twitterImage: x })} />
            </ControlRow>
            <ControlRow label="Card title">
              <input
                className="cv-text-input"
                value={v.twitterTitle}
                onChange={(e) => onChange({ twitterTitle: e.target.value })}
                placeholder={ogTitle}
              />
            </ControlRow>
            <ControlRow label="Card description">
              <textarea
                className="cv-text-input"
                rows={3}
                value={v.twitterDescription}
                onChange={(e) => onChange({ twitterDescription: e.target.value })}
                placeholder={ogDesc}
              />
            </ControlRow>
          </PanelSection>
        </div>
      )}

      {/* ── Schema ────────────────────────────────────────── */}
      {tab === "schema" && (
        <div className="cv-seo-body">
          <p className="cv-note" style={{ marginTop: 0 }}>
            Structured data helps Google show rich results (stars, FAQs, opening hours). Click to add — then edit the
            values below.
          </p>
          <div className="cv-schema-list">
            {SCHEMA_TEMPLATES.map((t) => {
              const node = t.build({
                siteUrl,
                siteName,
                pageUrl,
                title: v.seoTitle || v.title,
                description: v.seoDescription,
                image: v.ogImage,
                faqs: content.faqs,
                slug: publicPath,
              });
              const added = node ? schemaTypes.includes(String(node["@type"])) : false;
              return (
                <button
                  key={t.id}
                  type="button"
                  className={cn("cv-schema-item", added && "cv-schema-item--added")}
                  disabled={!node}
                  onClick={() => node && onChange({ schemaMarkup: mergeSchema(v.schemaMarkup, node) })}
                  title={!node ? "Add an FAQ block to this page first" : added ? "Update with current page data" : "Add"}
                >
                  <span className="cv-schema-icon">{added ? <Check size={13} /> : <Plus size={13} />}</span>
                  <span>
                    <span className="cv-schema-name">{t.label}</span>
                    <span className="cv-schema-desc">
                      {!node ? "No FAQ blocks on this page yet" : added ? "Added — click to refresh" : t.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <ControlRow label="JSON-LD">
            <div className="cv-json-head">
              <span className={cn("cv-json-badge", schemaCheck.ok ? "ok" : "bad")}>
                {v.schemaMarkup.trim() ? (schemaCheck.ok ? <Check size={11} /> : <XCircle size={11} />) : <Circle size={11} />}
                {v.schemaMarkup.trim() ? (schemaCheck.ok ? `Valid${schemaTypes.length ? ` · ${schemaTypes.join(", ")}` : ""}` : "Invalid JSON") : "Empty"}
              </span>
              {v.schemaMarkup.trim() && schemaCheck.ok && (
                <MiniBtn
                  onClick={() => {
                    try {
                      onChange({ schemaMarkup: JSON.stringify(JSON.parse(v.schemaMarkup), null, 2) });
                    } catch {
                      /* ignore */
                    }
                  }}
                >
                  <Braces size={12} /> Format
                </MiniBtn>
              )}
              {v.schemaMarkup.trim() && (
                <MiniBtn onClick={() => onChange({ schemaMarkup: "" })}>Clear</MiniBtn>
              )}
            </div>
            <textarea
              className="cv-text-input cv-json"
              rows={12}
              spellCheck={false}
              value={v.schemaMarkup}
              onChange={(e) => onChange({ schemaMarkup: e.target.value })}
              placeholder='{"@context": "https://schema.org", "@type": "AutoWash", …}'
            />
            {!schemaCheck.ok && <div className="cv-alert">{schemaCheck.error}</div>}
          </ControlRow>

          <div className="cv-row-actions">
            <a
              className="cv-mini-btn"
              href={`https://search.google.com/test/rich-results?url=${encodeURIComponent(pageUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={12} /> Google Rich Results test
            </a>
            <a className="cv-mini-btn" href="https://validator.schema.org/" target="_blank" rel="noopener noreferrer">
              <Link2 size={12} /> Schema validator
            </a>
          </div>
          <p className="cv-note">
            <Type size={11} style={{ display: "inline", verticalAlign: "-1px" }} /> The tests check the live page — save &amp;
            publish first.
          </p>
        </div>
      )}
    </div>
  );
}
