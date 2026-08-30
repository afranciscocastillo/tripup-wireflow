"use client";

import { motion } from "framer-motion";
import { MEMBERS, type Member } from "@/lib/trip";

// Same gentle decelerate curve/duration as every other bottom sheet in the app.
const SHEET_TRANSITION = { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

function MemberAvatar({ member }: { member: Member }) {
  if (member.avatar.type === "photo") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={member.avatar.src} alt="" className="shrink-0 rounded-full object-cover" style={{ width: 24, height: 24 }} />
    );
  }
  return (
    <div
      className="flex items-center justify-center shrink-0 rounded-full"
      style={{ width: 24, height: 24, background: member.avatar.bg }}
    >
      <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 500, fontSize: 12, color: member.avatar.color }}>
        {member.avatar.letter}
      </span>
    </div>
  );
}

/** Nested "Paid for by" picker, opened from the field of the same name in `ExpenseFormFields` — a
 * single-choice list of members, matching the same header/bordered-list conventions as the sheet it's
 * nested in. z-20 so it stacks above the parent expense sheet/screen's own z-10 overlay. Shared between
 * `AddExpenseSheet` (contextual, opened from an event) and `AddExpenseScreen` (standalone, opened from
 * the Expenses tab's own "+") — both use the same "Paid for by" field and picker. */
export function PaidBySheet({
  selectedId,
  onSelect,
  onClose,
}: {
  selectedId: string;
  onSelect: (id: string) => void;
  onClose: () => void;
}) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col justify-end">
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
        className="relative shrink-0 flex flex-col items-start gap-4 w-full bg-background overflow-hidden"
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
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, lineHeight: "24px", letterSpacing: "-0.16px" }}
          >
            Paid for by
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

        <div
          className="flex flex-col items-start w-full rounded-[12px] border px-3.5"
          style={{ borderColor: "var(--border)", background: "var(--background)" }}
        >
          {MEMBERS.map((member, i) => (
            <button
              key={member.id}
              type="button"
              onClick={() => {
                onSelect(member.id);
                onClose();
              }}
              className={`flex items-center gap-2 w-full py-3.5 text-left ${i < MEMBERS.length - 1 ? "border-b" : ""}`}
              style={i < MEMBERS.length - 1 ? { borderColor: "var(--border)" } : undefined}
            >
              <MemberAvatar member={member} />
              <span
                className="flex-1 min-w-0 text-content-high"
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
              >
                {member.name}
                {member.isMe ? " (Me)" : ""}
              </span>
              {member.id === selectedId && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src="/prototype/icons/radio-button-check.svg" alt="" className="shrink-0 w-6 h-6" />
              )}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
