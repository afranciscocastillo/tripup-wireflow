import { Card } from "./Card";

/** Top-of-Balance-tab summary card — tapping it opens the "Balance" detail sheet. Real content per a
 * Figma brief for the "owe" state (💶 "You owe X / To Y"); the "owed" state's emoji (🧧) and phrasing
 * ("They owe X / {names}") come from a second brief covering that case. The "settled" state (no debt
 * either way) has its own copy here rather than reusing that second brief's tile verbatim — see
 * `BalanceDetailSheet.tsx`'s doc comment for why. */
export function BalanceSummaryCard({
  emoji,
  title,
  subtitle,
  onClick,
}: {
  emoji: string;
  title: string;
  subtitle?: string;
  onClick?: () => void;
}) {
  return (
    <Card onClick={onClick}>
      <div className="flex gap-2 items-center py-3.5 w-full">
        <div
          className="flex items-center justify-center shrink-0 rounded-[3.4px]"
          style={{ width: 40, height: 40, background: "var(--primary-tint)" }}
        >
          <span style={{ fontSize: "20.3px", lineHeight: "29px" }}>{emoji}</span>
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-1 items-start">
          <p
            className="text-content-high w-full"
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 500,
              fontSize: 14,
              lineHeight: "20px",
              letterSpacing: "-0.14px",
            }}
          >
            {title}
          </p>
          {subtitle && (
            <p
              className="text-content-medium"
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 12,
                lineHeight: "16px",
                letterSpacing: "-0.12px",
              }}
            >
              {subtitle}
            </p>
          )}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/prototype/icons/chevron-right.svg" alt="" className="w-6 h-6 shrink-0" />
      </div>
    </Card>
  );
}
