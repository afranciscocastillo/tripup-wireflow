export function SearchInput({ placeholder }: { placeholder: string }) {
  return (
    <div
      className="flex items-center gap-2 px-4 bg-background border rounded-[12px] w-[328px]"
      style={{ height: 48, borderColor: "rgba(1,0,31,0.1)" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/prototype/icons/search.svg" alt="" className="w-5 h-5 shrink-0" />
      <p
        className="text-content-medium"
        style={{
          fontFamily: "var(--font-body)",
          fontWeight: 500,
          fontSize: 14,
          lineHeight: "20px",
          letterSpacing: "-0.14px",
        }}
      >
        {placeholder}
      </p>
    </div>
  );
}
