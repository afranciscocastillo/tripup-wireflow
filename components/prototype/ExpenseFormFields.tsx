"use client";

import { MEMBERS, formatCurrency, type Member } from "@/lib/trip";

/** The Title / Quantity / Paid-for-by / Split-the-cost fields shared by both places an expense can be
 * created: `AddExpenseSheet` (contextual, opened from within an event) and `AddExpenseScreen`
 * (standalone, opened from the Expenses tab's own "+"). Purely presentational — all state lives in
 * whichever parent renders this, matching how much of this app's state already sits one level up
 * from its display (e.g. `ItineraryTab`/`PollCard`). "Likewise" (the app's real copy for "split
 * equally") stays a static label — there's no other split mode designed yet.
 *
 * The Title/Quantity/Paid-for-by fields and the Split-the-cost list take a border only when `bordered`
 * is true. Both are `background: var(--background)` (white), same as `TextField`/`FlatCard` — on
 * `AddExpenseScreen`'s gray `bg-surface` page that contrast alone separates them, so `bordered={false}`
 * matches those already-borderless components there per user request. But `AddExpenseSheet` is itself a
 * white `bg-background` sheet — a white-on-white field would be invisible without a border there, so it
 * passes `bordered` back to true, per a follow-up correction ("En el modal sí que quiero que mantengas
 * la línea porque el fondo es blanco"). The row-to-row `border-b` dividers *inside* the Split-the-cost
 * list are unaffected either way — those are internal separators, not this outer border, and every
 * other `FlatCard`-style list in this app keeps them regardless of its own background. */
export function ExpenseFormFields({
  title,
  onTitleChange,
  amountDisplay,
  onAmountChange,
  onAmountFocus,
  onAmountBlur,
  payer,
  onOpenPaidBy,
  included,
  onToggleMember,
  share,
  bordered,
}: {
  title: string;
  onTitleChange: (value: string) => void;
  amountDisplay: string;
  onAmountChange: (value: string) => void;
  onAmountFocus: () => void;
  onAmountBlur: () => void;
  payer: Member | undefined;
  onOpenPaidBy: () => void;
  included: string[];
  onToggleMember: (id: string) => void;
  share: number;
  /** Whether the Title/Quantity/Paid-for-by fields and the Split-the-cost list get an outer border —
   * needed on a white sheet background so they don't disappear into it, unnecessary (and per user
   * feedback, undesired) on a gray page background where the fields' own white fill already stands out. */
  bordered: boolean;
}) {
  const fieldBorder = bordered ? { border: "1px solid var(--border)" } : undefined;
  return (
    <>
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
          onChange={(e) => onTitleChange(e.target.value)}
          className="w-full rounded-[12px] px-4 text-content-high placeholder:text-content-medium outline-none"
          style={{
            height: 48,
            background: "var(--background)",
            fontFamily: "var(--font-body)",
            fontWeight: 500,
            fontSize: 14,
            ...fieldBorder,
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
            onChange={(e) => onAmountChange(e.target.value)}
            onFocus={onAmountFocus}
            onBlur={onAmountBlur}
            className="w-full rounded-[12px] px-4 text-content-high placeholder:text-content-medium outline-none"
            style={{
              height: 48,
              background: "var(--background)",
              fontFamily: "var(--font-body)",
              fontWeight: 500,
              fontSize: 14,
              ...fieldBorder,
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
            onClick={onOpenPaidBy}
            className="flex items-center gap-2 w-full rounded-[12px] px-4"
            style={{ height: 48, background: "var(--background)", ...fieldBorder }}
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
          className="flex flex-col items-start w-full rounded-[12px] px-3.5"
          style={{ background: "var(--background)", ...fieldBorder }}
        >
          {MEMBERS.map((member, i) => {
            const isIncluded = included.includes(member.id);
            const isLast = i === MEMBERS.length - 1;
            return (
              <button
                key={member.id}
                type="button"
                onClick={() => onToggleMember(member.id)}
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
    </>
  );
}
