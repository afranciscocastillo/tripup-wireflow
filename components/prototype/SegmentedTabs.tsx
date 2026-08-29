"use client";

import { motion } from "framer-motion";

export function SegmentedTabs({
  tabs,
  active,
  onChange,
  layoutId,
}: {
  tabs: readonly string[];
  active: string;
  onChange?: (tab: string) => void;
  /** Framer Motion layoutId for the active-tab background pill. Framer matches layoutId across the
   * WHOLE app, not just within one component instance — so every screen with its own SegmentedTabs
   * needs a distinct id, or the pill will "fly" between two different tab bars whenever both happen
   * to be mounted at once (e.g. one screen animating in over another during a transition). */
  layoutId: string;
}) {
  return (
    <div
      className="flex gap-0.5 items-center w-full rounded-[11px] p-0.5"
      style={{ background: "rgba(232,232,233,0.9)" }}
    >
      {tabs.map((tab) => {
        const isActive = tab === active;
        return (
          <button
            key={tab}
            type="button"
            onClick={() => onChange?.(tab)}
            className="relative flex-1 flex items-center justify-center px-5 py-1.5 rounded-[10px]"
          >
            {isActive && (
              <motion.div
                layoutId={layoutId}
                className="absolute inset-0 rounded-[10px]"
                style={{ background: "var(--background)", filter: "drop-shadow(0px 2px 6px rgba(0,0,0,0.04))" }}
                transition={{ duration: 0.28, ease: [0.42, 0, 0.58, 1] }}
              />
            )}
            <p
              className={`relative ${isActive ? "text-content-high" : "text-content-medium"}`}
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 14,
                lineHeight: "20px",
                letterSpacing: "-0.14px",
                whiteSpace: "nowrap",
              }}
            >
              {tab}
            </p>
          </button>
        );
      })}
    </div>
  );
}
