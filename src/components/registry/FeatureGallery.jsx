import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Star,
  X,
} from "lucide-react";

const HOVER_GAP = 0.13;

const CAM_FOV = 65;
const CAM_Z = 10;
const TAN = Math.tan(((CAM_FOV / 2) * Math.PI) / 180);
const CARD_UW = 5;
const CARD_UH = 8;
const CARD_ANGLE = 5;
const MAX_VISIBLE = 3;
const DEPTH_Z = 0.14;

const HOVER_DUR = 1.1;
const DRAG_THRESHOLD = 60;

const VFIT = 1.02;
const FIT_RAD = ((MAX_VISIBLE - 1) * CARD_ANGLE * Math.PI) / 180;
const FIT_COS = Math.cos(FIT_RAD);
const FIT_SIN = Math.sin(FIT_RAD);

const DEG = 180 / Math.PI;
const GRID_ROT = [-4, 3, -2, 5, -3, 2];
const DEFAULT_PALETTE = ["#058F02", "#0f9d72", "#fb7185", "#fdba74"];

const wrap = (i, n) => ((i % n) + n) % n;
const fade = (color, pct) =>
  `color-mix(in srgb, ${color} ${pct}%, transparent)`;
const pad2 = (n) => String(n + 1).padStart(2, "0");

function fgOn(color) {
  if (typeof color !== "string") return "#ffffff";
  let hex = color.trim().replace("#", "");
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((char) => char + char)
      .join("");
  }
  if (hex.length !== 6) return "#ffffff";

  const [r, g, b] = [0, 2, 4].map((index) => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.03928
      ? value / 12.92
      : Math.pow((value + 0.055) / 1.055, 2.4);
  });
  const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminance > 0.179 ? "#12211c" : "#ffffff";
}

function normalizePalette(palette) {
  const source =
    Array.isArray(palette) && palette.length ? palette : DEFAULT_PALETTE;

  return source.map((entry) => {
    if (typeof entry === "string") {
      return { bg: entry, fg: fgOn(entry) };
    }
    return {
      bg: entry.bg,
      fg: entry.fg || fgOn(entry.bg),
    };
  });
}

function iconOf(item) {
  if (typeof item?.icon === "string") return Star;
  return item?.icon || Star;
}

function RevealTitle({ text, reduced }) {
  const words = String(text).split(" ").filter(Boolean);

  return (
    <span className="inline">
      {words.map((word, index) => (
        <motion.span
          key={`${word}-${index}`}
          className="inline-block"
          initial={reduced ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.55,
            delay: index * 0.035,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          {word}
          {index < words.length - 1 ? "\u00A0" : ""}
        </motion.span>
      ))}
    </span>
  );
}

/**
 * Feature gallery with a 3D card stack, grid mode, and a detail modal.
 * Theme-aware through NtaKit brand tokens.
 */
export default function FeatureGallery({
  /** Array of feature items: { title, text, icon, image? } */
  items = [],

  /** Small label above the title */
  eyebrow = "What we do",

  /** Section heading */
  title = "Everything your team needs in one place.",

  /** Section description */
  description = "A flexible set of services designed to move from idea to launch without losing the details.",

  /** Optional array of accent colors */
  palette,

  /** Label for the modal action button. Leave empty to hide it. */
  ctaLabel = "",

  /** Optional callback when the modal action is clicked */
  onCta,

  /** Additional class for the section wrapper */
  className = "",
}) {
  const reduced = !!useReducedMotion();
  const layoutPrefix = useId();

  const [active, setActive] = useState(0);
  const [mode, setMode] = useState("stack");
  const [open, setOpen] = useState(null);
  const [hoverSide, setHoverSide] = useState(null);
  const [gridHover, setGridHover] = useState(null);

  const sectionRef = useRef(null);
  const galleryRef = useRef(null);

  const resolvedPalette = useMemo(
    () => normalizePalette(palette),
    [palette]
  );

  const activeIndex = active < items.length ? active : 0;

  // Lock body scroll while the modal is open without causing layout shift.
  useEffect(() => {
    if (open === null) return;

    const html = document.documentElement;
    const scrollbarWidth = window.innerWidth - html.clientWidth;
    const previousOverflow = html.style.overflow;
    const previousPadding = html.style.paddingRight;

    html.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      html.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      html.style.overflow = previousOverflow;
      html.style.paddingRight = previousPadding;
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event) => {
      if (open === null) return;
      if (event.key === "Escape") setOpen(null);
      if (event.key === "ArrowRight") {
        setOpen((current) => (current + 1) % items.length);
      }
      if (event.key === "ArrowLeft") {
        setOpen((current) => (current - 1 + items.length) % items.length);
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, items.length]);

  useEffect(() => {
    const onMove = (event) => {
      if (event.pointerType && event.pointerType !== "mouse") {
        setHoverSide((side) => (side === null ? side : null));
        return;
      }
      if (event.buttons !== 0) return;

      const element = sectionRef.current;

      if (!element || mode !== "stack" || open !== null) {
        setHoverSide(null);
        return;
      }

      const rect = element.getBoundingClientRect();
      const inside =
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom &&
        event.clientX >= rect.left &&
        event.clientX <= rect.right;

      if (!inside) {
        setHoverSide(null);
        return;
      }

      const offset = event.clientX - (rect.left + rect.width / 2);
      if (Math.abs(offset) < rect.width * HOVER_GAP) {
        setHoverSide(null);
        return;
      }

      const half = offset < 0 ? "left" : "right";
      setHoverSide((side) => (side === half ? side : half));
    };

    window.addEventListener("pointermove", onMove, true);
    return () => window.removeEventListener("pointermove", onMove, true);
  }, [mode, open]);

  if (!items.length) return null;

  const handleMode = (next) => {
    setMode(next);
    if (next !== "stack") return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const element = galleryRef.current;
        if (!element) return;

        const rect = element.getBoundingClientRect();
        const top =
          rect.top +
          window.scrollY -
          Math.max(0, (window.innerHeight - rect.height) / 2);

        window.scrollTo({
          top: Math.max(0, top),
          behavior: reduced ? "auto" : "smooth",
        });
      });
    });
  };

  const activePalette =
    resolvedPalette[
      (open !== null ? open : activeIndex) % resolvedPalette.length
    ];

  const titleText = String(title)
    .replace(/<br[^>]*\/?>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const themeVars = {
    "--c-features-bg": "var(--color-brand-bg)",
    "--c-features-text": "var(--color-brand-text)",
    "--c-features-text-sec":
      "color-mix(in srgb, var(--color-brand-text) 68%, transparent)",
    "--c-surface": "var(--color-brand-surface)",
    "--c-text-surface": "var(--color-brand-text)",
    "--c-text-surface-secondary":
      "color-mix(in srgb, var(--color-brand-text) 68%, transparent)",
    "--c-panel-bg":
      "color-mix(in srgb, var(--color-brand-surface) 78%, var(--color-brand-bg))",
  };

  return (
    <section
      ref={sectionRef}
      className={`relative flex h-full min-h-0 flex-col overflow-hidden pb-4 pt-6 transition-colors duration-700 sm:pt-8 ${className}`}
      style={{
        ...themeVars,
        backgroundColor: "var(--c-features-bg)",
        color: "var(--c-features-text)",
      }}
    >
      <div className="relative z-10 mx-auto w-full max-w-3xl px-5 text-left md:px-6 md:text-center">
        <div className="mb-3 hidden items-center justify-center gap-3 lg:flex">
          <span
            className="size-2 rounded-full"
            style={{ backgroundColor: fade("var(--c-features-text)", 70) }}
          />
          <span
            className="text-[10px] font-bold uppercase tracking-[0.24em]"
            style={{ color: fade("var(--c-features-text)", 78) }}
          >
            {eyebrow}
          </span>
        </div>

        <h2 className="text-2xl font-bold leading-snug tracking-tight sm:text-3xl md:text-4xl">
          <RevealTitle text={titleText} reduced={reduced} />
        </h2>

        {description && (
          <p
            className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed sm:text-base"
            style={{ color: "var(--c-features-text-sec)" }}
          >
            {description}
          </p>
        )}
      </div>

      <div className="relative z-10 flex min-h-0 w-full flex-1 flex-col items-center justify-center px-4 pt-4 sm:px-6">
        {mode === "stack" ? (
          <div
            ref={galleryRef}
            className="relative h-full min-h-[220px] w-full"
            style={{ visibility: open !== null ? "hidden" : "visible" }}
          >
            <CardGallery
              items={items}
              palette={resolvedPalette}
              reduced={reduced}
              layoutPrefix={layoutPrefix}
              hover={hoverSide}
              ink="var(--c-features-text-sec)"
              inkStrong="var(--c-features-text)"
              onIndexChange={setActive}
              onOpen={setOpen}
            />
          </div>
        ) : (
          <div
            className="max-h-full w-full max-w-6xl overflow-y-auto overflow-x-hidden px-1"
            style={{ visibility: open !== null ? "hidden" : "visible" }}
            onMouseLeave={() => setGridHover(null)}
          >
            <div className="grid grid-cols-2 gap-4 pb-4 md:grid-cols-3 md:gap-5 lg:gap-6">
              {items.map((item, index) => {
                if (index === open) return null;
                return (
                  <GridCard
                    key={`${item.title}-${index}`}
                    item={item}
                    index={index}
                    color={resolvedPalette[index % resolvedPalette.length]}
                    reduced={reduced}
                    layoutPrefix={layoutPrefix}
                    dimmed={gridHover !== null && gridHover !== index}
                    onHover={() => setGridHover(index)}
                    onOpen={() => setOpen(index)}
                  />
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="relative z-40 mt-auto flex justify-center pt-3">
        <LayoutToggle
          mode={mode}
          onMode={handleMode}
          reduced={reduced}
          layoutPrefix={layoutPrefix}
        />
      </div>

      <AnimatePresence>
        {open !== null && (
          <FeatureModal
            key={open}
            item={items[open]}
            icon={iconOf(items[open])}
            index={open}
            total={items.length}
            color={activePalette}
            reduced={reduced}
            eyebrow={eyebrow}
            ctaLabel={ctaLabel}
            onCta={onCta}
            layoutPrefix={layoutPrefix}
            onClose={() => setOpen(null)}
            onPrev={() =>
              setOpen((current) => (current - 1 + items.length) % items.length)
            }
            onNext={() =>
              setOpen((current) => (current + 1) % items.length)
            }
          />
        )}
      </AnimatePresence>
    </section>
  );
}

function CardFace({ item, index, color, Icon, hovered }) {
  return (
    <div
      className="relative flex h-full w-full flex-col overflow-hidden rounded-[28px] border p-2 transition-all duration-300 sm:rounded-[32px] [transform-style:preserve-3d]"
      style={{
        background: "var(--c-surface)",
        borderColor:
          "color-mix(in srgb, var(--c-text-surface) 10%, transparent)",
        boxShadow: hovered
          ? `0 38px 85px -22px rgba(0,0,0,.5), 0 0 0 2px ${fade(color.bg, 45)}`
          : "0 24px 60px -22px rgba(0,0,0,.35)",
      }}
    >
      <div className="flex h-[36px] flex-none items-center gap-2 px-2 [transform:translateZ(20px)]">
        <span
          className="grid h-7 w-7 flex-none place-items-center rounded-full transition-colors duration-300"
          style={{
            background: hovered
              ? fade(color.bg, 18)
              : "color-mix(in srgb, var(--c-text-surface) 10%, transparent)",
            color: hovered ? color.bg : "inherit",
          }}
        >
          <Icon size={15} strokeWidth={2} />
        </span>

        <span className="min-w-0 flex-1 truncate text-xs font-semibold tracking-tight sm:text-sm">
          {item.title}
        </span>

        <span
          className="font-mono text-[10px] font-bold opacity-40"
          style={{ color: "var(--c-text-surface)" }}
        >
          {pad2(index)}
        </span>
      </div>

      <div
        className="relative mt-1.5 flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-[20px] border sm:mt-2 sm:rounded-[24px] [transform-style:preserve-3d] [transform:translateZ(45px)]"
        style={{
          background: `color-mix(in srgb, ${color.bg} 10%, transparent)`,
          borderColor:
            "color-mix(in srgb, var(--c-text-surface) 8%, transparent)",
        }}
      >
        <span
          className="pointer-events-none absolute size-40 rounded-full blur-3xl"
          style={{ backgroundColor: fade(color.bg, 30) }}
        />

        {item.image ? (
          <motion.img
            src={item.image}
            alt={item.title}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="relative z-10 max-h-[78%] max-w-[78%] object-contain select-none drop-shadow-2xl [transform:translateZ(20px)]"
            animate={{ scale: hovered ? 1.07 : 1 }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
          />
        ) : (
          <Icon
            size={88}
            className="relative z-10 [transform:translateZ(20px)]"
            style={{ color: color.bg }}
          />
        )}
      </div>

      {item.text && (
        <p
          className="mt-2.5 hidden line-clamp-2 px-2 pb-1 text-xs leading-relaxed md:block"
          style={{ color: "var(--c-text-surface-secondary)" }}
        >
          {item.text}
        </p>
      )}
    </div>
  );
}

function GridCard({
  item,
  index,
  color,
  reduced,
  layoutPrefix,
  dimmed,
  onHover,
  onOpen,
}) {
  const Icon = iconOf(item);
  const [hovered, setHovered] = useState(false);
  const idle = reduced ? 0 : GRID_ROT[index % GRID_ROT.length];

  return (
    <motion.div
      layoutId={`${layoutPrefix}-card-${index}`}
      role="button"
      tabIndex={0}
      aria-label={item.title}
      onMouseEnter={() => {
        setHovered(true);
        onHover();
      }}
      onMouseLeave={() => setHovered(false)}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onOpen();
        }
      }}
      className="group relative h-[200px] cursor-pointer outline-none sm:h-[240px] md:h-[270px] lg:h-[280px]"
      style={{ zIndex: hovered ? 30 : 1 }}
    >
      <motion.div
        className="absolute inset-0"
        initial={false}
        animate={{
          rotate: hovered ? 0 : idle,
          scale: hovered ? 1.04 : dimmed ? 0.97 : 1,
          y: hovered ? -6 : 0,
          opacity: dimmed ? 0.55 : 1,
        }}
        transition={
          reduced
            ? { duration: 0.2 }
            : { type: "spring", stiffness: 260, damping: 24 }
        }
      >
        <CardFace
          item={item}
          index={index}
          color={color}
          Icon={Icon}
          hovered={hovered}
        />
      </motion.div>
    </motion.div>
  );
}

function LayoutToggle({ mode, onMode, reduced, layoutPrefix }) {
  return (
    <div
      className="relative flex items-center rounded-full p-1"
      style={{
        backgroundColor: "var(--c-panel-bg)",
        boxShadow: "0 14px 34px -14px rgba(0,0,0,.5)",
      }}
    >
      {["stack", "grid"].map((value) => (
        <button
          key={value}
          type="button"
          aria-label={value === "stack" ? "Stack view" : "Grid view"}
          aria-pressed={mode === value}
          onClick={() => onMode(value)}
          className="relative z-10 grid size-10 place-items-center rounded-full outline-none"
        >
          {mode === value && (
            <motion.span
              layoutId={`${layoutPrefix}-toggle-active`}
              className="absolute inset-0 rounded-full border border-black/5"
              style={{ backgroundColor: "var(--c-surface)" }}
              transition={
                reduced
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 420, damping: 34 }
              }
            />
          )}

          {value === "stack" ? (
            <span
              className="relative z-10 h-4 w-3 rounded-[3px]"
              style={{
                backgroundColor:
                  mode === "stack"
                    ? "var(--c-text-surface)"
                    : "color-mix(in srgb, var(--c-text-surface) 55%, transparent)",
              }}
            />
          ) : (
            <span className="relative z-10 grid grid-cols-2 gap-[3px]">
              {[0, 1, 2, 3].map((dot) => (
                <span
                  key={dot}
                  className="size-[6px] rounded-full"
                  style={{
                    backgroundColor:
                      mode === "grid"
                        ? "var(--c-text-surface)"
                        : "color-mix(in srgb, var(--c-text-surface) 55%, transparent)",
                  }}
                />
              ))}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

function FeatureModal({
  item,
  icon: Icon,
  index,
  total,
  color,
  reduced,
  eyebrow,
  ctaLabel,
  onCta,
  layoutPrefix,
  onClose,
  onPrev,
  onNext,
}) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    closeButtonRef.current?.focus({ preventScroll: true });
  }, []);

  const handleCta = () => {
    onClose();
    onCta?.();
  };

  return (
    <motion.div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 backdrop-blur-xl sm:p-6"
      style={{ backgroundColor: "rgba(8, 17, 13, 0.55)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0.15 : 0.25, ease: "easeOut" }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <button
        type="button"
        onClick={onPrev}
        aria-label="Previous item"
        className="fixed left-6 top-1/2 z-[85] hidden size-11 -translate-y-1/2 place-items-center rounded-full border backdrop-blur-md transition hover:scale-105 lg:grid"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--c-surface) 85%, transparent)",
          borderColor:
            "color-mix(in srgb, var(--c-text-surface) 15%, transparent)",
          color: "var(--c-text-surface)",
        }}
      >
        <ArrowLeft size={18} />
      </button>

      <button
        type="button"
        onClick={onNext}
        aria-label="Next item"
        className="fixed right-6 top-1/2 z-[85] hidden size-11 -translate-y-1/2 place-items-center rounded-full border backdrop-blur-md transition hover:scale-105 lg:grid"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--c-surface) 85%, transparent)",
          borderColor:
            "color-mix(in srgb, var(--c-text-surface) 15%, transparent)",
          color: "var(--c-text-surface)",
        }}
      >
        <ArrowRight size={18} />
      </button>

      <motion.div
        layoutId={`${layoutPrefix}-card-${index}`}
        onPanEnd={(_, info) => {
          if (info.offset.x < -60) onNext();
          else if (info.offset.x > 60) onPrev();
        }}
        className="relative flex max-h-[88svh] w-full max-w-3xl flex-col overflow-hidden rounded-[28px] border shadow-[0_32px_90px_-16px_rgba(0,0,0,0.65)] sm:rounded-[36px]"
        style={{
          backgroundColor: "var(--c-surface)",
          borderColor:
            "color-mix(in srgb, var(--c-text-surface) 12%, transparent)",
        }}
      >
        <div
          className="flex flex-none items-center justify-between border-b px-5 py-3.5 sm:px-8 sm:py-4"
          style={{
            borderColor:
              "color-mix(in srgb, var(--c-text-surface) 8%, transparent)",
          }}
        >
          <div className="flex items-center gap-2.5">
            <span
              className="grid size-8 place-items-center rounded-xl"
              style={{
                backgroundColor: fade(color.bg, 14),
                color: color.bg,
              }}
            >
              <Icon size={16} strokeWidth={2.3} />
            </span>

            <span
              className="font-mono text-xs font-bold tracking-wider"
              style={{ color: "var(--c-text-surface-secondary)" }}
            >
              {`${pad2(index)} / ${String(total).padStart(2, "0")}`}
            </span>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="grid size-9 place-items-center rounded-full border transition hover:rotate-90"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--c-text-surface) 5%, transparent)",
              borderColor:
                "color-mix(in srgb, var(--c-text-surface) 10%, transparent)",
              color: "var(--c-text-surface)",
            }}
          >
            <X size={16} strokeWidth={2.5} />
          </button>
        </div>

        <div
          className="overflow-y-auto overscroll-contain px-5 py-6 sm:px-8 sm:py-8"
          onWheel={(event) => event.stopPropagation()}
        >
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: reduced ? 0 : 0.16,
              duration: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="grid items-center gap-6 md:grid-cols-[0.85fr_1.15fr] md:gap-8"
          >
            <div
              className="relative flex aspect-square max-h-[240px] w-full items-center justify-center overflow-hidden rounded-2xl border p-6 md:max-h-none"
              style={{
                backgroundColor: `color-mix(in srgb, ${color.bg} 10%, transparent)`,
                borderColor:
                  "color-mix(in srgb, var(--c-text-surface) 8%, transparent)",
              }}
            >
              <span
                className="pointer-events-none absolute size-36 rounded-full blur-2xl"
                style={{ backgroundColor: fade(color.bg, 22) }}
              />

              {item.image ? (
                <img
                  src={item.image}
                  alt={item.title}
                  width={480}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="relative z-10 max-h-full max-w-full object-contain drop-shadow-xl"
                />
              ) : (
                <Icon
                  size={104}
                  className="relative z-10"
                  style={{ color: color.bg }}
                />
              )}
            </div>

            <div>
              <span
                className="inline-block rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em]"
                style={{
                  backgroundColor: fade(color.bg, 12),
                  color: color.bg,
                }}
              >
                {eyebrow}
              </span>

              <h3
                className="mt-3 text-2xl font-black tracking-tight sm:text-3xl"
                style={{ color: "var(--c-text-surface)" }}
              >
                {item.title}
              </h3>

              {item.text && (
                <p
                  className="mt-3 text-sm leading-relaxed sm:text-base"
                  style={{ color: "var(--c-text-surface-secondary)" }}
                >
                  {item.text}
                </p>
              )}

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-2">
                {ctaLabel ? (
                  <button
                    type="button"
                    onClick={handleCta}
                    className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold shadow-sm transition hover:-translate-y-0.5"
                    style={{ backgroundColor: color.bg, color: color.fg }}
                  >
                    {ctaLabel}
                    <ArrowRight size={15} />
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex items-center gap-2 lg:hidden">
                  <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Previous item"
                    className="grid size-10 place-items-center rounded-full border transition active:scale-95"
                    style={{
                      borderColor:
                        "color-mix(in srgb, var(--c-text-surface) 15%, transparent)",
                      color: "var(--c-text-surface)",
                    }}
                  >
                    <ChevronLeft size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={onNext}
                    aria-label="Next item"
                    className="grid size-10 place-items-center rounded-full border transition active:scale-95"
                    style={{
                      borderColor:
                        "color-mix(in srgb, var(--c-text-surface) 15%, transparent)",
                      color: "var(--c-text-surface)",
                    }}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}

const CARD_GALLERY_CSS = `
.kg{position:relative;width:100%;height:100%;overflow:clip;overflow-clip-margin:56px;--kg-u:1;
  --kg-ink:var(--c-features-text-sec,currentColor);--kg-ink-strong:var(--c-features-text,currentColor)}

.kg-deck{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;z-index:2;
  cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.kg-deck:active{cursor:grabbing}
.kg-deck-3d{position:relative;width:0;height:0;transform-style:preserve-3d;pointer-events:none}
.kg-slot{position:absolute;left:0;top:0;transform-style:preserve-3d}
.kg-card{position:absolute;inset:0;will-change:transform;transform-style:preserve-3d;backface-visibility:hidden}
.kg-face{position:relative;display:flex;flex-direction:column;width:100%;height:100%;overflow:hidden;border-radius:var(--kg-radius);
  background:var(--c-surface);border:1px solid color-mix(in srgb, var(--c-text-surface) 10%, transparent);
  box-shadow:0 24px 60px -22px rgba(0,0,0,.4)}
.kg-head{display:flex;align-items:center;gap:calc(11px * var(--kg-u));height:calc(52px * var(--kg-u));
  flex:0 0 auto;padding:calc(7px * var(--kg-u)) calc(15px * var(--kg-u)) 0}
.kg-badge{display:grid;place-items:center;width:calc(32px * var(--kg-u));height:calc(32px * var(--kg-u));
  border-radius:999px;background:color-mix(in srgb, var(--c-text-surface) 10%, transparent)}
.kg-badge svg{width:calc(17px * var(--kg-u));height:calc(17px * var(--kg-u))}
.kg-title{min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  font-size:calc(17px * var(--kg-u));font-weight:600;letter-spacing:-.01em}
.kg-media{position:relative;display:flex;align-items:center;justify-content:center;flex:1;min-height:0;
  margin:calc(12px * var(--kg-u));overflow:hidden;
  border-radius:calc(var(--kg-radius) - 10px);border:1px solid color-mix(in srgb, var(--c-text-surface) 8%, transparent);
  background:color-mix(in srgb, var(--c-text-surface) 5%, transparent)}
.kg-img{max-height:120%;max-width:120%;object-fit:contain;user-select:none;pointer-events:none}

.kg-btn{position:absolute;top:0;height:100%;margin:0;padding:0 20px;border:0;border-radius:0;background:none;cursor:pointer;
  display:flex;flex-direction:column;justify-content:center;z-index:5;outline:none;font-family:inherit;font-weight:700;
  font-size:36px;line-height:44px;letter-spacing:-.02em}
.kg-btn.prev{left:0;right:auto;width:calc(50% - var(--kg-w) * .5);align-items:flex-end;text-align:right}
.kg-btn.next{right:0;left:auto;width:calc(50% - var(--kg-w) * .5);align-items:flex-start;text-align:left}
.kg-btn span{display:block;color:var(--kg-ink);user-select:none;transform:translate3d(0,0,0);
  transition:transform .2s ease-in-out,color .25s ease-in-out,opacity .2s linear}
.kg-btn.prev:hover span{transform:translate3d(-50px,0,0);color:var(--kg-ink-strong)}
.kg-btn.next:hover span{transform:translate3d(50px,0,0);color:var(--kg-ink-strong)}

.kg-mobile-hint{display:none}

@media (max-width:1024px){
  .kg-btn{z-index:4;font-size:32px;line-height:30px}
  .kg-btn span{position:relative;width:fit-content;white-space:nowrap}
  .kg-btn span::after{content:"";position:absolute;left:0;right:0;bottom:-10px;height:2px;border-radius:2px;
    background:currentColor;opacity:.32;transition:opacity .25s ease-out}
  .kg-btn:hover span::after{opacity:.75}
}
@media (min-width:1025px){.kg-btn.prev{padding-right:8%}.kg-btn.next{padding-left:8%}}
@media (min-width:1280px){.kg-btn.prev{padding-right:10%}.kg-btn.next{padding-left:10%}}
@media (max-width:767px){
  .kg-btn{display:none}
  .kg-mobile-hint{
    position:absolute;
    top:calc(50% + var(--kg-h) * .5 + 22px);
    left:50%;
    transform:translateX(-50%);
    z-index:5;
    display:flex;
    align-items:center;
    gap:10px;
    white-space:nowrap;
    font-size:12px;
    font-weight:600;
    letter-spacing:0.03em;
    color:var(--kg-ink);
    pointer-events:none;
  }
}
`;

function computeMetrics(width, viewportHeight, availableHeight) {
  let unit = viewportHeight / (2 * TAN * CAM_Z);
  let cardW = CARD_UW * unit;
  let cardH = CARD_UH * unit;

  const padding = width >= 768 ? 700 : 120;
  let zoom = 1;

  if (cardW + padding > width) {
    zoom = gsap.utils.clamp(0.2, 1, width / (cardW + padding));
  }

  if (availableHeight > 0) {
    const effectiveHeight = cardH * FIT_COS + cardW * FIT_SIN;
    zoom = Math.min(
      zoom,
      gsap.utils.clamp(0.25, 1, availableHeight / (effectiveHeight * VFIT))
    );
  }

  unit *= zoom;
  cardW *= zoom;
  cardH *= zoom;

  const radius = width >= 768 ? 80 : width >= 640 ? 46 : 32;

  return {
    unit,
    cardW,
    cardH,
    radius,
    persp: CAM_Z * unit,
  };
}

/**
 * 3D card stack with drag gestures, hover scrubbing, and keyboard support.
 */
function CardGallery({
  items,
  palette,
  onOpen,
  onIndexChange,
  reduced,
  layoutPrefix,
  hover,
  ink,
  inkStrong,
}) {
  const rootRef = useRef(null);
  const slotRefs = useRef([]);
  const cardRefs = useRef([]);
  const timelineRef = useRef(null);
  const quickRef = useRef(null);
  const swapGenerationRef = useRef(0);
  const isSwappingRef = useRef(false);
  const progressRef = useRef(0.5);
  const currentRef = useRef(0);
  const hoverRef = useRef(hover ?? null);
  const inkRef = useRef(ink);
  const inkStrongRef = useRef(inkStrong);
  const [metrics, setMetrics] = useState(() =>
    computeMetrics(1440, 900, 620)
  );
  const metricsRef = useRef(metrics);

  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    moved: false,
  });

  const count = items.length;

  const colors = useMemo(
    () =>
      items.map((_, index) => {
        const entry = palette[index % palette.length];
        return { primary: entry.bg, fg: entry.fg };
      }),
    [items, palette]
  );

  const depthOf = (index, current) =>
    Math.min(MAX_VISIBLE - 1, wrap(index - current, count));

  const stackTransform = (depth, unit) => ({
    x: 0,
    y: 0,
    z: -DEPTH_Z * depth * unit,
    rotationX: 0,
    rotationY: 0,
    rotationZ: -depth * CARD_ANGLE,
    scale: 1,
  });

  const applySlotZIndices = (activeIndex, throwingIndex = -1) => {
    slotRefs.current.forEach((slot, index) => {
      if (!slot) return;
      if (index === throwingIndex) {
        slot.style.zIndex = String(count + 10);
      } else {
        slot.style.zIndex = String(count - depthOf(index, activeIndex));
      }
    });
  };

  useEffect(() => {
    const element = rootRef.current;
    if (!element) return undefined;

    const measure = () => {
      const width = element.clientWidth;
      const narrow = window.innerWidth < 768;
      const available = element.clientHeight * (narrow ? 0.78 : 1);
      const viewportHeight = window.innerHeight;
      const next = computeMetrics(width, viewportHeight, available);

      metricsRef.current = next;
      setMetrics(next);
    };

    measure();

    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure);

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  const syncColors = () => {
    const color = colors[currentRef.current % colors.length];
    if (!color) return;

    const root = rootRef.current;
    if (!root) return;

    root.style.setProperty("--kg-ink", inkRef.current ?? color.fg);
    root.style.setProperty("--kg-ink-strong", inkStrongRef.current ?? color.fg);
  };

  const buildTimeline = () => {
    timelineRef.current?.kill();
    quickRef.current = null;

    const front = cardRefs.current[currentRef.current];
    if (!front) return;

    const unit = metricsRef.current.unit;
    const timeline = gsap.timeline({ paused: true });

    timeline.fromTo(
      front,
      { z: 1.5 * unit, x: -3.1 * unit },
      { duration: 0.5, x: 0, z: 0 },
      0
    );
    timeline.fromTo(
      front,
      { x: 0, z: 0 },
      { duration: 0.5, x: 3.1 * unit, z: 1.5 * unit },
      0.5
    );
    timeline.fromTo(front, { scale: 0.9 }, { duration: 0.5, scale: 1 }, 0);
    timeline.fromTo(front, { scale: 1 }, { duration: 0.5, scale: 0.9 }, 0.5);
    timeline.fromTo(
      front,
      { rotationZ: 0.12 * DEG, rotationY: -0.66 * DEG },
      { duration: 0.5, rotationZ: 0, rotationY: 0 },
      0
    );
    timeline.fromTo(
      front,
      { rotationZ: 0, rotationY: 0 },
      { duration: 0.5, rotationZ: -0.12 * DEG, rotationY: 0.66 * DEG },
      0.5
    );

    timeline.progress(progressRef.current, false);
    timelineRef.current = timeline;
    quickRef.current = gsap.quickTo(timeline, "progress", {
      duration: HOVER_DUR,
      ease: "power3",
    });
  };

  const scrub = (value, duration) => {
    if (!quickRef.current) buildTimeline();
    if (!quickRef.current) return;

    quickRef.current.tween.duration(duration);
    quickRef.current(value);
  };

  const applyHover = () => {
    if (reduced || isSwappingRef.current || dragRef.current.active) return;

    const side = hoverRef.current;
    if (side === "left") scrub(0, HOVER_DUR);
    else if (side === "right") scrub(1, HOVER_DUR);
    else scrub(0.5, HOVER_DUR);
  };

  useEffect(() => {
    swapGenerationRef.current += 1;
    isSwappingRef.current = false;

    if (currentRef.current >= count) {
      currentRef.current = 0;
      onIndexChange?.(0);
    }

    const unit = metricsRef.current.unit;
    cardRefs.current.forEach((element, index) => {
      if (!element) return;
      gsap.killTweensOf(element);
      gsap.set(element, {
        ...stackTransform(depthOf(index, currentRef.current), unit),
      });
    });

    applySlotZIndices(currentRef.current);
    buildTimeline();
    syncColors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [metrics, count]);

  useEffect(() => {
    hoverRef.current = hover ?? null;
    applyHover();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hover, reduced]);

  useEffect(() => {
    inkRef.current = ink;
    inkStrongRef.current = inkStrong;
    syncColors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ink, inkStrong]);

  useEffect(
    () => () => {
      swapGenerationRef.current += 1;
      timelineRef.current?.kill();
      cardRefs.current.forEach((element) => {
        if (element) gsap.killTweensOf(element);
      });
    },
    []
  );

  // Interruptible next card: can be triggered repeatedly without freezing.
  const nextCard = () => {
    if (count < 2) return;

    const generation = ++swapGenerationRef.current;
    isSwappingRef.current = true;

    timelineRef.current?.kill();
    quickRef.current = null;

    const unit = metricsRef.current.unit;
    const oldIndex = currentRef.current;
    const nextIndex = wrap(oldIndex + 1, count);

    cardRefs.current.forEach((element) => {
      if (element) gsap.killTweensOf(element);
    });

    const oldElement = cardRefs.current[oldIndex];
    if (oldElement && !dragRef.current.moved) {
      gsap.set(oldElement, stackTransform(0, unit));
    }

    currentRef.current = nextIndex;
    progressRef.current = 0.5;
    onIndexChange?.(nextIndex);
    syncColors();

    applySlotZIndices(nextIndex, oldIndex);

    if (oldElement) {
      gsap.to(oldElement, {
        duration: 0.22,
        x: -7.5 * unit,
        z: 1.5 * unit,
        rotationY: -30,
        rotationZ: -11,
        scale: 0.94,
        ease: "power2.out",
        overwrite: "auto",
        onComplete: () => {
          if (swapGenerationRef.current !== generation) return;

          applySlotZIndices(nextIndex, -1);
          gsap.to(oldElement, {
            duration: 0.24,
            ...stackTransform(MAX_VISIBLE - 1, unit),
            ease: "power3.out",
            overwrite: "auto",
          });
        },
      });
    }

    let pending = 0;
    const finishIfDone = () => {
      if (swapGenerationRef.current !== generation) return;
      pending -= 1;
      if (pending <= 0) {
        isSwappingRef.current = false;
        buildTimeline();
        applyHover();
      }
    };

    cardRefs.current.forEach((element, index) => {
      if (!element || index === oldIndex) return;

      pending += 1;
      gsap.to(element, {
        duration: 0.42,
        ...stackTransform(depthOf(index, nextIndex), unit),
        ease: "back.out(1.2)",
        overwrite: "auto",
        onComplete: finishIfDone,
      });
    });

    if (pending === 0) {
      isSwappingRef.current = false;
    }
  };

  const openCard = () => {
    if (dragRef.current.moved) return;

    swapGenerationRef.current += 1;
    isSwappingRef.current = false;
    timelineRef.current?.kill();
    quickRef.current = null;

    const unit = metricsRef.current.unit;
    cardRefs.current.forEach((element, index) => {
      if (!element) return;
      gsap.killTweensOf(element);
      gsap.set(element, stackTransform(depthOf(index, currentRef.current), unit));
    });

    applySlotZIndices(currentRef.current, -1);
    onOpen?.(currentRef.current);
  };

  // Mobile drag: swipe left for next card, swipe right for details.
  const handlePointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;

    swapGenerationRef.current += 1;
    isSwappingRef.current = false;
    timelineRef.current?.kill();
    quickRef.current = null;

    const unit = metricsRef.current.unit;
    cardRefs.current.forEach((element, index) => {
      if (!element) return;
      gsap.killTweensOf(element);
      gsap.set(element, stackTransform(depthOf(index, currentRef.current), unit));
    });

    applySlotZIndices(currentRef.current, -1);

    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastTime: performance.now(),
      moved: false,
    };

    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    if (!drag.moved && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 8) {
      drag.active = false;
      return;
    }

    if (Math.abs(dx) > 6) {
      drag.moved = true;
    }

    if (!drag.moved) return;

    drag.lastX = event.clientX;
    drag.lastTime = performance.now();

    const front = cardRefs.current[currentRef.current];
    const unit = metricsRef.current.unit;

    if (front) {
      const progress = gsap.utils.clamp(
        -1.5,
        1.5,
        dx / (metricsRef.current.cardW * 0.7)
      );

      gsap.set(front, {
        x: dx * 0.85,
        z: Math.abs(progress) * 0.9 * unit,
        rotationY: progress * 24,
        rotationZ: progress * 6,
      });
    }
  };

  const handlePointerUp = (event) => {
    const drag = dragRef.current;
    if (!drag.active || drag.pointerId !== event.pointerId) return;

    const dx = event.clientX - drag.startX;
    const deltaTime = Math.max(1, performance.now() - drag.lastTime);
    const velocityX = (event.clientX - drag.lastX) / deltaTime;
    const wasMoved = drag.moved;

    drag.active = false;
    drag.pointerId = null;

    if (!wasMoved) {
      openCard();
      return;
    }

    const front = cardRefs.current[currentRef.current];
    const unit = metricsRef.current.unit;

    if (dx < -DRAG_THRESHOLD || velocityX < -0.45) {
      nextCard();
    } else if (dx > DRAG_THRESHOLD || velocityX > 0.45) {
      if (front) {
        gsap.set(front, stackTransform(0, unit));
      }
      dragRef.current.moved = false;
      openCard();
      return;
    } else if (front) {
      gsap.to(front, {
        ...stackTransform(0, unit),
        duration: 0.32,
        ease: "back.out(1.7)",
        onComplete: () => {
          buildTimeline();
          applyHover();
        },
      });
    }

    setTimeout(() => {
      dragRef.current.moved = false;
    }, 50);
  };

  const handlePointerCancel = () => {
    if (!dragRef.current.active) return;

    dragRef.current.active = false;
    dragRef.current.moved = false;

    const front = cardRefs.current[currentRef.current];
    const unit = metricsRef.current.unit;

    if (front) {
      gsap.to(front, {
        ...stackTransform(0, unit),
        duration: 0.25,
        ease: "power2.out",
      });
    }
  };

  return (
    <div
      className="kg"
      ref={rootRef}
      style={{
        "--kg-w": `${metrics.cardW}px`,
        "--kg-h": `${metrics.cardH}px`,
        "--kg-u": (metrics.cardW / 245).toFixed(4),
      }}
    >
      <style>{CARD_GALLERY_CSS}</style>

      <button
        type="button"
        className="kg-btn prev"
        aria-label="Next card"
        onClick={nextCard}
      >
        <span>Next card</span>
      </button>

      <button
        type="button"
        className="kg-btn next"
        aria-label="Show details"
        onClick={openCard}
      >
        <span>Show me!</span>
      </button>

      <div className="kg-mobile-hint">
        <span>← Swipe left: Next</span>
        <span style={{ opacity: 0.4 }}>•</span>
        <span>Swipe right: Details →</span>
      </div>

      <div
        className="kg-deck"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        <div
          className="kg-deck-3d"
          style={{ perspective: `${metrics.persp}px` }}
        >
          {items.map((item, index) => {
            const Icon = iconOf(item);

            return (
              <motion.div
                key={`${item.title}-${index}`}
                ref={(element) => {
                  slotRefs.current[index] = element;
                }}
                layoutId={`${layoutPrefix}-card-${index}`}
                className="kg-slot"
                style={{
                  width: metrics.cardW,
                  height: metrics.cardH,
                  marginLeft: -metrics.cardW / 2,
                  marginTop: -metrics.cardH / 2,
                }}
              >
                <div
                  ref={(element) => {
                    cardRefs.current[index] = element;
                  }}
                  className="kg-card"
                  style={{ "--kg-radius": `${metrics.radius}px` }}
                >
                  <div className="kg-face">
                    <div className="kg-head">
                      <span className="kg-badge">
                        <Icon size={15} strokeWidth={2} />
                      </span>
                      <span className="kg-title">{item.title}</span>
                    </div>

                    <div
                      className="kg-media"
                      style={{ background: fade(indexColor(palette, index), 10) }}
                    >
                      <span
                        className="pointer-events-none absolute size-24 rounded-full blur-3xl"
                        style={{
                          backgroundColor: fade(indexColor(palette, index), 30),
                        }}
                      />

                      {item.image ? (
                        <img
                          className="kg-img relative z-10"
                          src={item.image}
                          alt={item.title}
                          width={640}
                          height={640}
                          draggable={false}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : (
                        <Icon
                          className="relative z-10"
                          size={96}
                          style={{ color: indexColor(palette, index) }}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function indexColor(palette, index) {
  return palette[index % palette.length].bg;
}
