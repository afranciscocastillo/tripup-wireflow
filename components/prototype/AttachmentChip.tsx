export function AttachmentChip({
  icon,
  label,
  onClick,
}: {
  icon: string;
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center gap-1 rounded-[100px] px-3.5 py-1.5"
      style={{ background: "var(--primary-tint)" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={icon} alt="" className="w-6 h-6" />
      <span
        className="text-primary whitespace-nowrap"
        style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
      >
        {label}
      </span>
    </button>
  );
}
