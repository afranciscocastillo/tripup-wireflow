"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { StatusBar } from "../StatusBar";
import { DetailHeader } from "../DetailHeader";
import { GroupActionsSheet } from "../GroupActionsSheet";
import { SegmentedTabs } from "../SegmentedTabs";
import { SectionHeading } from "../SectionHeading";
import { ListItem } from "../ListItem";
import { Card as ListCard } from "../Card";
import { ExpenseSummary } from "../ExpenseSummary";
import { ExpenseItem } from "../ExpenseItem";
import { BalanceSummaryCard } from "../BalanceSummaryCard";
import { BalanceItem } from "../BalanceItem";
import { AvatarStack } from "../AvatarStack";
import { PollCard } from "../PollCard";
import { PollVotesSheet } from "../PollVotesSheet";
import { FloatingActionButton } from "../FloatingActionButton";
import { useProtoRouter, type LisboaTab } from "@/lib/protoRouter";
import {
  EXPENSES,
  ITINERARY_ITEMS,
  ME_ID,
  MEMBERS,
  formatCurrency,
  getExpenseDescription,
  getItineraryItemById,
  getMemberById,
  getMemberShare,
  getNetBalances,
  getPayerLabel,
  getTotalExpenses,
  groupExpenses,
  groupItineraryItems,
  simplifyDebts,
} from "@/lib/trip";

const TABS: readonly LisboaTab[] = ["Itinerary", "Expenses", "Balance"];

function ItineraryTab() {
  const { navigate, setEditingItemId } = useProtoRouter();
  // ITINERARY_ITEMS is a plain mutable array, not React state — voting/closing a poll mutates it
  // directly (lib/trip.ts), so this tab needs its own re-render trigger to reflect that immediately
  // instead of waiting for an unrelated navigation to remount the screen.
  const [, forceRerender] = useState(0);
  // Now that the itinerary reads oldest-first (Today last), Today would otherwise start scrolled out
  // of view on a trip with much history — auto-scroll to it so reopening the tab still lands you on
  // today by default, per user request. Scrolls the container to its true max scrollTop (not
  // `todayRef.current.scrollIntoView({ block: "start" })`, which aligns Today's *top* edge to the
  // viewport and ignores whatever sits below it) — Today is always the last group now, so this lands on
  // exactly the same place. A ResizeObserver (not a `[rerenderTick, ITINERARY_ITEMS.length]`-dependency
  // effect, tried first) so it re-settles the scroll position whenever the group's box actually changes
  // size, for any reason — a vote/close/new item, a font swap, anything — not just the specific React
  // state changes an earlier version knew to list as deps.
  const todayRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const group = todayRef.current;
    const container = group?.parentElement ?? null;
    if (!group || !container) return;
    let raf = 0;
    const scrollToBottom = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        container.scrollTop = container.scrollHeight;
      });
    };
    const observer = new ResizeObserver(scrollToBottom);
    observer.observe(group);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, []);
  // Which poll's "View votes" sheet is open, if any — lives here (not inside PollCard) so the sheet
  // renders at the same tree level as every other sheet reached from a card tap, rather than nested
  // inside an individual list row.
  const [viewingVotesItemId, setViewingVotesItemId] = useState<string | null>(null);
  const viewingVotesItem = viewingVotesItemId ? getItineraryItemById(viewingVotesItemId) : undefined;

  function openItem(id: string) {
    setEditingItemId(id);
    navigate("/lisboa/event-detail", "forward");
  }

  return (
    <>
      {groupItineraryItems(ITINERARY_ITEMS).map(({ group, items }) => (
        <div key={group} ref={group === "Today" ? todayRef : undefined} className="flex flex-col items-start gap-3 w-[328px]">
          <SectionHeading label={group} />
          {items.map((item) =>
            item.poll && item.poll.status !== "closed" ? (
              <PollCard
                key={item.id}
                item={item}
                onChange={() => forceRerender((n) => n + 1)}
                onViewVotes={() => setViewingVotesItemId(item.id)}
              />
            ) : (
              <ListCard key={item.id} onClick={() => openItem(item.id)}>
                <ListItem
                  emoji={item.emoji}
                  title={item.title}
                  location={item.location}
                  locationFont={item.locationFont}
                  time={item.time}
                />
              </ListCard>
            )
          )}
        </div>
      ))}

      <AnimatePresence>
        {viewingVotesItem && (
          <PollVotesSheet
            key="poll-votes"
            item={viewingVotesItem}
            onClose={() => setViewingVotesItemId(null)}
            onChanged={() => forceRerender((n) => n + 1)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

function ExpensesTab() {
  const total = getTotalExpenses(EXPENSES);
  const mine = getMemberShare(EXPENSES, ME_ID);

  return (
    <>
      <ExpenseSummary mine={formatCurrency(mine)} total={formatCurrency(total)} />

      {groupExpenses(EXPENSES).map(({ group, items }) => (
        <div key={group} className="flex flex-col items-start gap-3 w-[328px]">
          <SectionHeading label={group} />
          {items.map((expense) => (
            <ListCard key={expense.id}>
              <ExpenseItem
                emoji={expense.emoji}
                title={expense.title}
                by={getPayerLabel(expense.paidBy)}
                description={getExpenseDescription(expense)}
                amount={formatCurrency(expense.amount)}
              />
            </ListCard>
          ))}
        </div>
      ))}
    </>
  );
}

function BalanceTab() {
  const { navigate } = useProtoRouter();
  const balances = getNetBalances(EXPENSES, MEMBERS);
  const settlements = simplifyDebts(balances);
  const oweEntries = settlements.filter((s) => s.from === ME_ID);
  const owedEntries = settlements.filter((s) => s.to === ME_ID);
  const myNet = balances[ME_ID];

  let summary: { emoji: string; title: string; subtitle?: string };
  if (oweEntries.length > 0) {
    const names = oweEntries.map((s) => getMemberById(s.to)?.name).filter(Boolean).join(", ");
    summary = { emoji: "💶", title: `You owe ${formatCurrency(-myNet)}`, subtitle: `To ${names}` };
  } else if (owedEntries.length > 0) {
    const names = owedEntries.map((s) => getMemberById(s.from)?.name).filter(Boolean).join(", ");
    summary = { emoji: "🧧", title: `They owe ${formatCurrency(myNet)}`, subtitle: names };
  } else {
    summary = { emoji: "✅", title: "Everything's fine!", subtitle: "You don't need to balance" };
  }

  return (
    <>
      <div className="flex flex-col items-start w-[328px]">
        <BalanceSummaryCard {...summary} onClick={() => navigate("/lisboa/balance-detail", "forward")} />
      </div>

      <div className="flex flex-col items-start gap-3 w-[328px]">
        <SectionHeading label="Balances" />
        {MEMBERS.map((member) => {
          const amount = balances[member.id];
          const settled = Math.abs(amount) < 0.005;
          return (
            <BalanceItem
              key={member.id}
              avatar={member.avatar}
              name={member.name}
              subtitle={member.isMe ? "Personal" : undefined}
              amount={settled ? formatCurrency(0) : amount > 0 ? `+${formatCurrency(amount)}` : formatCurrency(amount)}
              amountColor={settled ? "neutral" : amount < 0 ? "danger" : "success"}
            />
          );
        })}
      </div>
    </>
  );
}

export function LisboaScreen() {
  const { navigate, lisboaTab: tab, setLisboaTab: setTab, groupName, groupCoverPhoto } = useProtoRouter();
  const [showActionsSheet, setShowActionsSheet] = useState(false);

  return (
    <div className="relative flex flex-col items-start w-full h-full bg-surface">
      <StatusBar />
      <DetailHeader onMenuClick={() => setShowActionsSheet(true)} />

      {/* Cover photo + name + avatars are one tap target (not three), per the WhatsApp-style
          convention agreed with the user: tapping the group's own identity opens Edit group, the
          same destination as "Modify" in the "..." menu. */}
      <button
        type="button"
        onClick={() => navigate("/lisboa/edit-group", "forward")}
        className="flex flex-col items-center w-full"
      >
        <div className="flex items-center justify-center w-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={groupCoverPhoto}
            alt={groupName}
            className="rounded-full shrink-0 object-cover"
            style={{ width: 64, height: 64 }}
          />
        </div>
        <div className="flex flex-col items-center gap-1 px-4 py-2 w-full">
          <p
            className="text-content-high text-center whitespace-nowrap"
            style={{
              fontFamily: "var(--font-body)",
              fontWeight: 500,
              fontSize: 18,
              lineHeight: "28px",
              letterSpacing: "-0.36px",
            }}
          >
            {groupName}
          </p>
          <AvatarStack avatars={MEMBERS.map((m) => m.avatar)} />
        </div>
      </button>

      <div className="flex flex-col items-center px-4 pt-6 pb-4 w-[360px]">
        <SegmentedTabs tabs={TABS} active={tab} onChange={(next) => setTab(next as LisboaTab)} layoutId="lisboa-tabs-bg" />
      </div>

      {/* pt-2 (not 0) even though Figma's own spec has no top padding here: this is a scrollable
          overflow-y-auto container, and unlike Figma's flat canvas, a browser DOES clip a child's
          drop-shadow/box-shadow at a scrolling ancestor's edge. Without this, the first card's
          shadow gets cut off. The 8px moved here is subtracted from the block above (py-6 → pt-6
          pb-4) so the total visual gap between the tabs and the first heading is unchanged.
          No pb-20 here (tried first, and the actual cause of a long-running "+"-button-overlap bug
          report): `padding-bottom` on a `flex-col overflow-y-auto` container that itself sizes via
          `flex-1 min-h-0` doesn't reliably count toward `scrollHeight` in every browser — verified live
          via an on-screen readout of `getComputedStyle(...).paddingBottom` (correctly `80px`) next to
          the real measured gap between the last card and the container's bottom edge (only ~6px, not
          80). A real spacer element below (`height: 80` div, the same pattern this app's own Add Event
          form already uses ahead of ITS fixed-position footer button) sidesteps that engine quirk
          entirely, since an actual DOM node's height is unambiguous. */}
      <div className="flex-1 min-h-0 overflow-y-auto flex flex-col items-center gap-6 pt-2 px-4 w-[360px]">
        {tab === "Itinerary" && <ItineraryTab />}
        {tab === "Expenses" && <ExpensesTab />}
        {tab === "Balance" && <BalanceTab />}
        <div className="shrink-0 w-full" style={{ height: 80 }} aria-hidden="true" />
      </div>

      {/* Only Balance has nothing for "+" to add (hidden entirely, per user request) — Itinerary opens
          Add event, and Expenses opens the standalone Add expense screen (per a follow-up request that
          reversed the earlier "inert on Expenses" call). */}
      {tab !== "Balance" && (
        <FloatingActionButton
          onClick={() => navigate(tab === "Expenses" ? "/lisboa/add-expense" : "/lisboa/add-event", "forward")}
        />
      )}

      <AnimatePresence>
        {showActionsSheet && (
          <GroupActionsSheet
            key="group-actions"
            onModify={() => navigate("/lisboa/edit-group", "forward")}
            onClose={() => setShowActionsSheet(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
