import type { CSSProperties } from "react";

const SCREEN_WIDTH = 360;
const SCREEN_HEIGHT = 852;
const BEZEL = 10;
const DEVICE_WIDTH = SCREEN_WIDTH + BEZEL * 2;
const DEVICE_HEIGHT = SCREEN_HEIGHT + BEZEL * 2;

/** Fixed-pixel device mockup (matches the Figma canvas exactly, 380×872) — real mobile browsers are
 * almost always shorter than that (and plenty are narrower too), so opening the deployed URL directly
 * on a phone would otherwise force a scrollbar to see the whole thing. `--phone-scale` (set on the
 * page's own wrapper — see `app/(proto)/layout.tsx` — from the real viewport height/width) shrinks the
 * whole mockup down proportionally to fit instead, while every pixel value inside it (all the screens'
 * own fixed-size layouts) stays untouched: the outer box is sized to the already-scaled dimensions (so
 * it takes up the correct, smaller amount of space in the page's own flex layout), and the inner box
 * keeps its native 380×872 size and is visually shrunk onto it with `transform: scale()`. On a normal
 * desktop-height viewport `--phone-scale` resolves to 1 and this is a no-op, unchanged from before. */
export function PhoneFrame({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="relative shrink-0"
      style={{
        width: `calc(${DEVICE_WIDTH}px * var(--phone-scale, 1))`,
        height: `calc(${DEVICE_HEIGHT}px * var(--phone-scale, 1))`,
      }}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{ width: DEVICE_WIDTH, height: DEVICE_HEIGHT, transform: "scale(var(--phone-scale, 1))" } as CSSProperties}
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
    </div>
  );
}
