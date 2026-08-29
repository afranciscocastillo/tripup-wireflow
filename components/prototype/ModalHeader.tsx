/** Centered-title modal header with a close "X" (as opposed to DetailHeader's back-arrow + menu). */
export function ModalHeader({ title, onClose }: { title: string; onClose?: () => void }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 w-full">
      <button type="button" aria-label="Close" onClick={onClose} className="flex items-start p-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/prototype/icons/cross.svg" alt="" className="w-6 h-6" />
      </button>
      <p
        className="flex-1 text-content-high text-center"
        style={{
          fontFamily: "var(--font-body)",
          fontWeight: 500,
          fontSize: 16,
          lineHeight: "24px",
          letterSpacing: "-0.16px",
        }}
      >
        {title}
      </p>
      <div className="opacity-0 shrink-0" style={{ width: 40, height: 40 }} />
    </div>
  );
}
