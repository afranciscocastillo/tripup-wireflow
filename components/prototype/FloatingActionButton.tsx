export function FloatingActionButton({
  onClick,
  bottom = 16,
  disabled = false,
}: {
  onClick?: () => void;
  /** Vertical offset from the bottom of the screen — 16px on a screen with no Tab Bar (per user
   * request); a screen that has one (e.g. Home) passes the Tab Bar's own height plus that same 16px
   * gap, so the button still floats free of it rather than overlapping. */
  bottom?: number;
  /** Visible but inert — same dimmed treatment as every other disabled button in this app
   * (`disabled:opacity-40`, e.g. `PrimaryButton`), for a tab where "+" has nothing to add to yet. */
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label="Add"
      onClick={onClick}
      disabled={disabled}
      className="absolute flex items-center justify-center rounded-[100px] bg-primary disabled:opacity-40"
      style={{
        left: "50%",
        bottom,
        transform: "translateX(-50%)",
        width: 48,
        height: 48,
        boxShadow: "var(--shadow-m)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/prototype/icons/plus.svg" alt="" className="w-6 h-6" />
    </button>
  );
}
