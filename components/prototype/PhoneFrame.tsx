const SCREEN_WIDTH = 360;
const SCREEN_HEIGHT = 852;
const BEZEL = 10;

export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative shrink-0"
      style={{ width: SCREEN_WIDTH + BEZEL * 2, height: SCREEN_HEIGHT + BEZEL * 2 }}
    >
      <div className="absolute inset-0 rounded-[54px] bg-content-high shadow-[0_20px_60px_rgba(0,0,0,0.25)]" />
      <div
        className="absolute rounded-[44px] overflow-hidden bg-background"
        style={{ inset: BEZEL, width: SCREEN_WIDTH, height: SCREEN_HEIGHT }}
      >
        <div className="relative w-full h-full">{children}</div>
      </div>
      <div className="absolute left-1/2 -translate-x-1/2 top-[22px] w-[110px] h-[32px] rounded-full bg-content-high z-20" />
    </div>
  );
}
