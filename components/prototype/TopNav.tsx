export function TopNav({
  variant = "logo",
  title,
}: {
  variant?: "logo" | "title";
  title?: string;
}) {
  return (
    <div className="flex items-center justify-between p-4 w-full">
      {variant === "logo" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/prototype/logo.svg" alt="TripUp" className="h-[27.944px] w-[94.482px]" />
      ) : (
        <span className="text-mid-l font-medium text-content-high">{title}</span>
      )}
      <div className="flex items-center gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/prototype/icons/bell-notifications.svg"
          alt="Notifications"
          className="w-6 h-6"
        />
      </div>
    </div>
  );
}
