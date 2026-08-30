"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { StatusBar } from "../StatusBar";
import { ModalHeader } from "../ModalHeader";
import { SegmentedTabs } from "../SegmentedTabs";
import { PrimaryButton } from "../PrimaryButton";
import { ExpenseFormFields } from "../ExpenseFormFields";
import { PaidBySheet } from "../PaidBySheet";
import { MEMBERS, ME_ID, addExpense, formatCurrency, pickEmojiForTitle } from "@/lib/trip";

const TABS = ["Expense", "Transfer"] as const;
type Tab = (typeof TABS)[number];

/** Standalone "Add expense" screen (Figma node 861:11580), reached from the Expenses tab's own "+" —
 * distinct from `AddExpenseSheet`, which is opened *from within* a specific event (Event detail's "Add
 * an expense", or while drafting a new event on Add event) and attaches the expense to that event's
 * id. An expense created here has no `itineraryItemId` at all (matching the seed data's own
 * "Supermarket" expense, the one existing expense with no linked event) — it's just dropped straight
 * into "Today", same default group `AddEventScreen` uses for new items. Both places share the same
 * Title/Quantity/Paid-for-by/Split fields via `ExpenseFormFields` and the same `PaidBySheet` picker
 * rather than duplicating that form.
 *
 * "Transfer" (the second tab, node 861:12207 in the brief) has no real design of its own yet — shows
 * the exact same "No design for this tab yet." copy this app already uses for Add event's own
 * Stay/Transport tabs, per user request, rather than inventing new copy for it.
 *
 * A real routed "modal"-kind screen (registered in `app/(proto)/layout.tsx`, same family as
 * `AddEventScreen`) — full-height slide-up-from-bottom with an X close, matching the Figma reference's
 * own header (no back arrow) rather than Event detail's push-and-back-arrow style. */
export function AddExpenseScreen() {
  const [tab, setTab] = useState<Tab>("Expense");
  const [title, setTitle] = useState("");
  const [amountText, setAmountText] = useState("");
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
    addExpense({
      emoji: pickEmojiForTitle(title),
      title: title.trim(),
      amount,
      paidBy,
      splitBetween: included,
      group: "Today",
    });
    window.history.back();
  }

  return (
    <div className="relative flex flex-col items-start w-full h-full bg-surface">
      <StatusBar />
      <ModalHeader title="Add expense" onClose={() => window.history.back()} />

      <div className="flex flex-col items-center px-4 py-2 w-[360px]">
        <SegmentedTabs tabs={TABS} active={tab} onChange={(next) => setTab(next as Tab)} layoutId="add-expense-tabs-bg" />
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center gap-6 p-4 w-[360px]">
        {tab === "Expense" ? (
          <>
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
              bordered={false}
            />
            {/* Reserves space so content can scroll clear of the floating Save button below — 72px is
                the button's own height (48) plus its bottom offset (24), not just its height. */}
            <div className="shrink-0 w-full" style={{ height: 72 }} aria-hidden="true" />
          </>
        ) : (
          <p
            className="text-content-medium w-full text-center pt-8"
            style={{ fontFamily: "var(--font-body)", fontSize: 14 }}
          >
            No design for this tab yet.
          </p>
        )}
      </div>

      <div className="absolute left-4 right-4" style={{ bottom: 24 }}>
        <PrimaryButton onClick={handleSave} disabled={!canSave}>
          Save
        </PrimaryButton>
      </div>

      <AnimatePresence>
        {showPaidBy && <PaidBySheet selectedId={paidBy} onSelect={setPaidBy} onClose={() => setShowPaidBy(false)} />}
      </AnimatePresence>
    </div>
  );
}
