"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

// Same gentle decelerate curve/duration as the "modal" screen transition in app/(proto)/layout.tsx
// (EASE_GENTLE), so this bottom sheet eases in exactly like the Add event screen does.
const SHEET_TRANSITION = { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

/** Reusable "wheel picker" bottom sheet (back + title + close, two independently-scrollable hour/minute
 * columns with the current value highlighted and top/bottom fade, a confirm button). Reused from the
 * Zaindari "Modal Mobile" component, adapted per user feedback: the Figma reference shows a single list
 * of five preset "H:MM" combos, but the real interaction needs the hour and the minute to be pickable
 * independently (a proper two-column time wheel), so this renders two synced wheels instead of one list. */

const ROW_HEIGHT = 28;
const VISIBLE_ROWS = 5;
const COLUMN_HEIGHT = ROW_HEIGHT * VISIBLE_ROWS;
const PAD_ROWS = Math.floor(VISIBLE_ROWS / 2);

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, "0"));

function WheelColumn({
  values,
  selected,
  onSelect,
}: {
  values: string[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);
  const scrollEndTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const index = values.indexOf(selected);
    if (index === -1) return;
    el.scrollTo({ top: index * ROW_HEIGHT, behavior: isFirstRender.current ? "auto" : "smooth" });
    isFirstRender.current = false;
  }, [selected, values]);

  // Scrolling (drag or wheel) is the primary way to pick a value, matching a native wheel picker:
  // once scrolling pauses, whichever row has snapped to the center becomes the selection. Debounced
  // rather than reacting to every scroll event, since CSS scroll-snap keeps firing them while it
  // settles — we only want the row it lands on, not every row it passes through on the way there.
  function handleScroll() {
    const el = containerRef.current;
    if (!el) return;
    if (scrollEndTimeout.current) clearTimeout(scrollEndTimeout.current);
    scrollEndTimeout.current = setTimeout(() => {
      const index = Math.min(Math.max(Math.round(el.scrollTop / ROW_HEIGHT), 0), values.length - 1);
      const value = values[index];
      if (value !== selected) onSelect(value);
    }, 120);
  }

  useEffect(() => {
    return () => {
      if (scrollEndTimeout.current) clearTimeout(scrollEndTimeout.current);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      onScroll={handleScroll}
      className="relative flex-1 min-w-0 overflow-y-auto"
      style={{ height: COLUMN_HEIGHT, scrollSnapType: "y mandatory" }}
    >
      <div style={{ height: ROW_HEIGHT * PAD_ROWS }} aria-hidden="true" />
      {values.map((value) => {
        const isSelected = value === selected;
        return (
          <button
            key={value}
            type="button"
            onClick={() => onSelect(value)}
            className="flex items-center justify-center w-full"
            style={{ height: ROW_HEIGHT, borderRadius: 8, scrollSnapAlign: "center" }}
          >
            <span
              className={isSelected ? "text-content-high" : "text-content-medium"}
              style={{
                fontFamily: "var(--font-inter)",
                fontWeight: isSelected ? 500 : 400,
                fontSize: 16,
                lineHeight: "20px",
              }}
            >
              {value}
            </span>
          </button>
        );
      })}
      <div style={{ height: ROW_HEIGHT * PAD_ROWS }} aria-hidden="true" />
    </div>
  );
}

export function PickerSheet({
  title,
  hour,
  minute,
  onConfirm,
  onClose,
}: {
  title: string;
  hour: string;
  minute: string;
  /** Called only when the user taps "Select" — scrolling/tapping a row while the sheet is open just
   * previews a value locally; the field on the screen behind it shouldn't change until confirmed. */
  onConfirm: (hour: string, minute: string) => void;
  onClose: () => void;
}) {
  // Local draft, seeded from the confirmed hour/minute when the sheet opens. Closing without
  // pressing "Select" (back arrow, X, or tapping the overlay) discards this and leaves the screen
  // behind unchanged.
  const [draftHour, setDraftHour] = useState(hour);
  const [draftMinute, setDraftMinute] = useState(minute);

  function handleConfirm() {
    onConfirm(draftHour, draftMinute);
    onClose();
  }

  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-end">
      <motion.div
        className="absolute inset-0"
        style={{ background: "var(--overlay)" }}
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={SHEET_TRANSITION}
      />
      <motion.div
        className="relative flex flex-col items-start gap-4 w-full bg-background overflow-hidden"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={SHEET_TRANSITION}
        style={{
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          paddingTop: 16,
          paddingRight: 16,
          paddingBottom: 24,
          paddingLeft: 16,
        }}
      >
        <div className="flex items-center justify-between w-full">
          <button type="button" aria-label="Back" onClick={onClose}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/prototype/icons/arrow-left-outline.svg" alt="" className="w-6 h-6" />
          </button>
          <p
            className="text-content-high text-center"
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 500,
              fontSize: 16,
              lineHeight: "24px",
              letterSpacing: "-0.16px",
            }}
          >
            {title}
          </p>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex items-center justify-center bg-surface"
            style={{ borderRadius: 6, padding: 8 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/prototype/icons/x-mark-mini.svg" alt="" className="w-5 h-5" />
          </button>
        </div>

        <div className="relative flex items-center w-full" style={{ height: COLUMN_HEIGHT }}>
          {/* Single selection band behind both columns, instead of each column highlighting its own
              row — the hour and minute are one time value, so they should read as one selected line. */}
          <div
            className="absolute left-0 right-0 bg-surface"
            style={{ top: ROW_HEIGHT * PAD_ROWS, height: ROW_HEIGHT, borderRadius: 8 }}
            aria-hidden="true"
          />

          <WheelColumn values={HOURS} selected={draftHour} onSelect={setDraftHour} />
          <WheelColumn values={MINUTES} selected={draftMinute} onSelect={setDraftMinute} />

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/prototype/images/wheel-fade.png"
            alt=""
            className="absolute top-0 left-0 w-full pointer-events-none"
            style={{ height: 55 }}
          />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/prototype/images/wheel-fade.png"
            alt=""
            className="absolute bottom-0 left-0 w-full pointer-events-none"
            style={{ height: 55, transform: "scaleY(-1)" }}
          />
        </div>

        <button
          type="button"
          onClick={handleConfirm}
          className="flex items-center justify-center w-full bg-primary"
          style={{ height: 48, borderRadius: 100 }}
        >
          <span
            className="text-content-oncolor"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, lineHeight: "24px" }}
          >
            Select
          </span>
        </button>
      </motion.div>
    </div>
  );
}
