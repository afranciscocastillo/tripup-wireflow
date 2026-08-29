"use client";

import { motion } from "framer-motion";

// Same gentle decelerate curve/duration as every other bottom sheet in the app (PickerSheet,
// CreatePollSheet, the "modal" screen transition) — kept in sync deliberately.
const SHEET_TRANSITION = { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

type Action = { icon: string; label: string; onClick?: () => void };

/** "Trip options" bottom sheet (chosen from 6 Figma alternatives — node 7083:68545 — for the group
 * header's "..." menu). Groups the three non-destructive actions (Modify/Share/Archive) in one
 * bordered white card and isolates Delete in its own card below, per Apple's HIG guidance on giving
 * destructive actions spatial separation. The Figma reference has both header close buttons hidden
 * (opacity-0) — likely an authoring slip, since a totally unclosable sheet isn't usable — so this
 * keeps a single visible close "X" on the right instead, matching every other sheet in the app. */
export function GroupActionsSheet({
  onModify,
  onShare,
  onArchive,
  onDelete,
  onClose,
}: {
  onModify?: () => void;
  onShare?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
  onClose: () => void;
}) {
  const safeActions: Action[] = [
    { icon: "/prototype/icons/edit-pen-primary.svg", label: "Modify", onClick: onModify },
    { icon: "/prototype/icons/share.svg", label: "Share", onClick: onShare },
    { icon: "/prototype/icons/archive.svg", label: "Archive", onClick: onArchive },
  ];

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
          <div className="opacity-0 shrink-0" style={{ width: 36, height: 36 }} aria-hidden="true" />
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
            Trip options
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

        <div className="flex flex-col items-center gap-2 w-full">
          <div
            className="flex flex-col items-start w-full rounded-[12px] px-3.5 border"
            style={{ background: "var(--background)", borderColor: "var(--border)" }}
          >
            {safeActions.map((action, i) => (
              <button
                key={action.label}
                type="button"
                onClick={() => {
                  action.onClick?.();
                  onClose();
                }}
                className={`flex items-center gap-2 py-3.5 w-full ${i < safeActions.length - 1 ? "border-b" : ""}`}
                style={i < safeActions.length - 1 ? { borderColor: "var(--border)" } : undefined}
              >
                <div
                  className="flex items-center justify-center shrink-0 rounded-[6px]"
                  style={{ width: 32, height: 32, background: "var(--primary-tint)" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={action.icon} alt="" className="w-6 h-6" />
                </div>
                <span
                  className="text-content-high"
                  style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                >
                  {action.label}
                </span>
              </button>
            ))}
          </div>

          <div
            className="flex flex-col items-start w-full rounded-[12px] px-3.5 border"
            style={{ background: "var(--background)", borderColor: "var(--border)" }}
          >
            <button
              type="button"
              onClick={() => {
                onDelete?.();
                onClose();
              }}
              className="flex items-center gap-2 py-3.5 w-full"
            >
              <div
                className="flex items-center justify-center shrink-0 rounded-[6px]"
                style={{ width: 32, height: 32, background: "var(--danger-surface)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/prototype/icons/trash.svg" alt="" className="w-6 h-6" />
              </div>
              <span
                className="text-danger"
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
              >
                Delete
              </span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
