export function DateTimeField({
  value,
  muted = false,
  onClick,
  showStepper = true,
}: {
  value: string;
  muted?: boolean;
  onClick?: () => void;
  /** The up/down stepper icon — hidden on screens (like Edit activity) whose design shows these as
   * plain read-only-looking fields with no stepper affordance. */
  showStepper?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-2 w-full bg-background rounded-[12px] px-4"
      style={{ height: 48 }}
    >
      <span
        className={`flex-1 min-w-0 text-left ${muted ? "text-content-medium" : "text-content-high"}`}
        style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
      >
        {value}
      </span>
      {showStepper && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/prototype/icons/select-stepper.svg" alt="" className="shrink-0" style={{ width: 16, height: 16 }} />
      )}
    </button>
  );
}
