"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MEMBERS, ME_ID, formatCurrency, type Member } from "@/lib/trip";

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

/** Nested "Paid for by" picker, opened from the field of the same name — a single-choice list of
 * members, matching the same header/bordered-list conventions as the sheet it's nested in. z-20 so it
 * stacks above AddExpenseSheet's own z-10 overlay. */
function PaidBySheet({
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

/** "Add expense" bottom sheet (node 7152:76126, plus the filled-in "split equally" and "split among
 * fewer people" states at 7153:82598/82960) — Title, a Quantity/Paid-for-by row, and a "Split the
 * cost" list where tapping a member toggles them in or out of an equal split. The share is always
 * `amount / includedCount`, rounded to 2 decimals like everywhere else in the app — per user request,
 * this is deliberately an *approximate* split (three people splitting €20 each show €6.67, which sums
 * to €20.01), not a remainder-distributing algorithm; that's what the Figma reference itself shows.
 * "Likewise" (the app's real copy for "split equally") stays a static label — there's no other split
 * mode designed yet, so it isn't a working dropdown, matching how Edit group's Coin field is real data
 * with no picker behind it yet either. */
export function AddExpenseSheet({
  onSave,
  onClose,
}: {
  onSave: (expense: { title: string; amount: number; paidBy: string; splitBetween: string[] }) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState("");
  const [amountText, setAmountText] = useState("");
  // While the Quantity field is focused it shows the raw digits being typed; once it's blurred it
  // shows the real formatted currency (e.g. "259" -> "259,00 €") so a whole-number entry doesn't sit
  // there missing its decimals/€ sign the way a bare number field would.
  const [amountFocused, setAmountFocused] = useState(false);
  const [paidBy, setPaidBy] = useState(ME_ID);
  const [showPaidBy, setShowPaidBy] = useState(false);
  const [included, setIncluded] = useState<string[]>(MEMBERS.map((m) => m.id));

  const amount = parseFloat(amountText.replace(",", ".")) || 0;
  const amountDisplay = amountFocused || amount === 0 ? amountText : formatCurrency(amount);
  const share = included.length > 0 ? amount / included.length : 0;
  const canSave = title.trim() !== "" && amount > 0 && included.length > 0;
  const payer = MEMBERS.find((m) => m.id === paidBy);

  function toggleMember(id: string) {
    setIncluded((prev) => (prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]));
  }

  function handleSave() {
    if (!canSave) return;
    onSave({ title: title.trim(), amount, paidBy, splitBetween: included });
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
          height: 800,
        }}
      >
        <div className="flex items-center justify-between w-full">
          <div className="opacity-0 shrink-0" style={{ width: 36, height: 36 }} aria-hidden="true" />
          <p
            className="text-content-high text-center"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, lineHeight: "24px", letterSpacing: "-0.16px" }}
          >
            Add expense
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

        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-start gap-6 w-full">
          <div className="flex flex-col items-start gap-3 w-full">
            <span
              className="text-content-medium"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
            >
              Title
            </span>
            <input
              type="text"
              placeholder="For example, Dinner"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-[12px] border px-4 text-content-high placeholder:text-content-medium outline-none"
              style={{
                height: 48,
                borderColor: "var(--border)",
                background: "var(--background)",
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 14,
              }}
            />
          </div>

          <div className="flex gap-2 items-start w-full">
            <div className="flex-1 min-w-0 flex flex-col items-start gap-3">
              <span
                className="text-content-medium"
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
              >
                Quantity
              </span>
              <input
                type="text"
                inputMode="decimal"
                placeholder="0,00 €"
                value={amountDisplay}
                onChange={(e) => setAmountText(e.target.value)}
                onFocus={() => setAmountFocused(true)}
                onBlur={() => setAmountFocused(false)}
                className="w-full rounded-[12px] border px-4 text-content-high placeholder:text-content-medium outline-none"
                style={{
                  height: 48,
                  borderColor: "var(--border)",
                  background: "var(--background)",
                  fontFamily: "var(--font-body)",
                  fontWeight: 500,
                  fontSize: 14,
                }}
              />
            </div>
            <div className="flex-1 min-w-0 flex flex-col items-start gap-3">
              <span
                className="text-content-medium"
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
              >
                Paid for by
              </span>
              <button
                type="button"
                onClick={() => setShowPaidBy(true)}
                className="flex items-center gap-2 w-full rounded-[12px] border px-4"
                style={{ height: 48, borderColor: "var(--border)", background: "var(--background)" }}
              >
                <span
                  className="flex-1 min-w-0 text-left text-content-high"
                  style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                >
                  {payer?.name}
                  {payer?.isMe ? " (Me)" : ""}
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/prototype/icons/select-stepper.svg" alt="" className="shrink-0" style={{ width: 16, height: 16 }} />
              </button>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 w-full">
            <div className="flex items-center justify-between w-full">
              <span
                className="text-content-medium"
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
              >
                Split the cost
              </span>
              <div className="flex items-center gap-2">
                <span
                  className="text-primary"
                  style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                >
                  Likewise
                </span>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/prototype/icons/select-stepper.svg" alt="" style={{ width: 16, height: 16 }} />
              </div>
            </div>
            <div
              className="flex flex-col items-start w-full rounded-[12px] border px-3.5"
              style={{ borderColor: "var(--border)", background: "var(--background)" }}
            >
              {MEMBERS.map((member, i) => {
                const isIncluded = included.includes(member.id);
                const isLast = i === MEMBERS.length - 1;
                return (
                  <button
                    key={member.id}
                    type="button"
                    onClick={() => toggleMember(member.id)}
                    className={`flex items-center gap-2 w-full py-3.5 text-left ${isLast ? "" : "border-b"}`}
                    style={isLast ? undefined : { borderColor: "var(--border)" }}
                  >
                    {isIncluded ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src="/prototype/icons/radio-button-check.svg" alt="" className="shrink-0 w-6 h-6" />
                    ) : (
                      <div
                        className="shrink-0 rounded-full"
                        style={{ width: 16, height: 16, margin: 4, border: "1.6px solid var(--content-medium)" }}
                      />
                    )}
                    <span
                      className="flex-1 min-w-0 text-content-high"
                      style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                    >
                      {member.name}
                      {member.isMe ? " (Me)" : ""}
                    </span>
                    {isIncluded && (
                      <span
                        className="text-content-high shrink-0"
                        style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                      >
                        {formatCurrency(share)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="shrink-0 w-full" style={{ height: 72 }} aria-hidden="true" />
        </div>

        <div className="absolute left-4 right-4" style={{ bottom: 24 }}>
          <button
            type="button"
            onClick={handleSave}
            disabled={!canSave}
            className="flex items-center justify-center w-full rounded-[100px] bg-primary disabled:opacity-40"
            style={{ height: 48 }}
          >
            <span
              className="text-content-oncolor"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, lineHeight: "24px" }}
            >
              Save
            </span>
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {showPaidBy && <PaidBySheet selectedId={paidBy} onSelect={setPaidBy} onClose={() => setShowPaidBy(false)} />}
      </AnimatePresence>
    </div>
  );
}
