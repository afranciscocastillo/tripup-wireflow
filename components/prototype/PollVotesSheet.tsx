"use client";

import { motion } from "framer-motion";
import { MEMBERS, ME_ID, closePoll, type Member, type ItineraryItem } from "@/lib/trip";

// Same gentle decelerate curve/duration as every other bottom sheet in the app (CreatePollSheet,
// PickerSheet, GroupActionsSheet), so this one eases in exactly the same way.
const SHEET_TRANSITION = { duration: 0.42, ease: [0.22, 1, 0.36, 1] as const };

type Row = { kind: "option"; option: string; count: number } | { kind: "voter"; member: Member };

/** "Poll votes" bottom sheet, opened from `PollCard`'s "View votes" — shows exactly who voted for
 * which option, per user request (following WhatsApp's "Poll votes" pattern), since the card's own
 * inline avatar stack per option doesn't scale once a group gets big. "End poll" now lives here
 * instead of on the card itself — per a follow-up design discussion, it's an infrequent,
 * organizer-only action, better placed next to the detail that actually informs the decision (who
 * hasn't voted yet) than competing for space on every poll row in the Itinerary list.
 *
 * Styled per user request to match Create poll's own "Modal Mobile" component (a real Figma node) —
 * the question and options both sit in a bordered `border-[var(--border)]` white box (no shadow),
 * same as Create poll's Question field and Options list, rather than the separate drop-shadow cards
 * this sheet first shipped with. */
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

  function handleEndPoll() {
    closePoll(item.id);
    onChanged();
    onClose();
  }

  const rows: Row[] = poll.options.flatMap((option, index) => {
    const voters = MEMBERS.filter((m) => poll.votes[m.id] === index);
    return [
      { kind: "option" as const, option, count: voters.length },
      ...voters.map((member) => ({ kind: "voter" as const, member })),
    ];
  });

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
        className="relative flex flex-col items-start gap-4 w-full bg-background overflow-hidden"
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
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, lineHeight: "24px", letterSpacing: "-0.16px" }}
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

        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-start gap-6 w-full">
          <div className="flex flex-col items-start gap-3 w-full">
            <span
              className="text-content-medium"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
            >
              Question
            </span>
            <div
              className="flex items-center w-full rounded-[12px] border px-4"
              style={{ height: 48, borderColor: "var(--border)", background: "var(--background)" }}
            >
              <span
                className="text-content-high"
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
              >
                {poll.question}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-start gap-3 w-full">
            <span
              className="text-content-medium"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
            >
              Options
            </span>
            <div
              className="flex flex-col items-start w-full rounded-[12px] border px-3.5"
              style={{ borderColor: "var(--border)", background: "var(--background)" }}
            >
              {rows.map((row, i) => {
                const isLast = i === rows.length - 1;
                const border = isLast ? "" : "border-b";
                const borderStyle = isLast ? undefined : { borderColor: "var(--border)" };

                if (row.kind === "option") {
                  return (
                    <div
                      key={`option-${row.option}`}
                      className={`flex items-center justify-between w-full py-3.5 ${border}`}
                      style={borderStyle}
                    >
                      <span
                        className="text-content-high"
                        style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                      >
                        {row.option}
                      </span>
                      <span
                        className="text-content-medium shrink-0"
                        style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                      >
                        {row.count} {row.count === 1 ? "vote" : "votes"}
                      </span>
                    </div>
                  );
                }

                const member = row.member;
                return (
                  <div key={member.id} className={`flex items-center gap-2 py-3.5 w-full ${border}`} style={borderStyle}>
                    {member.avatar.type === "photo" ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={member.avatar.src}
                        alt=""
                        className="shrink-0 rounded-full object-cover"
                        style={{ width: 24, height: 24 }}
                      />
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
                );
              })}
            </div>
          </div>
        </div>

        {/* Ari is always "us"/the organizer in this single-user prototype, so End poll has no
            visibility check. Separated from the votes list with its own top border, since it's a
            distinct, more consequential action than just another row of detail. */}
        {!closed && (
          <div className="flex flex-col items-start w-full pt-4 border-t" style={{ borderColor: "var(--border)" }}>
            <button
              type="button"
              onClick={handleEndPoll}
              className="flex items-center justify-center w-full rounded-[100px]"
              style={{ height: 40, background: "var(--primary-tint)" }}
            >
              <span
                className="text-primary"
                style={{ fontFamily: "var(--font-manrope)", fontWeight: 600, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
              >
                End poll
              </span>
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
}
