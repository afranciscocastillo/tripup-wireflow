/** Flat sibling of `Card` — same shape, background, and padding, but no shadow. For containers that
 * aren't themselves a single navigable row (an "add" action link, a multi-row attachments/notes
 * block, a list of people being edited), so they don't read as "pulsable" the way real list rows do. */
export function FlatCard({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  const className = "flex flex-col items-start w-full rounded-[12px] bg-background px-3.5 text-left";
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={className}>
        {children}
      </button>
    );
  }
  return <div className={className}>{children}</div>;
}
