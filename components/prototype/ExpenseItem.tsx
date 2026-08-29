export function ExpenseItem({
  emoji,
  title,
  by,
  description,
  amount,
}: {
  emoji: string;
  title: string;
  by: string;
  /** The linked itinerary event's title. Omit entirely when the expense isn't linked to one — no placeholder is shown. */
  description?: string;
  amount: string;
}) {
  return (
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
        <div className="flex gap-1 items-center w-full min-w-0">
          <p
            className="text-content-medium shrink-0"
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 500,
              fontSize: 12,
              lineHeight: "16px",
              letterSpacing: "-0.12px",
              whiteSpace: "nowrap",
            }}
          >
            {by}
          </p>
          {description && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/prototype/icons/dot.svg"
                alt=""
                className="shrink-0"
                style={{ width: 2.5, height: 2.5 }}
              />
              <p
                className="text-content-medium min-w-0 flex-1 overflow-hidden text-ellipsis"
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 500,
                  fontSize: 12,
                  lineHeight: "16px",
                  letterSpacing: "-0.12px",
                  whiteSpace: "nowrap",
                }}
              >
                {description}
              </p>
            </>
          )}
        </div>
      </div>
      <p
        className="text-content-high whitespace-nowrap shrink-0"
        style={{
          fontFamily: "var(--font-body)",
          fontWeight: 400,
          fontSize: 14,
          lineHeight: "20px",
        }}
      >
        {amount}
      </p>
    </div>
  );
}
