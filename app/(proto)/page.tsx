// This route exists so Next.js resolves "/" and server-renders the correct
// initial pathname. The actual screen is rendered by app/(proto)/layout.tsx,
// which owns navigation via local state so Framer Motion's AnimatePresence
// can reliably animate transitions (see layout.tsx for why).
export default function Page() {
  return null;
}
