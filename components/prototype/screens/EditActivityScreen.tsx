"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { StatusBar } from "../StatusBar";
import { ModalHeader } from "../ModalHeader";
import { SectionHeading } from "../SectionHeading";
import { TextField } from "../TextField";
import { AttachmentChip } from "../AttachmentChip";
import { DateTimeField } from "../DateTimeField";
import { FlatCard } from "../FlatCard";
import { AttachmentsCard } from "../AttachmentsCard";
import { AddExpenseSheet } from "../AddExpenseSheet";
import { PrimaryButton } from "../PrimaryButton";
import { PickerSheet } from "../PickerSheet";
import {
  addExpense,
  formatCurrency,
  getExpensesForItineraryItem,
  getItineraryItemById,
  getPayerLabel,
  pickEmojiForTitle,
  updateItineraryItem,
  type Attachment,
} from "@/lib/trip";
import { useProtoRouter } from "@/lib/protoRouter";

/** Opened by tapping an existing card in the Itinerary tab (real content from Figma via MCP, node
 * 7042:56654) — same fields as Add event's Activity tab, pre-filled from the tapped item. Uses the
 * same "modal" slide-up transition and close "X" as Add event now, per user request, even though it's
 * reached by drilling into content rather than a "+" button — the only remaining difference is an
 * "Attachments" section with no leading icons (vs. Add event's separate icon-led action rows). The
 * Poll chip only ever shows here as a non-interactive "Completed" status (never "Poll", since you
 * can't attach a poll to an event that already exists) — and only when `item.poll` is set, i.e. this
 * item started as a poll in Add event and later closed (winning option → this item's title/emoji, see
 * `closePoll` in lib/trip.ts); a regular event shows no second chip at all. You can only ever reach
 * this screen for a poll-originated item once it's closed — an open one renders as the interactive
 * `PollCard` in the Itinerary tab instead of a tappable row, so `item.poll` being set here always means
 * `status === "closed"` in practice. "Add an expense" now opens a real `AddExpenseSheet`, listing this
 * event's own expenses above it (`getExpensesForItineraryItem`) — same pattern as Event detail's own
 * Expenses card. Items whose `type` is "stay" or "transport" (the flight and hotel-checkin seed items —
 * per user request) skip this whole form and show "No design for this type of event yet." instead — its
 * own copy, distinct from Add event's own Stay/Transport tabs ("No design for this tab yet."), per a
 * follow-up correction. There's no real edit form built for those event types yet, and this screen's
 * fields (Direction, a generic Title) don't actually apply to them. */
export function EditActivityScreen() {
  const { editingItemId } = useProtoRouter();
  const item = editingItemId ? getItineraryItemById(editingItemId) : undefined;

  const [title, setTitle] = useState(item?.title ?? "");
  const [time, setTime] = useState(item?.time ?? "00:00");
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showExpenseSheet, setShowExpenseSheet] = useState(false);
  const [note, setNote] = useState(item?.note ?? "");
  const [files, setFiles] = useState<Attachment[]>(item?.attachments ?? []);
  const [hour, minute] = time.split(":");
  // getExpensesForItineraryItem reads the live EXPENSES array directly (not React state), so this
  // tick just forces a re-render after adding one — same pattern as the Itinerary tab's PollCard.
  const [, forceRerender] = useState(0);

  function addFile(file: File) {
    const isImage = file.type.startsWith("image/");
    setFiles((prev) => [...prev, { name: file.name, previewUrl: isImage ? URL.createObjectURL(file) : null }]);
  }

  if (!item) {
    return (
      <div className="relative flex flex-col items-start w-full h-full bg-surface">
        <StatusBar />
        <ModalHeader title="Edit activity" onClose={() => window.history.back()} />
      </div>
    );
  }

  if (item.type === "stay" || item.type === "transport") {
    return (
      <div className="relative flex flex-col items-start w-full h-full bg-surface">
        <StatusBar />
        <ModalHeader title="Edit activity" onClose={() => window.history.back()} />
        <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center p-4 w-[360px]">
          <p className="text-content-medium w-full text-center pt-8" style={{ fontFamily: "var(--font-body)", fontSize: 14 }}>
            No design for this type of event yet.
          </p>
        </div>
        <div className="absolute left-4 right-4" style={{ bottom: 24 }}>
          <PrimaryButton disabled>Save</PrimaryButton>
        </div>
      </div>
    );
  }

  const expenses = getExpensesForItineraryItem(item.id);
  const canSave = title.trim() !== "";

  function handleSave() {
    updateItineraryItem(item!.id, {
      title: title.trim(),
      emoji: pickEmojiForTitle(title),
      time: time !== "00:00" ? time : undefined,
      note: note.trim() || undefined,
      attachments: files.length > 0 ? files : undefined,
    });
    window.history.back();
  }

  return (
    <div className="relative flex flex-col items-start w-full h-full bg-surface">
      <StatusBar />
      <ModalHeader title="Edit activity" onClose={() => window.history.back()} />

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center gap-6 p-4 w-[360px]">
        <div className="flex flex-col items-start gap-3 w-full">
          <TextField label="Title" placeholder="For example, going diving" value={title} onChange={setTitle} />

          <div className="flex gap-3 items-start">
            <AttachmentChip icon="/prototype/icons/action-map-pin.svg" label="Direction" />
            {item.poll && <AttachmentChip icon="/prototype/icons/action-poll.svg" label="Completed" />}
          </div>
        </div>

        <div className="flex gap-2 items-end w-full">
          <div className="flex-1 min-w-0 flex flex-col items-start gap-3">
            <SectionHeading label="Date" />
            <DateTimeField value="9 Sep" showStepper={false} />
          </div>
          <div className="flex-1 min-w-0">
            <DateTimeField
              value={time}
              muted={time === "00:00"}
              onClick={() => setShowTimePicker(true)}
              showStepper={false}
            />
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 w-full">
          <SectionHeading label="Expenses" />
          <FlatCard>
            {expenses.map((expense) => (
              <div
                key={expense.id}
                className="flex items-center gap-2 py-3.5 w-full border-b"
                style={{ borderColor: "var(--border)" }}
              >
                <div className="flex-1 min-w-0 flex flex-col items-start">
                  <p
                    className="text-content-high w-full"
                    style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                  >
                    {expense.title}
                  </p>
                  <p
                    className="text-content-medium w-full"
                    style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, lineHeight: "16px", letterSpacing: "-0.12px" }}
                  >
                    {getPayerLabel(expense.paidBy)}
                  </p>
                </div>
                <p
                  className="text-content-medium whitespace-nowrap shrink-0"
                  style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
                >
                  {formatCurrency(expense.amount)}
                </p>
              </div>
            ))}
            <div className="flex items-center py-3.5 w-full">
              <button
                type="button"
                onClick={() => setShowExpenseSheet(true)}
                className="text-primary"
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
              >
                Add an expense
              </button>
            </div>
          </FlatCard>
        </div>

        <div className="flex flex-col items-start gap-3 w-full">
          <SectionHeading label="Attachments" />
          <AttachmentsCard
            note={note}
            onNoteChange={setNote}
            files={files}
            onAddFile={addFile}
            onRemoveFile={(index) => setFiles((prev) => prev.filter((_, i) => i !== index))}
          />
        </div>

        {/* Reserves space so content can scroll clear of the floating Save button below — 72px is
            the button's own height (48) plus its bottom offset (24), not just its height. */}
        <div className="shrink-0 w-full" style={{ height: 72 }} aria-hidden="true" />
      </div>

      <div className="absolute left-4 right-4" style={{ bottom: 24 }}>
        <PrimaryButton onClick={handleSave} disabled={!canSave}>
          Save
        </PrimaryButton>
      </div>

      <AnimatePresence>
        {showTimePicker && (
          <PickerSheet
            key="time-picker"
            title="Change time"
            hour={hour}
            minute={minute}
            onConfirm={(h, m) => setTime(`${h}:${m}`)}
            onClose={() => setShowTimePicker(false)}
          />
        )}
        {showExpenseSheet && (
          <AddExpenseSheet
            key="add-expense"
            onSave={(expense) => {
              addExpense({
                ...expense,
                itineraryItemId: item.id,
                group: item.group,
                emoji: pickEmojiForTitle(expense.title),
              });
              forceRerender((n) => n + 1);
            }}
            onClose={() => setShowExpenseSheet(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
