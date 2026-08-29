"use client";

import { useState } from "react";
import { StatusBar } from "../StatusBar";
import { ModalHeader } from "../ModalHeader";
import { PrimaryButton } from "../PrimaryButton";
import {
  MEMBERS,
  addMember,
  generateAvatarForName,
  memberHasExpenses,
  removeMember,
  renameMember,
  type Member,
} from "@/lib/trip";
import { useProtoRouter } from "@/lib/protoRouter";

/** An existing member's row — the name is always editable (renaming is allowed regardless of expense
 * history), but the remove button only renders at all once the member has no expenses tied to them
 * (as payer or in a split), per user feedback and the real Figma reference (node 642:8995): a member
 * with expenses already pinned to them can't be deleted, and isn't just shown a disabled control for
 * it — the control doesn't exist for that row. The name itself is a `contentEditable` span rather than
 * an `<input>` — an input's box always has some fixed/approximated width (even sized via the `size`
 * attribute, which only estimates from an average character width), while a `contentEditable` span is
 * exactly as wide as its real text, so "(Me)" sits flush after it with just a single space character,
 * reading as one continuous "Ari (Me)" instead of a gap. Committed on blur (not per keystroke) so
 * re-renders from unrelated edits elsewhere on this screen never fight the browser for the caret. */
function MemberRow({
  member,
  name,
  canRemove,
  onNameChange,
  onRemove,
}: {
  member: Member;
  name: string;
  canRemove: boolean;
  onNameChange: (value: string) => void;
  onRemove: () => void;
}) {
  return (
    <div className="flex items-center gap-2 py-3.5 w-full border-b" style={{ borderColor: "var(--border)" }}>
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
      <div className="flex-1 min-w-0 flex items-center">
        <span
          contentEditable
          suppressContentEditableWarning
          onBlur={(e) => onNameChange(e.currentTarget.textContent?.trim() || member.name)}
          className="text-content-high outline-none"
          style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
        >
          {name}
        </span>
        {member.isMe && (
          <span
            className="shrink-0 text-content-high"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
          >
            {" (Me)"}
          </span>
        )}
      </div>
      {canRemove && (
        <button type="button" aria-label="Remove participant" onClick={onRemove} className="shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/prototype/icons/x-mark-circle-mini.svg" alt="" className="w-5 h-5" />
        </button>
      )}
    </div>
  );
}

/** One row added by tapping "Add another participant" (node 7118:71735 in Figma) — always bordered,
 * since "Add another participant" itself is always the last (unbordered) row after it. Shows the
 * "Participant's name" placeholder until typed into; once a name is typed, an initial avatar appears
 * (color from `generateAvatarForName`), matching the existing members' rows. */
function NewParticipantRow({
  name,
  position,
  onChange,
  onRemove,
}: {
  name: string;
  position: number;
  onChange: (value: string) => void;
  onRemove: () => void;
}) {
  const trimmed = name.trim();
  const avatar = trimmed ? generateAvatarForName(trimmed, position) : null;

  return (
    <div className="flex items-center gap-2 py-3.5 w-full border-b" style={{ borderColor: "var(--border)" }}>
      {avatar && (
        <div
          className="flex items-center justify-center shrink-0 rounded-full"
          style={{ width: 24, height: 24, background: avatar.bg }}
        >
          <span style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 12, color: avatar.color }}>
            {avatar.letter}
          </span>
        </div>
      )}
      <input
        type="text"
        value={name}
        placeholder="Participant’s name"
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 min-w-0 bg-transparent text-content-high placeholder:text-content-medium outline-none"
        style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
      />
      <button type="button" aria-label="Remove participant" onClick={onRemove} className="shrink-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/prototype/icons/x-mark-circle-mini.svg" alt="" className="w-5 h-5" />
      </button>
    </div>
  );
}

/** "Edit group" screen (node 5403:65983) — a full screen reached with the "modal" slide-up-from-
 * bottom transition (registered in app/(proto)/layout.tsx), NOT a bottom-sheet overlay: it takes the
 * full phone height and has its own back-stack entry, matching every other "+"-reached screen (Add
 * event) rather than PickerSheet/CreatePollSheet's partial-height sheets. Reachable from three places
 * — "Modify" in Trip options, tapping the group name, tapping the avatar stack on /lisboa — all
 * treated as one interaction per a product discussion with the user (their own testing found a
 * "..."-only entry point unclear; this matches the WhatsApp/Telegram convention of the group's own
 * name+photo being the primary way into group info). The group name and cover photo are both wired up
 * for real (editable, persisted via the router context so they survive this screen unmounting on
 * navigation, and reflected back on both the Lisboa screen and the "Lisbon" card on Home); Dates and
 * Coin are shown with real data but left decorative — no spec yet for date-range editing or currency
 * selection. Adding a participant is a real, typeable input, matching node 7118:71735: tapping "Add
 * another participant" appends one bordered `NewParticipantRow` above that same link, rather than an
 * always-present trailing blank slot. On Save, every non-empty new-participant row is persisted into
 * `MEMBERS` for real (`addMember`) — being new, they simply aren't referenced by any past expense, so
 * `getNetBalances` (which starts every member at 0 and only moves it for expenses that mention them)
 * naturally leaves them unaffected by the trip's existing history, with no special-casing needed.
 * Existing members can always be renamed (draft names staged locally, committed via `renameMember` on
 * Save), but can only be *removed* when `memberHasExpenses` says they have none — per user feedback, a
 * member with expenses already pinned to them can't be deleted, and per the Figma reference for this
 * (node 642:8995) that means no remove button at all for that row, not a disabled one. If Save actually
 * added at least one real new participant, it hands off to `GroupReadyScreen` instead of going straight
 * back to the itinerary (`navigateReplacingModal`, not a normal forward nav — see that screen's own doc
 * comment for why); with no new participants added, Save still just goes back as before. */
export function EditGroupScreen() {
  const { groupName, setGroupName, groupCoverPhoto, setGroupCoverPhoto, navigateReplacingModal, setNewlyInvitedMemberIds } =
    useProtoRouter();
  const [draftName, setDraftName] = useState(groupName);
  const [draftCoverPhoto, setDraftCoverPhoto] = useState(groupCoverPhoto);
  const [memberNames, setMemberNames] = useState<Record<string, string>>(() =>
    Object.fromEntries(MEMBERS.map((m) => [m.id, m.name]))
  );
  const [removedMemberIds, setRemovedMemberIds] = useState<Set<string>>(new Set());
  const [newParticipants, setNewParticipants] = useState<string[]>([]);
  const canSave = draftName.trim() !== "";

  function updateNewParticipant(index: number, value: string) {
    setNewParticipants((prev) => {
      const next = [...prev];
      next[index] = value;
      return next;
    });
  }

  function removeNewParticipant(index: number) {
    setNewParticipants((prev) => prev.filter((_, i) => i !== index));
  }

  function handleSave() {
    setGroupName(draftName.trim());
    setGroupCoverPhoto(draftCoverPhoto);
    MEMBERS.forEach((member) => {
      const newName = memberNames[member.id]?.trim();
      if (newName && newName !== member.name) renameMember(member.id, newName);
    });
    removedMemberIds.forEach((id) => removeMember(id));
    const addedIds = newParticipants
      .map((name, index) => {
        const trimmed = name.trim();
        return trimmed ? addMember(trimmed, generateAvatarForName(trimmed, index)).id : null;
      })
      .filter((id): id is string => id !== null);

    if (addedIds.length > 0) {
      // Group ready replaces this screen in the modal layer (not a normal forward navigation) — Save
      // shouldn't leave a "back" path that lands on this now-stale form again.
      setNewlyInvitedMemberIds(addedIds);
      navigateReplacingModal("/lisboa/group-ready");
    } else {
      window.history.back();
    }
  }

  return (
    <div className="relative flex flex-col items-start w-full h-full bg-surface">
      <StatusBar />
      <ModalHeader title="Edit group" onClose={() => window.history.back()} />

      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-start gap-6 p-4 w-[360px]">
        <div className="flex flex-col items-start gap-3 w-full">
          <span
            className="text-content-medium"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
          >
            Title
          </span>
          <div className="flex gap-3 items-start w-full">
            <label className="relative shrink-0 cursor-pointer" style={{ width: 48, height: 48 }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={draftCoverPhoto}
                alt=""
                className="object-cover"
                style={{ width: 48, height: 48, borderRadius: 10 }}
              />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setDraftCoverPhoto(URL.createObjectURL(file));
                  e.target.value = "";
                }}
              />
            </label>
            <div className="relative flex-1 min-w-0">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                className="peer w-full rounded-[12px] pl-4 text-content-high outline-none"
                style={{
                  height: 48,
                  paddingRight: 40,
                  background: "var(--background)",
                  fontFamily: "var(--font-body)",
                  fontWeight: 500,
                  fontSize: 14,
                }}
              />
              {draftName && (
                <button
                  type="button"
                  aria-label="Clear title"
                  onClick={() => setDraftName("")}
                  className="absolute opacity-0 peer-focus:opacity-100"
                  style={{ right: 16, top: "50%", transform: "translateY(-50%)" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/prototype/icons/x-mark-circle-mini.svg" alt="" className="w-5 h-5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 w-full">
          <span
            className="text-content-medium"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
          >
            Dates
          </span>
          <div
            className="flex items-center gap-2 w-full rounded-[12px] px-4"
            style={{ height: 48, background: "var(--background)" }}
          >
            <span
              className="text-content-high"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
            >
              Mon, 7 Sep – Sun, 14 Sep
            </span>
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 w-full">
          <span
            className="text-content-medium"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
          >
            Coin
          </span>
          <div
            className="flex items-center gap-2 w-full rounded-[12px] px-4"
            style={{ height: 48, background: "var(--background)" }}
          >
            <span
              className="flex-1 text-content-high"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
            >
              Euro
            </span>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/prototype/icons/select-stepper.svg" alt="" style={{ width: 16, height: 16 }} />
          </div>
        </div>

        <div className="flex flex-col items-start gap-3 w-full">
          <span
            className="text-content-medium"
            style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
          >
            Participants
          </span>
          <div className="flex flex-col items-start w-full rounded-[12px] bg-background px-3.5">
            {MEMBERS.filter((member) => !removedMemberIds.has(member.id)).map((member) => (
              <MemberRow
                key={member.id}
                member={member}
                name={memberNames[member.id] ?? member.name}
                canRemove={!memberHasExpenses(member.id)}
                onNameChange={(value) => setMemberNames((prev) => ({ ...prev, [member.id]: value }))}
                onRemove={() => setRemovedMemberIds((prev) => new Set(prev).add(member.id))}
              />
            ))}
            {newParticipants.map((name, index) => (
              <NewParticipantRow
                key={index}
                name={name}
                position={index}
                onChange={(value) => updateNewParticipant(index, value)}
                onRemove={() => removeNewParticipant(index)}
              />
            ))}
            <div className="flex items-center py-3.5 w-full">
              <button
                type="button"
                onClick={() => setNewParticipants((prev) => [...prev, ""])}
                className="text-primary"
                style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px" }}
              >
                Add another participant
              </button>
            </div>
          </div>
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
    </div>
  );
}
