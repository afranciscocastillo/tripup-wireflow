function Stat({ label, amount }: { label: string; amount: string }) {
  return (
    <div className="flex-1 flex flex-col gap-0.5 items-center min-w-0 overflow-hidden">
      <p
        className="text-content-medium"
        style={{
          fontFamily: "var(--font-manrope)",
          fontWeight: 400,
          fontSize: 12,
          lineHeight: "16px",
          letterSpacing: "-0.24px",
        }}
      >
        {label}
      </p>
      <p
        className="text-content-high"
        style={{
          fontFamily: "var(--font-body)",
          fontWeight: 500,
          fontSize: 16,
          lineHeight: "24px",
          letterSpacing: "-0.16px",
        }}
      >
        {amount}
      </p>
    </div>
  );
}

export function ExpenseSummary({ mine, total }: { mine: string; total: string }) {
  return (
    <div className="flex items-start justify-center gap-2 w-full px-4">
      <Stat label="My Expenses" amount={mine} />
      <Stat label="Total Expenses" amount={total} />
    </div>
  );
}
