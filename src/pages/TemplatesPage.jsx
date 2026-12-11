import { Link } from "react-router-dom";
import { ArrowUpRight, LayoutTemplate } from "lucide-react";
import { templateList } from "../data/templates";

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

export default function TemplatesPage() {
  return (
    <div className="flex w-full flex-col">
      <div className="mb-10 border-b border-brand-border pb-8">
        <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-brand-accent">
          Templates
        </p>

        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <h1 className="max-w-4xl text-[clamp(2.4rem,6vw,5rem)] font-semibold leading-[0.95] tracking-[-0.06em] text-brand-text">
              Complete products, not just sections.
            </h1>

            <p className="mt-5 max-w-2xl text-[15px] leading-[1.65] text-brand-text/60">
              Full-page templates built on the same React and Tailwind
              foundation. Preview the live deployment, open the source, and use
              it as the starting point for your next product.
            </p>
          </div>

          <span className="w-fit rounded-full border border-brand-border bg-brand-surface/30 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-brand-text/45">
            {templateList.length}{" "}
            {templateList.length === 1 ? "template" : "templates"}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        {templateList.map((template) => (
          <Link
            key={template.id}
            to={`/templates/${template.id}`}
            className="group grid overflow-hidden rounded-3xl border border-brand-border bg-brand-surface/15 transition-all hover:border-brand-accent/40 hover:bg-brand-surface/25 lg:grid-cols-[1.35fr_1fr]"
          >
            <div className="relative flex min-h-[300px] flex-col overflow-hidden border-b border-brand-border/70 lg:min-h-[390px] lg:border-b-0 lg:border-r">
              <div className="flex h-10 shrink-0 items-center gap-2 border-b border-brand-border/70 bg-brand-bg/60 px-4">
                <span className="size-2.5 rounded-full bg-brand-text/15" />
                <span className="size-2.5 rounded-full bg-brand-text/10" />
                <span className="size-2.5 rounded-full bg-brand-text/10" />

                <span className="ml-3 truncate rounded-md border border-brand-border/60 bg-brand-bg/50 px-2.5 py-1 font-mono text-[10px] text-brand-text/40">
                  {template.displayUrl}
                </span>
              </div>

              <div className="relative flex-1 overflow-hidden">
                <img
                  src={template.previewImage}
                  alt={`${template.name} dashboard preview`}
                  className="h-full w-full object-cover object-left-top transition-transform duration-700 group-hover:scale-[1.03]"
                />

                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-bg/45 via-transparent to-transparent" />

                <span className="absolute bottom-4 left-4 rounded-full border border-brand-border bg-brand-bg/85 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-text/60 backdrop-blur-sm">
                  Live preview
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-8 p-6 sm:p-8">
              <div>
                <div className="mb-5 flex flex-wrap gap-2">
                  {template.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-brand-border bg-brand-surface/30 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-brand-text/45"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <h2 className="text-3xl font-semibold tracking-[-0.04em] text-brand-text">
                  {template.name}
                </h2>

                <p className="mt-3 max-w-md text-sm leading-relaxed text-brand-text/55">
                  {template.tagline}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {template.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-brand-border bg-brand-bg/50 px-2.5 py-1.5 font-mono text-[10px] text-brand-accent"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-brand-border/60 pt-5">
                <span className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-brand-accent">
                  Preview template
                  <ArrowUpRight
                    size={14}
                    className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </span>

                <span className="flex items-center gap-2 font-mono text-[10px] text-brand-text/30">
                  <GithubIcon size={12} />
                  {template.repo.replace("https://github.com/", "")}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      <section className="mt-10 rounded-2xl border border-brand-border bg-brand-surface/15 p-6">
        <div className="flex items-start gap-4">
          <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-accent/10 text-brand-accent">
            <LayoutTemplate size={18} />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-brand-text">
              Previewed from the source
            </h2>
            <p className="mt-2 max-w-3xl text-xs leading-relaxed text-brand-text/45">
              Each template runs in a live preview frame from its own
              deployment, so what you see is the actual app. The source stays
              in the GitHub repository, ready to clone and adapt.
            </p>
          </div>
        </div>
      </section>

      <footer className="mt-20 w-full border-t border-brand-border/40 py-6 text-center">
        <p className="font-mono text-[9px] uppercase tracking-[0.3em] text-brand-text/15">
          NtaKit © 2026 · Ananta Firdaus
        </p>
      </footer>
    </div>
  );
}
