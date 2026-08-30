"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MEMBERS, ME_ID, formatCurrency } from "@/lib/trip";
import { PaidBySheet } from "./PaidBySheet";
import { ExpenseFormFields } from "./ExpenseFormFields";

// Same gentle decelerate curve/duration as every other bottom sheet in the app.
const SHEET_TRANSITION = { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

/** "Add expense" bottom sheet (node 7152:76126, plus the filled-in "split equally" and "split among
 * fewer people" states at 7153:82598/82960) — opened from within an event (Event detail's own "Add an
 * expense", or while drafting a new event on Add event). The actual Title/Quantity/Paid-for-by/Split
 * fields live in the shared `ExpenseFormFields` (also used by the standalone `AddExpenseScreen`,
 * reached from the Expenses tab's own "+", which has no single event to attach an expense to). The
 * share is always `amount / includedCount`, rounded to 2 decimals like everywhere else in the app — per
 * user request, this is deliberately an *approximate* split (three people splitting €20 each show
 * €6.67, which sums to €20.01), not a remainder-distributing algorithm; that's what the Figma reference
 * itself shows. */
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
          <ExpenseFormFields
            title={title}
            onTitleChange={setTitle}
            amountDisplay={amountDisplay}
            onAmountChange={setAmountText}
            onAmountFocus={() => setAmountFocused(true)}
            onAmountBlur={() => setAmountFocused(false)}
            payer={payer}
            onOpenPaidBy={() => setShowPaidBy(true)}
            included={included}
            onToggleMember={toggleMember}
            share={share}
            bordered
          />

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
