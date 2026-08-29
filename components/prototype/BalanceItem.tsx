import { Card } from "./Card";

type Avatar =
  | { type: "photo"; src: string }
  | { type: "initial"; letter: string; bg: string; color: string };

export function BalanceItem({
  avatar,
  name,
  subtitle,
  amount,
  amountColor,
}: {
  avatar: Avatar;
  name: string;
  subtitle?: string;
  amount: string;
  amountColor: "danger" | "success" | "neutral";
}) {
  return (
    <Card>
      <div className="flex gap-2 items-center py-3.5 w-full">
        {avatar.type === "photo" ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={avatar.src}
            alt=""
            className="shrink-0 rounded-full object-cover"
            style={{ width: 40, height: 40 }}
          />
        ) : (
          <div
            className="flex items-center justify-center shrink-0 rounded-full"
            style={{ width: 40, height: 40, background: avatar.bg }}
          >
            <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 500, fontSize: 16, color: avatar.color }}>
              {avatar.letter}
            </span>
          </div>
        )}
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
            {name}
          </p>
          {subtitle && (
            <p
              className="text-content-medium"
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 12,
                lineHeight: "16px",
                letterSpacing: "-0.12px",
              }}
            >
              {subtitle}
            </p>
          )}
        </div>
        <p
          className={`whitespace-nowrap shrink-0 ${
            amountColor === "danger" ? "text-danger" : amountColor === "success" ? "text-success" : "text-content-medium"
          }`}
          style={{ fontFamily: "var(--font-body)", fontWeight: 400, fontSize: 14, lineHeight: "20px" }}
        >
          {amount}
        </p>
      </div>
    </Card>
  );
}
