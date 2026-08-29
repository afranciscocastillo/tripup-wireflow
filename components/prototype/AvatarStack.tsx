import type { Avatar } from "@/lib/trip";

const MAX_VISIBLE = 3;

/** Overlapping avatar stack for a group's members (node 7041:55648) — the rightmost element (the
 * "+N" badge, or the last visible avatar when there's no overflow) sits on top, with each one further
 * left stacking progressively behind it, per user feedback (reversed from the Figma reference, which
 * had the leftmost avatar on top). Built from the real `MEMBERS` data rather than the generic
 * placeholder photos in that Figma frame, which don't correspond to this trip's actual people.
 * `size` defaults to 28 (the group header's stack) — the poll card's per-option voter stack uses 24. */
export function AvatarStack({ avatars, size = 28 }: { avatars: Avatar[]; size?: number }) {
  const SIZE = size;
  // -8px separation: each avatar overlaps the previous one by 8px.
  const OVERLAP = SIZE - 8;
  const visible = avatars.slice(0, MAX_VISIBLE);
  const remaining = avatars.length - visible.length;
  const slots = remaining > 0 ? visible.length + 1 : visible.length;

  return (
    <div className="relative shrink-0" style={{ width: OVERLAP * (slots - 1) + SIZE, height: SIZE }}>
      {remaining > 0 && (
        <div
          className="absolute flex items-center justify-center rounded-full"
          style={{
            width: SIZE,
            height: SIZE,
            left: OVERLAP * visible.length,
            background: "#E8E8E9",
            border: "1px solid var(--surface)",
            zIndex: slots,
          }}
        >
          <span
            className="text-content-medium"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, lineHeight: "16px", letterSpacing: "-0.12px" }}
          >
            +{remaining}
          </span>
        </div>
      )}
      {visible.map((avatar, i) => (
        <div
          key={i}
          className="absolute rounded-full overflow-hidden"
          style={{ width: SIZE, height: SIZE, left: OVERLAP * i, border: "1px solid var(--surface)", zIndex: i + 1 }}
        >
          {avatar.type === "photo" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar.src} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ background: avatar.bg }}>
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 500,
                  fontSize: 12,
                  lineHeight: "16px",
                  letterSpacing: "-0.12px",
                  color: avatar.color,
                }}
              >
                {avatar.letter}
              </span>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
