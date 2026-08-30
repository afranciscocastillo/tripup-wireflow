"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import { SectionHeading } from "./SectionHeading";
import { PrimaryButton } from "./PrimaryButton";
import { ME_ID, formatCurrency, getMemberById, type Settlement } from "@/lib/trip";

// Same gentle decelerate curve/duration as every other bottom sheet in the app.
const SHEET_TRANSITION = { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

type PaymentMethod = "bank" | "bizum" | "cash";

const PAYMENT_METHODS: { id: PaymentMethod; emoji: string; title: string; subtitle: string }[] = [
  { id: "bank", emoji: "💳", title: "Bank transfer", subtitle: "Send directly via bank transfer" },
  { id: "bizum", emoji: "📱", title: "Bizum", subtitle: "Instant mobile payment" },
  { id: "cash", emoji: "💵", title: "Cash", subtitle: "Settle in person" },
];

function memberLabel(id: string): string {
  const member = getMemberById(id);
  if (!member) return "";
  return `${member.name}${member.isMe ? " (me)" : ""}`;
}

/** "Sep 9, 2026 · 21:34" — the real confirmation moment, not the Figma brief's example timestamp.
 * `en-US` for the date half only to match that exact "MMM D, YYYY" shape (the rest of this app's copy
 * is English throughout, not actually localized); `en-GB` for a 24h clock, matching every other time
 * shown elsewhere in this app ("10:30", "15:00"). */
function formatSettledAt(date: Date): string {
  const datePart = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const timePart = date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return `${datePart} · ${timePart}`;
}

function PaymentOptionRow({
  method,
  selected,
  onSelect,
}: {
  method: (typeof PAYMENT_METHODS)[number];
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex gap-3 items-center w-full rounded-[12px] p-4 text-left"
      style={{
        background: "var(--background)",
        border: selected ? "2px solid var(--primary)" : "1px solid var(--border)",
      }}
    >
      <span style={{ fontSize: 24, lineHeight: "normal" }}>{method.emoji}</span>
      <div className="flex-1 min-w-0 flex flex-col items-start gap-0.5">
        <span style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, lineHeight: "24px", letterSpacing: "-0.16px", color: "#1c1b1f" }}>
          {method.title}
        </span>
        <span className="text-content-medium" style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, lineHeight: "16px", letterSpacing: "-0.12px" }}>
          {method.subtitle}
        </span>
      </div>
      {selected ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/prototype/icons/radio-button-check.svg" alt="" className="shrink-0" style={{ width: 20, height: 20 }} />
      ) : (
        <div className="shrink-0 rounded-full" style={{ width: 20, height: 20, border: "1.6px solid var(--content-medium)" }} />
      )}
    </button>
  );
}

/** "Settle up" bottom sheet, opened by tapping "It's paid!" on a settlement row in `BalanceScreen` —
 * real content from Figma (node 827:9259, "Modal Mobile"), asking the user to pick a payment method
 * before actually recording the debt as settled. Structural template copied from `CreatePollSheet`
 * (same outer shell, `height: 800`, `shrink-0`, absolute-positioned footer) — the established pattern
 * every bottom sheet in this app now follows, after the drawn-out debugging saga on `PollVotesSheet`
 * that traced a rendering bug back to sheets that deviated from it.
 *
 * Two deliberate corrections from the raw Figma source rather than literal copies: the footer button's
 * amount read "7,00 €" in the brief while the summary card above it read "38,75 €" for the same
 * debt — an inconsistency (this app has run into a few of these copy-paste-leftover cases before), so
 * both here use the real `settlement.amount` instead. And the selected payment option's border used a
 * one-off raw blue (`#2563eb`) nowhere else in this app's palette; used `var(--primary)` instead (the
 * color the project already uses for every other selection/active state, including this same sheet's
 * own "Confirm payment" button), for visual consistency rather than introducing a second "brand blue".
 * Payment method choice itself is presentational only — like `AddExpenseSheet`'s "Add an expense" bank
 * fields, this prototype has no real payments integration, matching the footer's own disclaimer copy.
 *
 * Confirming swaps this same sheet's content for a second Figma-sourced state (node 827:9404,
 * "Settled!" with a green check badge) instead of just closing — swapped in place, not a second sheet
 * sliding in, so there's no re-triggered slide-up animation for what's really a continuation of the
 * same sheet. `onConfirm` still fires immediately (it's what actually calls `settleDebt` up in
 * `BalanceScreen`); only closing (`onClose`, from either the X or "Back to balances") tells the parent
 * to unmount this sheet. The confirmation timestamp is the real `Date` read at that moment, not the
 * brief's own example date. */
export function SettleUpSheet({
  settlement,
  onClose,
  onConfirm,
}: {
  settlement: Settlement;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const [method, setMethod] = useState<PaymentMethod>("bank");
  const [confirmedAt, setConfirmedAt] = useState<Date | null>(null);

  if (confirmedAt) {
    const methodTitle = PAYMENT_METHODS.find((m) => m.id === method)?.title ?? "";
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
              Settle up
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

          <p className="text-content-medium text-center w-full" style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}>
            TripUp
          </p>

          <div className="flex flex-col items-center gap-6 w-full">
            <div className="flex items-center justify-center shrink-0 rounded-full" style={{ width: 80, height: 80, background: "#ecfdf5" }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/prototype/icons/check.svg" alt="" style={{ width: 32, height: 32 }} />
            </div>
            <div className="flex flex-col items-center gap-2 w-full">
              <p style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 36, lineHeight: "44px", letterSpacing: "-1.08px", color: "#1c1b1f" }}>
                Settled!
              </p>
              <span className="text-content-medium" style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}>
                {settlement.from === ME_ID ? "You" : memberLabel(settlement.from)} paid {memberLabel(settlement.to)}
              </span>
            </div>
            <div className="flex items-start rounded-[16px]" style={{ background: "#eff1f5", padding: "12px 24px" }}>
              <p style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 36, lineHeight: "44px", letterSpacing: "-1.08px", color: "#1c1b1f" }}>
                {formatCurrency(settlement.amount)}
              </p>
            </div>
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-content-medium" style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}>
                via {methodTitle}
              </span>
              <span className="text-content-medium" style={{ fontFamily: "var(--font-body)", fontWeight: 400, fontSize: 12, lineHeight: "16px", letterSpacing: "-0.24px" }}>
                {formatSettledAt(confirmedAt)}
              </span>
            </div>
          </div>

          <div className="absolute left-4 right-4" style={{ bottom: 24 }}>
            <PrimaryButton onClick={onClose}>Back to balances</PrimaryButton>
          </div>
        </motion.div>
      </div>
    );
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
            Settle up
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
          className="flex flex-col items-center gap-2 w-full rounded-[16px] p-4"
          style={{ background: "#eff1f5" }}
        >
          <span className="text-content-medium" style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}>
            {memberLabel(settlement.from)} owes {memberLabel(settlement.to)}
          </span>
          <span style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 36, lineHeight: "44px", letterSpacing: "-1.08px", color: "#1c1b1f" }}>
            {formatCurrency(settlement.amount)}
          </span>
        </div>

        <div className="flex flex-col items-start gap-3 w-full">
          <SectionHeading label="Choose payment method" />
          {PAYMENT_METHODS.map((m) => (
            <PaymentOptionRow key={m.id} method={m} selected={method === m.id} onSelect={() => setMethod(m.id)} />
          ))}
        </div>

        <div className="absolute left-4 right-4 flex flex-col items-center gap-4" style={{ bottom: 24 }}>
          <p className="text-content-medium text-center w-full" style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, lineHeight: "16px", letterSpacing: "-0.12px" }}>
            TripUp doesn&apos;t process payments. We&apos;ll mark this as paid once you confirm.
          </p>
          <PrimaryButton
            onClick={() => {
              onConfirm();
              setConfirmedAt(new Date());
            }}
          >
            Confirm payment · {formatCurrency(settlement.amount)}
          </PrimaryButton>
        </div>
      </motion.div>
    </div>
  );
}
