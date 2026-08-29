export function PrimaryButton({
  children,
  onClick,
  type = "button",
  disabled = false,
}: {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  disabled?: boolean;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center w-full rounded-[100px] bg-primary disabled:opacity-40"
      style={{ height: 48 }}
    >
      <span
        className="text-content-oncolor"
        style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, lineHeight: "24px" }}
      >
        {children}
      </span>
    </button>
  );
}
