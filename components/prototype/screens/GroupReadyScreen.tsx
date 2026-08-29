"use client";

import { StatusBar } from "../StatusBar";
import { ModalHeader } from "../ModalHeader";
import { getMemberById } from "@/lib/trip";
import { useProtoRouter } from "@/lib/protoRouter";

/** "Your group is ready to use!" confirmation screen (node 7175:88291) — shown after Edit group's
 * Save actually added at least one real new participant (see `EditGroupScreen.handleSave`), instead of
 * going straight back to the itinerary. Reached via `navigateReplacingModal`, not a normal forward
 * navigation: it takes Edit group's place in the modal layer rather than stacking on top of it, so
 * "Close" or "Invite later" (both just `window.history.back()`) land directly back on the itinerary —
 * per the user's own spec, those are the only two things this screen can actually do. The "Participants
 * to invite" list shows exactly the members added in that Edit group session (`newlyInvitedMemberIds`,
 * router-context state for the same reason `editingItemId` is — this screen fully remounts on every
 * visit), each with the same real avatar they were already shown with while being typed in. The
 * WhatsApp / QR code / Share buttons have no real integration anywhere in this prototype (no share
 * sheet, no messaging, no QR generation), so — same as a few other not-yet-specified actions elsewhere
 * (e.g. Balance's "Share balance") — they render exactly as designed but stay visual-only. */
export function GroupReadyScreen() {
  const { newlyInvitedMemberIds } = useProtoRouter();
  const invitees = newlyInvitedMemberIds.map((id) => getMemberById(id)).filter((m): m is NonNullable<typeof m> => !!m);

  function backToItinerary() {
    window.history.back();
  }

  return (
    <div className="relative flex flex-col items-center w-full h-full bg-surface">
      <StatusBar />
      <ModalHeader title="" onClose={backToItinerary} />

      <div className="relative flex items-center justify-center w-full" style={{ height: 64 }}>
        <div
          className="flex items-center justify-center rounded-full"
          style={{ width: 64, height: 64, background: "var(--primary-tint)" }}
        >
          <span style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: "20.3px", lineHeight: "29px" }}>✅</span>
        </div>
      </div>

      <div className="flex flex-col items-center gap-1 py-2 w-full" style={{ paddingLeft: 32, paddingRight: 32 }}>
        <p
          className="text-content-high text-center w-full"
          style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, lineHeight: "24px", letterSpacing: "-0.16px" }}
        >
          Your group is ready to use!
        </p>
        <p
          className="text-content-medium text-center w-full"
          style={{ fontFamily: "var(--font-body)", fontWeight: 400, fontSize: 14, lineHeight: "20px" }}
        >
          Invite new participants by sending them a message with the invitation link or show them an invitation QR code
        </p>
      </div>

      <div className="flex flex-col items-start gap-3 p-4 w-[360px]">
        <span
          className="text-content-medium"
          style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 14, lineHeight: "20px", letterSpacing: "-0.14px" }}
        >
          Participants to invite
        </span>
        <div
          className="flex flex-col items-start w-full rounded-[12px] border px-3.5"
          style={{ borderColor: "var(--border)", background: "var(--background)" }}
        >
          {invitees.map((member, i) => (
            <div
              key={member.id}
              className={`flex items-center gap-2 w-full py-3.5 ${i < invitees.length - 1 ? "border-b" : ""}`}
              style={i < invitees.length - 1 ? { borderColor: "var(--border)" } : undefined}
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
              </span>
            </div>
          ))}
        </div>
        <p
          className="text-content-medium w-full"
          style={{ fontFamily: "var(--font-body)", fontWeight: 400, fontSize: 14, lineHeight: "20px" }}
        >
          Participants can view the events on the itinerary and the costs. They can also add their own events
        </p>
      </div>

      <div className="absolute left-4 flex flex-col items-center gap-4" style={{ bottom: 24 }}>
        <div className="flex gap-2 items-start" style={{ width: 328 }}>
          <button
            type="button"
            className="flex-1 flex items-center justify-center gap-2 rounded-[100px] bg-primary"
            style={{ height: 48, paddingLeft: 16, paddingRight: 16 }}
          >
            <span
              className="text-content-oncolor whitespace-nowrap"
              style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, lineHeight: "24px", letterSpacing: "-0.16px" }}
            >
              Whats App
            </span>
          </button>
          <button
            type="button"
            aria-label="Show invitation QR code"
            className="flex items-center justify-center shrink-0 rounded-full bg-primary"
            style={{ width: 48, height: 48 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/prototype/icons/qr-code.svg" alt="" className="w-6 h-6" />
          </button>
          <button
            type="button"
            aria-label="Share invitation"
            className="flex items-center justify-center shrink-0 rounded-full bg-primary"
            style={{ width: 48, height: 48 }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/prototype/icons/share-white.svg" alt="" className="w-6 h-6" />
          </button>
        </div>
        <button
          type="button"
          onClick={backToItinerary}
          className="text-primary"
          style={{ fontFamily: "var(--font-body)", fontWeight: 500, fontSize: 16, lineHeight: "24px", letterSpacing: "-0.16px" }}
        >
          Invite later
        </button>
      </div>
    </div>
  );
}
