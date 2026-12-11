import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  Copy,
  ExternalLink,
  Globe,
  Lock,
  Monitor,
  MousePointerClick,
  RefreshCw,
  Smartphone,
  Tablet,
  Terminal,
} from "lucide-react";
import { templateRegistry } from "../data/templates";

const VIEWS = [
  { id: "desktop", label: "Desktop", icon: Monitor },
  { id: "tablet", label: "Tablet", icon: Tablet },
  { id: "mobile", label: "Mobile", icon: Smartphone },
];

const VIEW_WIDTHS = {
  desktop: "100%",
  tablet: "768px",
  mobile: "390px",
};

function GithubIcon({ size = 14 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.28 1.15-.28 2.35 0 3.5-.73 1.02-1.08 2.25-1 3.5 0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export default function TemplatePage() {
  const { id } = useParams();
  const template = templateRegistry[id];

  const [view, setView] = useState("desktop");
  const [reloadKey, setReloadKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [interactive, setInteractive] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!loading) return undefined;

    const timer = setTimeout(() => setLoading(false), 12000);
    return () => clearTimeout(timer);
  }, [loading]);

  if (!template) {
    return (
      <div className="rounded-2xl border border-brand-border bg-brand-surface/20 p-8 text-sm text-brand-text">
        <p>Template not found.</p>
        <Link
          to="/templates"
          className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-accent"
        >
          <ArrowLeft size={13} />
          Back to templates
        </Link>
      </div>
    );
  }

  const reloadPreview = () => {
    setInteractive(false);
    setLoading(true);
    setReloadKey((key) => key + 1);
  };

  const copyCommand = async () => {
    try {
      await navigator.clipboard.writeText(template.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  return (
    <div className="flex w-full flex-col">
      <div className="mb-8 border-b border-brand-border pb-8">
        <Link
          to="/templates"
          className="mb-5 inline-flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-text/35 transition-colors hover:text-brand-accent"
        >
          <ArrowLeft size={13} />
          All templates
        </Link>

        <div className="flex flex-col justify-between gap-6 xl:flex-row xl:items-end">
          <div>
            <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-brand-accent">
              Templates / {template.name}
            </p>

            <h1 className="text-[clamp(2.4rem,6vw,5rem)] font-semibold leading-[0.95] tracking-[-0.06em] text-brand-text">
              {template.name}
            </h1>

            <p className="mt-5 max-w-2xl text-[15px] leading-[1.65] text-brand-text/60">
              {template.tagline}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {template.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-brand-border bg-brand-surface/30 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-brand-text/45"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={template.demo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-brand-accent bg-brand-accent px-5 text-xs font-semibold uppercase tracking-[0.08em] text-brand-bg transition-all hover:bg-brand-accent/90 active:scale-95"
            >
              Live preview
              <ExternalLink size={14} />
            </a>

            <a
              href={template.repo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-brand-border bg-brand-surface px-5 text-xs font-semibold uppercase tracking-[0.08em] text-brand-text/70 transition-all hover:border-brand-accent hover:text-brand-accent active:scale-95"
            >
              Source code
              <GithubIcon size={14} />
            </a>
          </div>
        </div>
      </div>

      <section className="mb-8">
        <div className="overflow-hidden rounded-3xl border border-brand-border bg-brand-surface/10">
          <div className="flex flex-col gap-3 border-b border-brand-border bg-brand-surface/20 px-4 py-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex shrink-0 gap-1.5">
                <span className="size-2.5 rounded-full bg-brand-text/15" />
                <span className="size-2.5 rounded-full bg-brand-text/10" />
                <span className="size-2.5 rounded-full bg-brand-text/10" />
              </div>

              <div className="flex min-w-0 items-center gap-1.5 rounded-md border border-brand-border/60 bg-brand-bg/50 px-2.5 py-1 font-mono text-[10px] text-brand-text/40">
                <Globe size={10} className="shrink-0" />
                <span className="truncate">{template.displayUrl}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-0.5 rounded-xl border border-brand-border bg-brand-bg/40 p-1">
                {VIEWS.map(({ id: viewId, label, icon: Icon }) => (
                  <button
                    key={viewId}
                    type="button"
                    onClick={() => {
                      setView(viewId);
                      setInteractive(false);
                    }}
                    aria-label={`${label} preview`}
                    aria-pressed={view === viewId}
                    className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] transition-colors ${
                      view === viewId
                        ? "bg-brand-accent text-brand-bg"
                        : "text-brand-text/35 hover:text-brand-text"
                    }`}
                  >
                    <Icon size={13} />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                ))}
              </div>

              {interactive && (
                <button
                  type="button"
                  onClick={() => setInteractive(false)}
                  aria-label="Stop interacting with preview"
                  className="flex h-8 items-center gap-1.5 rounded-lg border border-brand-accent/30 bg-brand-accent/10 px-2.5 text-[9px] font-semibold uppercase tracking-[0.08em] text-brand-accent transition-colors hover:bg-brand-accent/20"
                >
                  <Lock size={12} />
                  <span className="hidden sm:inline">Lock preview</span>
                </button>
              )}

              <button
                type="button"
                onClick={reloadPreview}
                aria-label="Reload preview"
                className="grid size-8 place-items-center rounded-lg border border-transparent text-brand-text/35 transition-colors hover:border-brand-border hover:bg-brand-surface/40 hover:text-brand-text"
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : undefined}
                />
              </button>

              <a
                href={template.demo}
                target="_blank"
                rel="noreferrer"
                aria-label="Open preview in a new tab"
                className="grid size-8 place-items-center rounded-lg border border-transparent text-brand-text/35 transition-colors hover:border-brand-border hover:bg-brand-surface/40 hover:text-brand-text"
              >
                <ExternalLink size={14} />
              </a>
            </div>
          </div>

          <div className="flex justify-center bg-brand-bg/30 p-0 sm:p-4">
            <div
              className={`relative w-full overflow-hidden bg-white transition-[max-width] duration-300 ${
                view !== "desktop" ? "border-x border-brand-border" : ""
              }`}
              style={{ maxWidth: VIEW_WIDTHS[view] }}
            >
              {loading && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-brand-bg">
                  <div className="size-8 animate-spin rounded-full border-2 border-brand-border border-t-brand-accent" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-text/40">
                    Loading live preview
                  </p>
                </div>
              )}

              {!loading && !interactive && (
                <button
                  type="button"
                  onClick={() => setInteractive(true)}
                  aria-label="Interact with live preview"
                  className="group absolute inset-0 z-10 flex items-center justify-center bg-transparent"
                >
                  <span className="pointer-events-none flex items-center gap-2 rounded-full border border-brand-border bg-brand-bg/90 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-text/55 shadow-lg shadow-black/10 backdrop-blur-sm transition-all group-hover:border-brand-accent group-hover:text-brand-accent">
                    <MousePointerClick size={13} />
                    Click to interact
                  </span>
                </button>
              )}

              <iframe
                key={reloadKey}
                src={template.demo}
                title={`${template.name} live preview`}
                onLoad={() => setLoading(false)}
                className="block h-[62vh] min-h-[480px] max-h-[780px] w-full border-0 bg-white"
                allow="clipboard-write; fullscreen"
              />
            </div>
          </div>
        </div>

        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-brand-text/35">
          <span>Rendered directly from</span>
          <a
            href={template.demo}
            target="_blank"
            rel="noreferrer"
            className="text-brand-accent transition-colors hover:underline"
          >
            {template.displayUrl}
          </a>
          <span className="text-brand-text/20">/</span>
          <a
            href={template.repo}
            target="_blank"
            rel="noreferrer"
            className="transition-colors hover:text-brand-accent"
          >
            source on GitHub
          </a>
        </p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-brand-border bg-brand-surface/10 p-6">
            <h2 className="text-lg font-semibold tracking-tight text-brand-text">
              About this template
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-brand-text/55">
              {template.description}
            </p>

            <ul className="mt-6 space-y-3">
              {template.highlights.map((highlight) => (
                <li
                  key={highlight}
                  className="flex items-start gap-3 text-xs leading-relaxed text-brand-text/55"
                >
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-brand-accent/10 text-brand-accent">
                    <Check size={11} />
                  </span>
                  {highlight}
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl border border-brand-border bg-brand-surface/10 p-6">
            <h2 className="text-lg font-semibold tracking-tight text-brand-text">
              Inside the template
            </h2>

            <div className="mt-4 flex flex-wrap gap-2">
              {template.sections.map((section) => (
                <span
                  key={section}
                  className="rounded-lg border border-brand-border bg-brand-bg/50 px-2.5 py-1.5 text-[11px] text-brand-text/55"
                >
                  {section}
                </span>
              ))}
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold tracking-tight text-brand-text">
                Run it locally
              </h2>

              <button
                type="button"
                onClick={copyCommand}
                className="inline-flex items-center gap-2 rounded-full border border-brand-border bg-brand-surface px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.08em] text-brand-text/60 transition-all hover:border-brand-accent hover:text-brand-accent"
              >
                {copied ? (
                  <Check size={12} className="text-green-400" />
                ) : (
                  <Copy size={12} />
                )}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>

            <div className="overflow-hidden rounded-2xl border border-brand-border bg-brand-surface/10">
              <div className="flex items-center gap-2 border-b border-brand-border/60 bg-brand-surface/20 px-4 py-2.5">
                <Terminal size={13} className="text-brand-accent" />
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-brand-text/35">
                  Terminal
                </span>
              </div>

              <pre className="overflow-x-auto p-4 font-mono text-[11px] leading-relaxed text-brand-text/65 custom-scrollbar">
                <code>{template.command}</code>
              </pre>
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-2xl border border-brand-border bg-brand-surface/10 p-6">
            <h2 className="text-sm font-semibold tracking-tight text-brand-text">
              Stack
            </h2>

            <div className="mt-4 flex flex-wrap gap-2">
              {template.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-lg border border-brand-border bg-brand-bg/50 px-2.5 py-1.5 font-mono text-[10px] text-brand-accent"
                >
                  {tech}
                </span>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-brand-border bg-brand-surface/10 p-4">
            <h2 className="mb-3 px-2 text-sm font-semibold tracking-tight text-brand-text">
              Links
            </h2>

            <div className="flex flex-col gap-1">
              <a
                href={template.repo}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-brand-surface/30"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-brand-border bg-brand-surface/40 text-brand-text/40 group-hover:text-brand-accent">
                    <GithubIcon size={16} />
                  </span>

                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-brand-text transition-colors group-hover:text-brand-accent">
                      {template.repo.replace("https://github.com/", "")}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[10px] text-brand-text/30">
                      github.com/{template.repo.replace("https://github.com/", "")}
                    </span>
                  </span>
                </span>

                <ArrowUpRight
                  size={14}
                  className="shrink-0 text-brand-text/20 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-accent"
                />
              </a>

              <a
                href={template.demo}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-brand-surface/30"
              >
                <span className="flex min-w-0 items-center gap-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-brand-border bg-brand-surface/40 text-brand-text/40 group-hover:text-brand-accent">
                    <Globe size={16} />
                  </span>

                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-brand-text transition-colors group-hover:text-brand-accent">
                      Live deployment
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[10px] text-brand-text/30">
                      {template.displayUrl}
                    </span>
                  </span>
                </span>

                <ArrowUpRight
                  size={14}
                  className="shrink-0 text-brand-text/20 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-accent"
                />
              </a>
            </div>
          </section>
        </aside>
      </div>

      <footer className="mt-20 w-full border-t border-brand-border/40 py-6 text-center">
        <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-brand-text/15">
          NtaKit © 2026 · Ananta Firdaus
        </p>
      </footer>
    </div>
  );
}
