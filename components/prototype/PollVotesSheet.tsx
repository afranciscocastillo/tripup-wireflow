"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { MEMBERS, ME_ID, closePoll, getPollWinner, type Member, type ItineraryItem } from "@/lib/trip";

// Same gentle decelerate curve/duration as every other bottom sheet in the app (CreatePollSheet,
// PickerSheet, GroupActionsSheet), so this one eases in exactly the same way.
const SHEET_TRANSITION = { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

/** One option's own bordered card (real Figma component, nodes 7181:90018 / 7181:90419 / 7183:90828,
 * pulled via `get_design_context`) — a title/count row (or, in the tie-picker state, a radio button +
 * title + count), then one divided row per voter. */
function OptionCard({
  option,
  count,
  voters,
  tieMode,
  selected,
  onSelect,
}: {
  option: string;
  count: number;
  voters: Member[];
  tieMode: boolean;
  selected: boolean;
  onSelect: () => void;
}) {
  const rowCount = 1 + voters.length;
  return (
    <div
      className="flex flex-col items-start w-full rounded-[12px] border px-3.5"
      style={{ borderColor: tieMode && selected ? "var(--primary-50)" : "var(--border)", background: "var(--background)" }}
    >
      <button
        type="button"
        onClick={onSelect}
        disabled={!tieMode}
        className={`flex items-center gap-2 w-full py-3.5 text-left ${rowCount > 1 ? "border-b" : ""}`}
        style={rowCount > 1 ? { borderColor: "var(--border)" } : undefined}
      >
        {tieMode &&
          (selected ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src="/prototype/icons/radio-button-check.svg" alt="" className="shrink-0 w-6 h-6" />
          ) : (
            <div className="shrink-0 rounded-full" style={{ width: 16, height: 16, margin: 4, border: "1.6px solid var(--content-medium)" }} />
          ))}
        <span
          className="flex-1 min-w-0 text-content-high"
          style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
        >
          {option}
        </span>
        <span
          className="shrink-0 text-content-medium"
          style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
        >
          {count} {count === 1 ? "vote" : "votes"}
        </span>
      </button>
      {voters.map((member, i) => (
        <div
          key={member.id}
          className={`flex items-center gap-2 w-full py-3.5 ${i < voters.length - 1 ? "border-b" : ""}`}
          style={i < voters.length - 1 ? { borderColor: "var(--border)" } : undefined}
        >
          {member.avatar.type === "photo" ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={member.avatar.src} alt="" className="shrink-0 rounded-full object-cover" style={{ width: 24, height: 24 }} />
          ) : (
            <div
              className="flex items-center justify-center shrink-0 rounded-full"
              style={{ width: 24, height: 24, background: member.avatar.bg }}
            >
              <span style={{ fontFamily: "Inter, sans-serif", fontWeight: 500, fontSize: 12, color: member.avatar.color }}>
                {member.avatar.letter}
              </span>
            </div>
          )}
          <span
            className="text-content-high"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
          >
            {member.name}
            {member.id === ME_ID ? " (Me)" : ""}
          </span>
        </div>
      ))}
    </div>
  );
}

/** "Poll votes" bottom sheet, opened from `PollCard`'s "View votes" — shows exactly who voted for
 * which option (WhatsApp's "Poll votes" pattern), since the card's own inline avatar stack per option
 * doesn't scale once a group gets big. Real content pulled via Figma `get_design_context` across this
 * component's three states: no tie (node 7181:90018), tied (7181:90419), and tied with a winner being
 * picked (7183:90828).
 *
 * Structurally this is `CreatePollSheet.tsx`, copied as the starting template rather than written
 * independently — same outer shell (`absolute inset-0` scrim + a `height: 800`, `position: relative`
 * sheet), same un-scrolled content flow, same `position: absolute` footer button pinned to the sheet's
 * own bottom. Rebuilt from scratch per user request after this component's own earlier, independently-
 * written version kept reading as broken in review even though its structure checked out — starting
 * from the one sheet in this app confirmed to look right removes any chance of a subtle divergence
 * between the two that a side-by-side code read wasn't catching.
 *
 * **Tie-breaking**: once every member has voted and the leaders are tied, voting alone can never
 * resolve it — `recomputePollStatus` (lib/trip.ts) leaves the poll "open" in that state rather than
 * ever reaching "closing". This sheet is where that gets resolved: the subtitle and per-option radio
 * buttons only appear in exactly that stuck state, defaulting the selection to the first tied leader
 * (`getPollWinner`), and the footer swaps from "End poll" to "Confirm winner" — closing the poll with
 * whichever option the organizer actually picked (`closePoll(id, index)`), not just the default. One
 * correction from the brief's own literal text, disclosed rather than replicated: "keep tje trip
 * moving" → "the". */
export function PollVotesSheet({
  item,
  onClose,
  onChanged,
}: {
  item: ItineraryItem;
  onClose: () => void;
  onChanged: () => void;
}) {
  const poll = item.poll!;
  const closed = poll.status === "closed";
  const allVoted = MEMBERS.every((m) => poll.votes[m.id] !== undefined);
  const { tie, index: defaultWinner } = getPollWinner(poll);
  const isStuckTie = !closed && allVoted && tie;
  const [selectedWinner, setSelectedWinner] = useState(defaultWinner);

  function handleEndPoll() {
    closePoll(item.id);
    onChanged();
    onClose();
  }

  function handleConfirmWinner() {
    closePoll(item.id, selectedWinner);
    onChanged();
    onClose();
  }

  return (
    <div className="absolute inset-0 z-10 flex flex-col justify-end">
      <motion.div
        className="absolute inset-0"
        style={{ background: "var(--overlay)" }}
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={SHEET_TRANSITION}
      />
      <motion.div
        className="relative shrink-0 flex flex-col items-start gap-4 w-full bg-background overflow-hidden"
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={SHEET_TRANSITION}
        style={{
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          paddingTop: 16,
          paddingRight: 16,
          paddingBottom: 24,
          paddingLeft: 16,
          height: 800,
        }}
      >
        <div className="flex items-center justify-between w-full">
          <div className="opacity-0 shrink-0" style={{ width: 36, height: 36 }} aria-hidden="true" />
          <p
            className="text-content-high text-center"
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 500,
              fontSize: 16,
              lineHeight: "24px",
              letterSpacing: "-0.16px",
            }}
          >
            Poll votes
          </p>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex items-center justify-center bg-surface"
            style={{ borderRadius: 6, padding: 8 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/prototype/icons/x-mark-mini.svg" alt="" className="w-5 h-5" />
          </button>
        </div>

        <div
          className="flex items-center w-full rounded-[12px] border px-4"
          style={{
            height: 48,
            background: "var(--background)",
            borderColor: "var(--border)",
          }}
        >
          <span
            className="text-content-high"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14 }}
          >
            {poll.question}
          </span>
        </div>

        {isStuckTie && (
          <p
            className="text-content-medium w-full"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, lineHeight: "16px", letterSpacing: "-0.12px" }}
          >
            It&apos;s a tie. Choose a winner to keep the trip moving.
          </p>
        )}

        <div className="flex flex-col items-start gap-3 w-full">
          {poll.options.map((option, index) => (
            <OptionCard
              key={index}
              option={option}
              count={MEMBERS.filter((m) => poll.votes[m.id] === index).length}
              voters={MEMBERS.filter((m) => poll.votes[m.id] === index)}
              tieMode={isStuckTie}
              selected={selectedWinner === index}
              onSelect={() => setSelectedWinner(index)}
            />
          ))}
        </div>

        {!closed && (
          <div className="absolute left-4 right-4" style={{ bottom: 24 }}>
            <button
              type="button"
              onClick={isStuckTie ? handleConfirmWinner : handleEndPoll}
              className="flex items-center justify-center w-full rounded-[100px]"
              style={{ height: 48, background: isStuckTie ? "var(--primary-tint)" : "var(--danger-surface)" }}
            >
              <span
                style={{
                  fontFamily: "var(--font-body)",
                  fontWeight: 500,
                  fontSize: 16,
                  lineHeight: "24px",
                  letterSpacing: "-0.16px",
                  color: isStuckTie ? "var(--primary)" : "var(--danger)",
                }}
              >
                {isStuckTie ? "Confirm winner" : "End poll"}
              </span>
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
