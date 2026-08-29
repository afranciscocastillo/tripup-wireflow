"use client";

import { motion } from "framer-motion";
import { EXPENSES, ME_ID, MEMBERS, formatCurrency, getMemberById, getNetBalances, settleDebt, simplifyDebts, type Settlement } from "@/lib/trip";

// Same gentle decelerate curve/duration as every other bottom sheet in the app.
const SHEET_TRANSITION = { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

function memberLabel(id: string): string {
  const member = getMemberById(id);
  if (!member) return "";
  return `${member.name}${member.isMe ? " (me)" : ""}`;
}

/** One pairwise debt row — the tinted gray "Events" card from the Figma reference, reused identically
 * for both the current user's own settlement and every "Others" entry (only the wording context
 * differs, driven by the section heading above it). "It's paid!" records the debt as settled via
 * `settleDebt`; "Share balance" has no design/spec for what sharing would actually do yet (no share
 * sheet or messaging integration exists anywhere in this prototype), so it stays visual-only, matching
 * the project's convention for other not-yet-specified actions (Edit group's Coin field, etc). */
function SettlementRow({ settlement, onSettled }: { settlement: Settlement; onSettled: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 w-full rounded-[12px] p-4" style={{ background: "rgba(240,240,243,0.7)" }}>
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
          onClick={() => {
            settleDebt(settlement.from, settlement.to, settlement.amount);
            onSettled();
          }}
          className="flex-1 flex items-center justify-center rounded-[100px] bg-primary"
          style={{ height: 32, paddingLeft: 14, paddingRight: 14 }}
        >
          <span style={{ fontFamily: "Manrope, sans-serif", fontWeight: 600, fontSize: 14, lineHeight: "20px", color: "#ffffff" }}>
            It&apos;s paid!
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

/** "Balance" bottom sheet, opened by tapping the Balance tab's summary card — real content from a
 * Figma brief covering all three states the current user (Ari) can be in: owing money (node
 * 7164:86501), being owed money (node 7164:87278), and fully settled (node 7164:87105). Which state
 * renders is driven live off `simplifyDebts`, not a prop, so it automatically reflects reality as
 * "It's paid!" settles debts. The "Others" section (every settlement not involving Ari) is shared
 * across all three states — the source briefs listed a "Ren" among those examples, but Ren was never
 * actually added to `MEMBERS` in this build, so this reads the real member list instead of hardcoding
 * that name. Note: the settled-state brief's own top summary tile (on the Balance tab, not this sheet)
 * showed the exact same "They owe 138,75 €" content as the owed-state one even though the current user
 * has no debt in that state — an apparent copy-paste leftover between those two Figma variants, since
 * showing that figure right after the user has settled up would be misleading. `BalanceSummaryCard`'s
 * settled state uses its own distinct copy instead (see `LisboaScreen.tsx`), not a blind copy of that
 * brief. */
export function BalanceDetailSheet({ onClose, onChanged }: { onClose: () => void; onChanged: () => void }) {
  const balances = getNetBalances(EXPENSES, MEMBERS);
  const settlements = simplifyDebts(balances);
  const mine = settlements.filter((s) => s.from === ME_ID || s.to === ME_ID);
  const others = settlements.filter((s) => s.from !== ME_ID && s.to !== ME_ID);
  const myNet = balances[ME_ID];
  const state: "owe" | "owed" | "settled" = myNet < -0.005 ? "owe" : myNet > 0.005 ? "owed" : "settled";

  const pillAmount = state === "owe" ? formatCurrency(myNet) : state === "owed" ? `+${formatCurrency(myNet)}` : formatCurrency(0);
  const pillBg = state === "owe" ? "rgba(255,68,16,0.1)" : state === "owed" ? "#d9f5eb" : "rgba(240,240,243,0.7)";
  const pillColor = state === "owe" ? "#ff4410" : state === "owed" ? "#29a37b" : "#161e49";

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
        className="relative flex flex-col items-center gap-4 w-full bg-background overflow-hidden"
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
            Balance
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
          className="flex items-center rounded-[12px]"
          style={{ background: pillBg, padding: "8px 16px" }}
        >
          <span style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 20, lineHeight: "28px", color: pillColor }}>
            {pillAmount}
          </span>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-start gap-6 w-full">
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
                  <SettlementRow key={`${s.from}-${s.to}`} settlement={s} onSettled={onChanged} />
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
                  <SettlementRow key={`${s.from}-${s.to}`} settlement={s} onSettled={onChanged} />
                ))}
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
