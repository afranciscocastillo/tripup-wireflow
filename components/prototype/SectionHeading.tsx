export function SectionHeading({ label }: { label: string }) {
  return (
    <p
      className="text-content-medium w-full"
      style={{
        fontFamily: "var(--font-body)",
        fontWeight: 500,
        fontSize: 14,
        lineHeight: "20px",
        letterSpacing: "-0.14px",
      }}
    >
      {label}
    </p>
  );
}
