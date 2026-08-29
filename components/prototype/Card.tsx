/** Shared "List standard" card wrapper (white, rounded-12, soft shadow) used across the Itinerary,
 * Expenses, and Balance tabs — kept as a single component so its shadow never drifts apart. Renders
 * as a button (instead of a plain div) when `onClick` is given, e.g. tapping an itinerary card to edit it. */
export function Card({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  // text-left counters the browser's default `text-align: center` on <button> — without it, the
  // clickable (onClick) variant would center all its descendant text instead of inheriting normal
  // left alignment like the plain div variant does.
  const className = "flex flex-col items-start w-full rounded-[12px] bg-background px-3.5 text-left";
  const style = { filter: "drop-shadow(0px 1px 1px rgba(0,0,0,0.04)) drop-shadow(0px 2px 6px rgba(0,0,0,0.04))" };
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className} style={style}>
        {children}
      </button>
    );
  }
  return (
    <div className={className} style={style}>
      {children}
    </div>
  );
}
