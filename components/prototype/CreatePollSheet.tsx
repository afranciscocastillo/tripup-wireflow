"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { SectionHeading } from "./SectionHeading";
import { PrimaryButton } from "./PrimaryButton";

// Same gentle decelerate curve/duration as the "modal" screen transition in app/(proto)/layout.tsx
// and PickerSheet, so every bottom sheet in the app eases in the same way.
const SHEET_TRANSITION = { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

/** "Create poll" bottom sheet, opened from the Poll chip on Add event. Pulled from Figma's "Modal
 * Mobile" component (node 7022:51152, plus the filled-in reference at 7021:34162) — the heading above
 * the question input reads "Questio" in that source file, but per user feedback the correct copy is
 * "Question", so that typo isn't replicated here. The closing-condition line below Options ("Ends when
 * all eligible voters...") is real copy from that same component, added per a design brief for node
 * 7017:49004. */
export function CreatePollSheet({
  initialQuestion,
  initialOptions,
  onSave,
  onClose,
}: {
  /** Seeds the sheet's fields — passed back in via `onSave` so reopening after a save (or after
   * dismissing without saving) shows exactly what was there before, instead of resetting blank. */
  initialQuestion: string;
  initialOptions: string[];
  onSave: (question: string, options: string[]) => void;
  onClose: () => void;
}) {
  const [question, setQuestion] = useState(initialQuestion);
  // Always keeps one trailing empty slot (the "Add" row) so there's always a way to add another
  // option — matches the Figma reference, which shows 3 filled options plus one empty "Add" row.
  const [options, setOptions] = useState(initialOptions);

  function updateOption(index: number, value: string) {
    setOptions((prev) => {
      const next = [...prev];
      next[index] = value;
      if (index === next.length - 1 && value.trim() !== "") next.push("");
      return next;
    });
  }

  function clearOption(index: number) {
    setOptions((prev) => {
      if (index === prev.length - 1) {
        const next = [...prev];
        next[index] = "";
        return next;
      }
      const next = prev.filter((_, i) => i !== index);
      return next.length >= 2 ? next : [...next, ""];
    });
  }

  // A poll needs a question and at least two real options before it can be saved — the trailing
  // empty "Add" row doesn't count.
  const filledOptionCount = options.filter((option) => option.trim() !== "").length;
  const canSave = question.trim() !== "" && filledOptionCount >= 2;

  function handleSave() {
    onSave(question, options);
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
          height: 800,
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
            Create poll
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

        <div className="flex flex-col items-start gap-3 w-full">
          <SectionHeading label="Question" />
          <div className="relative w-full">
            <input
              type="text"
              placeholder="For example, where are we going to eat?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="peer w-full rounded-[12px] pl-4 text-content-high placeholder:text-content-medium outline-none border"
              style={{
                height: 48,
                paddingRight: question ? 40 : 16,
                background: "var(--background)",
                borderColor: "var(--border)",
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 14,
              }}
            />
            {question && (
              <button
                type="button"
                aria-label="Clear question"
                onClick={() => setQuestion("")}
                className="absolute opacity-0 peer-focus:opacity-100"
                style={{ right: 16, top: "50%", transform: "translateY(-50%)" }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/prototype/icons/x-mark-circle-mini.svg" alt="" className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 w-full">
          <SectionHeading label="Options" />
          <div
            className="flex flex-col items-start w-full rounded-[12px] px-3.5 border"
            style={{ background: "var(--background)", borderColor: "var(--border)" }}
          >
            {options.map((option, index) => (
              <div
                key={index}
                className={`flex items-center gap-2 py-3.5 w-full ${index < options.length - 1 ? "border-b" : ""}`}
                style={index < options.length - 1 ? { borderColor: "var(--border)" } : undefined}
              >
                <input
                  type="text"
                  value={option}
                  placeholder="Add"
                  onChange={(e) => updateOption(index, e.target.value)}
                  className="peer flex-1 min-w-0 bg-transparent text-content-high placeholder:text-content-medium outline-none"
                  style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
                />
                {option && (
                  <button
                    type="button"
                    aria-label="Clear option"
                    onClick={() => clearOption(index)}
                    className="shrink-0 opacity-0 peer-focus:opacity-100"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/prototype/icons/x-mark-circle-mini.svg" alt="" className="w-5 h-5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <p
          className="text-content-medium w-full"
          style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, lineHeight: "16px", paddingRight: 24 }}
        >
          Ends when all eligible voters have voted or when the organiser decides to bring it to an end.
        </p>

        <div className="absolute left-4 right-4" style={{ bottom: 24 }}>
          <PrimaryButton onClick={handleSave} disabled={!canSave}>
            Save
          </PrimaryButton>
        </div>
      </motion.div>
    </div>
  );
}
