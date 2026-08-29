type IconProps = { className?: string };

/** Not part of the Figma prototype — used only by the wrapper page's own "About this test" modal. */
export function CloseIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
      <path d="m5 5 10 10M15 5 5 15" />
    </svg>
  );
}
