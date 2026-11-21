import { useContext } from "react";
import { ThemeContext } from "../../context/ThemeContext";
import GridTrailBackground from "../registry/GridTrailBackground";

export default function GridTrailBackgroundDemo({
  preview = false,
  ...props
}) {
  const { isDarkMode } = useContext(ThemeContext);

  const rootClass = preview
    ? "relative h-full w-full overflow-hidden rounded-2xl"
    : "relative min-h-[460px] w-full overflow-hidden rounded-3xl";

  return (
    <div className={rootClass}>
      <GridTrailBackground isDarkMode={isDarkMode} {...props} />

      <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 px-6 text-center">
        <span
          className={`rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] ${
            isDarkMode
              ? "border-white/15 bg-white/5 text-white/50"
              : "border-black/10 bg-black/5 text-black/50"
          }`}
        >
          Move your cursor
        </span>

        <h3
          className={`text-3xl font-semibold tracking-[-0.04em] sm:text-5xl ${
            isDarkMode ? "text-white/85" : "text-zinc-900/85"
          }`}
        >
          Grid Trail
        </h3>

        <p
          className={`max-w-sm text-xs leading-relaxed sm:text-sm ${
            isDarkMode ? "text-white/40" : "text-zinc-900/45"
          }`}
        >
          Dots snap to the pointer and leave a fading trail behind.
        </p>
      </div>
    </div>
  );
}
