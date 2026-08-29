"use client";

import { useState } from "react";
import { CloseIcon } from "./prototype/icons";

const SUCCESS_CRITERIA = [
  "Everyone can vote and see results in real time.",
  "The winning option is added to the itinerary.",
  "Expenses are split fairly using custom rules.",
  "Debts are simplified and settled.",
  "Everyone sees a clear confirmation when everything is resolved.",
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-mid-s font-medium text-content-high">{title}</p>
      {children}
    </div>
  );
}

export function AboutTestPanel() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Hidden below `sm` (640px) — on a real mobile-width viewport the phone mockup itself takes
          up nearly the full screen, and this fixed floating button (outside the mockup, positioned
          against the real browser viewport) would sit on top of the prototype's own content instead
          of floating clear of it, per user feedback. */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="hidden sm:block fixed bottom-6 right-6 z-30 rounded-[var(--radius-pill)] border-[1.5px] border-primary text-primary bg-background px-5 text-mid-m font-medium shadow-[var(--shadow-m)]"
        style={{ height: 48 }}
      >
        About this test
      </button>

      {open && (
        <div className="fixed inset-0 z-40 flex items-center justify-center px-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-overlay" onClick={() => setOpen(false)} />
          <div className="relative w-full max-w-md max-h-[85vh] overflow-y-auto rounded-[var(--radius-lg)] bg-background p-6 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <span className="text-high-s font-medium text-content-high">About this test</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="w-9 h-9 rounded-[var(--radius-sm)] bg-surface flex items-center justify-center text-content-high"
              >
                <CloseIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <p className="text-high-m font-semibold text-content-high">TripUp</p>
              <p className="text-low-m text-content-medium">
                Simplify group trips: decisions, planning, and expenses. Less friction, more fun.
              </p>
            </div>

            <Section title="Scenario recap">
              <p className="text-low-s text-content-medium">
                A group of five friends is on a trip to Lisbon. They add Ren to the group, create a
                poll to decide where to eat dinner, the winning restaurant is added to the
                itinerary, they log the dinner expense excluding Ren and Nic from the wine, balances
                update, and the group settles up.
              </p>
            </Section>

            <Section title="Primary goal">
              <p className="text-low-s text-content-medium">
                Help the group decide, plan, and settle expenses quickly and transparently.
              </p>
            </Section>

            <Section title="Success criteria">
              <ul className="flex flex-col gap-1.5">
                {SUCCESS_CRITERIA.map((item) => (
                  <li key={item} className="flex gap-2 text-low-s text-content-medium">
                    <span className="text-success">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </Section>
          </div>
        </div>
      )}
    </>
  );
}
