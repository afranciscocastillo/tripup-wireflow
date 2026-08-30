"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, Variants } from "framer-motion";
import { PhoneFrame } from "@/components/prototype/PhoneFrame";
import { AboutTestPanel } from "@/components/AboutTestPanel";
import { HomeScreen } from "@/components/prototype/screens/HomeScreen";
import { LisboaScreen } from "@/components/prototype/screens/LisboaScreen";
import { AddEventScreen } from "@/components/prototype/screens/AddEventScreen";
import { AddExpenseScreen } from "@/components/prototype/screens/AddExpenseScreen";
import { EditActivityScreen } from "@/components/prototype/screens/EditActivityScreen";
import { EventDetailScreen } from "@/components/prototype/screens/EventDetailScreen";
import { EditGroupScreen } from "@/components/prototype/screens/EditGroupScreen";
import { GroupReadyScreen } from "@/components/prototype/screens/GroupReadyScreen";
import { BalanceScreen } from "@/components/prototype/screens/BalanceScreen";
import { ProtoRouterContext, type LisboaTab, type NavDirection } from "@/lib/protoRouter";

const SCREENS: Record<string, React.ComponentType> = {
  "/": HomeScreen,
  "/lisboa": LisboaScreen,
  "/lisboa/add-event": AddEventScreen,
  "/lisboa/add-expense": AddExpenseScreen,
  "/lisboa/event-detail": EventDetailScreen,
  "/lisboa/edit-activity": EditActivityScreen,
  "/lisboa/edit-group": EditGroupScreen,
  "/lisboa/group-ready": GroupReadyScreen,
  "/lisboa/balance-detail": BalanceScreen,
};

// Depth in the "base" (push) navigation stack — deeper screens always paint above shallower ones,
// regardless of which one is "entering" vs "exiting" in a given transition. Without this, going back
// would briefly show the returning screen on top of the one sliding away, instead of underneath it.
// Modal-kind screens don't need an entry here — see the layering note above the render below.
const SCREEN_DEPTH: Record<string, number> = {
  "/": 0,
  "/lisboa": 1,
  "/lisboa/event-detail": 2,
  "/lisboa/balance-detail": 2,
};

type TransitionKind = "push" | "modal";

// "push" (default): the classic iOS stack transition — see pushVariants below.
// "modal": the screen slides up from the bottom over the base screen, which stays completely static
// underneath (see the base/modal split in the render below) — like a bottom sheet, but full-height.
// Used for screens reached via a "+" button, or drilling in from a place the user should be able to
// back out of without losing their spot (e.g. editing).
const SCREEN_TRANSITION: Record<string, TransitionKind> = {
  "/lisboa/add-event": "modal",
  "/lisboa/add-expense": "modal",
  "/lisboa/edit-group": "modal",
  "/lisboa/edit-activity": "modal",
  "/lisboa/group-ready": "modal",
  // Balance detail is deliberately NOT here (falls through to the "push" default) — per user request,
  // it should slide in from the right like Event detail, not up from the bottom like the "+"/editing
  // screens above.
};

// Where a modal-kind screen's "base" screen is, for the (rare) case of loading directly into a modal
// URL — there's no prior navigation to have set the base from. Not used for normal in-app navigation:
// opening a modal never touches the base at all (see below), so this is purely a first-load fallback.
const MODAL_PARENT: Record<string, string> = {
  "/lisboa/add-event": "/lisboa",
  "/lisboa/add-expense": "/lisboa",
  "/lisboa/edit-group": "/lisboa",
  "/lisboa/edit-activity": "/lisboa/event-detail",
  "/lisboa/group-ready": "/lisboa",
};

const EASE_IN_OUT = [0.42, 0, 0.58, 1] as const;
// Softer decelerate curve for modal screens — slower and less snappy than the push transition, so
// they ease into place gently instead of arriving abruptly.
const EASE_GENTLE = [0.22, 1, 0.36, 1] as const;
const PUSH_TRANSITION = { duration: 0.32, ease: EASE_IN_OUT };
const MODAL_TRANSITION = { duration: 0.42, ease: EASE_GENTLE };

// Base (push) screens and modal screens are rendered as two independent layers, each with its own
// AnimatePresence, instead of one shared stack. This is deliberate: an earlier version treated a
// modal opening as the base screen "exiting" (with a zero-distance, same-duration animation meant to
// keep it mounted and visible underneath) — but Framer Motion resolves a from-equals-to animation
// immediately regardless of the specified duration, so the base screen actually unmounted well before
// the modal finished sliding up, flashing the phone's bare white background through the gap. Splitting
// into two layers sidesteps the problem by construction: the base layer simply never re-renders or
// animates when a modal opens or closes over it, so there's nothing to race.
const pushVariants: Variants = {
  enter: (dir: NavDirection) => ({ x: dir === "forward" ? "100%" : "-30%", y: 0, transition: PUSH_TRANSITION }),
  center: { x: 0, y: 0, transition: PUSH_TRANSITION },
  exit: (dir: NavDirection) => ({ x: dir === "forward" ? "-30%" : "100%", y: 0, transition: PUSH_TRANSITION }),
};

const modalVariants: Variants = {
  enter: { x: 0, y: "100%", transition: MODAL_TRANSITION },
  center: { x: 0, y: 0, transition: MODAL_TRANSITION },
  exit: { x: 0, y: "100%", transition: MODAL_TRANSITION },
};

export default function ProtoLayout() {
  const initialPathname = usePathname();
  const initialIsModal = SCREEN_TRANSITION[initialPathname] === "modal";
  const [basePath, setBasePath] = useState(initialIsModal ? (MODAL_PARENT[initialPathname] ?? "/") : initialPathname);
  const [modalPath, setModalPath] = useState<string | null>(initialIsModal ? initialPathname : null);
  const [direction, setDirection] = useState<NavDirection>("forward");
  const [lisboaTab, setLisboaTab] = useState<LisboaTab>("Itinerary");
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [groupName, setGroupName] = useState("Lisbon");
  const [groupCoverPhoto, setGroupCoverPhoto] = useState("/prototype/images/lisbon-cover.jpg");
  const [newlyInvitedMemberIds, setNewlyInvitedMemberIds] = useState<string[]>([]);
  const modalPathRef = useRef(modalPath);

  useEffect(() => {
    modalPathRef.current = modalPath;
  }, [modalPath]);

  const navigate = useCallback((to: string, dir: NavDirection) => {
    setDirection(dir);
    window.history.pushState({}, "", to);
    if (SCREEN_TRANSITION[to] === "modal") {
      setModalPath(to); // base stays untouched — nothing to animate or race there.
    } else {
      setModalPath(null);
      setBasePath(to);
    }
  }, []);

  const navigateReplacingModal = useCallback((to: string) => {
    window.history.replaceState({}, "", to);
    setModalPath(to);
  }, []);

  useEffect(() => {
    function onPopState() {
      setDirection("backward");
      if (modalPathRef.current !== null) {
        // Closing a modal reveals the base screen exactly as it was — it was never touched.
        setModalPath(null);
      } else {
        setBasePath(window.location.pathname);
      }
    }
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const BaseScreen = SCREENS[basePath] ?? HomeScreen;
  const ModalScreen = modalPath ? SCREENS[modalPath] : null;

  return (
    <ProtoRouterContext.Provider
      value={{
        navigate,
        navigateReplacingModal,
        lisboaTab,
        setLisboaTab,
        editingItemId,
        setEditingItemId,
        groupName,
        setGroupName,
        groupCoverPhoto,
        setGroupCoverPhoto,
        newlyInvitedMemberIds,
        setNewlyInvitedMemberIds,
      }}
    >
      <main
        className="min-h-screen w-full bg-surface flex items-center justify-center py-12 px-4"
        style={
          {
            // Shrinks the phone mockup (PhoneFrame.tsx) to fit real mobile viewports, which are
            // almost always shorter (and often narrower) than its native 380×872 size — resolves to
            // 1 (no-op) whenever the viewport is roomy, like this component's own desktop preview.
            // The 96px/32px below must match this element's own py-12/px-4 padding.
            "--phone-scale": "min(1, calc((100dvh - 96px) / 872px), calc((100dvw - 32px) / 380px))",
          } as CSSProperties
        }
      >
        <div className="w-fit">
          <PhoneFrame>
            <AnimatePresence initial={false} custom={direction} mode="sync">
              <motion.div
                key={basePath}
                custom={direction}
                variants={pushVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="absolute inset-0 w-full h-full"
                style={{ zIndex: SCREEN_DEPTH[basePath] ?? 0 }}
              >
                <BaseScreen />
              </motion.div>
            </AnimatePresence>

            {/* Separate layer, always painted above the base screen — a modal opening/closing never
                causes the base layer above to re-render or animate. */}
            <AnimatePresence>
              {ModalScreen && (
                <motion.div
                  key={modalPath}
                  variants={modalVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0 w-full h-full"
                  style={{ zIndex: 10 }}
                >
                  <ModalScreen />
                </motion.div>
              )}
            </AnimatePresence>
          </PhoneFrame>
        </div>
        <AboutTestPanel />
      </main>
    </ProtoRouterContext.Provider>
  );
}
