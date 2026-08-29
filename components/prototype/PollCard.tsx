"use client";

import { useEffect, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { MEMBERS, ME_ID, breakTieIfAny, castVote, closePoll, recomputePollStatus, type ItineraryItem } from "@/lib/trip";
import { AvatarStack } from "./AvatarStack";
import { PollVotesSheet } from "./PollVotesSheet";

/** Interactive poll card shown in the Itinerary tab in place of a regular row while a poll-created
 * item is still open/closing (node 7133:75391, states "Votes=0/1/All"). Only the current user (Ari)
 * can really vote here — there's no multi-user simulation in this prototype — so tapping a radio
 * button also immediately casts a random vote for every other member who hasn't voted yet, per user
 * decision, so the "everyone's voted" flow (grace period, auto-close) is actually reachable and
 * demonstrable. The checked radio always reflects *my* (Ari's) own pick, never just "this option has
 * votes" — other members' votes only show up via that option's count and avatar stack. Per a later
 * request, the poll should never actually sit tied — `breakTieIfAny` nudges one simulated member's
 * vote after every change, so it always resolves to a single clear leader. "End poll" moved off this
 * card and into `PollVotesSheet` (opened via "View votes") per a follow-up design discussion — it
 * doesn't scale to show every voter's avatar inline once a group gets big, and "End poll" itself is
 * an infrequent organizer-only action that's better placed next to the detail that informs it (who
 * hasn't voted yet) than taking up permanent space on every poll row in the list. */
export function PollCard({ item, onChange }: { item: ItineraryItem; onChange: () => void }) {
  const poll = item.poll!;
  const closed = poll.status === "closed";
  const [showVotes, setShowVotes] = useState(false);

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
    breakTieIfAny(item.id);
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

        {/* pt-4 (16px) on top of the parent's own 24px gap — the brief gives this block its own top
            padding in addition to the Content frame's gap, so the button sits 40px below the last
            option, not 24px. */}
        <div className="flex flex-col items-start w-full pt-4">
          <button
            type="button"
            onClick={() => setShowVotes(true)}
            className="flex items-center justify-center w-full rounded-[100px]"
            style={{ height: 40, background: "var(--primary-tint)" }}
          >
            <span
              className="text-primary"
              style={{ fontFamily: "var(--font-manrope)", fontWeight: 600, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
            >
              View votes
            </span>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {showVotes && (
          <PollVotesSheet
            key="poll-votes"
            item={item}
            onClose={() => setShowVotes(false)}
            onChanged={onChange}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
