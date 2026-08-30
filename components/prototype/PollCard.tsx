"use client";

import { useEffect } from "react";
import { MEMBERS, ME_ID, castVote, closePoll, recomputePollStatus, type ItineraryItem } from "@/lib/trip";
import { AvatarStack } from "./AvatarStack";

/** Interactive poll card shown in the Itinerary tab in place of a regular row while a poll-created
 * item is still open/closing (node 7133:75391, states "Votes=0/1/All"). Only the current user (Ari)
 * can really vote here — there's no multi-user simulation in this prototype — so tapping a radio
 * button also immediately casts a random vote for every other member who hasn't voted yet, per user
 * decision, so the "everyone's voted" flow (grace period, auto-close) is actually reachable and
 * demonstrable. The checked radio always reflects *my* (Ari's) own pick, never just "this option has
 * votes" — other members' votes only show up via that option's count and avatar stack. A genuine tie
 * (once everyone's voted) is left as-is here — no auto-nudging — since `PollVotesSheet` now has a real
 * "It's a tie" manual winner-picker for exactly that case. "End poll" moved off this
 * card and into `PollVotesSheet` (opened via "View votes") per a follow-up design discussion — it
 * doesn't scale to show every voter's avatar inline once a group gets big, and "End poll" itself is
 * an infrequent organizer-only action that's better placed next to the detail that informs it (who
 * hasn't voted yet) than taking up permanent space on every poll row in the list. "View votes" itself
 * was re-pulled straight from this node's real Figma component (via `get_design_context`, not a pasted
 * brief) and corrected to match it exactly: a plain primary-colored text link under a thin divider —
 * it had shipped as a filled pill button in an earlier pass, before this component set's real design
 * was actually fetched. `PollVotesSheet` itself is no longer opened/rendered from in here — it moved up
 * to be rendered directly from `ItineraryTab` (`LisboaScreen.tsx`), same level as every other sheet
 * reached from a card tap, instead of nested inside this card itself. Nested this deep — inside an
 * individual scrollable list row — its `position: absolute`
 * escape-to-the-screen trick could get mis-measured/cropped by tooling that frames a component by its
 * position in the React tree rather than its actual escaped CSS position; matching the same pattern
 * every sibling sheet already uses sidesteps that entirely. */
export function PollCard({
  item,
  onChange,
  onViewVotes,
}: {
  item: ItineraryItem;
  onChange: () => void;
  onViewVotes: () => void;
}) {
  const poll = item.poll!;
  const closed = poll.status === "closed";

  // Schedules the actual auto-close once the grace period starts — a single one-shot timeout rather
  // than a per-second interval, since the card's copy is a static "closes in 1 min", not a countdown.
  useEffect(() => {
    if (poll.status !== "closing" || !poll.closesAt) return;
    const delay = Math.max(poll.closesAt - Date.now(), 0);
    const timer = setTimeout(() => {
      closePoll(item.id);
      onChange();
    }, delay);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poll.status, poll.closesAt]);

  function handleVote(index: number) {
    if (closed) return;
    castVote(item.id, ME_ID, index);
    MEMBERS.forEach((m) => {
      if (m.id !== ME_ID && poll.votes[m.id] === undefined) {
        castVote(item.id, m.id, Math.floor(Math.random() * poll.options.length));
      }
    });
    recomputePollStatus(item.id);
    onChange();
  }

  const totalVotes = Object.keys(poll.votes).length;
  const subtitle =
    poll.status === "closing" ? "You’ve all voted – Poll closes in 1 min." : "Closes when all eligible voters vote.";

  return (
    <div
      className="flex flex-col items-start w-full rounded-[12px] bg-background px-3.5"
      style={{ filter: "drop-shadow(0px 1px 1px rgba(0,0,0,0.04)) drop-shadow(0px 2px 6px rgba(0,0,0,0.04))" }}
    >
      <div className="flex flex-col items-start gap-6 py-3.5 w-full">
        <div className="flex gap-6 items-start w-full">
          <div className="flex flex-col items-start gap-1 flex-1 min-w-0">
            <p
              className="w-full text-content-high"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
            >
              {poll.question}
            </p>
            <p
              className="text-content-medium"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, lineHeight: "16px", letterSpacing: "-0.12px" }}
            >
              {subtitle}
            </p>
          </div>
          {item.time && (
            <span
              className="text-content-high whitespace-nowrap shrink-0"
              style={{ fontFamily: "var(--font-body)", fontWeight: 400, fontSize: 14, lineHeight: "20px" }}
            >
              {item.time}
            </span>
          )}
        </div>

        <div className="flex flex-col items-start gap-4 w-full">
          {poll.options.map((option, index) => {
            const voters = MEMBERS.filter((m) => poll.votes[m.id] === index);
            const isMyVote = poll.votes[ME_ID] === index;
            const percent = totalVotes > 0 ? (voters.length / totalVotes) * 100 : 0;

            return (
              <div key={index} className="flex gap-2 items-start w-full">
                <button
                  type="button"
                  onClick={() => handleVote(index)}
                  disabled={closed}
                  aria-label={option}
                  className="shrink-0 flex items-center justify-center"
                  style={{ width: 24, height: 24 }}
                >
                  {isMyVote ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src="/prototype/icons/radio-button-check.svg" alt="" className="w-6 h-6" />
                  ) : (
                    <div className="rounded-full" style={{ width: 16, height: 16, border: "1.6px solid var(--content-medium)" }} />
                  )}
                </button>
                <div className="flex flex-col items-start gap-1.5 flex-1 min-w-0">
                  <div className="flex items-center justify-between w-full" style={{ height: 24 }}>
                    <span
                      className="text-content-high whitespace-nowrap"
                      style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                    >
                      {option}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      {voters.length > 0 && <AvatarStack avatars={voters.map((m) => m.avatar)} size={24} />}
                      <span
                        className="text-content-high text-right shrink-0"
                        style={{
                          fontFamily: "var(--font-body)",
                          fontWeight: 500,
                          fontSize: 14,
                          lineHeight: "20px",
                          letterSpacing: "-0.14px",
                          width: 11,
                        }}
                      >
                        {voters.length}
                      </span>
                    </div>
                  </div>
                  <div className="w-full relative rounded-full" style={{ height: 8, background: "rgba(216,215,218,0.9)" }}>
                    {percent > 0 && (
                      <div
                        className="absolute left-0 top-0 rounded-full"
                        style={{ height: 8, width: `${percent}%`, background: "var(--primary)" }}
                      />
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-col items-center gap-3.5 w-full">
          <div className="w-full border-t" style={{ borderColor: "var(--border)" }} />
          <button
            type="button"
            onClick={onViewVotes}
            className="text-primary"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
          >
            View votes
          </button>
        </div>
      </div>
    </div>
  );
}
