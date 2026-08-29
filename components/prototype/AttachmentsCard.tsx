"use client";

import { FlatCard } from "./FlatCard";
import type { Attachment } from "@/lib/trip";

const MAX_FILES = 3;

/** The "Attachments" card (files + note) shared by Add event and Edit activity — same source Figma
 * frame, so kept as one component instead of duplicating it in both screens. Controlled (state lives
 * in the parent screen) so Save can persist it onto the `ItineraryItem` and Event detail can show it
 * back. Each added file shows as a removable row with an image thumbnail or fallback icon, per the
 * "List standard" pattern (node 7017:49011), with a trailing "Add" row to add another, up to `MAX_FILES`. */
export function AttachmentsCard({
  note,
  onNoteChange,
  files,
  onAddFile,
  onRemoveFile,
}: {
  note: string;
  onNoteChange: (value: string) => void;
  files: Attachment[];
  onAddFile: (file: File) => void;
  onRemoveFile: (index: number) => void;
}) {
  const canAddMore = files.length < MAX_FILES;

  return (
    <FlatCard>
      {files.map((file, index) => (
        <div
          key={`${file.name}-${index}`}
          className="flex items-center gap-2 py-3.5 w-full border-b"
          style={{ borderColor: "var(--border)" }}
        >
          <div
            className="shrink-0 rounded-[3.4px] overflow-hidden bg-surface flex items-center justify-center"
            style={{ width: 24, height: 24 }}
          >
            {file.previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={file.previewUrl} alt="" className="w-full h-full object-cover" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src="/prototype/icons/image.svg" alt="" className="w-4 h-4" />
            )}
          </div>
          <span
            className="flex-1 min-w-0 truncate text-content-high"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
          >
            {file.name}
          </span>
          <button type="button" aria-label="Remove file" onClick={() => onRemoveFile(index)} className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/prototype/icons/x-mark-circle-mini.svg" alt="" className="w-5 h-5" />
          </button>
        </div>
      ))}

      {canAddMore && (
        <label
          className="flex items-center py-3.5 w-full border-b cursor-pointer"
          style={{ borderColor: "var(--border)" }}
        >
          <span
            className="flex-1 min-w-0 text-primary"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
          >
            Add file, photo or link....
          </span>
          <input
            type="file"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onAddFile(file);
              e.target.value = "";
            }}
          />
        </label>
      )}

      <input
        type="text"
        placeholder="Write a note"
        value={note}
        onChange={(e) => onNoteChange(e.target.value)}
        className="w-full bg-transparent text-content-high placeholder:text-content-medium outline-none py-3.5"
        style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
      />
    </FlatCard>
  );
}
