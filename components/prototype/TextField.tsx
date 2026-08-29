export function TextField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <div className="flex flex-col items-start gap-3 w-full">
      <p
        className="text-content-medium"
        style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
      >
        {label}
      </p>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="w-full bg-background rounded-[12px] px-4 text-content-high placeholder:text-content-medium outline-none"
        style={{
          height: 48,
          fontFamily: "var(--font-body)",
          fontWeight: 500,
          fontSize: 14,
        }}
      />
    </div>
  );
}
