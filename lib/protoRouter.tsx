"use client";

import { createContext, useContext } from "react";

export type NavDirection = "forward" | "backward";
export type LisboaTab = "Itinerary" | "Expenses" | "Balance";

type ProtoRouterValue = {
  navigate: (to: string, direction: NavDirection) => void;
  /** Swaps the currently-open modal screen for a different one *in place* — no new history entry, so
   * closing the new screen goes straight back to whatever was under the modal before, skipping the
   * screen this replaced. Used by Edit group → Group ready: Save shouldn't leave a way to land back on
   * the (now-stale) Edit group form by going back from the confirmation screen. */
  navigateReplacingModal: (to: string) => void;
  /** Lives here rather than as local state in LisboaScreen: the router only keeps the CURRENT screen
   * mounted, so navigating to Add event and back fully unmounts and remounts LisboaScreen — local
   * state would silently reset the selected tab back to the default every time. */
  lisboaTab: LisboaTab;
  setLisboaTab: (tab: LisboaTab) => void;
  /** Which itinerary item Edit activity should load — set right before navigating there (tapping a
   * card), for the same reason `lisboaTab` lives here: Edit activity fully remounts on every visit. */
  editingItemId: string | null;
  setEditingItemId: (id: string | null) => void;
  /** The group's display name, editable from Edit group — lives here for the same reason: that
   * screen fully unmounts on navigation, and LisboaScreen needs to keep showing the latest value. */
  groupName: string;
  setGroupName: (name: string) => void;
  /** The group's cover photo, editable from Edit group — shown on both the Lisboa screen's avatar and
   * the "Lisbon" card on Home, so it lives here rather than in either screen's own state. */
  groupCoverPhoto: string;
  setGroupCoverPhoto: (src: string) => void;
  /** Ids of the members added in the Edit group session that's about to open Group ready — set right
   * before navigating there, same reason as `editingItemId`: that screen fully remounts on every visit. */
  newlyInvitedMemberIds: string[];
  setNewlyInvitedMemberIds: (ids: string[]) => void;
};

export const ProtoRouterContext = createContext<ProtoRouterValue | null>(null);

export function useProtoRouter() {
  const ctx = useContext(ProtoRouterContext);
  if (!ctx) {
    throw new Error("useProtoRouter must be used within the (proto) route group layout");
  }
  return ctx;
}
