"use client";

export function DetailHeader({
  onMenuClick,
  onEditClick,
}: {
  onMenuClick?: () => void;
  /** Shows a pencil "edit" button, positioned just left of the "..." menu — used by Event detail to
   * jump into Edit activity. Omitted (as on Lisboa's own header) when there's nothing to edit here. */
  onEditClick?: () => void;
}) {
  return (
    <div className="relative flex items-center justify-between px-4 py-3 w-full backdrop-blur-[2px]">
      <button
        type="button"
        aria-label="Back"
        className="flex items-start p-2"
        onClick={() => window.history.back()}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/prototype/icons/arrow-left.svg"
          alt=""
          className="w-6 h-6"
          style={{ transform: "rotate(180deg)" }}
        />
      </button>
      <div className="opacity-0 shrink-0" style={{ width: 40, height: 40 }} />
      {onEditClick && (
        <button type="button" aria-label="Edit" onClick={onEditClick} className="absolute right-14 top-[22px]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/prototype/icons/edit-pen.svg" alt="" className="w-6 h-6" />
        </button>
      )}
      <button type="button" aria-label="More options" onClick={onMenuClick} className="absolute right-4 top-[22px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/prototype/icons/three-dots.svg" alt="" className="w-6 h-6" />
      </button>
    </div>
  );
}
