"use client";

import { useProtoRouter } from "@/lib/protoRouter";

/** Navigates within the prototype's own client-side router (see app/(proto)/layout.tsx). */
export function ProtoLink({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const { navigate } = useProtoRouter();
  return (
    <a
      href={href}
      className={className}
      onClick={(e) => {
        e.preventDefault();
        navigate(href, "forward");
      }}
    >
      {children}
    </a>
  );
}
