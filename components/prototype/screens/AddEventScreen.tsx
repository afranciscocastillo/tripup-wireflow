"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { StatusBar } from "../StatusBar";
import { ModalHeader } from "../ModalHeader";
import { SegmentedTabs } from "../SegmentedTabs";
import { SectionHeading } from "../SectionHeading";
import { TextField } from "../TextField";
import { AttachmentChip } from "../AttachmentChip";
import { DateTimeField } from "../DateTimeField";
import { FlatCard } from "../FlatCard";
import { AttachmentsCard } from "../AttachmentsCard";
import { AddExpenseSheet } from "../AddExpenseSheet";
import { PrimaryButton } from "../PrimaryButton";
import { PickerSheet } from "../PickerSheet";
import { CreatePollSheet } from "../CreatePollSheet";
import {
  addExpense,
  addItineraryItem,
  formatCurrency,
  getPayerLabel,
  pickEmojiForTitle,
  type Attachment,
} from "@/lib/trip";

const TABS = ["Activity", "Stay", "Transport"] as const;
type Tab = (typeof TABS)[number];

/** A draft expense entered before the event itself exists — it has no real id or itineraryItemId
 * yet, so it's just held in local state and only turned into a real `Expense` (via `addExpense`) once
 * `handleSaveEvent` has a real item id to attach it to, same pattern as this screen's own note/files. */
type DraftExpense = { title: string; amount: number; paidBy: string; splitBetween: string[] };

export function AddEventScreen() {
  const [tab, setTab] = useState<Tab>("Activity");
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("00:00");
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showPollSheet, setShowPollSheet] = useState(false);
  const [pollQuestion, setPollQuestion] = useState("");
  const [pollOptions, setPollOptions] = useState(["", ""]);
  const [pollSaved, setPollSaved] = useState(false);
  const [note, setNote] = useState("");
  const [files, setFiles] = useState<Attachment[]>([]);
  const [showExpenseSheet, setShowExpenseSheet] = useState(false);
  const [draftExpenses, setDraftExpenses] = useState<DraftExpense[]>([]);
  const [hour, minute] = time.split(":");

  function addFile(file: File) {
    const isImage = file.type.startsWith("image/");
    setFiles((prev) => [...prev, { name: file.name, previewUrl: isImage ? URL.createObjectURL(file) : null }]);
  }

  const pollOptionCount = pollOptions.filter((option) => option.trim() !== "").length;

  function handlePollSave(question: string, options: string[]) {
    setPollQuestion(question);
    setPollOptions(options);
    setPollSaved(true);
    setTitle(question);
  }

  const canSaveEvent = title.trim() !== "";

  function handleSaveEvent() {
    // A poll-created event starts open — the Itinerary tab renders it as the interactive PollCard
    // (voting UI) instead of a regular row until the poll closes and a winning option becomes its
    // real title/emoji (see `closePoll` in lib/trip.ts). Until then, `title` is just the question.
    const newItem = addItineraryItem({
      emoji: pickEmojiForTitle(title),
      title: title.trim(),
      time: time !== "00:00" ? time : undefined,
      group: "Today",
      note: note.trim() || undefined,
      attachments: files.length > 0 ? files : undefined,
      poll: pollSaved
        ? {
            question: pollQuestion,
            options: pollOptions.filter((option) => option.trim() !== ""),
            votes: {},
            status: "open",
          }
        : undefined,
    });
    // Draft expenses only get a real id (and get attached to this event) once the event itself has one.
    for (const draft of draftExpenses) {
      addExpense({ ...draft, itineraryItemId: newItem.id, group: newItem.group, emoji: pickEmojiForTitle(draft.title) });
    }
    window.history.back();
  }

  return (
    <div className="relative flex flex-col items-start w-full h-full bg-surface">
      <StatusBar />
      <ModalHeader title="Add event" onClose={() => window.history.back()} />

      <div className="flex flex-col items-center px-4 py-2 w-[360px]">
        <SegmentedTabs tabs={TABS} active={tab} onChange={(next) => setTab(next as Tab)} layoutId="add-event-tabs-bg" />
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center gap-6 p-4 w-[360px]">
        {tab === "Activity" ? (
          <>
            <div className="flex flex-col items-start gap-3 w-full">
              <TextField
                label="Title"
                placeholder="For example, going diving"
                value={title}
                onChange={setTitle}
              />

              <div className="flex gap-3 items-start">
                <AttachmentChip icon="/prototype/icons/action-map-pin.svg" label="Direction" />
                <AttachmentChip
                  icon="/prototype/icons/action-poll.svg"
                  label={pollSaved ? `${pollOptionCount} options` : "Poll"}
                  onClick={() => setShowPollSheet(true)}
                />
              </div>
            </div>

            <div className="flex gap-2 items-end w-full">
              <div className="flex-1 min-w-0 flex flex-col items-start gap-3">
                <SectionHeading label="Date" />
                <DateTimeField value="9 Sep" />
              </div>
              <div className="flex-1 min-w-0">
                <DateTimeField
                  value={time}
                  muted={time === "00:00"}
                  onClick={() => setShowTimePicker(true)}
                />
              </div>
            </div>

            <div className="flex flex-col items-start gap-3 w-full">
              <SectionHeading label="Expenses" />
              <FlatCard>
                {draftExpenses.map((expense, index) => (
                  <div
                    key={index}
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
          </>
        ) : (
          <p
            className="text-content-medium w-full text-center pt-8"
            style={{ fontFamily: "var(--font-body)", fontSize: 14 }}
          >
            No design for this tab yet.
          </p>
        )}
      </div>

      <div className="absolute left-4 right-4" style={{ bottom: 24 }}>
        <PrimaryButton onClick={handleSaveEvent} disabled={!canSaveEvent}>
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
      </AnimatePresence>

      <AnimatePresence>
        {showPollSheet && (
          <CreatePollSheet
            key="create-poll"
            initialQuestion={pollQuestion}
            initialOptions={pollOptions}
            onSave={handlePollSave}
            onClose={() => setShowPollSheet(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showExpenseSheet && (
          <AddExpenseSheet
            key="add-expense"
            onSave={(expense) => setDraftExpenses((prev) => [...prev, expense])}
            onClose={() => setShowExpenseSheet(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
