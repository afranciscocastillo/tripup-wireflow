export function ListItem({
  emoji,
  title,
  location,
  locationFont = "manrope",
  time,
}: {
  emoji: string;
  title: string;
  location?: string;
  locationFont?: "manrope" | "montserrat";
  time?: string;
}) {
  return (
    <div className="flex gap-2 items-center py-3.5 w-full">
      <div
        className="flex items-center justify-center shrink-0 rounded-[3.4px]"
        style={{ width: 40, height: 40, background: "var(--primary-tint)" }}
      >
        <span style={{ fontSize: "20.3px", lineHeight: "29px" }}>{emoji}</span>
      </div>
      <div className="flex-1 min-w-0 flex flex-col gap-1 items-start">
        <p
          className="text-content-high w-full"
          style={{
            fontFamily: "var(--font-body)",
            fontWeight: 500,
            fontSize: 14,
            lineHeight: "20px",
            letterSpacing: "-0.14px",
          }}
        >
          {title}
        </p>
        {location && (
          <div className="flex gap-1 items-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/prototype/icons/map-pin.svg" alt="" className="w-4 h-4 shrink-0" />
            <p
              className="text-content-medium whitespace-nowrap"
              style={
                locationFont === "manrope"
                  ? {
                      fontFamily: "var(--font-manrope)",
                      fontWeight: 400,
                      fontSize: 12,
                      lineHeight: "16px",
                      letterSpacing: "-0.24px",
                    }
                  : {
                      fontFamily: "var(--font-body)",
                      fontWeight: 500,
                      fontSize: 12,
                      lineHeight: "16px",
                      letterSpacing: "-0.12px",
                    }
              }
            >
              {location}
            </p>
          </div>
        )}
      </div>
      {time && (
        <p
          className="text-content-high whitespace-nowrap shrink-0"
          style={{
            fontFamily: "var(--font-body)",
            fontWeight: 400,
            fontSize: 14,
            lineHeight: "20px",
          }}
        >
          {time}
        </p>
      )}
    </div>
  );
}
