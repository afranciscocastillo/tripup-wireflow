"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { StatusBar } from "../StatusBar";
import { ModalHeader } from "../ModalHeader";
import { SettleUpSheet } from "../SettleUpSheet";
import { EXPENSES, ME_ID, MEMBERS, formatCurrency, getMemberById, getNetBalances, settleDebt, simplifyDebts, type Settlement } from "@/lib/trip";

function memberLabel(id: string): string {
  const member = getMemberById(id);
  if (!member) return "";
  return `${member.name}${member.isMe ? " (me)" : ""}`;
}

/** One pairwise debt row — the white "Events" card from the Figma reference, reused identically
 * for both the current user's own settlement and every "Others" entry (only the wording context
 * differs, driven by the section heading above it). "Make a transfer" (was "It's paid!", per user
 * feedback via Page Feedback) opens `SettleUpSheet` to pick a payment method and confirm, rather than
 * settling the debt immediately on tap (per a follow-up Figma reference for that confirmation step,
 * node 827:9259) — the sheet's own copy already calls this a payment/transfer ("Choose payment
 * method", "Confirm payment"), so the trigger button's wording now matches. "Share balance" has no
 * design/spec for what sharing would actually do yet (no share sheet or messaging integration exists
 * anywhere in this prototype), so it stays visual-only, matching the project's convention for other
 * not-yet-specified actions (Edit group's Coin field, etc). */
function SettlementRow({ settlement, onSettleUp }: { settlement: Settlement; onSettleUp: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 w-full rounded-[12px] p-4" style={{ background: "var(--background)" }}>
      <div className="flex flex-col items-center gap-1">
        <div className="flex items-end gap-0.5">
          <span style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, lineHeight: "24px", color: "#161e49" }}>
            {memberLabel(settlement.from)}
          </span>
          <span
            className="px-1"
            style={{ fontFamily: "var(--font-body)", fontWeight: 400, fontSize: 14, lineHeight: "20px", color: "rgba(22,30,73,0.5)" }}
          >
            owes
          </span>
          <span style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, lineHeight: "24px", color: "#161e49" }}>
            {memberLabel(settlement.to)}
          </span>
        </div>
        <span style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, lineHeight: "24px", color: "#161e49" }}>
          {formatCurrency(settlement.amount)}
        </span>
      </div>
      <div className="flex gap-2 w-full">
        <button
          type="button"
          onClick={onSettleUp}
          className="flex-1 flex items-center justify-center rounded-[100px] bg-primary"
          style={{ height: 32, paddingLeft: 14, paddingRight: 14 }}
        >
          <span style={{ fontFamily: "Manrope, sans-serif", fontWeight: 600, fontSize: 14, lineHeight: "20px", color: "#ffffff" }}>
            Make a transfer
          </span>
        </button>
        <button
          type="button"
          className="flex-1 flex items-center justify-center rounded-[100px]"
          style={{ height: 32, paddingLeft: 14, paddingRight: 14, background: "rgba(101,126,255,0.1)" }}
        >
          <span className="text-primary" style={{ fontFamily: "Manrope, sans-serif", fontWeight: 600, fontSize: 14, lineHeight: "20px" }}>
            Share balance
          </span>
        </button>
      </div>
    </div>
  );
}

/** "Balance" screen, reached by tapping the Balance tab's summary card — real content from a Figma
 * brief covering all three states the current user (Ari) can be in: owing money (node 7164:86501),
 * being owed money (node 7164:87278), and fully settled (node 7164:87105). Which state renders is
 * driven live off `simplifyDebts`, not a prop, so it automatically reflects reality as "Make a
 * transfer" settles debts. The "Others" section (every settlement not involving Ari) is shared across all three
 * states — the source briefs listed a "Ren" among those examples, but Ren was never actually added to
 * `MEMBERS` in this build, so this reads the real member list instead of hardcoding that name. Note:
 * the settled-state brief's own top summary tile (on the Balance tab, not this screen) showed the exact
 * same "They owe 138,75 €" content as the owed-state one even though the current user has no debt in
 * that state — an apparent copy-paste leftover between those two Figma variants, since showing that
 * figure right after the user has settled up would be misleading. `BalanceSummaryCard`'s settled state
 * uses its own distinct copy instead (see `LisboaScreen.tsx`), not a blind copy of that brief.
 *
 * A real routed screen (registered in `app/(proto)/layout.tsx`), not a component-level bottom sheet
 * like this used to be (`BalanceDetailSheet`, now deleted) — per explicit user request ("No quiero que
 * siga siendo un modal sino una pantalla"). Deliberately left out of `SCREEN_TRANSITION` there (falls
 * through to the "push" default, the classic slide-in-from-the-right stack transition) rather than
 * marked "modal" — a follow-up request asked for the same animation as Event detail specifically,
 * not the up-from-the-bottom motion every other screen reached from a "+" or an edit action uses.
 * Being "push"-kind rather than "modal"-kind also means `BalanceTab`'s own screen actually unmounts
 * while this is open (the router only keeps one base screen mounted at a time) and remounts fresh on
 * the way back, recomputing balances from `EXPENSES` on its own — no callback needed for that. This
 * screen still needs its own re-render trigger for while it's open, though, since settling a debt here
 * doesn't implicitly refresh anything but this screen's own tree.
 *
 * Root uses `bg-surface` (gray, matching every other screen in this app), not `bg-background`
 * (white) — a real color bug caught via a fresh, fully-annotated design brief for this exact frame
 * (node 865:12548): the brief's own Frame background is `#f0f0f3` with each settlement row an
 * explicit `bg:#ffffff` "Events" card on top of it, i.e. the same "white card on a gray page" pattern
 * every other screen already uses — this screen had it backwards (a white page with translucent
 * gray-tinted cards, inherited from `bg-background` never being revisited after this became a real
 * screen instead of a sheet). Fixed both: the root and `SettlementRow`'s own card background. */
export function BalanceScreen() {
  const [, forceRerender] = useState(0);
  // Which settlement "Settle up" is currently open for, if any — holds the `Settlement` object itself
  // (not just an id) since confirming removes it from `simplifyDebts`' next-render output entirely,
  // so there'd be nothing left to look back up by the time `onConfirm` runs.
  const [settlingUp, setSettlingUp] = useState<Settlement | null>(null);
  const balances = getNetBalances(EXPENSES, MEMBERS);
  const settlements = simplifyDebts(balances);
  const mine = settlements.filter((s) => s.from === ME_ID || s.to === ME_ID);
  const others = settlements.filter((s) => s.from !== ME_ID && s.to !== ME_ID);
  const myNet = balances[ME_ID];
  const state: "owe" | "owed" | "settled" = myNet < -0.005 ? "owe" : myNet > 0.005 ? "owed" : "settled";

  const pillAmount = state === "owe" ? formatCurrency(myNet) : state === "owed" ? `+${formatCurrency(myNet)}` : formatCurrency(0);
  const pillBg = state === "owe" ? "rgba(255,68,16,0.1)" : state === "owed" ? "#d9f5eb" : "var(--background)";
  const pillColor = state === "owe" ? "#ff4410" : state === "owed" ? "#29a37b" : "#161e49";

  return (
    <div className="relative flex flex-col items-center w-full h-full bg-surface">
      <StatusBar />
      <ModalHeader title="Balance" onClose={() => window.history.back()} />

      <div
        className="flex items-center rounded-[12px]"
        style={{ background: pillBg, padding: "8px 16px", marginTop: 8 }}
      >
        <span style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 20, lineHeight: "28px", color: pillColor }}>
          {pillAmount}
        </span>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-start gap-6 p-4 w-[360px]">
        {state === "settled" ? (
          <p
            className="text-content-high w-full text-center"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
          >
            Everyone has paid you and you don&apos;t owe them anything
          </p>
        ) : (
          <div className="flex flex-col items-start gap-3 w-full">
            <p
              className="text-content-medium w-full"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
            >
              {state === "owe" ? "You owe" : "They owe you"}
            </p>
            <div className="flex flex-col items-start gap-3 w-full">
              {mine.map((s) => (
                <SettlementRow key={`${s.from}-${s.to}`} settlement={s} onSettleUp={() => setSettlingUp(s)} />
              ))}
            </div>
          </div>
        )}

        {others.length > 0 && (
          <div className="flex flex-col items-start gap-3 w-full">
            <p
              className="text-content-medium w-full"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
            >
              Others
            </p>
            <div className="flex flex-col items-start gap-3 w-full">
              {others.map((s) => (
                <SettlementRow key={`${s.from}-${s.to}`} settlement={s} onSettleUp={() => setSettlingUp(s)} />
              ))}
            </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {settlingUp && (
          <SettleUpSheet
            key="settle-up"
            settlement={settlingUp}
            onClose={() => setSettlingUp(null)}
            onConfirm={() => {
              // Doesn't close the sheet — it swaps to its own "Settled!" state and stays open until
              // the user taps "Back to balances" (`onClose` below).
              settleDebt(settlingUp.from, settlingUp.to, settlingUp.amount);
              forceRerender((n) => n + 1);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
