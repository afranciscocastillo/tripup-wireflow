export function FloatingActionButton({
  onClick,
  top = 732,
}: {
  onClick?: () => void;
  /** Vertical offset from the top of the screen — varies per screen depending on whether a Tab Bar is present. */
  top?: number;
}) {
  return (
    <button
      type="button"
      aria-label="Add"
      onClick={onClick}
      className="absolute flex items-center justify-center rounded-[100px] bg-primary"
      style={{
        left: "50%",
        top,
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
