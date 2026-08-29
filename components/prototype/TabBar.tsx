const TABS = [
  { key: "travells", label: "My Travells", icon: "/prototype/icons/tab-travells.svg" },
  { key: "explore", label: "Explore", icon: "/prototype/icons/tab-explore.svg" },
  { key: "card", label: "Free card", icon: "/prototype/icons/tab-card.svg" },
  { key: "profile", label: "Profile", icon: "/prototype/icons/tab-profile.svg" },
] as const;

export function TabBar({ active = "travells" }: { active?: (typeof TABS)[number]["key"] }) {
  return (
    <div
      className="absolute bottom-0 left-0 w-[360px] bg-background flex items-end justify-center px-4 overflow-hidden"
      style={{ height: 56 }}
    >
      {TABS.map(({ key, label, icon }) => {
        const isActive = key === active;
        return (
          <div key={key} className="flex-1 h-full flex flex-col items-center justify-center min-w-0 px-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={icon} alt="" className="w-6 h-6" />
            <p
              className={isActive ? "text-primary" : "text-content-medium"}
              style={{
                fontFamily: "var(--font-body)",
                fontWeight: 500,
                fontSize: 12,
                lineHeight: "16px",
                letterSpacing: "-0.12px",
                textAlign: "center",
                whiteSpace: "nowrap",
              }}
            >
              {label}
            </p>
          </div>
        );
      })}
    </div>
  );
}
